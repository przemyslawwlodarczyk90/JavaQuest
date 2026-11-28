"""Lab 09/07: nftables i firewall hosta — objawy DROP i REJECT po stronie klienta Java.

Sieć Dockera 10.90.0.0/24. Serwer (netsec-ns09:2, CAP_NET_ADMIN) 10.90.0.2 z HTTP na 8080 i własną zaporą nftables:
  ct state established,related accept; iif lo accept;
  10.90.0.10 → 8080 accept; 10.90.0.30 → reject with tcp reset; 10.90.0.40 → reject with icmpx admin-prohibited;
  polityka drop (10.90.0.20 i reszta); licznik na każdej regule; meta nftrace dla 10.90.0.20.
Klienci: kontenery eclipse-temurin:25-jdk-alpine z adresami .10/.20/.30/.40 uruchamiają program Java
(Socket.connect z timeoutem 3 s) — wynik: sukces, SocketTimeoutException, ConnectException (refused),
NoRouteToHostException. Do tego: liczniki reguł, nft monitor trace, conntrack, kolejność reguł.
Uruchom: python -I ns09_07_nftables_lab.py [--json]   (Docker; obrazy netsec-ns09:2 i eclipse-temurin:25-jdk-alpine)
"""
import base64
import json
import os
import re
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import IMAGE, ensure_image  # noqa: E402

NET, SRV, JDK = "ns0907", "ns0907-srv", "eclipse-temurin:25-jdk-alpine"

RULES = """
flush ruleset
table inet host {
  chain input {
    type filter hook input priority filter; policy drop;
    ct state established,related counter accept comment "odpowiedzi"
    ct state invalid counter drop
    iif lo accept
    ip saddr 10.90.0.20 meta nftrace set 1
    ip saddr 10.90.0.10 tcp dport 8080 counter accept comment "aplikacja"
    ip saddr 10.90.0.30 tcp dport 8080 counter reject with tcp reset comment "reject-rst"
    ip saddr 10.90.0.40 tcp dport 8080 counter reject with icmpx admin-prohibited comment "reject-icmp"
    counter comment "polityka-drop"
  }
}
"""

CLIENT = r'''
import java.net.*;
public class Probe {
  public static void main(String[] a) throws Exception {
    long t0 = System.nanoTime();
    try (var s = new Socket()) {
      s.connect(new InetSocketAddress(a[0], Integer.parseInt(a[1])), 3000);
      s.getOutputStream().write("GET / HTTP/1.0\r\n\r\n".getBytes());
      var line = new String(s.getInputStream().readNBytes(15));
      System.out.println("OK " + line.trim() + " " + (System.nanoTime() - t0) / 1_000_000);
    } catch (Exception e) {
      System.out.println(e.getClass().getName() + " " + e.getMessage() + " " + (System.nanoTime() - t0) / 1_000_000);
    }
  }
}
'''


def sh(*a, check=True, timeout=180, inp=None):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout, input=inp)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:8]) + "\n" + o[-2000:])
    return o


