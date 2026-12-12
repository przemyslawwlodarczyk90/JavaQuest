"""Lab 24/09: skanowanie IaC i polityki jako kod — Checkov, OPA/Conftest na planie Terraform, Kyverno CLI.

Bez Dockera i bez chmury: Terraform robi tylko `plan` z fikcyjnymi poświadczeniami (provider AWS nie wywołuje API przy
tworzeniu nowych zasobów z flagami skip_*), plan trafia do JSON i jest sprawdzany Conftestem (Rego) i Checkovem.
Manifesty Kubernetes sprawdza Kyverno CLI (te same polityki co admission webhook) i Checkov.
Narzędzia pobierane do katalogu roboczego na D: i usuwane na końcu.
Uruchom (po source env.sh): python -I ns24_09_iac_lab.py [--json]
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns24_09_iac_lab")
TF_V, CONFTEST_V, KYVERNO_V, CHECKOV_V = "1.17.3", "0.71.1", "1.20.0", "3.4.14"


def run(cmd, cwd=None, env=None, t=1800):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, timeout=t, env=env or os.environ)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def fetch_zip(url, dest_dir, member):
    data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "lab-client"}), timeout=600).read()
    p = os.path.join(dest_dir, "dl.zip")
    open(p, "wb").write(data)
    zipfile.ZipFile(p).extract(member, dest_dir)
    os.remove(p)
    return os.path.join(dest_dir, member)


def checkov_json(o):
    o = o.strip()
    d = json.loads(o[o.index("[") if o.startswith("[") else o.index("{"):])
    d = d if isinstance(d, list) else [d]
    failed = [{"id": c["check_id"], "zasob": c["resource"], "nazwa": c["check_name"]} for x in d for c in x["results"]["failed_checks"]]
    skipped = [{"id": c["check_id"], "zasob": c["resource"], "uzasadnienie": (c.get("check_result") or {}).get("suppress_comment", "")}
               for x in d for c in x["results"].get("skipped_checks", [])]
    return {"passed": sum(x["summary"]["passed"] for x in d), "failed": len(failed), "skipped": sum(x["summary"].get("skipped", 0) for x in d),
            "nieudane": failed, "pominiete": skipped}


def main():
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2409_", dir=base)
    out = {"wersje": {"terraform": TF_V, "conftest": CONFTEST_V, "kyverno": KYVERNO_V, "checkov": CHECKOV_V}}
    try:
        tf = fetch_zip(f"https://releases.hashicorp.com/terraform/{TF_V}/terraform_{TF_V}_windows_amd64.zip", work, "terraform.exe")
        ct = fetch_zip(f"https://github.com/open-policy-agent/conftest/releases/download/v{CONFTEST_V}/conftest_{CONFTEST_V}_Windows_x86_64.zip", work, "conftest.exe")
        ky = fetch_zip(f"https://github.com/kyverno/kyverno/releases/download/v{KYVERNO_V}/kyverno-cli_v{KYVERNO_V}_windows_x86_64.zip", work, "kyverno.exe")
        py = os.path.join(work, "py")
        code, o, e = run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", py, f"checkov=={CHECKOV_V}"], t=1800)
        if code:
            raise RuntimeError("pip: " + e[-1500:])
        ck_env = {**os.environ, "PYTHONPATH": py, "PYTHONIOENCODING": "utf-8", "BC_SKIP_MAPPING": "TRUE", "LOG_LEVEL": "ERROR"}
        checkov = [sys.executable, "-c", "import sys;from checkov.main import Checkov;sys.exit(Checkov().run())"]
        tf_env = {**os.environ, "TF_PLUGIN_CACHE_DIR": os.path.join(work, "plugins"), "TF_IN_AUTOMATION": "1", "CHECKPOINT_DISABLE": "1",
                  # provider rozpakowuje się do TMP (ok. 170 MB na proces) — trzymaj to w katalogu roboczego labu
                  "TMP": work, "TEMP": work}
        os.makedirs(tf_env["TF_PLUGIN_CACHE_DIR"])
        pol = os.path.join(LAB, "polityki", "terraform")
        for v in ["podatny", "naprawiony"]:
            d = os.path.join(work, v)
            shutil.copytree(os.path.join(LAB, v), d)
            r = {}
            for step in (["init", "-input=false", "-no-color"], ["validate", "-no-color"], ["plan", "-input=false", "-no-color", "-out=plan.bin"]):
                code, o, e = run([tf, *step], cwd=d, env=tf_env)
                if code:
                    raise RuntimeError(f"terraform {step[0]} {v}: " + (o + e)[-2500:])
            m = re.search(r"Plan: (\d+) to add, (\d+) to change, (\d+) to destroy", o)
            r["plan"] = {"dodaj": int(m.group(1)), "zmien": int(m.group(2)), "usun": int(m.group(3))}
            code, o, e = run([tf, "show", "-json", "plan.bin"], cwd=d, env=tf_env)
            plan = json.loads(o)
            open(os.path.join(d, "plan.json"), "w", encoding="utf-8").write(o)
            r["zasoby_w_planie"] = len(plan["resource_changes"])
            # wartości po rozwinięciu zmiennych i bloku dynamic — tego nie ma w kodzie HCL
            sg = [x for x in plan["resource_changes"] if x["type"] == "aws_security_group" and x["name"] == "app"][0]["change"]["after"]
            r["sg_app_ingress"] = sorted([[i["from_port"], i["cidr_blocks"]] for i in (sg.get("ingress") or [])])
            r["haslo_w_planie"] = "Haslo-Lab-2409!" in o
            # Checkov: kod HCL i plan
            # bez --quiet: wtedy raport zawiera też listę pominięć (checkov:skip) z uzasadnieniami
            code, o, e = run([*checkov, "-d", d, "--framework", "terraform", "-o", "json", "--compact", "--skip-download"], cwd=d, env=ck_env)
            r["checkov_hcl"] = checkov_json(o)
            code, o, e = run([*checkov, "-f", os.path.join(d, "plan.json"), "--framework", "terraform_plan", "-o", "json", "--compact", "--quiet",
                              "--skip-download", "--repo-root-for-plan-enrichment", d], cwd=d, env=ck_env)
            r["checkov_plan"] = checkov_json(o)
            # Conftest (Rego) na planie
            code, o, e = run([ct, "test", os.path.join(d, "plan.json"), "-p", pol, "-o", "json", "--no-color"], env=tf_env)
            res = json.loads(o)
            r["conftest_kod"] = code
            r["conftest"] = sorted(f["msg"] for x in res for f in (x.get("failures") or []))
            # Conftest bezpośrednio na HCL (parser hcl2) — reguły napisane dla planu nic tu nie widzą
            code, o, e = run([ct, "test", os.path.join(d, "main.tf"), "-p", pol, "-o", "json", "--no-color"], env=tf_env)
            r["conftest_hcl_naruszenia"] = sum(len(x.get("failures") or []) for x in json.loads(o))
            out[v] = r
        # testy jednostkowe polityki
        code, o, e = run([ct, "verify", "-p", pol, "-o", "json", "--no-color", "--show-builtin-errors"], env=tf_env)
        ver = json.loads(o)
        out["conftest_verify"] = {"kod": code, "testy": sum(x.get("successes", 0) + len(x.get("failures") or []) for x in ver),
                                  "nieudane": sum(len(x.get("failures") or []) for x in ver)}
        # walidacja zmiennej: próba otwarcia SSH na świat w wersji naprawionej
        d = os.path.join(work, "naprawiony")
        code, o, e = run([tf, "plan", "-input=false", "-no-color", "-var", "admin_cidr=0.0.0.0/0"], cwd=d, env=tf_env)
        out["walidacja_zmiennej"] = {"kod": code, "komunikat": next((l.strip() for l in (o + e).splitlines() if "SSH nie" in l), "")}
        # Kyverno CLI i Checkov na manifestach K8s
        kpol = os.path.join(LAB, "polityki", "kyverno.yaml")
        for v in ["podatny", "naprawiony"]:
            man = os.path.join(LAB, "k8s", f"{v}.yaml")
            # wyjście: zmutowane zasoby (YAML), potem raport OpenReports w JSON w jednej linii
            code, o, e = run([ky, "apply", kpol, "--resource", man, "--remove-color", "--policy-report", "--output-format", "json"], env=tf_env)
            txt = o + e
            i = txt.find('{"kind":"ClusterReport"')
            if i < 0:
                raise RuntimeError("kyverno: " + txt[-1500:])
            rep = json.loads(txt[i:].splitlines()[0])
            results = rep.get("results") or []
            kv = {"kod": code, "podsumowanie": rep.get("summary"),
                  "fail": sorted({x["policy"] for x in results if x.get("result") == "fail"}),
                  "pass": sorted({x["policy"] for x in results if x.get("result") == "pass"}),
                  "skip": sorted({x["policy"] for x in results if x.get("result") == "skip"}),
                  "komunikaty": sorted({(x.get("message") or "")[:120] for x in results if x.get("result") == "fail"}),
                  "zmutowany_seccomp": "RuntimeDefault" in txt[:i] and v == "podatny"}
            code, o, e = run([*checkov, "-f", man, "--framework", "kubernetes", "-o", "json", "--compact", "--quiet", "--skip-download"], env=ck_env)
            out[f"k8s_{v}"] = {"kyverno": kv, "checkov": checkov_json(o)}
    finally:
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
