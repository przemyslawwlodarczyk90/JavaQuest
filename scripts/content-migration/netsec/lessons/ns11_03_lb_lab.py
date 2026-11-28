"""Lab 11/03: algorytmy load balancingu i graceful shutdown — nginx 1.27 przed instancjami Spring Boot 3.4.

A. Rozkład ruchu: round robin vs least_conn przy jednej wolnej instancji (EXTRA_MS=400), weighted 3:1,
   hash $arg_k (modulo) vs hash $arg_k consistent — ile kluczy zmienia serwer po dodaniu czwartej instancji
   (pomiar na nginx + kontrola: model modulo w Pythonie).
B. Failure Lab: wdrożenie (docker stop = SIGTERM) instancji x pod obciążeniem, proxy_next_upstream off (jak LB bez ponowień):
   v1 server.shutdown=immediate, v2 graceful, v3 drain (nginx reload z „down”) + graceful. Liczba błędów 5xx.
Uruchom: python -I ns11_03_lb_lab.py [--json]   (Docker; eclipse-temurin:21-jre, nginx:1.27-alpine, netsec-ns09:2)
"""
import collections
import json
import os
import shutil
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns11_env import NGINX, TOOLS, app, build_app, network, rm, sh, tools, vol, wait_http  # noqa: E402

NET = "ns1103"
APPS = ["ns1103-a", "ns1103-b", "ns1103-c", "ns1103-d"]


def conf(blocks):
    return "events {}\nhttp {\n  access_log off;\n" + blocks + "\n}\n"


