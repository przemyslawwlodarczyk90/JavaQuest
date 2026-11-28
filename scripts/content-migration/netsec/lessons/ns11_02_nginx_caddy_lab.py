"""Lab 11/02: nginx i Caddy jako reverse proxy przed dwiema instancjami Spring Boot (prawdziwe obrazy).

nginx 1.27: upstream z dwiema instancjami, proxy_pass z i bez końcowego „/”, proxy_read_timeout 1 s (504),
client_max_body_size 1k (413), keepalive do upstreamu vs nowe połączenie na żądanie (liczba gniazd TIME_WAIT),
log z $upstream_addr i $upstream_response_time, zatrzymana instancja: proxy_next_upstream (ponowienie GET) vs POST.
Caddy 2: reverse_proxy z lb_policy round_robin i aktywnym health checkiem — zatrzymana instancja wypada z puli.
Uruchom: python -I ns11_02_nginx_caddy_lab.py [--json]   (Docker; obrazy eclipse-temurin:21-jre, nginx, caddy, netsec-ns09:2)
"""
import collections
import json
import os
import re
import shutil
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns11_env import CADDY, NGINX, app, build_app, network, rm, sh, tools, vol, wait_http  # noqa: E402

NET = "ns1102"
NGX = r"""
events {}
http {
  log_format up '$request $status rt=$request_time urt=$upstream_response_time ua=$upstream_addr us=$upstream_status';
  access_log /var/log/nginx/up.log up;
  upstream spring {
    server ns1102-a:8080 max_fails=1 fail_timeout=10s;
    server ns1102-b:8080 max_fails=1 fail_timeout=10s;
    keepalive 16;
  }
  upstream springnk {
    server ns1102-a:8080;
    server ns1102-b:8080;
  }
  upstream spring_bad {
    server ns1102-a:8080;
  }
  server {
    listen 80;
    client_max_body_size 1k;
    proxy_connect_timeout 2s;
    proxy_read_timeout 1s;
    location /slash/   { proxy_pass http://spring/; proxy_http_version 1.1; proxy_set_header Connection ""; }
    location /noslash/ { proxy_pass http://spring;  proxy_http_version 1.1; proxy_set_header Connection ""; }
    location /keep/    { proxy_pass http://spring/; proxy_http_version 1.1; proxy_set_header Connection ""; }
    location /nokeep/  { proxy_pass http://springnk/; }
    location /under/   { proxy_pass http://spring_bad/; }
  }
}
"""
CADDYFILE = """
:80 {
  reverse_proxy ns1102-a:8080 ns1102-b:8080 {
    lb_policy round_robin
    health_uri /actuator/health
    health_interval 1s
    health_timeout 1s
    fail_duration 5s
  }
  log {
    output stdout
    format json
  }
}
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    build_app()
    rm("ns1102-a", "ns1102-b", "ns1102-ngx", "ns1102-caddy"); network(NET)
    d = tempfile.mkdtemp(prefix="ns1102-", dir=os.path.dirname(os.path.abspath(__file__)))
    out = {}
    try:
        app("ns1102-a", NET, [("INSTANCE", "a")]); app("ns1102-b", NET, [("INSTANCE", "b")])
        wait_http("ns1102-a"); wait_http("ns1102-b")
        open(os.path.join(d, "nginx.conf"), "w", newline="\n").write(NGX)
        open(os.path.join(d, "Caddyfile"), "w", newline="\n").write(CADDYFILE)
        sh("docker", "run", "-d", "--name", "ns1102-ngx", "--network", NET, "-v", f"{vol(d)}/nginx.conf:/etc/nginx/nginx.conf:ro", NGINX)
        sh("docker", "run", "-d", "--name", "ns1102-caddy", "--network", NET, "-v", f"{vol(d)}/Caddyfile:/etc/caddy/Caddyfile:ro", CADDY)
        time.sleep(3)
        code = lambda url, extra="": tools(NET, f"curl -s -o /dev/null -w '%{{http_code}}' {extra} {url}")
        body = lambda url: tools(NET, f"curl -s {url}")
        out["slash"] = dict(code=code("http://ns1102-ngx/slash/work?ms=0"), body=body("http://ns1102-ngx/slash/work?ms=0"))
        out["noslash"] = dict(code=code("http://ns1102-ngx/noslash/work?ms=0"))
        out["upload_small"] = code("http://ns1102-ngx/slash/upload", "-X POST -H 'Content-Type: application/octet-stream' --data-binary @/etc/hostname")
        out["upload_big"] = code("http://ns1102-ngx/slash/upload", "-X POST -H 'Content-Type: application/octet-stream' --data-binary @/bin/busybox")
        out["underscore"] = code("http://ns1102-ngx/under/work?ms=0")
        rr = collections.Counter(json.loads(l)["instance"] for l in tools(NET, "for i in $(seq 20); do curl -s http://ns1102-ngx/slash/work?ms=0; echo; done").splitlines() if l.startswith("{"))
        out["rr"] = dict(rr)
        # keepalive vs nowe połączenie: gniazda TIME_WAIT po stronie nginx
        # TIME_WAIT zostaje po stronie, która zamyka pierwsza: przy HTTP/1.0 do upstreamu zamyka Tomcat
        tw = lambda: sum(int(sh("docker", "run", "--rm", "--network", f"container:{c}", "netsec-ns09:2", "sh", "-c",
                                "ss -tan state time-wait '( sport = :8080 )' | tail -n +2 | wc -l")) for c in ("ns1102-a", "ns1102-b"))
        tools(NET, "for i in $(seq 50); do curl -s -o /dev/null http://ns1102-ngx/keep/work?ms=0; done"); time.sleep(0.5)
        out["tw_keep"] = tw()
        est_keep = sh("docker", "run", "--rm", "--network", "container:ns1102-ngx", "netsec-ns09:2", "sh", "-c", "ss -tan state established '( dport = :8080 )' | tail -n +2 | wc -l")
        out["est_keep"] = int(est_keep)
        tools(NET, "for i in $(seq 50); do curl -s -o /dev/null http://ns1102-ngx/nokeep/work?ms=0; done"); time.sleep(0.5)
        out["tw_nokeep"] = tw() - out["tw_keep"]
        # timeout: żądanie wolniejsze niż proxy_read_timeout (ponawiane na drugiej instancji!)
        t0 = time.time(); out["timeout"] = dict(code=code("http://ns1102-ngx/slash/work?ms=2500")); out["timeout"]["t"] = round(time.time() - t0, 1)
        out["after_timeout"] = [code("http://ns1102-ngx/slash/work?ms=0") for _ in range(3)]
        out["err_after_timeout"] = [l for l in sh("docker", "logs", "--tail", "20", "ns1102-ngx", check=False).splitlines() if "upstream" in l][-2:]
        time.sleep(11)                                                   # fail_timeout 10 s
        out["after_fail_timeout"] = code("http://ns1102-ngx/slash/work?ms=0")
        # instancja b zatrzymana: GET ponowiony na a, POST nie
        sh("docker", "stop", "-t", "1", "ns1102-b")
        time.sleep(1)
        gets = [code("http://ns1102-ngx/nokeep/work?ms=0") for _ in range(6)]
        out["get_with_b_down"] = gets
        posts = [code("http://ns1102-ngx/nokeep/upload", "-X POST -H 'Content-Type: application/octet-stream' --data-binary @/etc/hostname") for _ in range(4)]
        out["post_with_b_down"] = posts
        log = sh("docker", "exec", "ns1102-ngx", "cat", "/var/log/nginx/up.log").splitlines()
        out["log_timeout"] = [l for l in log if "ms=2500" in l][:1]
        out["log_retry"] = [l for l in log if "," in l.split("ua=")[1]][:2] if any("ua=" in l for l in log) else []
        out["log_post"] = [l for l in log if l.startswith("POST /nokeep/upload")][:3]
        out["log_413"] = [l for l in log if " 413 " in l][:1]
        out["log_ok"] = [l for l in log if "/slash/work?ms=0" in l][:1]
        # Caddy: aktywny health check usuwa b z puli
        time.sleep(3)
        cad = collections.Counter(json.loads(l)["instance"] if l.startswith("{") else l[:20] for l in tools(NET, "for i in $(seq 10); do curl -s -m 3 http://ns1102-caddy/work?ms=0; echo; done").splitlines() if l.strip())
        out["caddy_b_down"] = dict(cad)
        sh("docker", "start", "ns1102-b"); wait_http("ns1102-b"); time.sleep(3)
        cad2 = collections.Counter(json.loads(l)["instance"] for l in tools(NET, "for i in $(seq 10); do curl -s http://ns1102-caddy/work?ms=0; echo; done").splitlines() if l.startswith("{"))
        out["caddy_b_up"] = dict(cad2)
        out["caddy_log"] = [l for l in sh("docker", "logs", "ns1102-caddy", check=False).splitlines() if "unhealthy" in l.lower() or "health" in l.lower()][:2]
    finally:
        rm("ns1102-a", "ns1102-b", "ns1102-ngx", "ns1102-caddy"); sh("docker", "network", "rm", NET, check=False)
        shutil.rmtree(d, ignore_errors=True)
    assert out["slash"]["code"] == "200" and out["noslash"]["code"] == "404" and out["timeout"]["code"] == "504"
    assert out["after_timeout"] == ["502"] * 3 and out["after_fail_timeout"] == "200"
    assert out["upload_small"] == "200" and out["upload_big"] == "413" and set(out["rr"]) == {"a", "b"}
    assert out["tw_keep"] <= 2 and out["tw_nokeep"] >= 40
    # zatrzymana instancja = błąd połączenia przed wysłaniem żądania → nginx ponawia także POST; potem b ma max_fails i wypada na fail_timeout
    assert all(c == "200" for c in out["get_with_b_down"]) and all(c == "200" for c in out["post_with_b_down"]) and out["underscore"] == "400"
    assert out["caddy_b_down"] == {"a": 10} and set(out["caddy_b_up"]) == {"a", "b"}
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
