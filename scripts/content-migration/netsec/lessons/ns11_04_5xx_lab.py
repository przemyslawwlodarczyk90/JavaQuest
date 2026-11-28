"""Lab 11/04: 502, 503 i 504 — trzy incydenty odtworzone na prawdziwym nginx 1.27, Caddy 2 i Spring Boot 3.4.

Incydent A (502): (a) po wdrożeniu aplikacja słucha na 8081, nginx łączy się z 8080 → connect() failed (111);
                  (b) instancja ginie (docker kill = OOM killer) w trakcie żądania → upstream prematurely closed.
Incydent B (503): (a) Caddy — wszystkie backendy niezdrowe (aktywny health check) → 503;
                  (b) nginx limit_req bez limit_req_status → 503 (domyślnie), z limit_req_status 429 → 429.
Incydent C (504): Tomcat z server.tomcat.threads.max=4; wolne żądania (3 s) zajmują wszystkie wątki,
                  szybkie żądania czekają w kolejce i dostają 504 od nginx (proxy_read_timeout 2 s);
                  metryka tomcat.threads.busy z Actuatora na osobnym porcie zarządzania.
Uruchom: python -I ns11_04_5xx_lab.py [--json]
"""
import collections
import json
import os
import shutil
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns11_env import CADDY, NGINX, TOOLS, app, build_app, network, rm, sh, tools, vol, wait_http  # noqa: E402

