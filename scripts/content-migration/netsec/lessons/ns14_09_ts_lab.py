"""Lab 14/09: dziesięć usterek do ćwiczenia metodyki CompTIA — scenariusz ns14_09_ts_scenario.sh (Docker, debian:12).

Dla każdej usterki: objaw (test przed), dowody z poleceń diagnostycznych, naprawa i test po naprawie. Wyniki służą
jako materiał do zadań w stylu PBQ (kolejny krok, narzędzie, przyczyna). Lab usuwa obraz debian:12, jeśli go pobrał.
Uruchom: python -I ns14_09_ts_lab.py [--json] [--keep-image]
"""
import base64
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = "debian:12"


def scenario():
    had = bool(subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip())
    body = open(os.path.join(HERE, "ns14_09_ts_scenario.sh"), "rb").read().replace(b"\r\n", b"\n")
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
    if "DONE" not in out:
        raise RuntimeError(r.stdout.decode(errors="replace")[-3000:] + r.stderr.decode(errors="replace")[-2000:])
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if os.environ.get("RAW_IN"):
        S = json.load(open(os.environ["RAW_IN"], encoding="utf-8"))
    else:
        S = scenario()
    if os.environ.get("RAW_OUT"):
        json.dump(S, open(os.environ["RAW_OUT"], "w", encoding="utf-8"), ensure_ascii=False)
    sc = {}
    for i in range(1, 11):
        sc[i] = {k: S.get(f"S{i}_{k.upper()}", "").strip() for k in ("symptom", "evidence", "after")}
    loss = re.search(r"(\d+)% packet loss", sc[10]["evidence"])
    res = dict(scenarios=sc, loss10=int(loss.group(1)) if loss else None, s5_route=S.get("S5_AFTER_MSS", "").strip())
    if os.environ.get("DEBUG"):
        for i, s in sc.items():
            print(f"===== S{i}"); [print(f"-- {k}\n{v}") for k, v in s.items()]
    ok = lambda i: sc[i]["after"].startswith("200") or "otwarty" in sc[i]["after"] or " 0% packet loss" in sc[i]["after"]
    assert all(ok(i) for i in range(1, 11)), {i: sc[i]["after"] for i in range(1, 11) if not ok(i)}
    assert "curl=" in sc[1]["symptom"] and "curl=" in sc[7]["symptom"] and "curl=" in sc[9]["symptom"]
    assert "Connection refused" in sc[7]["evidence"] or "refused" in sc[7]["evidence"]
    assert res["loss10"] and res["loss10"] > 3
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print({i: (s["symptom"][:60], s["after"][:40]) for i, s in sc.items()})
    print("RESULT: OK")


if __name__ == "__main__":
    main()
