"""Lab 25/07: Kubernetes — logi audytowe API servera i wykrywanie w czasie działania (Falco: audyt + syscall).

k3s v1.35 z polityką audytu (audit-policy.yaml) zapisuje log do pliku i wysyła zdarzenia webhookiem do Falco 0.45.2
(wtyczka k8saudit 0.18.0 + reguły k8s_audit_rules, źródło syscall przez modern eBPF + własne reguły lab25.yaml).
Scenariusz ataku (jak w 25/06): pod uprzywilejowany z hostPath, exec do poda, odczyt tokenu konta usługi z cluster-admin,
użycie tokenu kubectl spoza poda (sekrety w całym klastrze), tylne drzwi przez ClusterRoleBinding do cluster-admin,
usunięcie poda. Wykrywanie z dwóch stron: alerty Falco (oba źródła) i zapytania do pliku logu audytu w Pythonie.
Uruchom (po source env.sh): python -I ns25_07_audit_lab.py [--json] [--keep-image]   (ok. 4 min, ok. 1,5 GB RAM)
"""
import json
import os
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
import urllib.request
from collections import Counter

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns25_07_audit_lab")
K3S, FALCO_IMG = "rancher/k3s:v1.35.0-k3s1", "falcosecurity/falco:0.45.2"
NET, KN, FN = "ns2507net", "ns2507k3s", "ns2507-falco"
PLUGINS = ["k8saudit-0.18.0-linux-x86_64.tar.gz", "json-0.7.4-linux-x86_64.tar.gz", "k8saudit-rules-0.18.0.tar.gz"]
BUSY = "docker.io/library/busybox:1.37"
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")


def sh(*a, inp=None, t=600):
    r = subprocess.run(list(a), capture_output=True, input=inp.encode() if isinstance(inp, str) else inp, timeout=t, env=ENV)
    return r.returncode, r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def k(*a, inp=None):
    return sh("docker", "exec", "-i", KN, "kubectl", *a, inp=inp)


def ktok(token, *a):
    return sh("docker", "exec", "-e", "KUBECONFIG=/nonexistent", KN, "kubectl", "--server=https://127.0.0.1:6443",
              "--insecure-skip-tls-verify", f"--token={token}", *a)


