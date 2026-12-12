"""Lab 25/06: Kubernetes — audyt RBAC, prawdziwa eskalacja przez tworzenie podów, tokeny kont usług, PSA i VAP.

k3s v1.35 w jednym kontenerze Dockera (bez Traefika i metrics-server, limit pamięci). Przestrzeń „sklep” z uprawnieniami
narosłymi przez lata (rbac.yaml): CI, monitoring z odczytem sekretów w całym klastrze, stary operator z cluster-admin,
deweloperka z prawem tworzenia podów i exec. Lab:
1) Pod Security Admission w trzech trybach (enforce=baseline, warn/audit=restricted): pod uprzywilejowany, pod „domyślny”, pod restricted.
2) Audyt: kubectl auth can-i dla 12 ryzykownych uprawnień × 5 podmiotów (autorytatywna odpowiedź API servera).
3) Eskalacja: dev-anna tworzy pod z kontem stary-operator, czyta jego token przez exec i tym tokenem czyta sekrety całego klastra.
4) Tokeny: powiązany (bound, z exp i podem) przestaje działać po usunięciu poda; stary token z Secret działa bez końca;
   kubectl create token z czasem i audience.
5) Poprawki (poprawki.yaml): ValidatingAdmissionPolicy (CEL) z listą dozwolonych kont usług, zawężone role, usunięty cluster-admin —
   ponowny audyt i ponowna próba eskalacji.
Uruchom: python -I ns25_06_rbac_lab.py [--json] [--keep-image]   (ok. 3 min, ok. 1 GB RAM)
"""
import base64
import json
import os
import subprocess
import sys
import time

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns25_06_rbac_lab")
NAME, IMG = "ns2506k3s", "rancher/k3s:v1.35.0-k3s1"
BUSY = "docker.io/library/busybox:1.37"
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")


def sh(*a, inp=None, t=600):
    r = subprocess.run(list(a), capture_output=True, input=inp.encode() if isinstance(inp, str) else inp, timeout=t, env=ENV)
    return r.returncode, r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def k(*a, inp=None, t=300):
    return sh("docker", "exec", "-i", NAME, "kubectl", *a, inp=inp, t=t)


def ktok(token, *a):
    """kubectl wyłącznie z tokenem (bez kubeconfig administratora)."""
    return sh("docker", "exec", "-e", "KUBECONFIG=/nonexistent", NAME, "kubectl", "--server=https://127.0.0.1:6443",
              "--insecure-skip-tls-verify", f"--token={token}", *a)


def jwt_claims(tok):
    p = tok.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4)))


SUBJECTS = {"ci-deployer": "system:serviceaccount:sklep:ci-deployer", "monitoring": "system:serviceaccount:sklep:monitoring",
            "stary-operator": "system:serviceaccount:sklep:stary-operator", "sklep-app": "system:serviceaccount:sklep:sklep-app", "dev-anna": "dev-anna"}
CHECKS = [("odczyt sekretów w sklep", ["get", "secrets", "-n", "sklep"]),
          ("lista sekretów w całym klastrze", ["list", "secrets", "--all-namespaces"]),
          ("sekrety kube-system", ["get", "secrets", "-n", "kube-system"]),
          ("tworzenie podów w sklep", ["create", "pods", "-n", "sklep"]),
          ("exec do podów", ["create", "pods", "--subresource=exec", "-n", "sklep"]),
          ("wdrażanie Deploymentów", ["create", "deployments.apps", "-n", "sklep"]),
          ("tokeny kont usług", ["create", "serviceaccounts", "--subresource=token", "-n", "sklep"]),
          ("wiązania ról w klastrze", ["create", "clusterrolebindings"]),
          ("escalate/bind ról", ["bind", "clusterroles"]),
          ("podszywanie się (impersonate)", ["impersonate", "users"]),
          ("proxy do kubeletów (nodes/proxy)", ["get", "nodes", "--subresource=proxy"]),
          ("wszystko (*)", ["*", "*"])]


