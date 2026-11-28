"""Wspólny klaster laboratoriów Kubernetes (_ns_10/05–07): k3s w kontenerze Dockera (rancher/k3s, flannel,
kube-proxy w trybie iptables, CoreDNS, Traefik, kontroler NetworkPolicy). Obraz netsec-ns09:2 importowany do containerd
klastra (imagePullPolicy: Never). kubectl wywoływany przez docker exec — host nie dostaje kubeconfig.
"""
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ns09_docker import IMAGE, ensure_image  # noqa: E402

NAME, K3S = "ns10k3s", "rancher/k3s:v1.33.5-k3s1"
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")


def sh(*a, check=True, timeout=300, inp=None):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout, input=inp, env=ENV)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:12]) + "\n" + o[-2000:])
    return o.strip()


def kubectl(*args, inp=None, check=True, timeout=300):
    return sh("docker", "exec", "-i", NAME, "kubectl", *args, inp=inp.encode() if isinstance(inp, str) else inp, check=check, timeout=timeout)


def node(cmd, check=False):
    return sh("docker", "exec", NAME, "sh", "-c", cmd, check=check)


def ensure_cluster():
    ensure_image()
    running = sh("docker", "inspect", "-f", "{{.State.Running}}", NAME, check=False)
    if running != "true":
        sh("docker", "rm", "-f", NAME, check=False)
        sh("docker", "run", "-d", "--privileged", "--name", NAME, "--tmpfs", "/run", "--tmpfs", "/var/run", K3S, "server", "--disable", "metrics-server")
    for _ in range(100):
        if " Ready" in kubectl("get", "nodes", check=False):
            break
        time.sleep(3)
    for _ in range(100):
        if "Running" in kubectl("-n", "kube-system", "get", "pods", "-l", "k8s-app=kube-dns", check=False):
            break
        time.sleep(3)
    if IMAGE.split(":")[0] not in node("ctr -n k8s.io images ls -q"):
        save = subprocess.run(["docker", "save", IMAGE], capture_output=True, check=True).stdout
        sh("docker", "exec", "-i", NAME, "ctr", "-n", "k8s.io", "images", "import", "-", inp=save, timeout=600)


def fresh_namespace(ns):
    kubectl("delete", "namespace", ns, "--ignore-not-found", "--wait=true", timeout=300)
    kubectl("create", "namespace", ns)


def wait_ready(ns, selector, n, timeout=240):
    t0 = time.time()
    while time.time() - t0 < timeout:
        out = kubectl("-n", ns, "get", "pods", "-l", selector, "-o", "jsonpath={range .items[*]}{.status.containerStatuses[0].ready}{' '}{end}", check=False)
        if out.split().count("true") >= n:
            return round(time.time() - t0, 1)
        time.sleep(2)
    raise RuntimeError("pody niegotowe: " + kubectl("-n", ns, "get", "pods", "-o", "wide", check=False))


def remove_cluster():
    sh("docker", "rm", "-f", NAME, check=False)
