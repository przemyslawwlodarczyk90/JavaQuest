"""Build Lab 14/05: automatyzacja sieci w Pythonie i Javie — scenariusz ns14_05_auto_scenario.sh (Docker, debian:12).

Trzy urządzenia MiniIOS (emulator CLI w stylu IOS, ns14_05_auto/miniios.py) za prawdziwym sshd w osobnych przestrzeniach
sieciowych i czwarte w inwentarzu, którego już nie ma. Host automatyzacji: Netmiko 4.5 (zbieranie show version i show ip
interface brief szeregowo i równolegle, błędne hasło), porównanie ze stanem zamierzonym (intended.yaml), szablon Jinja2,
dry-run, wdrożenie z write memory, drugie wdrożenie bez zmian (idempotencja). Java 17 + JSch 0.2.21 z weryfikacją
klucza hosta zbiera te same fakty. Lab usuwa obraz debian:12, jeśli go pobrał (--keep-image zostawia).
Uruchom: python -I ns14_05_auto_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ["miniios.py", "auto.py", "device.j2", "inventory.yaml", "intended.yaml", "ShowVersion.java"]
IMG = "debian:12"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    pre = b"mkdir -p /opt/lab\n"
    for f in FILES:
        data = open(os.path.join(HERE, "ns14_05_auto", f), "rb").read().replace(b"\r\n", b"\n")
        pre += b"base64 -d > /opt/lab/" + f.encode() + b" <<'B64EOF'\n" + base64.encodebytes(data) + b"B64EOF\n"
    body = open(os.path.join(HERE, "ns14_05_auto_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
    body = body.replace(b"set -e\n", b"set -e\n" + pre, 1)
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "--privileged", IMG, "sh", "-s"], input=body, capture_output=True, timeout=1500)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = {}
    for line in r.stdout.decode("utf-8", "replace").splitlines():
        if "\t" in line:
            k, v = line.split("\t", 1)
            out[k] = base64.b64decode(v).decode("utf-8", "replace")
    if "JAVA" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-3000:] + r.stderr.decode(errors="replace")[-1500:])
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    try:
        A = json.loads(S["AUTO"])
        J = json.loads(S["JAVA"])
    except json.JSONDecodeError:
        print(S["AUTO"][-3000:], S["JAVA"][-2000:])
        raise
    for d in A["collect"]["devices"]:
        d.pop("raw_brief", None) if d["name"] != "r3" else None
    res = dict(auto=A, java=J, jsch_sha256=S["JSCH_SHA256"].strip(), known_hosts=S["KNOWN_HOSTS"].strip(),
               log_r2=S["LOG_R2"].strip(), run_r3=json.loads(S["RUN_R3"]))
    dev = {d["name"]: d for d in A["collect"]["devices"]}
    assert dev["r4"]["ok"] is False and dev["r4"]["error"] == "timeout" and dev["r1"]["ok"] and dev["r3"]["version"] == "16.12.4"
    assert A["bad_password"] == "NetmikoAuthenticationException"
    dr = {d["name"]: d for d in A["dry_run"]}
    assert dr["r1"]["commands"] == [] and dr["r2"]["commands"] and dr["r3"]["commands"]
    assert all(d["remaining"] == [] and d["startup_equals_running"] for d in A["apply1"] if d["applied"])
    assert all(d["commands"] == [] for d in A["apply2"]) and A["collect"]["parallel_s"] < A["collect"]["sequential_s"]
    assert [d["ok"] for d in J["devices"]] == [True, True, True] and J["bad_password"]["ok"] is False
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print("collect", A["collect"]["sequential_s"], A["collect"]["parallel_s"], [(d["name"], d.get("version"), d.get("error"), d["seconds"]) for d in A["collect"]["devices"]])
    for d in A["dry_run"]:
        print("dry-run", d["name"], d["drift"], d["commands"])
    print("apply2", [(d["name"], len(d["commands"])) for d in A["apply2"]])
    print("java", J)
    print(A["rendered_r1"])
    print("RESULT: OK")


if __name__ == "__main__":
    main()