def cleanup():
    sh("docker", "rm", "-f", SRV, check=False)
    sh("docker", "network", "rm", NET, check=False)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_image()
    cleanup()
    res = {}
    try:
        sh("docker", "network", "create", "--subnet", "10.90.0.0/24", NET)
        sh("docker", "run", "-d", "--name", SRV, "--network", NET, "--ip", "10.90.0.2", "--cap-add", "NET_ADMIN", IMAGE, "sleep", "400")
        sh("docker", "exec", "-d", SRV, "python3", "-m", "http.server", "8080")
        sh("docker", "exec", "-i", SRV, "nft", "-f", "-", inp=RULES.encode())
        sh("docker", "exec", "-d", SRV, "sh", "-c", "nft monitor trace > /tmp/trace.txt 2>&1")
        time.sleep(1)
        src = base64.b64encode(CLIENT.encode()).decode()
        for ip in ("10.90.0.10", "10.90.0.20", "10.90.0.30", "10.90.0.40"):
            o = sh("docker", "run", "--rm", "--network", NET, "--ip", ip, JDK, "sh", "-c",
                   f"echo {src} | base64 -d > /tmp/Probe.java && java /tmp/Probe.java 10.90.0.2 8080", timeout=120)
            res[ip] = o.strip().splitlines()[-1]
        time.sleep(1)
        ruleset = sh("docker", "exec", SRV, "nft", "list", "ruleset")
        trace = sh("docker", "exec", SRV, "sh", "-c", "pkill nft; cat /tmp/trace.txt")
        ct = sh("docker", "exec", SRV, "sh", "-c", "cat /proc/net/nf_conntrack 2>/dev/null | grep 'dport=8080' | head -5")
        handles = sh("docker", "exec", SRV, "nft", "-a", "list", "chain", "inet", "host", "input")
        # kolejność reguł: wstawienie accept dla .20 PRZED polityką
        sh("docker", "exec", SRV, "nft", "insert", "rule", "inet", "host", "input", "position",
           re.search(r'10\.90\.0\.30 tcp dport 8080 counter packets \d+ bytes \d+ reject with tcp reset comment "reject-rst" # handle (\d+)', handles).group(1),
           "ip", "saddr", "10.90.0.20", "tcp", "dport", "8080", "accept")
        o = sh("docker", "run", "--rm", "--network", NET, "--ip", "10.90.0.20", JDK, "sh", "-c",
               f"echo {src} | base64 -d > /tmp/Probe.java && java /tmp/Probe.java 10.90.0.2 8080", timeout=120)
        res["after_insert"] = o.strip().splitlines()[-1]
        # ten sam port po stronie aplikacji zamknięty (bez reguły REJECT): klient .10 na port 9090
        o = sh("docker", "run", "--rm", "--network", NET, "--ip", "10.90.0.10", JDK, "sh", "-c",
               f"echo {src} | base64 -d > /tmp/Probe.java && java /tmp/Probe.java 10.90.0.2 9090", timeout=120)
        res["closed_dropped"] = o.strip().splitlines()[-1]
    finally:
        cleanup()
    counters = {m.group(2): int(m.group(1)) for m in re.finditer(r'counter packets (\d+) bytes \d+ (?:accept |drop |reject [^"]*)?comment "([^"]+)"', ruleset)}
    trace_lines = [re.sub(r"^trace id \S+ ", "", l.strip()) for l in trace.splitlines() if l.startswith("trace id")]
    parse = lambda s: dict(kind=s.split()[0].split(".")[-1], msg=" ".join(s.split()[1:-1]), ms=int(s.split()[-1]))
    P = {k: parse(v) for k, v in res.items()}
    assert P["10.90.0.10"]["kind"] == "OK" and "HTTP/1.0 200" in P["10.90.0.10"]["msg"]
    assert P["10.90.0.20"]["kind"] == "SocketTimeoutException" and P["10.90.0.20"]["ms"] >= 2900
    assert P["10.90.0.30"]["kind"] == "ConnectException" and "refused" in P["10.90.0.30"]["msg"] and P["10.90.0.30"]["ms"] < 1000
    assert P["10.90.0.40"]["kind"] == "NoRouteToHostException" and P["10.90.0.40"]["ms"] < 1000
    assert P["after_insert"]["kind"] == "OK" and P["closed_dropped"]["kind"] == "SocketTimeoutException"
    assert counters["aplikacja"] >= 1 and counters["reject-rst"] >= 1 and counters["reject-icmp"] >= 1 and counters["polityka-drop"] >= 2
    out = dict(results=P, raw=res, counters=counters, trace=trace_lines[:8], conntrack=[re.sub(r"\s+", " ", l.strip()) for l in ct.splitlines() if l.strip()][:2],
               ruleset=[l.rstrip() for l in RULES.strip().splitlines()])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
