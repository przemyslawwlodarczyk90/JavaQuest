"""Lab 21/08: statyczny audyt Terraform (Checkov) przed poprawkami i po nich. Nic nie jest wdrażane do chmury.
Uruchom: python -I ns21_08_cloud_lab.py [--json] [--keep-image]
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns21_08_cloud_lab").replace("\\", "/")
IMG = "python:3.12-slim"
SH = """pip install -q --root-user-action=ignore checkov==3.2.500 >/dev/null 2>&1
for d in before after; do echo "@@LAB@@$d"; checkov -d /lab/$d --framework terraform secrets -o json --compact --quiet --skip-download; done"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = subprocess.run(["docker", "images", "-q", IMG], capture_output=True, text=True).stdout.strip() != ""
    try:
        r = subprocess.run(["docker", "run", "--rm", "-i", "-v", f"{LAB}:/lab:ro", IMG, "sh", "-s"], input=SH.encode(), capture_output=True, timeout=900)
    finally:
        if not had and "--keep-image" not in sys.argv:
            subprocess.run(["docker", "rmi", IMG], capture_output=True)
    text, out = r.stdout.decode("utf-8", "replace"), {}
    for part in text.split("@@LAB@@")[1:]:
        name, body = part.split("\n", 1)
        data = json.loads(body[: body.rindex("]" if body.lstrip().startswith("[") else "}") + 1])
        data = data if isinstance(data, list) else [data]
        out[name] = {"passed": sum(d["summary"]["passed"] for d in data), "failed": sum(d["summary"]["failed"] for d in data),
                     "checks": [[c["check_id"], c["resource"] if not c["check_id"].startswith("CKV_SECRET") else "sekret", c["check_name"]] for d in data for c in d["results"]["failed_checks"]]}
    if len(out) != 2:
        raise SystemExit(text[-2000:] + r.stderr.decode("utf-8", "replace")[-2000:])
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