NET = "ns1104"
NAMES = ["ns1104-port", "ns1104-oom", "ns1104-pool", "ns1104-ngx", "ns1104-caddy", "ns1104-gen"]
NGX = r"""
events {}
http {
  log_format up '$request $status rt=$request_time uct=$upstream_connect_time urt=$upstream_response_time ua=$upstream_addr us=$upstream_status';
  access_log /var/log/nginx/up.log up;
  error_log /var/log/nginx/err.log error;
  limit_req_zone $binary_remote_addr zone=api:1m rate=2r/s;
  server {
    listen 80;
    proxy_read_timeout 2s;
    proxy_next_upstream off;
    location /a1/ { proxy_pass http://ns1104-port:8080/; }
    location /a2/ { proxy_pass http://ns1104-oom:8080/; }
    location /b2/ { limit_req zone=api; proxy_pass http://ns1104-pool:8080/; }
    location /b3/ { limit_req zone=api; limit_req_status 429; proxy_pass http://ns1104-pool:8080/; }
    location /c/  { proxy_pass http://ns1104-pool:8080/; proxy_read_timeout 3s; }
  }
}
"""
CADDYFILE = """
:80 {
  reverse_proxy ns1104-oom:8080 ns1104-port:8080 {
    health_uri /actuator/health
    health_port 8080
    health_interval 1s
    health_timeout 1s
  }
}
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    build_app()
    rm(*NAMES); network(NET)
    d = tempfile.mkdtemp(prefix="ns1104-", dir=os.path.dirname(os.path.abspath(__file__)))
    out = {}
    try:
        app("ns1104-port", NET, [("INSTANCE", "port"), ("SERVER_PORT", "8081")])
        app("ns1104-oom", NET, [("INSTANCE", "oom")])
        app("ns1104-pool", NET, [("INSTANCE", "pool"), ("SERVER_TOMCAT_THREADS_MAX", "4"), ("SERVER_TOMCAT_MBEANREGISTRY_ENABLED", "true"),
                                 ("MANAGEMENT_SERVER_PORT", "9090"), ("MANAGEMENT_ENDPOINTS_WEB_EXPOSURE_INCLUDE", "health,metrics")])
        wait_http("ns1104-port", 8081); wait_http("ns1104-oom"); wait_http("ns1104-pool", 9090)
        open(os.path.join(d, "nginx.conf"), "w", newline="\n").write(NGX)
        open(os.path.join(d, "Caddyfile"), "w", newline="\n").write(CADDYFILE)
        sh("docker", "run", "-d", "--name", "ns1104-ngx", "--network", NET, "-v", f"{vol(d)}/nginx.conf:/etc/nginx/nginx.conf:ro", NGINX)
        time.sleep(1.5)
        code = lambda path, extra="": tools(NET, f"curl -s -o /dev/null -w '%{{http_code}} %{{time_total}}' {extra} http://ns1104-ngx{path}")
        log = lambda: sh("docker", "exec", "ns1104-ngx", "cat", "/var/log/nginx/up.log").splitlines()
        err = lambda: [l.split("[error] ")[1] for l in sh("docker", "exec", "ns1104-ngx", "cat", "/var/log/nginx/err.log").splitlines() if "[error] " in l]
        # A
        out["a1"] = code("/a1/work?ms=0")
        out["a1_port_inside"] = sh("docker", "run", "--rm", "--network", "container:ns1104-port", TOOLS, "sh", "-c", "ss -tln | grep -E ':(8080|8081) '")
        sh("docker", "run", "-d", "--name", "ns1104-gen", "--network", NET, TOOLS, "sh", "-c", "curl -s -o /dev/null -w '%{http_code} %{time_total}' http://ns1104-ngx/a2/work?ms=3000")
        time.sleep(1.2)
        sh("docker", "kill", "ns1104-oom")
        sh("docker", "wait", "ns1104-gen", timeout=60)
        out["a2"] = sh("docker", "logs", "ns1104-gen"); rm("ns1104-gen")
        out["a2_after"] = code("/a2/work?ms=0")
        out["a2_exit"] = sh("docker", "inspect", "-f", "{{.State.ExitCode}} oom={{.State.OOMKilled}}", "ns1104-oom")
        out["a_log"] = [l for l in log() if l.startswith("GET /a")]
        out["a_err"] = [e.split(", client")[0].split(": ", 1)[1] for e in err() if "/a" in e][:3]
        # B: Caddy — oba backendy niezdrowe (oom zabity, port słucha na 8081)
        sh("docker", "run", "-d", "--name", "ns1104-caddy", "--network", NET, "-v", f"{vol(d)}/Caddyfile:/etc/caddy/Caddyfile:ro", CADDY)
        time.sleep(4)
        out["b1"] = tools(NET, "curl -s -o /dev/null -w '%{http_code}' http://ns1104-caddy/work?ms=0")
        out["b1_log"] = [json.loads(l).get("msg", "") + " " + json.loads(l).get("host", "") for l in sh("docker", "logs", "ns1104-caddy", check=False).splitlines()
                         if l.startswith("{") and "health" in l][:2]
        out["b2"] = collections.Counter(tools(NET, "for i in $(seq 10); do curl -s -o /dev/null -w '%{http_code}\\n' http://ns1104-ngx/b2/work?ms=0; done").split())
        time.sleep(2)
        out["b3"] = collections.Counter(tools(NET, "for i in $(seq 10); do curl -s -o /dev/null -w '%{http_code}\\n' http://ns1104-ngx/b3/work?ms=0; done").split())
        out["b_err"] = [e.split(", client")[0].split(": ", 1)[1] for e in err() if "limiting" in e][:1]
        # C: wyczerpane wątki Tomcata
        busy = lambda: json.loads(tools(NET, "curl -s 'http://ns1104-pool:9090/actuator/metrics/tomcat.threads.busy'"))["measurements"][0]["value"]
        out["c_busy_idle"] = busy()
        sh("docker", "run", "-d", "--name", "ns1104-gen", "--network", NET, TOOLS, "sh", "-c",
           "for i in 1 2 3 4 5 6 7 8; do (curl -s -o /dev/null -m 10 -w 'slow %{http_code} %{time_total}\n' http://ns1104-ngx/c/work?ms=2500) & done; "
           "sleep 0.5; for i in 1 2 3; do (curl -s -o /dev/null -m 10 -w 'fast %{http_code} %{time_total}\n' http://ns1104-ngx/c/work?ms=0) & done; wait")
        time.sleep(1.2)
        out["c_busy"] = busy()
        out["c_max"] = json.loads(tools(NET, "curl -s 'http://ns1104-pool:9090/actuator/metrics/tomcat.threads.config.max'"))["measurements"][0]["value"]
        sh("docker", "wait", "ns1104-gen", timeout=60)
        gen = sh("docker", "logs", "ns1104-gen").splitlines(); rm("ns1104-gen")
        out["c_fast"] = [l[5:] for l in gen if l.startswith("fast")]
        out["c_slow"] = [l[5:] for l in gen if l.startswith("slow")]
        time.sleep(3)
        out["c_after"] = code("/c/work?ms=0")
        out["c_log"] = [l for l in log() if l.startswith("GET /c/")]
        out["c_err"] = [e.split(", client")[0].split(": ", 1)[1] for e in err() if "/c/" in e][:1]
    finally:
        rm(*NAMES); sh("docker", "network", "rm", NET, check=False)
        shutil.rmtree(d, ignore_errors=True)
    out["a1_code"], out["a2_code"] = out["a1"].split()[0], out["a2"].split()[0]
    out["c_fast_codes"] = [x.split()[0] for x in out["c_fast"]]
    out["c_slow_codes"] = dict(collections.Counter(x.split()[0] for x in out["c_slow"]))
    assert out["a1_code"] == "502" and out["a2_code"] == "502" and out["a2_after"].startswith("502")
    assert any("refused" in e for e in out["a_err"]) and any("prematurely" in e for e in out["a_err"])
    assert out["b1"] == "503" and out["b2"]["503"] >= 7 and out["b3"]["429"] >= 7
    assert out["c_busy"] == 4 and out["c_max"] == 4 and out["c_fast_codes"] == ["504"] * 3 and out["c_slow_codes"] == {"200": 4, "504": 4} and out["c_after"].startswith("200")
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
