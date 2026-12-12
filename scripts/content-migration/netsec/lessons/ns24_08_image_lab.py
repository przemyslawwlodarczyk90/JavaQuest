"""Lab 24/08: obrazy kontenerów — minimalizacja, skanowanie, sekrety w warstwach i podpisy.

Ta sama aplikacja Spring Boot 4.0.9 w trzech obrazach: pełny JDK (Ubuntu, root, sekret w ENV i w usuniętym pliku),
JRE Alpine (użytkownik app) i jlink + distroless (bez powłoki, nonroot). Dla każdego: rozmiar, warstwy, użytkownik,
powłoka, czas startu, pakiety i CVE (Trivy 0.77.0, Windows, cache na D:), sekrety w warstwach. Potem lokalny rejestr
(registry:2 na 127.0.0.1:5001) i cosign 3.1.6 z parą kluczy (bez Rekora — offline): podpis, weryfikacja, podmiana tagu,
atestacja SBOM CycloneDX.
Uruchom (po source env.sh): python -I ns24_08_image_lab.py [--json] [--keep-image]
"""
import io
import json
import os
import random
import re
import shutil
import string
import subprocess
import sys
import tarfile
import tempfile
import time
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns24_08_image_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
TRIVY_V, COSIGN_V = "0.77.0", "3.1.6"
NET, REG = "ns2408net", "127.0.0.1:5001"
BASES = ["eclipse-temurin:25-jdk", "eclipse-temurin:25-jre-alpine", "gcr.io/distroless/cc-debian12:nonroot", "registry:2", "curlimages/curl:8.17.0"]
VARIANTS = ["pelny", "alpine", "distroless"]


def run(cmd, env=None, t=1800, inp=None):
    r = subprocess.run(cmd, capture_output=True, timeout=t, env=env or os.environ, input=inp)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def dk(*a, t=1800):
    return run(["docker", *a], t=t)


def fetch(url, dest):
    data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "lab-client"}), timeout=300).read()
    open(dest, "wb").write(data)


def trivy(tv, cache, tarpath, extra=()):
    code, o, e = run([tv, "image", "--cache-dir", cache, "--input", tarpath, "--quiet", "--format", "json", "--list-all-pkgs", *extra], t=3600)
    if code:
        raise RuntimeError("trivy: " + e[-1500:])
    d = json.loads(o)
    sev, os_pkgs, lang_pkgs, secrets, fixable = {}, 0, 0, [], 0
    for r in d.get("Results") or []:
        if r.get("Class") == "os-pkgs":
            os_pkgs += len(r.get("Packages") or [])
        elif r.get("Class") == "lang-pkgs":
            lang_pkgs += len(r.get("Packages") or [])
        for v in r.get("Vulnerabilities") or []:
            sev[v["Severity"]] = sev.get(v["Severity"], 0) + 1
            fixable += bool(v.get("FixedVersion"))
        for s in r.get("Secrets") or []:
            secrets.append({"regula": s["RuleID"], "plik": r.get("Target", ""), "warstwa": (s.get("Layer") or {}).get("DiffID", "")[:19]})
    return {"os": d.get("Metadata", {}).get("OS", {}), "pakiety_os": os_pkgs, "pakiety_jezyk": lang_pkgs, "cve": sev,
            "z_poprawka": fixable, "sekrety": secrets}


def layer_secret(tarpath, needle, needle_file=".env"):
    """Szuka sekretu w każdej warstwie obrazu z `docker save` (także w plikach usuniętych w późniejszych warstwach)."""
    hits = []
    with tarfile.open(tarpath) as t:
        for m in t.getmembers():
            if not m.isfile():
                continue
            f = t.extractfile(m)
            head = f.read(2)
            f.seek(0)
            if m.name.endswith((".tar", "layer.tar")) or m.name.startswith("blobs/"):
                try:
                    with tarfile.open(fileobj=io.BytesIO(f.read())) as lt:
                        for lm in lt.getmembers():
                            # znacznik whiteout to zwykły pusty plik .wh.<nazwa> — sprawdzać go przed treścią
                            if lm.name.split("/")[-1] == ".wh." + os.path.basename(needle_file):
                                hits.append({"warstwa": m.name.split("/")[-1][:19], "plik": lm.name, "whiteout": True})
                            elif lm.isfile() and lm.size < 100000:
                                c = lt.extractfile(lm).read()
                                if needle.encode() in c:
                                    hits.append({"warstwa": m.name.split("/")[-1][:19], "plik": lm.name})
                except tarfile.ReadError:
                    pass
    return hits


