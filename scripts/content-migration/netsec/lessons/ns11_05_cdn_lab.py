"""Lab 11/05: CDN i warstwa brzegowa — nginx 1.27 z proxy_cache jako „PoP” przed Spring Boot 3.4 (origin).

Sieci: public (klient + edge) i origin (edge + aplikacja) — origin nieosiągalny dla klienta (ochrona originu).
Sześć typów odpowiedzi (CacheLabController): zasób z hashem (immutable), katalog (s-maxage, ETag, stale-*),
dane użytkownika (private, no-store), błędne public dla danych użytkownika (wyciek przez cache),
Vary: Accept-Language, HTML no-cache + ETag, wyszukiwanie z query string (fragmentacja klucza przez utm_*).
Unieważnienie przez wersję, wygaśnięcie i rewalidację; stale-if-error przy zatrzymanym originie.
Uruchom: python -I ns11_05_cdn_lab.py [--json]
"""
import json
import os
import shutil
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns11_env import NGINX, TOOLS, app, build_app, rm, sh, vol, wait_http  # noqa: E402

PUB, ORI = "ns1105-public", "ns1105-origin"
NGX = r"""
events {}
http {
  proxy_cache_path /tmp/cache levels=1:2 keys_zone=edge:10m max_size=100m inactive=1h;
  log_format edge '$request $status cache=$upstream_cache_status us=$upstream_status urt=$upstream_response_time';
  access_log /var/log/nginx/edge.log edge;
  server {
    listen 80;
    location / {
      proxy_pass http://ns1105-app:8080;
      proxy_cache edge;
      proxy_cache_key $scheme$host$request_uri;
      proxy_cache_revalidate on;
      proxy_cache_background_update on;
      proxy_cache_lock on;
      proxy_cache_use_stale error timeout updating http_502 http_503;
      proxy_connect_timeout 1s;
      add_header X-Cache $upstream_cache_status always;
    }
  }
}
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    build_app()
    rm("ns1105-app", "ns1105-edge")
    for n in (PUB, ORI):
        sh("docker", "network", "rm", n, check=False); sh("docker", "network", "create", n)
    d = tempfile.mkdtemp(prefix="ns1105-", dir=os.path.dirname(os.path.abspath(__file__)))
    out = {}
    try:
        app("ns1105-app", ORI, [("INSTANCE", "origin")])
        wait_http("ns1105-app")
        open(os.path.join(d, "nginx.conf"), "w", newline="\n").write(NGX)
        sh("docker", "run", "-d", "--name", "ns1105-edge", "--network", ORI, "-v", f"{vol(d)}/nginx.conf:/etc/nginx/nginx.conf:ro", NGINX)
        sh("docker", "network", "connect", PUB, "ns1105-edge")
        time.sleep(1.5)
        # jeden kontener klienta na całą sesję (szybciej niż docker run na każde żądanie)
        sh("docker", "run", "-d", "--name", "ns1105-cli", "--network", PUB, TOOLS, "sleep", "600")

        def get(path, *hdr):
            h = " ".join(f"-H '{x}'" for x in hdr)
            o = sh("docker", "exec", "ns1105-cli", "sh", "-c", f"curl -s -i {h} 'http://ns1105-edge{path}'", check=False)
            head, _, body = o.replace("\r", "").partition("\n\n")
            hd = {l.split(":", 1)[0].lower(): l.split(":", 1)[1].strip() for l in head.splitlines()[1:] if ":" in l}
            try:
                bj = json.loads(body)
            except ValueError:
                bj = body.strip()
            return dict(code=int(head.split()[1]), cache=hd.get("x-cache"), cc=hd.get("cache-control"), etag=hd.get("etag"), vary=hd.get("vary"), body=bj)

        def hits():
            return json.loads(sh("docker", "exec", "ns1105-edge", "curl", "-s", "http://ns1105-app:8080/origin-hits", check=False) or "{}").get("originHits")

        # nginx:alpine ma curl? jeśli nie — pomiar z kontenera narzędzi w sieci origin
        def hits2():
            return json.loads(sh("docker", "run", "--rm", "--network", ORI, TOOLS, "curl", "-s", "http://ns1105-app:8080/origin-hits"))["originHits"]
        h0 = hits2()
        out["asset"] = [get("/assets/app.3f9a1c.js") for _ in range(3)]
        out["asset_origin"] = hits2() - h0
        # katalog: s-maxage 6 s, max-age 2 s, ETag
        out["products"] = [get("/api/products") for _ in range(2)]
        sh("docker", "run", "--rm", "--network", ORI, TOOLS, "curl", "-s", "http://ns1105-app:8080/admin/bump")
        out["products_after_bump"] = get("/api/products")
        time.sleep(6.5)
        out["products_expired"] = [get("/api/products") for _ in range(2)]
        time.sleep(0.5)
        out["products_new"] = get("/api/products")
        # dane użytkownika
        out["me"] = [get("/api/me", "Authorization: Bearer alice"), get("/api/me", "Authorization: Bearer bob")]
        out["me_bad"] = [get("/api/me-bad", "Authorization: Bearer alice"), get("/api/me-bad", "Authorization: Bearer bob")]
        # Vary
        out["vary"] = [get("/api/greeting", "Accept-Language: pl-PL"), get("/api/greeting", "Accept-Language: en-US"), get("/api/greeting", "Accept-Language: pl-PL")]
        # HTML no-cache + rewalidacja w przeglądarce
        out["index"] = [get("/index.html"), get("/index.html")]
        out["index_304"] = get("/index.html", 'If-None-Match: "index-7"')
        # wyszukiwanie: klucz z query string, fragmentacja
        out["search"] = [get("/api/search?q=kawa"), get("/api/search?q=kawa"), get("/api/search?q=kawa&utm_source=newsletter"), get("/api/search?q=herbata")]
        # ochrona originu: klient z sieci publicznej
        out["origin_direct"] = sh("docker", "exec", "ns1105-cli", "sh", "-c", "curl -s -m 3 -o /dev/null -w '%{http_code}' http://ns1105-app:8080/api/products; echo \" rc=$?\"", check=False)
        # origin pada: stale-if-error
        get("/api/products")
        sh("docker", "stop", "-t", "1", "ns1105-app")
        time.sleep(7)
        out["down_products"] = get("/api/products")
        out["down_me"] = get("/api/me", "Authorization: Bearer alice")
        out["down_asset"] = get("/assets/app.3f9a1c.js")
        out["edge_log"] = sh("docker", "exec", "ns1105-edge", "cat", "/var/log/nginx/edge.log").splitlines()[-6:]
    finally:
        rm("ns1105-app", "ns1105-edge", "ns1105-cli")
        for n in (PUB, ORI):
            sh("docker", "network", "rm", n, check=False)
        shutil.rmtree(d, ignore_errors=True)
    c = lambda xs: [x["cache"] for x in xs]
    assert c(out["asset"]) == ["MISS", "HIT", "HIT"] and out["asset_origin"] == 1
    assert c(out["products"]) == ["MISS", "HIT"] and out["products_after_bump"]["body"]["data"] == "v1"
    assert out["products_new"]["body"]["data"] == "v2"
    assert [x["body"]["data"] for x in out["me"]] == ["alice", "bob"] and c(out["me"]) == ["MISS", "MISS"]
    assert [x["body"]["data"] for x in out["me_bad"]] == ["alice", "alice"] and c(out["me_bad"]) == ["MISS", "HIT"]
    assert [x["body"]["data"] for x in out["vary"]] == ["Dzień dobry", "Hello", "Dzień dobry"]
    assert c(out["search"]) == ["MISS", "HIT", "MISS", "MISS"]
    assert not out["origin_direct"].startswith("200")
    assert out["down_products"]["code"] == 200 and out["down_products"]["cache"] in ("STALE", "UPDATING") and out["down_me"]["code"] in (502, 504)
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps({k: (c(v) if isinstance(v, list) and v and isinstance(v[0], dict) else v) for k, v in out.items()}, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
