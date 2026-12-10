"""Lab 24/07: bezpieczeństwo GitHub Actions — zizmor na workflow podatnym i utwardzonym, demonstracja wstrzyknięcia
przez tytuł PR (template injection) i wycieku tokenu przez artefakt (artipacked). Bez Dockera i bez GitHuba:
zizmor 1.33.1 (pip --target do katalogu roboczego na D:, tryb --offline), bash z Git for Windows.

Demonstracje są nieszkodliwe: „atak” w tytule PR wypisuje tylko tekst, token jest fikcyjny.
Uruchom (po source env.sh): python -I ns24_07_cicd_lab.py [--json]
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns24_07_cicd_lab")
ZIZMOR = "1.33.1"
TITLE = 'Poprawka literówki"; echo PRZEJETE-$((6*7)); echo "'


def run(cmd, env=None, cwd=None):
    r = subprocess.run(cmd, capture_output=True, timeout=600, env=env or os.environ, cwd=cwd)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def zizmor(work, variant, persona="regular"):
    env = {**os.environ, "PYTHONPATH": os.path.join(work, "py"), "NO_COLOR": "1"}
    exe = os.path.join(work, "py", "bin", "zizmor.exe")
    cmd = [exe] if os.path.exists(exe) else [sys.executable, "-m", "zizmor"]
    code, o, e = run(cmd + ["--offline", "--format", "json", "--persona", persona, os.path.join(LAB, variant)], env=env)
    if "failed to parse" in e:
        raise RuntimeError("zizmor nie sparsował pliku: " + e[-800:])
    try:
        d = json.loads(o)
    except json.JSONDecodeError:
        raise RuntimeError("zizmor: " + (o + e)[-1500:])
    rows = []
    for f in d:
        loc = f["locations"][0]["symbolic"]
        rows.append({"audyt": f["ident"], "poziom": f["determinations"]["severity"], "pewnosc": f["determinations"]["confidence"],
                     "plik": next((n for n in ("pr.yml", "release.yml") if n in json.dumps(loc.get("key"))), ""),
                     "linia": f["locations"][0].get("concrete", {}).get("location", {}).get("start_point", {}).get("row", -1) + 1,
                     "opis": f["desc"][:90]})
    return {"kod": code, "liczba": len(rows), "ustalenia": rows}


def injection_demo():
    bash = shutil.which("bash") or r"C:\Program Files\Git\bin\bash.exe"
    # GitHub podstawia ${{ github.event.pull_request.title }} w tekście skryptu PRZED uruchomieniem powłoki
    vuln_script = 'echo "Budowanie PR: ' + TITLE + '"'
    safe_script = 'echo "Budowanie PR: ${PR_TITLE}"'
    _, v, _ = run([bash, "-c", vuln_script])
    _, s, _ = run([bash, "-c", safe_script], env={**os.environ, "PR_TITLE": TITLE})
    return {"tytul": TITLE, "skrypt_podatny": vuln_script, "wynik_podatny": v.strip().splitlines(),
            "skrypt_bezpieczny": safe_script, "wynik_bezpieczny": s.strip().splitlines()}


def artipacked_demo(work):
    """actions/checkout z persist-credentials: true zapisuje token w .git/config; upload-artifact z path: . go publikuje."""
    ws = os.path.join(work, "workspace")
    os.makedirs(os.path.join(ws, ".git"))
    os.makedirs(os.path.join(ws, "target"))
    fake = "ghs_" + "LAB0000000000000000000000000000000000"
    with open(os.path.join(ws, ".git", "config"), "w", encoding="utf-8") as f:
        f.write('[http "https://github.com/"]\n\textraheader = AUTHORIZATION: basic ' + fake + "\n")
    with open(os.path.join(ws, "target", "sklep.jar"), "wb") as f:
        f.write(b"PK\x05\x06" + b"\x00" * 18)
    res = {}
    for name, include in (("path: .", lambda p: True), ("path: target/*.jar", lambda p: p.startswith("target") and p.endswith(".jar"))):
        z = os.path.join(work, name.replace(":", "").replace(" ", "_").replace("/", "_").replace("*", "x") + ".zip")
        with zipfile.ZipFile(z, "w") as zz:
            for root, _, files in os.walk(ws):
                for fn in files:
                    rel = os.path.relpath(os.path.join(root, fn), ws).replace("\\", "/")
                    if include(rel):
                        zz.write(os.path.join(root, fn), rel)
        with zipfile.ZipFile(z) as zz:
            names = zz.namelist()
            token = any(fake in zz.read(n).decode("utf-8", "ignore") for n in names)
        res[name] = {"pliki": names, "token_w_artefakcie": token}
    return res


def main():
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2407_", dir=base)
    out = {}
    try:
        code, o, e = run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", os.path.join(work, "py"), f"zizmor=={ZIZMOR}"])
        if code:
            raise RuntimeError("pip: " + (o + e)[-1500:])
        out["zizmor_wersja"] = ZIZMOR
        out["podatny"] = zizmor(work, "podatny")
        out["naprawiony"] = zizmor(work, "naprawiony")
        out["podatny_auditor"] = zizmor(work, "podatny", "auditor")
        out["naprawiony_auditor"] = zizmor(work, "naprawiony", "auditor")
        out["wstrzykniecie"] = injection_demo()
        out["artefakt"] = artipacked_demo(work)
    finally:
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
