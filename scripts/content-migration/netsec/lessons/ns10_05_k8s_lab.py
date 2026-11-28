"""Lab 10/05: model sieci Kubernetes na prawdziwym klastrze k3s (flannel, kube-proxy iptables, CoreDNS).

Deployment api (3 repliki, odpowiedź = nazwa poda) z readiness probe (plik /tmp/ready), Service ClusterIP i NodePort,
pod klienta. Wyniki: adresy podów (płaska sieć) i Service, EndpointSlice, rozkład żądań przez ClusterIP,
DNS (api.<ns>.svc.cluster.local, search, ndots), reguły kube-proxy (KUBE-SVC/KUBE-SEP z prawdopodobieństwami),
NodePort, zachowanie ruchu, gdy readiness jednego poda pada, kubectl debug (efemeryczny kontener).
Uruchom: python -I ns10_05_k8s_lab.py [--json]   (Docker; obraz rancher/k3s i netsec-ns09:2)
"""
import collections
import json
import os
import re
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns10_k3s import IMAGE, ensure_cluster, fresh_namespace, kubectl, node, wait_ready  # noqa: E402

NS = "lab1005"
MANIFEST = f"""
apiVersion: apps/v1
kind: Deployment
metadata: {{ name: api, namespace: {NS} }}
spec:
  replicas: 3
  selector: {{ matchLabels: {{ app: api }} }}
  template:
    metadata: {{ labels: {{ app: api }} }}
    spec:
      containers:
      - name: api
        image: {IMAGE}
        imagePullPolicy: Never
        command: ["sh", "-c", "touch /tmp/ready; python3 -c \\"import http.server,socket\\nclass H(http.server.BaseHTTPRequestHandler):\\n def do_GET(self):\\n  b=socket.gethostname().encode(); self.send_response(200); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)\\n def log_message(self,*a): pass\\nhttp.server.ThreadingHTTPServer(('0.0.0.0',8080),H).serve_forever()\\""]
        ports: [{{ containerPort: 8080, name: http }}]
        readinessProbe:
          exec: {{ command: ["test", "-f", "/tmp/ready"] }}
          periodSeconds: 2
          failureThreshold: 1
---
apiVersion: v1
kind: Service
metadata: {{ name: api, namespace: {NS} }}
spec:
  selector: {{ app: api }}
  ports: [{{ port: 80, targetPort: http }}]
---
apiVersion: v1
kind: Service
metadata: {{ name: api-np, namespace: {NS} }}
spec:
  type: NodePort
  selector: {{ app: api }}
  ports: [{{ port: 80, targetPort: http, nodePort: 30080 }}]
---
apiVersion: v1
kind: Pod
metadata: {{ name: client, namespace: {NS} }}
spec:
  containers:
  - name: c
    image: {IMAGE}
    imagePullPolicy: Never
    command: ["sleep", "3600"]
"""


