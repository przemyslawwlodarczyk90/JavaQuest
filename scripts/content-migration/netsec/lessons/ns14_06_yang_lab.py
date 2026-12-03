"""Guided Lab 14/06: NETCONF, RESTCONF i YANG — scenariusz ns14_06_yang_scenario.sh (Docker, obraz sysrepo/sysrepo-netopeer2).

NETCONF (ncclient → Netopeer2 2.1.49/sysrepo): capabilities, NACM (zapis zabroniony, potem reguła dla grupy netops),
błąd typu YANG przy edit-config, brak węzła obowiązkowego wykryty przez validate, lock candidate i lock-denied z innej
sesji, commit, confirmed-commit bez potwierdzenia (automatyczne wycofanie po 5 s) i z potwierdzeniem, powiadomienia
netconf-config-change. RESTCONF: brama RFC 8040 przez HTTPS (curl: GET, PATCH, PUT, DELETE, 400/401/404) i klient
Java HttpClient. Lab usuwa obraz, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_06_yang_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ["ncdemo.py", "restconf_gw.py", "RestconfClient.java"]
IMG = "sysrepo/sysrepo-netopeer2:latest"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    pre = b"mkdir -p /opt/lab\n"
    for f in FILES:
        data = open(os.path.join(HERE, "ns14_06_yang", f), "rb").read().replace(b"\r\n", b"\n")
        pre += b"base64 -d > /opt/lab/" + f.encode() + b" <<'B64EOF'\n" + base64.encodebytes(data) + b"B64EOF\n"
    body = open(os.path.join(HERE, "ns14_06_yang_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    body = body.replace(b"set -e\n", b"set -e\n" + pre, 1)
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", IMG, "bash", "-s"], input=body, capture_output=True, timeout=1500)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "VERSION" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-3000:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def http(txt):
    body, _, code = txt.rpartition("\n")
    try:
        body = json.loads(body) if body.strip() else None
    except json.JSONDecodeError:
        pass
    return dict(code=int(code), body=body)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    if os.environ.get("DEBUG"):
        for k, v in S.items():
            print("==", k); print(v[:1500])
    last = lambda s: json.loads([l for l in s.splitlines() if l.startswith("{")][-1])
    N1, N2 = last(S["NC1"]), last(S["NC2"])
    res = dict(version=S["VERSION"].strip(), modules=S["MODULES"].strip(), tree=S["TREE"].strip(), known=S["KNOWN"].strip(),
               nc1=N1, nc2=N2, nacm=S["NACM"].strip(), hostmeta=S["RC_HOSTMETA"].strip(),
               rc={k[3:].lower(): http(S[k]) for k in S if k.startswith("RC_") and k not in ("RC_HOSTMETA", "RC_NOAUTH", "RC_TLS")},
               rc_noauth=int(S["RC_NOAUTH"]), rc_tls=S["RC_TLS"].strip(), java=json.loads(S["JAVA"]), final=http(S["FINAL"]))
    notes = []
    for x in N2.pop("notifications"):
        kind = re.search(r"</eventTime><([\w-]+)", x["xml"]).group(1)
        edits = re.findall(r"<target[^>]*>([^<]+)</target><operation>(\w+)</operation>", x["xml"])
        notes.append(dict(t=x["t"], kind=kind, edits=len(edits), first=(edits[0][0].replace("if:", ""), edits[0][1]) if edits else None))
    N2["notes"] = notes
    assert N1["nacm_denied"]["tag"] == "access-denied"
    assert "range" in N2["type_error"]["message"] and "Mandatory" in N2["validate_error"]["message"] and "locked" in N2["lock_denied"]["message"]
    assert [n["kind"] for n in notes].count("netconf-config-change") >= 4
    assert "TEST" in N2["confirmed_during"] and "TEST" not in N2["confirmed_after"] and "pietro 2" in N2["confirmed_ok"]
    rc = res["rc"]
    assert rc["list"]["code"] == 200 and rc["patch"]["code"] == 204 and rc["put_bad"]["code"] == 400 and rc["put_ok"]["code"] == 204
    assert rc["get_missing"]["code"] == 404 and res["rc_noauth"] == 401 and res["java"]["patch"] == 204 and res["java"]["bad_auth"] == 401
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1)[:6000])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