def main():
    keep = "--keep-image" in sys.argv
    had = set(dk("images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2408_", dir=base)
    out = {"obrazy": {}}
    dk("network", "rm", NET)
    dk("network", "create", "--internal", NET)
    try:
        code, o, e = run([os.path.join(ROOT, "mvnw.cmd"), "-q", "-B", "-o", "-f", os.path.join(LAB, "pom.xml"), "package"],
                         env={**os.environ, "JAVA_HOME": JAVA_HOME})
        if code:
            raise RuntimeError("maven: " + (o + e)[-1500:])
        ctx = os.path.join(work, "ctx")
        os.makedirs(ctx)
        shutil.copy(os.path.join(LAB, "target", "sklep.jar"), ctx)
        secret = "sk_" + "live_" + "".join(random.choice(string.ascii_letters + string.digits) for _ in range(32))
        open(os.path.join(ctx, ".env"), "w").write(f"STRIPE_API_KEY={secret}\n")
        # narzędzia
        tz = os.path.join(work, "trivy.zip")
        fetch(f"https://github.com/aquasecurity/trivy/releases/download/v{TRIVY_V}/trivy_{TRIVY_V}_windows-64bit.zip", tz)
        zipfile.ZipFile(tz).extract("trivy.exe", work)
        os.remove(tz)
        tv, cache = os.path.join(work, "trivy.exe"), os.path.join(work, "trivy-cache")
        cs = os.path.join(work, "cosign.exe")
        fetch(f"https://github.com/sigstore/cosign/releases/download/v{COSIGN_V}/cosign-windows-amd64.exe", cs)
        for v in VARIANTS:
            t0 = time.time()
            code, o, e = dk("build", "-q", "-t", f"ns2408:{v}", "-f", os.path.join(LAB, "docker", f"Dockerfile.{v}"), ctx, t=1800)
            if code:
                raise RuntimeError(f"build {v}: " + e[-1500:])
            build_s = round(time.time() - t0)
            info = json.loads(dk("image", "inspect", f"ns2408:{v}")[1])[0]
            r = {"rozmiar_MB": round(info["Size"] / 1e6), "warstwy": len(info["RootFS"]["Layers"]), "uzytkownik": info["Config"].get("User") or "root",
                 "env_z_sekretem": [x.split("=")[0] for x in info["Config"].get("Env") or [] if "PASSWORD" in x or "KEY" in x], "build_s": build_s}
            code, o, e = dk("run", "--rm", "--entrypoint", "sh", f"ns2408:{v}", "-c", "echo powloka")
            r["powloka"] = "powloka" in o
            name = f"ns2408-{v}"
            dk("run", "-d", "--name", name, "--network", NET, "--read-only", "--tmpfs", "/tmp", f"ns2408:{v}")
            ok = False
            for _ in range(90):
                if "kubek" in dk("run", "--rm", "--network", NET, "curlimages/curl:8.17.0", "-s", "-m", "2", f"http://{name}:8080/produkty")[1]:
                    ok = True
                    break
                time.sleep(1)
            logs = dk("logs", name)[1] + dk("logs", name)[2]
            m = re.search(r"Started SklepApp in ([\d.]+) seconds", logs)
            r["dziala"], r["start_s"] = ok, float(m.group(1)) if m else None
            r["pamiec_MB"] = dk("stats", "--no-stream", "--format", "{{.MemUsage}}", name)[1].split("/")[0].strip()
            dk("rm", "-f", name)
            tarp = os.path.join(work, f"{v}.tar")
            dk("save", "-o", tarp, f"ns2408:{v}")
            r["trivy"] = trivy(tv, cache, tarp, ["--scanners", "vuln,secret"])
            r["sekret_w_warstwach"] = layer_secret(tarp, secret) if v == "pelny" else []
            r["historia"] = [l[:110] for l in dk("history", "--no-trunc", "--format", "{{.CreatedBy}}", f"ns2408:{v}")[1].splitlines()[:6]]
            out["obrazy"][v] = r
            os.remove(tarp)
        # rejestr i podpisy
        dk("rm", "-f", "ns2408-reg")
        dk("run", "-d", "--name", "ns2408-reg", "-p", f"{REG}:5000", "registry:2")
        time.sleep(3)
        img = f"{REG}/sklep"
        dk("tag", "ns2408:distroless", f"{img}:1.0")
        dk("push", f"{img}:1.0")
        digest = json.loads(dk("image", "inspect", f"{img}:1.0")[1])[0]["RepoDigests"][0].split("@")[1]
        env = {**os.environ, "COSIGN_PASSWORD": "lab-haslo-klucza", "COSIGN_YES": "true"}
        kd = os.path.join(work, "keys")
        os.makedirs(kd)
        subprocess.run([cs, "generate-key-pair"], cwd=kd, env=env, capture_output=True)
        key, pub = os.path.join(kd, "cosign.key"), os.path.join(kd, "cosign.pub")
        common = ["--allow-insecure-registry", "--allow-http-registry"]
        c_sign = run([cs, "sign", "--key", key, "--tlog-upload=false", "--use-signing-config=false", *common, f"{img}@{digest}"], env=env)
        c_ver = run([cs, "verify", "--key", pub, "--insecure-ignore-tlog=true", *common, f"{img}:1.0"], env=env)
        out["cosign"] = {"digest": digest, "podpis_kod": c_sign[0], "podpis_blad": (c_sign[2] if c_sign[0] else "")[-300:],
                         "weryfikacja_kod": c_ver[0], "weryfikacja": (c_ver[2].strip().splitlines() or [""])[-1][:200]}
        # atak: podmiana obrazu pod tym samym tagiem
        dk("tag", "ns2408:alpine", f"{img}:1.0")
        dk("push", f"{img}:1.0")
        c_ver2 = run([cs, "verify", "--key", pub, "--insecure-ignore-tlog=true", *common, f"{img}:1.0"], env=env)
        out["cosign"]["po_podmianie_kod"] = c_ver2[0]
        out["cosign"]["po_podmianie"] = (c_ver2[2].strip().splitlines() or [""])[-1][:200]
        c_ver3 = run([cs, "verify", "--key", pub, "--insecure-ignore-tlog=true", *common, f"{img}@{digest}"], env=env)
        out["cosign"]["po_digest_kod"] = c_ver3[0]
        # atestacja SBOM
        sbom = os.path.join(work, "sbom.json")
        code, o, e = run([tv, "image", "--cache-dir", cache, "--quiet", "--format", "cyclonedx", "--output", sbom, "ns2408:distroless"], t=1800)
        c_att = run([cs, "attest", "--key", key, "--type", "cyclonedx", "--predicate", sbom, "--tlog-upload=false", "--use-signing-config=false", *common, f"{img}@{digest}"], env=env)
        c_va = run([cs, "verify-attestation", "--key", pub, "--type", "cyclonedx", "--insecure-ignore-tlog=true", *common, f"{img}@{digest}"], env=env)
        out["cosign"]["atestacja_kod"], out["cosign"]["weryfikacja_atestacji_kod"] = c_att[0], c_va[0]
        out["cosign"]["sbom_komponenty"] = len(json.load(open(sbom, encoding="utf-8")).get("components", []))
        out["wersje"] = {"trivy": TRIVY_V, "cosign": COSIGN_V}
    finally:
        for n in ["ns2408-reg"] + [f"ns2408-{v}" for v in VARIANTS]:
            dk("rm", "-f", "-v", n)          # -v: także anonimowy wolumen registry:2
        dk("network", "rm", NET)
        dk("rmi", "-f", *[f"ns2408:{v}" for v in VARIANTS], f"{REG}/sklep:1.0")
        if not keep:
            for b in BASES:
                if b not in had:
                    dk("rmi", "-f", b)
            dk("image", "prune", "-f")
            dk("builder", "prune", "-af")
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
        shutil.rmtree(os.path.join(LAB, "target"), ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