def upstream(name, servers, extra=""):
    return f"  upstream {name} {{ {extra} " + " ".join(f"server {s};" for s in servers) + " }\n"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    build_app()
    rm(*APPS, "ns1103-x", "ns1103-y", "ns1103-ngx", "ns1103-gen"); network(NET)
    d = tempfile.mkdtemp(prefix="ns1103-", dir=os.path.dirname(os.path.abspath(__file__)))
    out = {}
    cfg = os.path.join(d, "nginx.conf")

    def nginx(text, first=False):
        open(cfg, "w", newline="\n").write(text)
        if first:
            sh("docker", "run", "-d", "--name", "ns1103-ngx", "--network", NET, "-v", f"{vol(d)}:/etc/nginx/lab:ro", NGINX, "nginx", "-c", "/etc/nginx/lab/nginx.conf", "-g", "daemon off;")
        else:
            sh("docker", "exec", "ns1103-ngx", "nginx", "-c", "/etc/nginx/lab/nginx.conf", "-s", "reload")
        time.sleep(1.5)

    def dist(path, n, par):
        o = tools(NET, f"seq {n} | xargs -P {par} -I{{}} curl -s -m 20 http://ns1103-ngx{path}; echo", timeout=300)
        return collections.Counter(json.loads(x)["instance"] for x in o.replace("}{", "}\n{").splitlines() if x.startswith("{"))

    def keys(path, n=300):
        o = tools(NET, f"for k in $(seq {n}); do printf '%s ' $k; curl -s http://ns1103-ngx{path}?k=$k; echo; done", timeout=300)
        r = {}
        for line in o.splitlines():
            k, _, body = line.partition(" ")
            if body.startswith("{"):
                r[k] = json.loads(body)["instance"]
        return r
    try:
        for n in APPS:
            app(n, NET, [("INSTANCE", n[-1]), ("EXTRA_MS", "400" if n.endswith("c") else "0")])
        for n in APPS:
            wait_http(n)
        abc = [f"{n}:8080" for n in APPS[:3]]
        abcd = [f"{n}:8080" for n in APPS]
        ab = [f"{n}:8080" for n in APPS[:2]]
        loc = lambda p, u: f"    location /{p}/ {{ proxy_pass http://{u}/; }}\n"
        blocks = (upstream("rr", abc) + upstream("lc", abc, "least_conn;") + upstream("wt", ["ns1103-a:8080 weight=3", "ns1103-b:8080"])
                  + upstream("h3", abc, "hash $arg_k;") + upstream("h4", abcd, "hash $arg_k;")
                  + upstream("c3", abc, "hash $arg_k consistent;") + upstream("c4", abcd, "hash $arg_k consistent;")
                  + "  server { listen 80;\n" + "".join(loc(p, p) for p in ("rr", "lc", "wt", "h3", "h4", "c3", "c4")) + "  }\n")
        nginx(conf(blocks), first=True)
        t0 = time.time(); out["rr"] = dict(dist("/rr/work?ms=100", 120, 12)); out["rr_s"] = round(time.time() - t0, 1)
        t0 = time.time(); out["lc"] = dict(dist("/lc/work?ms=100", 120, 12)); out["lc_s"] = round(time.time() - t0, 1)
        out["wt"] = dict(dist("/wt/work?ms=0", 80, 1))
        h3, h4, c3, c4 = keys("/h3/work"), keys("/h4/work"), keys("/c3/work"), keys("/c4/work")
        out["hash_moved"] = sum(h3[k] != h4[k] for k in h3)
        out["consistent_moved"] = sum(c3[k] != c4[k] for k in c3)
        out["consistent_moved_to_d"] = sum(c3[k] != c4[k] and c4[k] == "d" for k in c3)
        out["keys"] = len(h3)
        out["consistent_dist4"] = dict(collections.Counter(c4.values()))
        out["model_modulo_moved"] = sum((k % 3) != (k % 4) for k in range(1, 301))
        rm(*APPS)

        # B. wdrożenie pod obciążeniem
        def deploy(shutdown, drain):
            rm("ns1103-x", "ns1103-y", "ns1103-gen")
            app("ns1103-x", NET, [("INSTANCE", "x"), ("SERVER_SHUTDOWN", shutdown), ("SPRING_LIFECYCLE_TIMEOUT_PER_SHUTDOWN_PHASE", "20s")])
            app("ns1103-y", NET, [("INSTANCE", "y"), ("SERVER_SHUTDOWN", shutdown)])
            wait_http("ns1103-x"); wait_http("ns1103-y")
            up = lambda down: upstream("dep", ["ns1103-x:8080" + (" down" if down else ""), "ns1103-y:8080"])
            srv = "  server { listen 80; location / { proxy_pass http://dep; proxy_next_upstream off; proxy_read_timeout 30s; } }\n"
            nginx(conf(up(False) + srv))
            # 8 klientów w pętli przez ~6 s, żądania 700 ms
            sh("docker", "run", "-d", "--name", "ns1103-gen", "--network", NET, TOOLS, "sh", "-c",
               "end=$(( $(date +%s) + 6 )); for w in 1 2 3 4 5 6 7 8; do (while [ $(date +%s) -lt $end ]; do "
               "curl -s -o /dev/null -m 30 -w '%{http_code}\\n' http://ns1103-ngx/work?ms=700; done) & done; wait")
            time.sleep(2)
            t0 = time.time()
            if drain:
                nginx(conf(up(True) + srv))           # 1) wyłącz x z puli (reload: stare workery kończą swoje żądania)
                time.sleep(1.5)                        # 2) poczekaj, aż żądania w toku się skończą
            sh("docker", "stop", "-t", "25", "ns1103-x")   # 3) SIGTERM
            stop_s = round(time.time() - t0, 1)
            sh("docker", "wait", "ns1103-gen", timeout=120)
            codes = collections.Counter(sh("docker", "logs", "ns1103-gen").split())
            logs = [l for l in sh("docker", "logs", "ns1103-x", check=False).splitlines() if "hutdown" in l or "raceful" in l][-2:]
            err = [l.split("[error]")[1][:140] for l in sh("docker", "logs", "ns1103-ngx", check=False).splitlines() if "[error]" in l][-1:]
            sh("docker", "exec", "ns1103-ngx", "sh", "-c", ": > /dev/null")
            return dict(codes=dict(codes), stop_s=stop_s, app_log=logs, nginx_err=err)
        out["v1_immediate"] = deploy("immediate", False)
        rm("ns1103-ngx"); nginx(conf(upstream("dep", ["ns1103-y:8080"]) + "  server { listen 80; }\n"), first=True)
        out["v2_graceful"] = deploy("graceful", False)
        rm("ns1103-ngx"); nginx(conf(upstream("dep", ["ns1103-y:8080"]) + "  server { listen 80; }\n"), first=True)
        out["v3_drain"] = deploy("graceful", True)
    finally:
        rm(*APPS, "ns1103-x", "ns1103-y", "ns1103-ngx", "ns1103-gen"); sh("docker", "network", "rm", NET, check=False)
        shutil.rmtree(d, ignore_errors=True)
    bad = lambda v: sum(c for k, c in out[v]["codes"].items() if k != "200")
    out["errors"] = {v: bad(v) for v in ("v1_immediate", "v2_graceful", "v3_drain")}
    assert set(out["rr"]) == {"a", "b", "c"} and out["lc"].get("c", 0) < out["rr"]["c"]
    assert out["wt"]["a"] == 60 and out["wt"]["b"] == 20
    assert out["consistent_moved"] < out["hash_moved"] and out["consistent_moved"] == out["consistent_moved_to_d"]
    assert out["errors"]["v1_immediate"] > 0 and out["errors"]["v3_drain"] == 0 and out["errors"]["v2_graceful"] < out["errors"]["v1_immediate"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
