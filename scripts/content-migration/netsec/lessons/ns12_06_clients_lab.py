"""Lab 12/06: klienci HTTP w Springu (Boot 3.4) przeciw WireMock 3.13 — RestClient na Apache HttpClient 5 (pula 5 na host,
connectionRequestTimeout 2 s i 200 ms, responseTimeout 1 s, metryki puli Micrometer), RestClient na JDK HttpClient (bez limitu),
obsługa 503 (domyślny handler i onStatus), interfejs @HttpExchange przez RestClientAdapter, metryka http.client.requests.
Budowa: mvnw -f ns12_clients/pom.xml package. Uruchom: python -I ns12_06_clients_lab.py [--json]
"""
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.join(HERE, "ns12_clients")
LAB = os.path.join(HERE, "ns12_06_clients_lab").replace("\\", "/")
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")


def sh(*a, timeout=300):
    return subprocess.run(list(a), capture_output=True, timeout=timeout, env=ENV)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if not os.path.exists(os.path.join(PRJ, "target", "clients.jar")):
        mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
        subprocess.run([mvnw, "-q", "-f", os.path.join(PRJ, "pom.xml"), "package", "-DskipTests"], check=True, capture_output=True, timeout=900,
                       env=dict(os.environ, JAVA_HOME=os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")))
    sh("docker", "rm", "-f", "ns1206-wm"); sh("docker", "network", "rm", "ns1206"); sh("docker", "network", "create", "ns1206")
    try:
        sh("docker", "run", "-d", "--name", "ns1206-wm", "--network", "ns1206", "--network-alias", "wm", "-v", f"{LAB}/mappings:/home/wiremock/mappings:ro",
           "wiremock/wiremock:3.13.0", "--disable-banner", "--container-threads", "100")
        for _ in range(60):
            if b"200" in sh("docker", "run", "--rm", "--network", "ns1206", "netsec-ns09:2", "curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "http://wm:8080/__admin/health").stdout:
                break
            time.sleep(1)
        t = os.path.join(PRJ, "target").replace("\\", "/")
        r = sh("docker", "run", "--rm", "--network", "ns1206", "-v", f"{t}:/t:ro", "eclipse-temurin:21-jre", "java", "-Dstdout.encoding=UTF-8", "-jar", "/t/clients.jar")
        line = [l for l in r.stdout.decode("utf-8", "replace").splitlines() if l.startswith("RESULT_JSON ")][-1]
        out = json.loads(line[len("RESULT_JSON "):])
    finally:
        sh("docker", "rm", "-f", "ns1206-wm"); sh("docker", "network", "rm", "ns1206")
    a, w, j = out["hc5_pool5_wait2s"], out["hc5_pool5_wait200ms"], out["jdk_unbounded"]
    assert a["ok"] == 20 and 1100 <= a["ms"] <= 2500 and w["errors"] >= 10 and "ConnectionRequestTimeoutException" in w["error_types"]
    assert j["ok"] == 20 and j["ms"] < 1000 and "SocketTimeoutException" in out["hc5_slow"]
    assert "ServiceUnavailable" in out["status_503_default"] and "/orders/{id}" in out["http_client_requests"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
