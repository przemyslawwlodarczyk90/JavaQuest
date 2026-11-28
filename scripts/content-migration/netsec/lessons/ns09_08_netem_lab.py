"""Lab 09/08: tc i netem — kontrolowane psucie sieci; Toxiproxy jako psucie na poziomie TCP dla testów Javy.

Część A (scenariusz ns09_08_netem_lab.sh w netsec-ns09:2): ping i pobranie 500 KB przy: bez zakłóceń, delay 100 ms,
delay 100 ms ± 30 ms (zmiana kolejności), loss 10%, delay 20 ms vs delay 20 ms + loss 5% (retransmisje),
duplicate 20%, rate 1 Mbit, kombinacja; tc -s qdisc.
Część B: Toxiproxy (ghcr.io/shopify/toxiproxy:2.12.0) między klientem Java (HttpClient: connectTimeout 1 s,
timeout żądania 2 s) a serwerem HTTP; toksyny: latency 500 i 3000 ms, timeout, reset_peer, bandwidth, wyłączone proxy.
Uruchom: python -I ns09_08_netem_lab.py [--json]   (Docker; obrazy netsec-ns09:2, eclipse-temurin:25-jdk-alpine, toxiproxy)
"""
import base64
import json
import os
import re
import subprocess
import sys
import time
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import IMAGE, run_scenario  # noqa: E402

NET, TOX, UP, JDK, TOXIMG = "ns0908", "ns0908-tox", "ns0908-up", "eclipse-temurin:25-jdk-alpine", "ghcr.io/shopify/toxiproxy:2.12.0"
API = "http://127.0.0.1:18474"

CLIENT = r'''
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
public class Call {
  public static void main(String[] a) throws Exception {
    var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).version(HttpClient.Version.HTTP_1_1).build();
    var req = HttpRequest.newBuilder(URI.create("http://ns0908-tox:8666/" + a[0])).timeout(Duration.ofSeconds(2)).build();
    long t0 = System.nanoTime();
    try {
      var r = http.send(req, HttpResponse.BodyHandlers.ofByteArray());
      System.out.println("OK " + r.statusCode() + "/" + r.body().length + "B " + (System.nanoTime() - t0) / 1_000_000);
    } catch (Exception e) {
      Throwable c = e; while (c.getCause() != null && c.getMessage() == null) c = c.getCause();
      System.out.println(e.getClass().getSimpleName() + " " + String.valueOf(e.getMessage()).replace(' ', '_') + " " + (System.nanoTime() - t0) / 1_000_000);
    }
  }
}
'''


def sh(*a, check=True, timeout=180):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:8]) + "\n" + o[-2000:])
    return o


def api(method, path, body=None):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=10) as r:
        return r.read().decode()


def cleanup():
    for c in (TOX, UP):
        sh("docker", "rm", "-f", c, check=False)
    sh("docker", "network", "rm", NET, check=False)


def part_a():
    raw = run_scenario("ns09_08_netem_lab.sh", timeout=300)
    r = {k: base64.b64decode(v).decode("utf-8", errors="replace") for k, v in raw.items()}
    pg = lambda s: dict(zip(("tx", "rx"), map(int, re.search(r"(\d+) packets transmitted, (\d+) received", s).groups())),
                        loss=float(re.search(r"([\d.]+)% packet loss", s).group(1)),
                        **(dict(zip(("min", "avg", "max", "mdev"), map(float, re.search(r"= ([\d.]+)/([\d.]+)/([\d.]+)/([\d.]+)", s).groups()))) if "rtt" in s else {}))
    gt = lambda s: dict(zip(("s", "bytes", "Bps"), (float(x) for x in s.split())))
    seq = [int(x) for x in r["jitter_reorder"].split()]
    out = dict(base_ping=pg(r["base_ping"]), base_get=gt(r["base_get"]), delay_ping=pg(r["delay_ping"]), delay_get=gt(r["delay_get"]),
               jitter_ping=pg(r["jitter_ping"]), reorder_seq=seq, reordered=sum(1 for i in range(1, len(seq)) if seq[i] < seq[i - 1]),
               loss_ping=pg(r["loss_ping"]), d20_get=gt(r["d20_get"]), loss_get=gt(r["loss_get"]),
               retrans=int(r["loss_retrans"].split()[1]) if r["loss_retrans"].strip() else 0, dup=int(r["dup_ping"].strip()),
               rate_get=gt(r["rate_get"]), qdisc=[l.strip() for l in r["qdisc"].splitlines() if l.strip()], combo_get=gt(r["combo_get"]),
               combo_qdisc=r["combo_qdisc"].strip(), after_del=pg(r["after_del"]))
    assert 99 < out["delay_ping"]["avg"] < 105 and out["jitter_ping"]["mdev"] > 5 and out["reordered"] > 0
    assert out["loss_ping"]["loss"] > 0 and out["loss_get"]["s"] > out["d20_get"]["s"] and out["dup"] > 0
    assert 3.5 < out["rate_get"]["s"] < 5.5 and out["after_del"]["avg"] < 1
    return out