def hits(n=60, target="http://api/"):
    out = kubectl("-n", NS, "exec", "client", "--", "sh", "-c", f"for i in $(seq {n}); do curl -s -m 2 {target}; echo; done")
    return collections.Counter(l.strip() for l in out.splitlines() if l.strip())


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_cluster()
    fresh_namespace(NS)
    out = {}
    kubectl("apply", "-f", "-", inp=MANIFEST)
    wait_ready(NS, "app=api", 3)
    for _ in range(60):
        if "Running" in kubectl("-n", NS, "get", "pod", "client", check=False):
            break
        time.sleep(2)
    pods = json.loads(kubectl("-n", NS, "get", "pods", "-l", "app=api", "-o", "json"))["items"]
    out["pods"] = sorted((p["metadata"]["name"], p["status"]["podIP"]) for p in pods)
    svc = json.loads(kubectl("-n", NS, "get", "svc", "api", "-o", "json"))
    out["cluster_ip"] = svc["spec"]["clusterIP"]
    es = json.loads(kubectl("-n", NS, "get", "endpointslices", "-l", "kubernetes.io/service-name=api", "-o", "json"))["items"][0]
    out["endpoints"] = sorted((e["addresses"][0], e["conditions"]["ready"]) for e in es["endpoints"])
    out["dist"] = dict(hits())
    out["resolv"] = kubectl("-n", NS, "exec", "client", "--", "cat", "/etc/resolv.conf").splitlines()
    out["dns_short"] = kubectl("-n", NS, "exec", "client", "--", "sh", "-c", "getent hosts api | awk '{print $1}'")
    out["dns_fqdn"] = kubectl("-n", NS, "exec", "client", "--", "sh", "-c", f"getent hosts api.{NS}.svc.cluster.local | awk '{{print $1}}'")
    out["dns_pod_dig"] = kubectl("-n", NS, "exec", "client", "--", "sh", "-c", f"dig +short +search api.{NS}.svc.cluster.local")
    nat = node("iptables-save -t nat")
    svc_chain = re.search(rf'-A KUBE-SERVICES -d {re.escape(out["cluster_ip"])}/32 .*-j (KUBE-SVC-\w+)', nat).group(1)
    out["svc_chain"] = svc_chain
    out["svc_rules"] = [re.sub(r"\s+", " ", l) for l in nat.splitlines() if l.startswith(f"-A {svc_chain} ") and "KUBE-SEP" in l]
    sep = re.search(r"-j (KUBE-SEP-\w+)", out["svc_rules"][0]).group(1)
    out["sep_dnat"] = [re.sub(r"\s+", " ", l) for l in nat.splitlines() if l.startswith(f"-A {sep} ") and "DNAT" in l]
    out["nodeport_rule"] = [re.sub(r"\s+", " ", l) for l in nat.splitlines() if "30080" in l][:2]
    node_ip = kubectl("get", "nodes", "-o", "jsonpath={.items[0].status.addresses[0].address}")
    out["node_ip"] = node_ip
    out["nodeport_hit"] = kubectl("-n", NS, "exec", "client", "--", "curl", "-s", "-m", "3", f"http://{node_ip}:30080/")
    out["pod_route"] = kubectl("-n", NS, "exec", "client", "--", "ip", "route").splitlines()
    out["node_routes"] = [l for l in node("ip route").splitlines() if "10.42" in l]
    # readiness: jeden pod przestaje być gotowy
    victim = out["pods"][0][0]
    kubectl("-n", NS, "exec", victim, "--", "rm", "-f", "/tmp/ready")
    time.sleep(6)
    es2 = json.loads(kubectl("-n", NS, "get", "endpointslices", "-l", "kubernetes.io/service-name=api", "-o", "json"))["items"][0]
    out["endpoints_after"] = sorted((e["addresses"][0], e["conditions"]["ready"]) for e in es2["endpoints"])
    out["victim"] = victim
    out["dist_after"] = dict(hits())
    out["svc_rules_after"] = len([l for l in node("iptables-save -t nat").splitlines() if l.startswith(f"-A {svc_chain} ") and "KUBE-SEP" in l])
    out["direct_victim"] = kubectl("-n", NS, "exec", "client", "--", "curl", "-s", "-m", "2", f"http://{out['pods'][0][1]}:8080/")
    # kubectl debug: efemeryczny kontener w podzie api
    target = out["pods"][1][0]
    kubectl("-n", NS, "debug", target, f"--image={IMAGE}", "--image-pull-policy=Never", "--target=api", "-c", "dbg", "--", "sh", "-c", "ss -tlnp; ip -br addr; sleep 2")
    time.sleep(6)
    out["debug"] = kubectl("-n", NS, "logs", target, "-c", "dbg", check=False).splitlines()
    kubectl("delete", "namespace", NS, "--wait=false")
    victim_ip = out["pods"][0][1]
    assert all(ip.startswith("10.42.") for _, ip in out["pods"]) and out["cluster_ip"].startswith("10.43.")
    assert len(out["dist"]) == 3 and sum(out["dist"].values()) == 60
    assert out["dns_short"] == out["cluster_ip"] and "ndots:5" in " ".join(out["resolv"])
    assert len(out["svc_rules"]) == 3 and "probability" in out["svc_rules"][0]
    assert out["nodeport_hit"].startswith("api-")
    assert (victim_ip, False) in out["endpoints_after"] and victim not in out["dist_after"] and out["svc_rules_after"] == 2
    assert out["direct_victim"] == victim
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
