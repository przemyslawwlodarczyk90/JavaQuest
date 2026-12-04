"""Lab 18/09: trwałość i ruch boczny w Windows — wykrywanie regułami Sigma na nagraniach ataków.

Kontener debian:12: pobiera silnik hayabusa (statyczny musl, z regułami Sigma) i zbiór EVTX-ATTACK-SAMPLES
(S. Bousseaden, GPL-3.0), uruchamia dfir-timeline ograniczony do reguł z tagami attack.persistence i
attack.lateral_movement, a analyze.py agreguje wykrycia (poziom, taktyka, mechanizm trwałości/ruchu bocznego, reguły,
kanały). Na hoście nie zostaje nic poza wynikiem JSON; lab usuwa obraz, jeśli go pobrał.
Uruchom: python -I ns18_09_persist_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns18_09_persist_lab").replace("\\", "/")
IMG = "debian:12"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    script = b"sed 's/\\r$//' /lab9/run.sh > /tmp/run.sh\nbash /tmp/run.sh\n"
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "-v", f"{LAB}:/lab9:ro", IMG, "bash", "-s"],
                           input=script, capture_output=True, timeout=3600)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    out = r.stdout.decode("utf-8", "replace").strip().splitlines()
    js = [l for l in out if l.startswith("{")]
    if not js:
        print("\n".join(out[-30:]), r.stderr.decode("utf-8", "replace")[-3000:])
        sys.exit(1)
    res = json.loads(js[-1])
    assert res["detections"] > 200, res
    assert res["by_tactic"].get("trwałość", 0) > 50, res["by_tactic"]
    assert res["critical_high"] > 20, res
    assert any("BITS" in m or "Shim" in m or "Run" in m for m, _ in res["top_mechanisms"]), res["top_mechanisms"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
