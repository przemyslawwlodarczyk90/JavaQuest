"""Build Lab 14/07: Ansible i sieć jako kod — scenariusz ns14_07_gitops_scenario.sh (Docker, debian:12).

Repozytorium ns14_07_gitops/repo (inventory, group_vars z VLAN/ACL, playbook z cisco.ios.ios_config, policy_check.py,
ci.sh) wdrażane na trzy urządzenia MiniIOS (ns14_05_auto/miniios.py) za sshd. Historia: commit A wdrożony (main),
gałąź z błędną zmianą odrzucona na etapie polityk, poprawiona gałąź: dry-run, scalenie, wdrożenie, weryfikacja
idempotencji; ręczna zmiana na r2 wykryta jako dryf i naprawiona. Hasło urządzeń w Ansible Vault, klucz z sekretu CI.
Lab usuwa obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_07_gitops_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.join(HERE, "ns14_07_gitops", "repo")
IMG = "debian:12"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    files = {"/opt/lab/miniios.py": os.path.join(HERE, "ns14_05_auto", "miniios.py")}
    for root, _, names in os.walk(REPO):
        for n in names:
            src = os.path.join(root, n)
            files["/work/repo/" + os.path.relpath(src, REPO).replace(os.sep, "/")] = src
    pre = b""
    for dst, src in files.items():
        data = open(src, "rb").read().replace(b"\r\n", b"\n")
        pre += b"mkdir -p " + os.path.dirname(dst).encode() + b"\nbase64 -d > " + dst.encode() + b" <<'B64EOF'\n" + base64.encodebytes(data) + b"B64EOF\n"
    body = open(os.path.join(HERE, "ns14_07_gitops_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    body = body.replace(b"set -e\n", b"set -e\n" + pre, 1)
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "sh", "-s"], input=body, capture_output=True, timeout=2400)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "VERSION" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-3000:] + r.stderr.decode(errors="replace")[-2000:])
    return out


def stages(txt):
    res = []
    for line in txt.splitlines():
        p = line.split("\t")
        if len(p) < 4:
            continue
        body = base64.b64decode(p[3]).decode("utf-8", "replace")
        st = dict(stage=p[1], rc=int(p[2]))
        if p[1] in ("check", "deploy", "verify"):
            try:
                j = json.loads(body[body.index("{"):])
            except (ValueError, json.JSONDecodeError):
                st["raw"] = body[-1500:]
                res.append(st); continue
            st["stats"] = {h: dict(changed=s["changed"], ok=s["ok"], failures=s["failures"], unreachable=s["unreachable"]) for h, s in j["stats"].items()}
            upd = {}
            for t in j["plays"][0]["tasks"]:
                for h, r in t["hosts"].items():
                    items = r.get("results", [r])
                    for it in items:
                        if it.get("changed") and it.get("updates"):
                            upd.setdefault(h, []).append(dict(task=t["task"]["name"], updates=it["updates"]))
            st["updates"] = upd
        elif p[1] == "policy":
            try:
                st["policy"] = json.loads(body)
            except json.JSONDecodeError:
                st["raw"] = body[-800:]
        else:
            st["raw"] = body[-600:]
        res.append(st)
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    res = {k.lower(): stages(S[k]) for k in S if k.startswith("CI_")}
    res.update(version=S["VERSION"].strip(), vault_head=S["VAULT_HEAD"].strip(), diff_b=S["DIFF_B"].strip(), diff_c=S["DIFF_C"].strip(), log_r2=S["LOG_R2"].strip(), acl_r1=S["ACL_R1"].strip(),
               acl_r2_drift=S["ACL_R2_DRIFT"].strip(), acl_r2_fixed=S["ACL_R2_FIXED"].strip(), vlan_r3=S["VLAN_R3"].strip(), gitlog=S["GITLOG"].strip())
    if os.environ.get("DEBUG"):
        print(json.dumps(res, ensure_ascii=False, indent=1)[:12000])
    g = lambda run, name: next(s for s in res[run] if s["stage"] == name)
    assert g("ci_a_main", "deploy")["rc"] == 0 and all(v["changed"] == 0 for v in g("ci_a_main", "verify")["stats"].values())
    assert g("ci_b_mr", "policy")["rc"] != 0 and not any(s["stage"] == "check" for s in res["ci_b_mr"])
    assert all(v["changed"] > 0 for v in g("ci_c_mr", "check")["stats"].values())
    assert all(v["changed"] == 0 for v in g("ci_c_main", "verify")["stats"].values())
    d = g("ci_drift", "check")["stats"]
    assert d["r2"]["changed"] > 0 and d["r1"]["changed"] == 0 and "permit ip any any" not in res["acl_r2_fixed"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    for k in ("ci_a_main", "ci_b_mr", "ci_c_mr", "ci_c_main", "ci_drift", "ci_fix"):
        print(k, [(s["stage"], s["rc"], s.get("stats")) for s in res[k]])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
