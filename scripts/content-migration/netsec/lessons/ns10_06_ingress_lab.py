"""Lab 10/06: Ingress z TLS na prawdziwym klastrze k3s (kontroler Traefik).

Dwa serwisy (orders, users) zwracające ścieżkę, Host i nagłówki X-Forwarded-*; Secret TLS z certyfikatem z własnego CA;
Ingress dla shop.lab.test z pathType Prefix /orders i /users tylko na wejściu websecure (443).
Testy z poda klienta przez Service Traefika: routing po ścieżce, dopasowanie Prefix (/orders/123 vs /ordersX),
HTTP na 80 (brak trasy), certyfikat przy poprawnym i obcym SNI (domyślny certyfikat Traefika), nagłówki
przekazywane do aplikacji, kod 404 kontrolera, czas żądania przez Ingress vs bezpośrednio do Service.
Uruchom: python -I ns10_06_ingress_lab.py [--json]   (Docker; k3s z ns10_k3s.py)
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns10_k3s import IMAGE, ensure_cluster, fresh_namespace, kubectl, wait_ready  # noqa: E402

NS = "lab1006"
APP = ("import http.server,os,json\nclass H(http.server.BaseHTTPRequestHandler):\n def do_GET(self):\n"
       "  b=json.dumps({'svc':os.environ['SVC'],'path':self.path,'host':self.headers.get('Host'),'xff':self.headers.get('X-Forwarded-For'),"
       "'proto':self.headers.get('X-Forwarded-Proto'),'xfh':self.headers.get('X-Forwarded-Host'),'peer':self.client_address[0]}).encode()\n"
       "  self.send_response(200); self.send_header('Content-Type','application/json'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)\n"
       " def log_message(self,*a): pass\nhttp.server.ThreadingHTTPServer(('0.0.0.0',8080),H).serve_forever()")


def deploy(name):
    return f"""
apiVersion: apps/v1
kind: Deployment
metadata: {{ name: {name}, namespace: {NS} }}
spec:
  replicas: 1
  selector: {{ matchLabels: {{ app: {name} }} }}
  template:
    metadata: {{ labels: {{ app: {name} }} }}
    spec:
      containers:
      - name: app
        image: {IMAGE}
        imagePullPolicy: Never
        env: [{{ name: SVC, value: {name} }}]
        command: ["python3", "-c", {json.dumps(APP)}]
        ports: [{{ name: http, containerPort: 8080 }}]
        readinessProbe: {{ tcpSocket: {{ port: http }}, periodSeconds: 2 }}
---
apiVersion: v1
kind: Service
metadata: {{ name: {name}, namespace: {NS} }}
spec:
  selector: {{ app: {name} }}
  ports: [{{ name: http, port: 80, targetPort: http }}]
"""


INGRESS = f"""
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: {NS}
  annotations:
    traefik.ingress.kubernetes.io/router.entrypoints: websecure
    traefik.ingress.kubernetes.io/router.tls: "true"
spec:
  ingressClassName: traefik
  tls:
  - hosts: [shop.lab.test]
    secretName: shop-tls
  rules:
  - host: shop.lab.test
    http:
      paths:
      - {{ path: /orders, pathType: Prefix, backend: {{ service: {{ name: orders, port: {{ number: 80 }} }} }} }}
      - {{ path: /users,  pathType: Prefix, backend: {{ service: {{ name: users,  port: {{ number: 80 }} }} }} }}
