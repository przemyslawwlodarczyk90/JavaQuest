"""Lab 11/01: forward proxy i reverse proxy — Spring Boot 3.4 za nginx z TLS i klient Java przez proxy CONNECT.

1. nginx (TLS) → Spring: server.forward-headers-strategy=none / framework / native (Tomcat RemoteIpValve):
   scheme, isSecure, link z ServletUriComponentsBuilder, remoteAddr, przekierowanie Location.
2. Podrabianie X-Forwarded-For: klient wysyła „X-Forwarded-For: 6.6.6.6”; nginx dopisuje ($proxy_add_x_forwarded_for)
   — co widzi aplikacja w strategii framework (pierwszy wpis) i native z zaufanym proxy (ostatni niezaufany);
   wariant nginx nadpisujący nagłówek ($remote_addr).
3. Forward proxy: prosty proxy HTTP CONNECT (Python) i klient Java (HttpClient z -Dhttps.proxyHost/-Dhttp.nonProxyHosts):
   proxy widzi tylko CONNECT host:port, TLS jest end-to-end.
Uruchom: python -I ns11_01_proxy_lab.py [--json]   (Docker; obrazy eclipse-temurin:21-jre, nginx:1.27-alpine, netsec-ns09:2)
"""
import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns11_env import JRE, NGINX, TOOLS, app, build_app, network, rm, sh, tools, vol, wait_http  # noqa: E402

