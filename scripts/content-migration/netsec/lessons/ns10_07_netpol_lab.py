"""Lab 10/07: NetworkPolicy na prawdziwym klastrze k3s (kontroler polityk kube-router wbudowany w k3s).

Namespace shop: frontend, api (:8080), db (:5432); namespace monitoring: prom; namespace other: intruz.
Fazy: (0) brak polityk — wszystko widzi wszystko; (1) default deny ingress+egress w shop — nawet DNS przestaje działać;
(2) allow DNS (egress do kube-dns), frontend → api:8080, api → db:5432, monitoring → api:8080 (namespaceSelector);
macierz połączeń TCP i DNS z podów testowych po każdej fazie; czas niepowodzenia (DROP → timeout).
Uruchom: python -I ns10_07_netpol_lab.py [--json]   (Docker; k3s z ns10_k3s.py)
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns10_k3s import IMAGE, ensure_cluster, fresh_namespace, kubectl  # noqa: E402

SRV = "import socket,sys\ns=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(('0.0.0.0',int(sys.argv[1])));s.listen(50)\nwhile True:\n c,_=s.accept();c.sendall(sys.argv[2].encode());c.close()"
PROBE = ("import socket,sys,time\nt=time.time()\ntry:\n ip=socket.gethostbyname(sys.argv[1])\nexcept Exception as e:\n print('DNSFAIL',round((time.time()-t)*1000));sys.exit()\n"
         "try:\n s=socket.create_connection((ip,int(sys.argv[2])),2);print('OK',s.recv(20).decode(),round((time.time()-t)*1000))\nexcept Exception as e:\n print('FAIL',type(e).__name__,round((time.time()-t)*1000))")


def pod(name, ns, labels, port=None):
    cmd = ["python3", "-c", SRV, str(port), name] if port else ["sleep", "3600"]
    return {"apiVersion": "v1", "kind": "Pod", "metadata": {"name": name, "namespace": ns, "labels": labels},
            "spec": {"containers": [{"name": "c", "image": IMAGE, "imagePullPolicy": "Never", "command": cmd}]}}


def svc(name, ns, port):
    return {"apiVersion": "v1", "kind": "Service", "metadata": {"name": name, "namespace": ns},
            "spec": {"selector": {"app": name}, "ports": [{"port": port, "targetPort": port}]}}


POLICIES = [
    {"apiVersion": "networking.k8s.io/v1", "kind": "NetworkPolicy", "metadata": {"name": "default-deny", "namespace": "shop"},
     "spec": {"podSelector": {}, "policyTypes": ["Ingress", "Egress"]}},
]
ALLOW = [
    {"apiVersion": "networking.k8s.io/v1", "kind": "NetworkPolicy", "metadata": {"name": "allow-dns", "namespace": "shop"},
     "spec": {"podSelector": {}, "policyTypes": ["Egress"], "egress": [{"to": [{"namespaceSelector": {"matchLabels": {"kubernetes.io/metadata.name": "kube-system"}},
                                                                             "podSelector": {"matchLabels": {"k8s-app": "kube-dns"}}}],
                                                                     "ports": [{"protocol": "UDP", "port": 53}, {"protocol": "TCP", "port": 53}]}]}},
    {"apiVersion": "networking.k8s.io/v1", "kind": "NetworkPolicy", "metadata": {"name": "frontend-egress", "namespace": "shop"},
     "spec": {"podSelector": {"matchLabels": {"app": "frontend"}}, "policyTypes": ["Egress"],
              "egress": [{"to": [{"podSelector": {"matchLabels": {"app": "api"}}}], "ports": [{"protocol": "TCP", "port": 8080}]}]}},
    {"apiVersion": "networking.k8s.io/v1", "kind": "NetworkPolicy", "metadata": {"name": "api-ingress", "namespace": "shop"},
     "spec": {"podSelector": {"matchLabels": {"app": "api"}}, "policyTypes": ["Ingress"],
              "ingress": [{"from": [{"podSelector": {"matchLabels": {"app": "frontend"}}},
                                    {"namespaceSelector": {"matchLabels": {"kubernetes.io/metadata.name": "monitoring"}}}],
                           "ports": [{"protocol": "TCP", "port": 8080}]}]}},
    {"apiVersion": "networking.k8s.io/v1", "kind": "NetworkPolicy", "metadata": {"name": "api-egress", "namespace": "shop"},
     "spec": {"podSelector": {"matchLabels": {"app": "api"}}, "policyTypes": ["Egress"],
              "egress": [{"to": [{"podSelector": {"matchLabels": {"app": "db"}}}], "ports": [{"protocol": "TCP", "port": 5432}]}]}},
    {"apiVersion": "networking.k8s.io/v1", "kind": "NetworkPolicy", "metadata": {"name": "db-ingress", "namespace": "shop"},
     "spec": {"podSelector": {"matchLabels": {"app": "db"}}, "policyTypes": ["Ingress"],
              "ingress": [{"from": [{"podSelector": {"matchLabels": {"app": "api"}}}], "ports": [{"protocol": "TCP", "port": 5432}]}]}},
]
TESTS = [("shop", "frontend", "api", 8080), ("shop", "frontend", "db", 5432), ("shop", "api", "db", 5432),
         ("shop", "db", "api", 8080), ("other", "intruz", "api.shop", 8080), ("monitoring", "prom", "api.shop", 8080),
         ("other", "intruz", "db.shop", 5432)]


def apply(objs):
    kubectl("apply", "-f", "-", inp=json.dumps({"apiVersion": "v1", "kind": "List", "items": objs}))


def matrix():
    res = {}
    for ns, src, dst, port in TESTS:
        o = kubectl("-n", ns, "exec", src, "--", "python3", "-c", PROBE, dst, str(port), check=False).splitlines()
        res[f"{src}->{dst}:{port}"] = o[-1] if o else "brak"
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ensure_cluster()
    for ns in ("shop", "monitoring", "other"):
        fresh_namespace(ns)
    apply([pod("frontend", "shop", {"app": "frontend"}), pod("api", "shop", {"app": "api"}, 8080), pod("db", "shop", {"app": "db"}, 5432),
           svc("api", "shop", 8080), svc("db", "shop", 5432), pod("prom", "monitoring", {"app": "prom"}), pod("intruz", "other", {"app": "intruz"})])
    for ns, name in (("shop", "frontend"), ("shop", "api"), ("shop", "db"), ("monitoring", "prom"), ("other", "intruz")):
        for _ in range(90):
            if "Running" in kubectl("-n", ns, "get", "pod", name, check=False):
                break
            time.sleep(2)
    time.sleep(3)
    out = {"phase0": matrix()}
    apply(POLICIES); time.sleep(8)
    out["phase1"] = matrix()
    apply(ALLOW); time.sleep(8)
    out["phase2"] = matrix()
    out["policies"] = kubectl("-n", "shop", "get", "networkpolicy").splitlines()
    out["describe_api"] = [l.rstrip() for l in kubectl("-n", "shop", "describe", "networkpolicy", "api-ingress").splitlines() if l.strip()][:22]
    for ns in ("shop", "monitoring", "other"):
        kubectl("delete", "namespace", ns, "--wait=false")
    p0, p1, p2 = out["phase0"], out["phase1"], out["phase2"]
    assert all(v.startswith("OK") for v in p0.values())
    assert all(not v.startswith("OK") for k, v in p1.items() if k.startswith(("frontend", "api", "db"))) and p1["frontend->api:8080"].startswith("DNSFAIL")
    assert not p1["intruz->api.shop:8080"].startswith("OK")
    exp = {"frontend->api:8080": "OK", "frontend->db:5432": "FAIL", "api->db:5432": "OK", "db->api:8080": "FAIL",
           "intruz->api.shop:8080": "FAIL", "prom->api.shop:8080": "OK", "intruz->db.shop:5432": "FAIL"}
    assert {k: v.split()[0] for k, v in p2.items()} == exp, p2
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