---
apiVersion: v1
kind: Pod
metadata: {{ name: client, namespace: {NS} }}
spec:
  containers:
  - {{ name: c, image: {IMAGE}, imagePullPolicy: Never, command: ["sleep", "3600"] }}
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_cluster()
    fresh_namespace(NS)
    d = tempfile.mkdtemp(prefix="ns1006-")
    out = {}
    try:
        k = lambda *a: subprocess.run(list(a), capture_output=True, check=True, cwd=d)
        k("openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", "ca.key", "-out", "ca.pem", "-days", "3",
          "-subj", "/CN=Shop Lab CA", "-addext", "basicConstraints=critical,CA:TRUE", "-addext", "keyUsage=critical,keyCertSign")
        k("openssl", "req", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", "tls.key", "-out", "tls.csr", "-subj", "/CN=shop.lab.test")
        open(os.path.join(d, "ext"), "w").write("subjectAltName=DNS:shop.lab.test\nextendedKeyUsage=serverAuth\n")
        k("openssl", "x509", "-req", "-in", "tls.csr", "-CA", "ca.pem", "-CAkey", "ca.key", "-CAcreateserial", "-days", "2", "-extfile", "ext", "-out", "tls.crt")
        crt, key, ca = (open(os.path.join(d, f)).read() for f in ("tls.crt", "tls.key", "ca.pem"))
    finally:
        pass
    secret = {"apiVersion": "v1", "kind": "Secret", "type": "kubernetes.io/tls", "metadata": {"name": "shop-tls", "namespace": NS},
              "stringData": {"tls.crt": crt, "tls.key": key}}
    kubectl("apply", "-f", "-", inp=json.dumps(secret))
    kubectl("apply", "-f", "-", inp=deploy("orders") + "---" + deploy("users") + "---" + INGRESS)
    wait_ready(NS, "app in (orders,users)", 2)
    for _ in range(60):
        if "Running" in kubectl("-n", NS, "get", "pod", "client", check=False):
            break
        time.sleep(2)
    kubectl("-n", NS, "exec", "-i", "client", "--", "sh", "-c", "cat > /tmp/ca.pem", inp=ca)
    tip = kubectl("-n", "kube-system", "get", "svc", "traefik", "-o", "jsonpath={.spec.clusterIP}")
    R = f"--resolve shop.lab.test:443:{tip} --resolve shop.lab.test:80:{tip} --cacert /tmp/ca.pem"
    cx = lambda cmd: kubectl("-n", NS, "exec", "client", "--", "sh", "-c", cmd, check=False)
    curl = lambda url, extra="": cx(f"curl -s -m 5 {R} {extra} -w '\\n%{{http_code}}' {url}")
    for _ in range(30):
        if curl("https://shop.lab.test/orders/1").endswith("200"):
            break
        time.sleep(2)

    def j(url, extra=""):
        r = curl(url, extra).rsplit("\n", 1)
        body, code = (r[0], r[1]) if len(r) == 2 else ("", r[0])
        try:
            return dict(code=code, **json.loads(body))
        except Exception:
            return dict(code=code, body=body[:80])
    out["orders"] = j("https://shop.lab.test/orders/123?x=1")
    out["users"] = j("https://shop.lab.test/users")
    out["root"] = j("https://shop.lab.test/")
    out["prefix_miss"] = j("https://shop.lab.test/ordersX")
    out["http80"] = j("http://shop.lab.test/orders/1")
    out["client_ip"] = cx("hostname -i").split()[0]
    out["cert_ok"] = cx(f"echo | openssl s_client -connect {tip}:443 -servername shop.lab.test -CAfile /tmp/ca.pem 2>/dev/null | grep -E 'subject=|issuer=|Verify return code'").splitlines()
    out["cert_other"] = cx(f"echo | openssl s_client -connect {tip}:443 -servername inny.lab.test 2>/dev/null | grep -E 'subject=|issuer='").splitlines()
    t_ing = cx(f"curl -s -o /dev/null {R} -w '%{{time_total}}' https://shop.lab.test/orders/1")
    t_dir = cx("curl -s -o /dev/null -w '%{time_total}' http://orders/orders/1")
    out["t_ingress_ms"], out["t_direct_ms"] = round(float(t_ing) * 1000, 1), round(float(t_dir) * 1000, 1)
    out["ingress"] = kubectl("-n", NS, "get", "ingress", "shop", "-o", "wide").splitlines()
    out["traefik_ip"] = tip
    out["verbose"] = [l for l in cx(f"curl -sv -o /dev/null {R} https://shop.lab.test/users 2>&1").splitlines()
                      if re.match(r"^\* (SSL connection|ALPN|Server certificate|  subject|  issuer)|^< (HTTP|content-type)", l)][:8]
    kubectl("delete", "namespace", NS, "--wait=false")
    o = out
    assert o["orders"]["svc"] == "orders" and o["orders"]["path"] == "/orders/123?x=1" and o["users"]["svc"] == "users"
    assert o["root"]["code"] == "404" and o["http80"]["code"] == "404"
    # Traefik traktuje pathType Prefix jak prefiks napisu: /ordersX trafia do orders (specyfikacja K8s: dopasowanie po elementach ścieżki)
    assert o["prefix_miss"]["code"] == "200" and o["prefix_miss"]["svc"] == "orders"
    assert o["orders"]["proto"] == "https" and o["client_ip"] in (o["orders"]["xff"] or "")
    assert any("shop.lab.test" in l for l in o["cert_ok"]) and any("(ok)" in l for l in o["cert_ok"]) and any("TRAEFIK DEFAULT CERT" in l for l in o["cert_other"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