NET = "ns1101"
NGX = """
events {{}}
http {{
  access_log /dev/stdout;
  server {{
    listen 443 ssl;
    server_name shop.lab.test;
    ssl_certificate /etc/nginx/tls/c.pem; ssl_certificate_key /etc/nginx/tls/k.pem;
    location / {{
      proxy_pass http://{up}:8080;
      proxy_set_header Host $host;
      proxy_set_header X-Forwarded-For {xff};
      proxy_set_header X-Forwarded-Proto $scheme;
      proxy_set_header X-Forwarded-Host $host;
      proxy_set_header X-Forwarded-Port 443;
    }}
  }}
}}
"""
CONNECT_PROXY = r'''
import socket, threading, sys
log = open("/tmp/proxy.log", "a", buffering=1)
def pipe(a, b):
    try:
        while True:
            d = a.recv(65536)
            if not d: break
            b.sendall(d)
    except OSError: pass
    finally:
        try: b.shutdown(socket.SHUT_WR)
        except OSError: pass
def handle(c):
    req = b""
    while b"\r\n\r\n" not in req:
        req += c.recv(4096)
    line = req.split(b"\r\n")[0].decode()
    log.write(line + "\n")
    method, target, _ = line.split()
    host, port = target.rsplit(":", 1)
    u = socket.create_connection((host, int(port)))
    c.sendall(b"HTTP/1.1 200 Connection established\r\n\r\n")
    threading.Thread(target=pipe, args=(c, u), daemon=True).start(); pipe(u, c)
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); s.bind(("0.0.0.0", 3128)); s.listen(20)
while True:
    c, _ = s.accept(); threading.Thread(target=handle, args=(c,), daemon=True).start()
'''
JCLIENT = r'''
import java.net.URI;
import java.net.http.*;
public class Via {
  public static void main(String[] a) throws Exception {
    var http = HttpClient.newBuilder().proxy(java.net.ProxySelector.getDefault()).build();
    for (String u : a) {
      try {
        var r = http.send(HttpRequest.newBuilder(URI.create(u)).build(), HttpResponse.BodyHandlers.ofString());
        System.out.println("OK " + u + " " + r.statusCode() + " " + r.body().replace('\n', ' '));
      } catch (Exception e) { System.out.println("FAIL " + u + " " + e); }
    }
  }
}
'''
CURL = "curl -sk --resolve shop.lab.test:443:{ip} https://shop.lab.test{path} {extra}"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    build_app()
    names = ["ns1101-none", "ns1101-fw", "ns1101-native", "ns1101-wide", "ns1101-ngx", "ns1101-proxy", "ns1101-ext"]
    rm(*names); network(NET, "10.111.0.0/24")
    d = tempfile.mkdtemp(prefix="ns1101-", dir=os.path.dirname(os.path.abspath(__file__)))
    out = {}
    try:
        subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", os.path.join(d, "k.pem"),
                        "-out", os.path.join(d, "c.pem"), "-days", "2", "-subj", "/CN=shop.lab.test", "-addext", "subjectAltName=DNS:shop.lab.test"],
                       check=True, capture_output=True)
        app("ns1101-none", NET, [("INSTANCE", "none"), ("SERVER_FORWARD_HEADERS_STRATEGY", "none")])
        app("ns1101-fw", NET, [("INSTANCE", "framework"), ("SERVER_FORWARD_HEADERS_STRATEGY", "framework")])
        app("ns1101-native", NET, [("INSTANCE", "native"), ("SERVER_FORWARD_HEADERS_STRATEGY", "native"),
                                   ("SERVER_TOMCAT_REMOTEIP_INTERNAL_PROXIES", r"10\.111\.0\.100")])
        app("ns1101-wide", NET, [("INSTANCE", "native-szeroki"), ("SERVER_FORWARD_HEADERS_STRATEGY", "native"),
                                 ("SERVER_TOMCAT_REMOTEIP_INTERNAL_PROXIES", r"10\.111\.0\.\d{1,3}")])
        for n in ("ns1101-none", "ns1101-fw", "ns1101-native", "ns1101-wide"):
            wait_http(n)

        def nginx(up, xff):
            rm("ns1101-ngx")
            open(os.path.join(d, "nginx.conf"), "w", newline="\n").write(NGX.format(up=up, xff=xff))
            sh("docker", "run", "-d", "--name", "ns1101-ngx", "--network", NET, "--ip", "10.111.0.100", "-v", f"{vol(d)}/nginx.conf:/etc/nginx/nginx.conf:ro",
               "-v", f"{vol(d)}:/etc/nginx/tls:ro", NGINX)
            time.sleep(1.5)

        def who(extra=""):
            o = tools(NET, CURL.format(ip="10.111.0.100", path="/whoami", extra=extra), extra=("--ip", "10.111.0.50"))
            return json.loads(o)

        def loc():
            o = tools(NET, CURL.format(ip="10.111.0.100", path="/login-redirect", extra="-o /dev/null -w '%{redirect_url}'"), extra=("--ip", "10.111.0.50"))
            return o
        for strat in ("none", "fw", "native", "wide"):
            nginx(f"ns1101-{strat}", "$proxy_add_x_forwarded_for")
            out[strat] = who()
            out[strat + "_location"] = loc()
            out[strat + "_spoof"] = who("-H 'X-Forwarded-For: 6.6.6.6'")
        nginx("ns1101-fw", "$remote_addr")
        out["fw_spoof_overwrite"] = who("-H 'X-Forwarded-For: 6.6.6.6'")
        out["nginx_log"] = [l for l in sh("docker", "logs", "ns1101-ngx", check=False).splitlines() if "whoami" in l][-1:]
        # forward proxy CONNECT + klient Java
        sh("docker", "run", "-d", "--name", "ns1101-proxy", "--network", NET, "--network-alias", "proxy", TOOLS, "python3", "-c", CONNECT_PROXY)
        rm("ns1101-ext")
        sh("docker", "run", "-d", "--name", "ns1101-ext", "--network", NET, "--network-alias", "partner.lab.test", "-v", f"{vol(d)}:/tls:ro", TOOLS, "sh", "-c",
           "cd /tmp && python3 -c \"import http.server,ssl;s=http.server.HTTPServer(('0.0.0.0',443),type('H',(http.server.BaseHTTPRequestHandler,),{'do_GET':lambda self:(self.send_response(200),self.send_header('Content-Length','10'),self.end_headers(),self.wfile.write(b'partner-ok')),'log_message':lambda *a:None}));c=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);c.load_cert_chain('/tls/pc.pem','/tls/pk.pem');s.socket=c.wrap_socket(s.socket,server_side=True);s.serve_forever()\"")
        subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", os.path.join(d, "pk.pem"),
                        "-out", os.path.join(d, "pc.pem"), "-days", "2", "-subj", "/CN=partner.lab.test", "-addext", "subjectAltName=DNS:partner.lab.test"],
                       check=True, capture_output=True)
        rm("ns1101-ext")
        sh("docker", "run", "-d", "--name", "ns1101-ext", "--network", NET, "--network-alias", "partner.lab.test", "-v", f"{vol(d)}:/tls:ro", TOOLS, "sh", "-c",
           "cd /tmp && python3 -c \"import http.server,ssl;s=http.server.HTTPServer(('0.0.0.0',443),type('H',(http.server.BaseHTTPRequestHandler,),{'do_GET':lambda self:(self.send_response(200),self.send_header('Content-Length','10'),self.end_headers(),self.wfile.write(b'partner-ok')),'log_message':lambda *a:None}));c=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);c.load_cert_chain('/tls/pc.pem','/tls/pk.pem');s.socket=c.wrap_socket(s.socket,server_side=True);s.serve_forever()\"")
        time.sleep(2)
        src = base64.b64encode(JCLIENT.encode()).decode()
        script = (f"cd /tmp && echo {src} | base64 -d > Via.java && keytool -importcert -noprompt -alias p -file /tls/pc.pem -keystore ts.p12 -storepass changeit -storetype PKCS12 >/dev/null 2>&1 && "
                  "java -Djavax.net.ssl.trustStore=ts.p12 -Djavax.net.ssl.trustStorePassword=changeit -Dhttps.proxyHost=proxy -Dhttps.proxyPort=3128 "
                  "-Dhttp.nonProxyHosts='ns1101-*|localhost' Via.java https://partner.lab.test/ http://ns1101-fw:8080/whoami")
        jout = sh("docker", "run", "--rm", "--network", NET, "-v", f"{vol(d)}:/tls:ro", "eclipse-temurin:25-jdk-alpine", "sh", "-c", script, check=False, timeout=200)
        out["java_via_proxy"] = [l for l in jout.splitlines() if l.startswith(("OK", "FAIL"))]
        out["proxy_log"] = sh("docker", "exec", "ns1101-proxy", "cat", "/tmp/proxy.log", check=False).splitlines()
    finally:
        rm(*names); sh("docker", "network", "rm", NET, check=False)
        shutil.rmtree(d, ignore_errors=True)
    n, f, v = out["none"], out["fw"], out["native"]
    assert n["scheme"] == "http" and n["link"].startswith("http://") and n["remoteAddr"] == "10.111.0.100"
    assert f["scheme"] == "https" and f["link"].startswith("https://shop.lab.test") and f["remoteAddr"] == "10.111.0.50"
    assert v["scheme"] == "https" and v["remoteAddr"] == "10.111.0.50" and v["secure"] is True
    assert out["none_location"].startswith("http://") and out["fw_location"].startswith("https://")
    assert out["fw_spoof"]["remoteAddr"] == "6.6.6.6" and out["native_spoof"]["remoteAddr"] == "10.111.0.50" and out["wide_spoof"]["remoteAddr"] == "6.6.6.6" and out["fw_spoof_overwrite"]["remoteAddr"] == "10.111.0.50"
    assert any("partner-ok" in l for l in out["java_via_proxy"]) and out["proxy_log"] == ["CONNECT partner.lab.test:443 HTTP/1.1"]
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
