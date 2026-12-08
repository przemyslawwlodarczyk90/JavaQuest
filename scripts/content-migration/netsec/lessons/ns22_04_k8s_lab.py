"""Lab 22/04: ta sama aplikacja Java w Kubernetes przed i po utwardzeniu oraz dwie bramki wejściowe: Pod Security i Kyverno.

Klaster k3s w jednym kontenerze, Kyverno z oficjalnego install.yaml. Sondy działają w podzie przez kubectl exec.
Uruchom: JAVA_HOME=… python -I ns22_04_k8s_lab.py [--json] [--keep-image]   (ok. 5 min, ok. 3 GB RAM)
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns22_04_k8s_lab")
NAME, IMG = "ns2204k3s", "rancher/k3s:v1.35.0-k3s1"
KYV = "https://github.com/kyverno/kyverno/releases/download/v1.20.0/install.yaml"


def dk(*a, inp=None, t=600):
    r = subprocess.run(["docker", *a], capture_output=True, input=inp, timeout=t)
    return (r.stdout + r.stderr).decode("utf-8", "replace").strip()


def k(*a, inp=None):
    return dk("exec", "-i", NAME, "kubectl", *a, inp=inp.encode() if isinstance(inp, str) else inp)


def f(name):
    return open(os.path.join(LAB, name), encoding="utf-8").read()


def wait(cond, n=100, s=3):
    for _ in range(n):
        if cond():
            return
        time.sleep(s)
    raise RuntimeError("limit czasu\n" + k("get", "pods", "-A") + k("get", "events", "-A", "--sort-by=.lastTimestamp")[-1500:])


PROBE = r"""echo uid=$(id -u)
echo caps=$(grep CapEff /proc/self/status | cut -f2)
(echo x > /opt/java/wstawka) 2>/dev/null && echo rootfs=1 || echo rootfs=0
T=/var/run/secrets/kubernetes.io/serviceaccount/token
[ -f $T ] && echo token=1 || echo token=0
A=https://kubernetes.default.svc/api/v1/namespaces/NS/secrets
wget -T 4 -qO- --no-check-certificate --header "Authorization: Bearer $(cat $T 2>/dev/null)" $A 2>/dev/null | grep -q haslo-bazy && echo sekrety=1 || echo sekrety=0
wget -T 4 -qO- http://baza.kadry.svc:8080/ 2>/dev/null | grep -q dane-kadr && echo kadry=1 || echo kadry=0
nslookup baza.kadry.svc.cluster.local >/dev/null 2>&1 && echo dns=1 || echo dns=0
"""


def probe(ns):
    o = k("-n", ns, "exec", "-i", "deploy/app", "--", "sh", "-s", inp=PROBE.replace("NS", ns))
    return dict(x.split("=") for x in o.splitlines() if "=" in x and " " not in x)


def pod(kind="Pod", image="docker.io/library/busybox:1.37", sec=None, podsec=None, limits=True, host=False):
    c = {"name": "c", "image": image, "command": ["sleep", "60"], "securityContext": {"allowPrivilegeEscalation": False, "capabilities": {"drop": ["ALL"]}, **(sec or {})}}
    if limits:
        c["resources"] = {"limits": {"memory": "32Mi"}}
    spec = {"containers": [c], "securityContext": {"runAsNonRoot": True, "runAsUser": 1000, "seccompProfile": {"type": "RuntimeDefault"}, **(podsec or {})}}
    if host:
        spec["volumes"] = [{"name": "h", "hostPath": {"path": "/"}}]
    if kind == "Pod":
        return {"apiVersion": "v1", "kind": "Pod", "metadata": {"name": "proba"}, "spec": spec}
    return {"apiVersion": "apps/v1", "kind": "Deployment", "metadata": {"name": "proba"}, "spec": {"selector": {"matchLabels": {"a": "p"}}, "template": {"metadata": {"labels": {"a": "p"}}, "spec": spec}}}


CASES = [("poprawny pod", {}), ("privileged", {"sec": {"privileged": True, "allowPrivilegeEscalation": True}}), ("hostPath /", {"host": True}),
         ("root (runAsUser 0)", {"podsec": {"runAsUser": 0, "runAsNonRoot": False}}), ("obraz :latest", {"image": "docker.io/library/busybox:latest"}),
         ("obcy rejestr", {"image": "ghcr.io/obcy/narzedzie:1.0"}), ("brak limitu pamieci", {"limits": False})]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = dk("images", "-q", IMG) != ""
    tmp = tempfile.mkdtemp()
    try:
        subprocess.run([os.path.join(os.environ["JAVA_HOME"], "bin", "javac"), "--release", "21", "-encoding", "UTF-8", "-d", tmp, os.path.join(LAB, "Web.java")], check=True)
        dk("rm", "-f", "-v", NAME)
        dk("run", "-d", "--privileged", "--name", NAME, "--tmpfs", "/run", "--tmpfs", "/var/run", IMG, "server", "--disable", "metrics-server,traefik")
        wait(lambda: " Ready" in k("get", "nodes"))
        for fn in os.listdir(tmp):
            dk("cp", os.path.join(tmp, fn), f"{NAME}:/{fn}")
        wait(lambda: not any(x in k("apply", "-f", "-", inp=f("app.yaml")) for x in ("rror", "orbidden")), 10)      # konto default powstaje chwilę po namespace
        for ns in ("stary", "sklep"):
            k("-n", ns, "create", "configmap", "code", *[f"--from-file=/{x}" for x in os.listdir(tmp)])
        k("create", "-f", KYV)
        wait(lambda: k("-n", "kyverno", "get", "deploy", "-o", "jsonpath={.items[*].status.readyReplicas}").split().count("1") == 4)
        wait(lambda: "created" in (o := k("apply", "-f", "-", inp=f("policies.yaml"))) or "unchanged" in o, 20)
        for ns, lab in (("tylko-pss", "pod-security.kubernetes.io/enforce=restricted"), ("tylko-kyverno", "kyverno=tak")):
            k("create", "ns", ns)
            k("label", "ns", ns, lab)
        latest = json.dumps(pod(**CASES[4][1]))
        wait(lambda: "denied" in k("-n", "tylko-kyverno", "apply", "--dry-run=server", "-f", "-", inp=latest), 40)
        hard = k("apply", "-f", "-", inp=f("hard.yaml"))
        wait(lambda: k("-n", "stary", "get", "deploy", "app", "-o", "jsonpath={.status.readyReplicas}") == "1" and k("-n", "sklep", "get", "deploy", "app", "-o", "jsonpath={.status.readyReplicas}") == "1")
        wait(lambda: "1/1" in k("-n", "kadry", "get", "pod", "baza"))
        time.sleep(8)
        out = {"k8s": k("version", "-o", "json"), "hard_apply": hard, "naive": probe("stary"), "hard": probe("sklep")}
        out["k8s"] = json.loads(out["k8s"])["serverVersion"]["gitVersion"]
        for key, ns in (("naive", "stary"), ("hard", "sklep")):
            out[key]["http"] = k("-n", "stary", "exec", "deploy/app", "--", "wget", "-T", "5", "-qO-", f"http://app.{ns}.svc:8080/")
        adm = []
        for name, kw in CASES:
            row = {"przypadek": name}
            for ns in ("tylko-pss", "tylko-kyverno"):
                o = k("-n", ns, "apply", "--dry-run=server", "-f", "-", inp=json.dumps(pod(**kw)))
                row[ns], row[ns + "_tekst"] = "created" in o and "denied" not in o and "orbidden" not in o, o[-260:]
            adm.append(row)
        out["adm"] = adm
        # Deployment: kto odrzuca i kiedy?
        out["deploy_pss"] = k("-n", "tylko-pss", "apply", "-f", "-", inp=json.dumps(pod("Deployment", sec={"privileged": True, "allowPrivilegeEscalation": True})))
        out["deploy_kyverno"] = k("-n", "tylko-kyverno", "apply", "-f", "-", inp=json.dumps(pod("Deployment", image="docker.io/library/busybox:latest")))
        time.sleep(6)
        out["deploy_pss_pods"] = k("-n", "tylko-pss", "get", "deploy", "proba", "-o", "jsonpath={.status.readyReplicas}/{.spec.replicas}")
        # etykieta na działającym namespace nie zatrzymuje istniejących podów
        out["label_old"] = k("label", "ns", "stary", "pod-security.kubernetes.io/enforce=restricted")
        out["old_running"] = k("-n", "stary", "get", "pods", "-l", "app=app", "-o", "jsonpath={.items[0].status.phase}")
        k("-n", "stary", "delete", "pod", "-l", "app=app")
        time.sleep(6)
        out["old_after_restart"] = len(k("-n", "stary", "get", "pods", "-l", "app=app", "-o", "name").split("pod/")) - 1
    finally:
        dk("rm", "-f", "-v", NAME)
        shutil.rmtree(tmp, ignore_errors=True)
        if not had and "--keep-image" not in sys.argv:
            dk("rmi", IMG)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