def part_b():
    cleanup()
    res = {}
    try:
        sh("docker", "network", "create", NET)
        sh("docker", "run", "-d", "--name", UP, "--network", NET, IMAGE, "sh", "-c",
           "mkdir -p /srv && head -c 400000 /dev/urandom > /srv/big && echo ok > /srv/small && cd /srv && python3 -m http.server 8080")
        sh("docker", "run", "-d", "--name", TOX, "--network", NET, "-p", "127.0.0.1:18474:8474", TOXIMG)
        for _ in range(30):
            try:
                api("GET", "/version"); break
            except Exception:
                time.sleep(0.5)
        api("POST", "/proxies", {"name": "api", "listen": "0.0.0.0:8666", "upstream": f"{UP}:8080"})
        src = base64.b64encode(CLIENT.encode()).decode()

        def call(path):
            o = sh("docker", "run", "--rm", "--network", NET, JDK, "sh", "-c", f"echo {src} | base64 -d > /tmp/Call.java && java /tmp/Call.java {path}", timeout=120)
            p = o.strip().splitlines()[-1].split()
            return dict(kind=p[0], detail=p[1].replace("_", " "), ms=int(p[2]))

        def toxic(t, attrs, stream="downstream", name="t"):
            api("POST", "/proxies/api/toxics", {"name": name, "type": t, "stream": stream, "attributes": attrs})

        def clear(name="t"):
            api("DELETE", f"/proxies/api/toxics/{name}")
        res["none"] = call("small")
        toxic("latency", {"latency": 500}); res["latency500"] = call("small"); clear()
        toxic("latency", {"latency": 3000}); res["latency3000"] = call("small"); clear()
        toxic("timeout", {"timeout": 0}, stream="upstream"); res["timeout"] = call("small"); clear()
        toxic("reset_peer", {"timeout": 0}, stream="upstream"); res["reset"] = call("small"); clear()
        toxic("bandwidth", {"rate": 100}); res["bandwidth"] = call("big"); clear()
        res["big_ok"] = call("big")
        api("POST", "/proxies/api", {"enabled": False}); res["disabled"] = call("small"); api("POST", "/proxies/api", {"enabled": True})
        proxies = json.loads(api("GET", "/proxies"))
    finally:
        cleanup()
    assert res["none"]["kind"] == "OK" and res["latency500"]["kind"] == "OK" and res["latency500"]["ms"] >= 500
    assert res["latency3000"]["kind"] == "HttpTimeoutException" and 1900 <= res["latency3000"]["ms"] < 2600
    assert res["timeout"]["kind"] == "HttpTimeoutException" and res["reset"]["kind"] == "IOException"
    # HttpRequest.timeout obejmuje czas do nagłówków odpowiedzi, nie czytanie treści: wolny transfer kończy się sukcesem po > 2 s
    assert res["bandwidth"]["kind"] == "OK" and res["bandwidth"]["ms"] > 3000 and res["big_ok"]["kind"] == "OK" and res["disabled"]["kind"] == "ConnectException"
    return dict(results=res, proxy=dict(listen=proxies["api"]["listen"], upstream=proxies["api"]["upstream"]))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = dict(netem=part_a() if "--skip-a" not in sys.argv else {}, toxiproxy=part_b())
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