def audit():
    res = {}
    for s, who in SUBJECTS.items():
        res[s] = {}
        for name, args in CHECKS:
            code, o, e = k("auth", "can-i", *args, f"--as={who}")
            res[s][name] = o.startswith("yes")
    return res


def pod_yaml(name, sa, automount=None, extra=""):
    am = f"\n  automountServiceAccountToken: {str(automount).lower()}" if automount is not None else ""
    return f"""apiVersion: v1
kind: Pod
metadata: {{name: {name}, namespace: sklep}}
spec:
  serviceAccountName: {sa}{am}
  containers:
    - name: c
      image: {BUSY}
      command: [sleep, "3600"]{extra}
"""


RESTRICTED_SC = """
      securityContext:
        runAsNonRoot: true
        runAsUser: 65532
        allowPrivilegeEscalation: false
        capabilities: {drop: [ALL]}
        seccompProfile: {type: RuntimeDefault}"""


def wait_running(name, t=180):
    for _ in range(t // 2):
        code, o, e = k("-n", "sklep", "get", "pod", name, "-o", "jsonpath={.status.phase}")
        if o == "Running":
            return True
        time.sleep(2)
    return False


def main():
    keep = "--keep-image" in sys.argv
    had = set(sh("docker", "images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    out = {"k3s": IMG}
    try:
        sh("docker", "rm", "-f", "-v", NAME)
        code, o, e = sh("docker", "run", "-d", "--privileged", "--name", NAME, "--memory", "1200m", "--tmpfs", "/run", "--tmpfs", "/var/run",
                        IMG, "server", "--disable", "traefik", "--disable", "metrics-server", t=900)
        if code:
            raise RuntimeError(e)
        for _ in range(120):
            if " Ready" in k("get", "nodes")[1]:
                break
            time.sleep(3)
        for _ in range(60):
            if k("get", "serviceaccount", "default", "-n", "default")[0] == 0:
                break
            time.sleep(2)
        out["wersja"] = k("version", "-o", "json")[1] and json.loads(k("version", "-o", "json")[1])["serverVersion"]["gitVersion"]
        code, o, e = k("apply", "-f", "-", inp=open(os.path.join(LAB, "rbac.yaml"), encoding="utf-8").read())
        if code:
            raise RuntimeError(e)
        # 1) PSA
        psa = {}
        for name, spec in [("uprzywilejowany", "\n      securityContext: {privileged: true}"), ("domyslny", ""), ("restricted", RESTRICTED_SC)]:
            code, o, e = k("apply", "-f", "-", inp=pod_yaml("psa-" + name, "default", None, spec))
            psa[name] = {"przyjety": code == 0, "komunikat": (e.replace("\n", " "))[:400]}
        out["psa"] = psa
        # 2) audyt
        out["audyt_przed"] = audit()
        # 3) eskalacja jako dev-anna
        esk = {}
        code, o, e = k("apply", "-f", "-", "--as=dev-anna", inp=pod_yaml("debug-anna", "stary-operator"))
        esk["utworzenie_poda"] = {"kod": code, "komunikat": (o + " " + e)[:200]}
        esk["pod_dziala"] = wait_running("debug-anna")
        code, tok, e = k("exec", "-n", "sklep", "debug-anna", "--as=dev-anna", "--", "cat", "/var/run/secrets/kubernetes.io/serviceaccount/token")
        esk["token_odczytany"] = code == 0 and tok.count(".") == 2
        if esk["token_odczytany"]:
            cl = jwt_claims(tok)
            esk["claims"] = {"sub": cl.get("sub"), "aud": cl.get("aud"), "zycie_s": cl.get("exp", 0) - cl.get("iat", 0),
                             "pod": cl.get("kubernetes.io", {}).get("pod", {}).get("name"), "node": cl.get("kubernetes.io", {}).get("node", {}).get("name")}
            code, o, e = ktok(tok, "get", "secrets", "--all-namespaces", "-o", "name")
            esk["sekrety_tokenem"] = len(o.splitlines()) if code == 0 else 0
            esk["sekret_platnosci"] = "secret/platnosci" in o
            code, o, e = ktok(tok, "auth", "can-i", "*", "*")
            esk["token_moze_wszystko"] = o.strip() == "yes"
            k("delete", "pod", "debug-anna", "-n", "sklep", "--wait=true")
            time.sleep(2)
            code, o, e = ktok(tok, "get", "namespaces")
            esk["po_usunieciu_poda"] = {"kod": code, "blad": (e or o)[:120]}
        out["eskalacja"] = esk
        # 4) tokeny
        tokeny = {}
        code, t1, e = k("create", "token", "sklep-app", "-n", "sklep", "--duration=10m", "--audience=sklep-api")
        c1 = jwt_claims(t1)
        tokeny["create_token"] = {"aud": c1.get("aud"), "zycie_s": c1["exp"] - c1["iat"], "sub": c1["sub"]}
        k("apply", "-f", "-", inp="""apiVersion: v1
kind: Secret
metadata:
  name: stary-operator-token
  namespace: sklep
  annotations: {kubernetes.io/service-account.name: stary-operator}
type: kubernetes.io/service-account-token
""")
        legacy = ""
        for _ in range(30):
            code, o, e = k("get", "secret", "stary-operator-token", "-n", "sklep", "-o", "jsonpath={.data.token}")
            if o:
                legacy = base64.b64decode(o).decode()
                break
            time.sleep(1)
        cl = jwt_claims(legacy)
        code, o, e = ktok(legacy, "get", "secrets", "-n", "kube-system", "-o", "name")
        tokeny["stary_token_z_secret"] = {"ma_exp": "exp" in cl, "dziala": code == 0, "sekrety_kube_system": len(o.splitlines()) if code == 0 else 0,
                                          "claims": sorted(cl.keys())}
        out["tokeny"] = tokeny
        # 5) poprawki
        k("delete", "clusterrolebinding", "stary-operator-admin")
        k("delete", "secret", "stary-operator-token", "-n", "sklep")
        k("delete", "pod", "psa-domyslny", "psa-restricted", "-n", "sklep", "--ignore-not-found", "--wait=true")
        code, o, e = k("apply", "-f", "-", inp=open(os.path.join(LAB, "poprawki.yaml"), encoding="utf-8").read())
        out["poprawki_kod"] = code
        out["poprawki_blad"] = e[:300] if code else ""
        time.sleep(3)
        out["audyt_po"] = audit()
        po = {}
        code, o, e = k("apply", "-f", "-", "--as=dev-anna", inp=pod_yaml("debug-anna2", "stary-operator"))
        po["dev_anna_tworzy_pod"] = {"kod": code, "komunikat": e[:220]}
        code, o, e = k("apply", "-f", "-", inp=pod_yaml("admin-pod", "stary-operator"))
        m = e[e.find("denied request"):] if "denied request" in e else e[-260:]
        po["admin_pod_z_stary_operator"] = {"kod": code, "komunikat": m[:260]}
        code, o, e = k("apply", "-f", "-", inp=pod_yaml("app-pod", "sklep-app", True, RESTRICTED_SC))
        po["sklep_app_z_automount"] = {"kod": code, "komunikat": (e[e.find("denied request"):] if "denied request" in e else e)[:260]}
        code, o, e = k("apply", "-f", "-", inp=pod_yaml("app-pod", "sklep-app", False, RESTRICTED_SC))
        po["sklep_app_poprawny"] = {"kod": code, "komunikat": (e or o)[:200]}
        po["sklep_app_dziala"] = wait_running("app-pod")
        code, o, e = k("exec", "-n", "sklep", "app-pod", "--", "ls", "/var/run/secrets/kubernetes.io/serviceaccount/")
        po["token_w_podzie_aplikacji"] = code == 0
        out["po_poprawkach"] = po
        out["zdarzenia_audytu_psa"] = k("get", "events", "-n", "sklep", "--field-selector", "reason=FailedCreate", "-o", "name")[1].count("\n")
    finally:
        sh("docker", "rm", "-f", "-v", NAME)   # -v: także anonimowe wolumeny kontenera k3s
        if not keep and IMG not in had:
            sh("docker", "rmi", "-f", IMG)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
