"""Lab 12/05: java.net.http.HttpClient (JDK 25) przeciw WireMock 3.13 z opóźnieniami i usterkami (fault).

connect timeout, connection refused, timeout żądania, timeout a sączone ciało (chunkedDribbleDelay) i deadline orTimeout,
503 jako zwykła odpowiedź, CONNECTION_RESET_BY_PEER i EMPTY_RESPONSE, polityka przekierowań, send vs sendAsync,
żądanie HTTP/2 do http:// (upgrade h2c), limit współbieżności semaforem.
Uruchom: python -I ns12_05_httpclient_lab.py [--json]
"""
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns12_05_httpclient_lab").replace("\\", "/")
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")


def sh(*a, timeout=300):
    return subprocess.run(list(a), capture_output=True, timeout=timeout, env=ENV)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    sh("docker", "rm", "-f", "ns1205-wm"); sh("docker", "network", "rm", "ns1205"); sh("docker", "network", "create", "ns1205")
    try:
        sh("docker", "run", "-d", "--name", "ns1205-wm", "--network", "ns1205", "--network-alias", "wm", "-v", f"{LAB}/mappings:/home/wiremock/mappings:ro",
           "wiremock/wiremock:3.13.0", "--disable-banner")
        for _ in range(60):
            if b"200" in sh("docker", "run", "--rm", "--network", "ns1205", "netsec-ns09:2", "curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "http://wm:8080/__admin/health").stdout:
                break
            time.sleep(1)
        r = sh("docker", "run", "--rm", "--network", "ns1205", "-v", f"{LAB}:/lab:ro", "eclipse-temurin:25-jdk-alpine", "java", "/lab/ClientLab.java")
        out = json.loads([l for l in r.stdout.decode("utf-8", "replace").splitlines() if l.startswith("{")][-1])
    finally:
        sh("docker", "rm", "-f", "ns1205-wm"); sh("docker", "network", "rm", "ns1205")
    assert out["connect_timeout"].startswith("HttpConnectTimeoutException") and out["refused"].startswith("ConnectException")
    assert out["request_timeout"].startswith("HttpTimeoutException") and out["dribble_timeout_1s"].startswith("200")
    assert out["dribble_deadline"].startswith("TimeoutException") and out["status_503"].startswith("503")
    assert out["fault_reset"].startswith("IOException") or "Exception" in out["fault_reset"]
    assert out["redirect_default"].startswith("302") and out["redirect_normal"].startswith("200")
    assert out["sequential_20_ms"] > 5000 and out["async_20_ms"] < 2000 and 1100 <= out["semaphore5_20_ms"] <= 3000
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