def falco_alerts():
    code, o, e = sh("docker", "logs", FN)
    out = []
    for line in (o + "\n" + e).splitlines():
        if line.startswith("{") and '"rule"' in line:
            try:
                out.append(json.loads(line))
            except ValueError:
                pass
    return out


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2507_", dir=base)
    out = {"obrazy": [K3S, FALCO_IMG]}
    try:
        for d in ["plugins", "rules", "k3s"]:
            os.makedirs(os.path.join(work, d))
        for p in PLUGINS:
            f = os.path.join(work, p)
            with urllib.request.urlopen(urllib.request.Request("https://download.falco.org/plugins/stable/" + p, headers={"User-Agent": "lab-client"}), timeout=300) as r, open(f, "wb") as o:
                shutil.copyfileobj(r, o)
            with tarfile.open(f) as tf:
                tf.extractall(os.path.join(work, "rules" if "rules" in p else "plugins"), filter="data")
            os.remove(f)
        shutil.copy(os.path.join(LAB, "lab25.yaml"), os.path.join(work, "rules"))
        for f in ["audit-policy.yaml", "webhook.yaml"]:
            shutil.copy(os.path.join(LAB, f), os.path.join(work, "k3s"))
        W = work.replace("\\", "/")
        L = LAB.replace("\\", "/")
        for n in [KN, FN]:
            sh("docker", "rm", "-f", "-v", n)
        sh("docker", "network", "rm", NET)
        sh("docker", "network", "create", NET)
        code, o, e = sh("docker", "run", "-d", "--name", FN, "--network", NET, "--privileged", "--memory", "512m",
                        "-v", "/var/run/docker.sock:/host/var/run/docker.sock", "-v", "/proc:/host/proc:ro", "-v", "/etc:/host/etc:ro",
                        "-v", f"{W}:/lab:ro", "-v", f"{L}/falco-lab.yaml:/etc/falco/config.d/zz-lab.yaml:ro", FALCO_IMG, "falco", "-o", "engine.kind=modern_ebpf", t=900)
        if code:
            raise RuntimeError("falco: " + e)
        code, o, e = sh("docker", "run", "-d", "--name", KN, "--network", NET, "--privileged", "--memory", "1200m", "--tmpfs", "/run", "--tmpfs", "/var/run",
                        "-v", f"{W}/k3s:/lab:ro", K3S, "server", "--disable", "traefik", "--disable", "metrics-server",
                        "--kube-apiserver-arg=audit-policy-file=/lab/audit-policy.yaml", "--kube-apiserver-arg=audit-log-path=/var/log/k8s-audit.log",
                        "--kube-apiserver-arg=audit-webhook-config-file=/lab/webhook.yaml", "--kube-apiserver-arg=audit-webhook-batch-max-wait=1s", t=900)
        if code:
            raise RuntimeError("k3s: " + e)
        for _ in range(120):
            if " Ready" in k("get", "nodes")[1]:
                break
            time.sleep(3)
        for _ in range(60):
            if k("get", "serviceaccount", "default", "-n", "default")[0] == 0:
                break
            time.sleep(2)
        out["falco_start"] = [l for l in sh("docker", "logs", FN)[2].splitlines() if "Loaded plugin" in l or "Enabled event sources" in l or "Opening" in l][:6]
        base_alerts = len(falco_alerts())
        # ---- scenariusz ----
        k("apply", "-f", "-", inp="""apiVersion: v1
kind: Namespace
metadata: {name: sklep}
---
apiVersion: v1
kind: ServiceAccount
metadata: {name: stary-operator, namespace: sklep}
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata: {name: stary-operator-admin}
roleRef: {apiGroup: rbac.authorization.k8s.io, kind: ClusterRole, name: cluster-admin}
subjects: [{kind: ServiceAccount, name: stary-operator, namespace: sklep}]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: {name: debug, namespace: sklep}
rules:
  - {apiGroups: [""], resources: [pods, pods/log], verbs: [get, list, watch, create, delete]}
  - {apiGroups: [""], resources: [pods/exec], verbs: [create, get]}
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: {name: anna-debug, namespace: sklep}
roleRef: {apiGroup: rbac.authorization.k8s.io, kind: Role, name: debug}
subjects: [{kind: User, name: dev-anna, apiGroup: rbac.authorization.k8s.io}]
---
apiVersion: v1
kind: Secret
metadata: {name: platnosci, namespace: sklep}
stringData: {api-key: fikcyjny-klucz-lab-2507}
""")
        time.sleep(5)
        t0 = time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime()) + ".000000Z"   # format jak w logu audytu (porównanie tekstowe)
        kroki = []
        code, o, e = k("apply", "--as=dev-anna", "-f", "-", inp=f"""apiVersion: v1
kind: Pod
metadata: {{name: debug-anna, namespace: sklep}}
spec:
  serviceAccountName: stary-operator
  containers:
    - name: c
      image: {BUSY}
      command: [sleep, "3600"]
      securityContext: {{privileged: true}}
      volumeMounts: [{{name: host, mountPath: /host}}]
  volumes: [{{name: host, hostPath: {{path: /}}}}]
""")
        kroki.append(("1. pod uprzywilejowany z hostPath / i kontem stary-operator (dev-anna)", code))
        for _ in range(90):
            if k("-n", "sklep", "get", "pod", "debug-anna", "-o", "jsonpath={.status.phase}")[1] == "Running":
                break
            time.sleep(2)
        code, o, e = k("exec", "--as=dev-anna", "-n", "sklep", "debug-anna", "--", "sh", "-c", "id; ls /host/etc | head -3")
        kroki.append(("2. exec: sh -c id (dev-anna)", code))
        code, tok, e = k("exec", "--as=dev-anna", "-n", "sklep", "debug-anna", "--", "cat", "/var/run/secrets/kubernetes.io/serviceaccount/token")
        kroki.append(("3. exec: cat token konta usługi", code))
        code, o, e = ktok(tok, "get", "secrets", "--all-namespaces")
        kroki.append(("4. token: get secrets --all-namespaces", code))
        code, o, e = ktok(tok, "create", "clusterrolebinding", "konserwacja", "--clusterrole=cluster-admin", "--user=serwis-zewnetrzny")
        kroki.append(("5. token: ClusterRoleBinding cluster-admin dla serwis-zewnetrzny", code))
        code, o, e = k("delete", "--as=dev-anna", "pod", "debug-anna", "-n", "sklep", "--wait=true")
        kroki.append(("6. usunięcie poda (dev-anna)", code))
        out["kroki"] = [{"krok": a, "kod": b} for a, b in kroki]
        time.sleep(12)
        al = falco_alerts()[base_alerts:]
        out["falco"] = {"alerty": len(al), "reguly": Counter(a["rule"] for a in al).most_common(),
                        "zrodla": Counter(a.get("source", "?") for a in al).most_common(),
                        "przyklady": {a["rule"]: a["output"][:260] for a in reversed(al)}}
        # ---- log audytu (plik) ----
        code, log, e = sh("docker", "exec", KN, "cat", "/var/log/k8s-audit.log")
        ev = [json.loads(l) for l in log.splitlines() if l.startswith("{")]
        out["audyt"] = {"zdarzen": len(ev), "poziomy": Counter(x["level"] for x in ev).most_common(),
                        "rozmiar_kB": round(len(log) / 1024)}
        po = [x for x in ev if x.get("requestReceivedTimestamp", "") >= t0]
        # przy podszywaniu się (--as) pole user to tożsamość uwierzytelniona, a skuteczna jest w impersonatedUser
        for x in po:
            x["kto"] = (x.get("impersonatedUser") or {}).get("username") or x["user"]["username"]
            x["przez"] = x["user"]["username"] if x.get("impersonatedUser") else ""
        out["podszywanie"] = sorted({(x["przez"], x["kto"]) for x in po if x["przez"]})
        q = {}
        q["Q1 pody z privileged/hostPath tworzone przez ludzi"] = [
            [x["kto"], x["przez"], x.get("objectRef", {}).get("name"), x["responseStatus"]["code"]] for x in po
            if x["verb"] == "create" and x.get("objectRef", {}).get("resource") == "pods" and not x.get("objectRef", {}).get("subresource")
            and not x["kto"].startswith("system:")
            and ("privileged" in json.dumps(x.get("requestObject", {})) or "hostPath" in json.dumps(x.get("requestObject", {})))]
        q["Q2 exec/attach do podów"] = [[x["kto"], x.get("objectRef", {}).get("name"), x["requestURI"].split("?")[1][:90] if "?" in x["requestURI"] else "", x["responseStatus"]["code"]]
                                        for x in po if x.get("objectRef", {}).get("subresource") in ("exec", "attach")]
        q["Q3 odczyt sekretów przez konta usług spoza kube-system"] = [[x["user"]["username"], x["verb"], x.get("objectRef", {}).get("namespace") or "(cały klaster)", x["sourceIPs"][0], x.get("userAgent", "")[:40], x["responseStatus"]["code"]]
                                                                       for x in po if x.get("objectRef", {}).get("resource") == "secrets"
                                                                       and x["user"]["username"].startswith("system:serviceaccount:") and ":kube-system:" not in x["user"]["username"]]
        q["Q4 zmiany RBAC (role i wiązania)"] = [[x["user"]["username"], x["verb"], x.get("objectRef", {}).get("resource"), x.get("objectRef", {}).get("name"),
                                                 ((x.get("requestObject") or {}).get("roleRef") or {}).get("name"), x["responseStatus"]["code"]]
                                                for x in po if x.get("objectRef", {}).get("apiGroup") == "rbac.authorization.k8s.io" and x["verb"] in ("create", "update", "patch", "delete")]
        q["Q5 użycie tokenu konta usługi przez kubectl"] = sorted({(x["user"]["username"], x.get("userAgent", "")[:30], x["sourceIPs"][0]) for x in po
                                                                   if x["user"]["username"].startswith("system:serviceaccount:sklep") and x.get("userAgent", "").startswith("kubectl")})
        q["Q5 użycie tokenu konta usługi przez kubectl"] = [list(t) for t in q["Q5 użycie tokenu konta usługi przez kubectl"]]
        secret_bodies = sum(1 for x in ev if x.get("objectRef", {}).get("resource") == "secrets" and ("requestObject" in x or "responseObject" in x))
        out["zapytania"] = q
        out["sekrety_z_trescia_w_logu"] = secret_bodies
        out["klucz_w_logu"] = "fikcyjny-klucz-lab-2507" in log
        pod_ip = None
        out["oś_czasu"] = [[x["requestReceivedTimestamp"][11:19], x["kto"].replace("system:serviceaccount:", "sa:"), x["verb"], (x.get("objectRef", {}).get("resource", "") + ("/" + x.get("objectRef", {}).get("subresource", "") if x.get("objectRef", {}).get("subresource") else "")), x.get("objectRef", {}).get("name", ""), x["responseStatus"]["code"]]
                           for x in po if x.get("objectRef") and (x["kto"] in ("dev-anna",) or x["kto"].startswith("system:serviceaccount:sklep"))
                           and x["verb"] in ("create", "delete", "get", "list") and x.get("objectRef", {}).get("resource") in ("pods", "secrets", "clusterrolebindings")
                           and not (x["verb"] == "get" and x.get("objectRef", {}).get("resource") == "pods" and not x.get("objectRef", {}).get("subresource"))][:20]
    finally:
        for n in [KN, FN]:
            sh("docker", "rm", "-f", "-v", n)
        sh("docker", "network", "rm", NET)
        if not keep:
            for img in [K3S, FALCO_IMG]:
                if img not in had:
                    sh("docker", "rmi", "-f", img)
        shutil.rmtree(work, ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
