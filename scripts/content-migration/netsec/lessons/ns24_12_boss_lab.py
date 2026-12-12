"""Lab 24/12 (Boss): bezpieczny pipeline od commitu do produkcji dla mikroserwisu Spring Boot.

Ten sam kod w dwóch wariantach repozytorium (przed / po) przechodzi przez osiem bramek:
K1 sekrety (gitleaks), K2 zależności (OSV.dev), K3 testy i build (Maven), K4 powtarzalność (drugi build w innym katalogu),
K5 SBOM (CycloneDX), K6 obraz (Trivy, użytkownik, powłoka), K7 podpis i atestacje (cosign: podpis, SBOM, SLSA provenance
w lokalnym registry:2), K8 polityki wdrożenia (Kyverno 1.20 na manifeście). Wariant przed idzie w trybie audytu (zbiera wszystkie
naruszenia, ale nie dostaje podpisu); wariant po kończy się wdrożeniem obrazu po digeście po ponownej weryfikacji i testem dymnym,
a raport dowodów jest podpisaną atestacją obrazu.
Uruchom (po source env.sh): python -I ns24_12_boss_lab.py [--json] [--keep-image]
"""
import glob
import hashlib
import json
import os
import random
import re
import shutil
import string
import subprocess
import sys
import tempfile
import time
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns24_12_boss_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
V = {"gitleaks": "8.30.1", "trivy": "0.77.0", "cosign": "3.1.6", "kyverno": "1.20.0"}
REG = "127.0.0.1:5002"
BASES = ["eclipse-temurin:25-jdk", "gcr.io/distroless/cc-debian13:nonroot", "registry:2"]
# kandydaci na bazę obrazu bez powłoki — skanowani zdalnie (bez pobierania do Dockera) jako dowód wyboru bazy
BASE_CANDIDATES = ["gcr.io/distroless/cc-debian12:nonroot", "gcr.io/distroless/cc-debian13:nonroot", "cgr.dev/chainguard/glibc-dynamic:latest"]
PORTS = {"przed": 18241, "po": 18242}
K_ALL = ["K1", "K2", "K3", "K4", "K5", "K6", "K7", "K8"]
BUILDER = "https://ci.firma.pl/builders/izolowany-efemeryczny@v2"


def run(cmd, cwd=None, env=None, t=1800, inp=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, timeout=t, env=env or os.environ, input=inp)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def dk(*a, t=1800):
    return run(["docker", *a], t=t)


def fetch(url, dest=None):
    data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "lab-client"}), timeout=600).read()
    if dest:
        open(dest, "wb").write(data)
    return data


def post_json(url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"User-Agent": "lab-client", "Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(req, timeout=120).read())


def unzip(url, work, member):
    p = os.path.join(work, "dl.zip")
    fetch(url, p)
    zipfile.ZipFile(p).extract(member, work)
    os.remove(p)
    return os.path.join(work, member)


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def mvn(d, *goals):
    # oszczędnie z pamięcią: mały stos Mavena i JVM testów (lab był zatrzymywany przy braku RAM)
    env = {**os.environ, "JAVA_HOME": JAVA_HOME, "MAVEN_OPTS": "-Xmx384m -XX:+UseSerialGC -XX:TieredStopAtLevel=1"}
    code, o, e = run([os.path.join(ROOT, "mvnw.cmd"), "-q", "-B", "-f", os.path.join(d, "pom.xml"), "-DargLine=-Xmx256m -XX:+UseSerialGC", *goals], env=env)
    return code, (o + e)[-2500:]


def prepare(variant, work, secret):
    d = os.path.join(work, variant, "repo")
    shutil.copytree(os.path.join(LAB, "app"), d)
    ov = os.path.join(LAB, variant)
    shutil.copy(os.path.join(ov, "pom.xml"), d)
    os.makedirs(os.path.join(d, "src", "main", "resources"), exist_ok=True)
    props = open(os.path.join(ov, "application.properties"), encoding="utf-8").read().replace("@SEKRET@", secret)
    open(os.path.join(d, "src", "main", "resources", "application.properties"), "w", encoding="utf-8", newline="\n").write(props)
    for f in ["Dockerfile", "deploy.yaml"]:
        shutil.copy(os.path.join(ov, f), d)
    return d


def osv_check(repo):
    code, log = mvn(repo, "dependency:list", "-DincludeScope=runtime", "-DoutputFile=deps.txt", "-DexcludeTransitive=false")
    if code:
        raise RuntimeError("dependency:list: " + log)
    deps = sorted(set(re.findall(r"^\s+([\w.\-]+):([\w.\-]+):jar:([\w.\-]+):(?:compile|runtime)", open(os.path.join(repo, "deps.txt"), encoding="utf-8").read(), re.M)))
    res = post_json("https://api.osv.dev/v1/querybatch",
                    {"queries": [{"package": {"ecosystem": "Maven", "name": f"{g}:{a}"}, "version": v} for g, a, v in deps]})
    found = []
    for (g, a, v), r in zip(deps, res["results"]):
        for x in r.get("vulns") or []:
            det = json.loads(fetch("https://api.osv.dev/v1/vulns/" + x["id"]))
            sev = (det.get("database_specific") or {}).get("severity") or "?"
            found.append({"pakiet": f"{g}:{a}:{v}", "id": x["id"], "alias": next((al for al in det.get("aliases", []) if al.startswith("CVE")), ""), "waga": sev})
    return len(deps), found


def main():
    keep = "--keep-image" in sys.argv
    had = set(dk("images", "--format", "{{.Repository}}:{{.Tag}}")[1].split())
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2412_", dir=base)
    out = {"wersje": V, "warianty": {}}
    try:
        gl = unzip(f"https://github.com/gitleaks/gitleaks/releases/download/v{V['gitleaks']}/gitleaks_{V['gitleaks']}_windows_x64.zip", work, "gitleaks.exe")
        tv = unzip(f"https://github.com/aquasecurity/trivy/releases/download/v{V['trivy']}/trivy_{V['trivy']}_windows-64bit.zip", work, "trivy.exe")
        ky = unzip(f"https://github.com/kyverno/kyverno/releases/download/v{V['kyverno']}/kyverno-cli_v{V['kyverno']}_windows_x86_64.zip", work, "kyverno.exe")
        cs = os.path.join(work, "cosign.exe")
        fetch(f"https://github.com/sigstore/cosign/releases/download/v{V['cosign']}/cosign-windows-amd64.exe", cs)
        cache = os.path.join(work, "trivy-cache")
        cenv = {**os.environ, "COSIGN_PASSWORD": "lab-haslo-klucza", "COSIGN_YES": "true"}
        kd = os.path.join(work, "klucze")
        os.makedirs(kd)
        subprocess.run([cs, "generate-key-pair"], cwd=kd, env=cenv, capture_output=True)
        key, pub = os.path.join(kd, "cosign.key"), os.path.join(kd, "cosign.pub")
        common = ["--allow-insecure-registry", "--allow-http-registry"]
        dk("rm", "-f", "-v", "ns2412-reg")
        dk("run", "-d", "--name", "ns2412-reg", "--memory", "128m", "-p", f"{REG}:5000", "registry:2")
        out["bazy"] = {}
        for cand in BASE_CANDIDATES:
            code, o, e = run([tv, "image", "--cache-dir", cache, "--image-src", "remote", "--quiet", "--format", "json", "--scanners", "vuln",
                              "--pkg-types", "os", "--severity", "HIGH,CRITICAL", "--ignore-unfixed", cand], t=1800)
            dj = json.loads(o)
            out["bazy"][cand] = {"os": "%s %s" % (dj["Metadata"]["OS"]["Family"], dj["Metadata"]["OS"]["Name"]),
                                 "high_critical_z_poprawka": [{"pakiet": v["PkgName"], "id": v["VulnerabilityID"], "poprawka": v.get("FixedVersion")}
                                                              for x in dj.get("Results") or [] for v in x.get("Vulnerabilities") or []]}
        secret = "sk_" + "live_" + "".join(random.choice(string.ascii_letters + string.digits) for _ in range(28))

        for variant in ["przed", "po"]:
            r, gates = {}, {}
            repo = prepare(variant, work, secret)
            t0 = time.time()
            # K1 sekrety
            rep = os.path.join(work, variant, "gitleaks.json")
            code, o, e = run([gl, "dir", repo, "--report-format", "json", "--report-path", rep, "--no-banner", "--redact"])
            leaks = json.load(open(rep, encoding="utf-8")) if os.path.exists(rep) else []
            r["K1"] = {"ustalenia": [{"regula": x["RuleID"], "plik": os.path.relpath(x["File"], repo).replace("\\", "/"), "linia": x["StartLine"]} for x in leaks]}
            gates["K1"] = not leaks
            # K3 testy i build
            code, log = mvn(repo, "package")
            reports = glob.glob(os.path.join(repo, "target", "surefire-reports", "TEST-*.xml"))
            tests = sum(int(re.search(r'tests="(\d+)"', open(p, encoding="utf-8").read()).group(1)) for p in reports)
            fails = sum(int(re.search(r'failures="(\d+)"', open(p, encoding="utf-8").read()).group(1)) for p in reports)
            if code:
                raise RuntimeError(f"maven package {variant}: " + log)
            jar = os.path.join(repo, "target", "zamowienia.jar")
            r["K3"] = {"testy": tests, "bledy": fails, "jar_sha256": sha(jar), "jar_kB": round(os.path.getsize(jar) / 1024)}
            gates["K3"] = fails == 0 and tests > 0
            # K2 zależności
            n, vulns = osv_check(repo)
            r["K2"] = {"zaleznosci_runtime": n, "podatnosci": vulns}
            gates["K2"] = not [v for v in vulns if v["waga"] in ("HIGH", "CRITICAL")]
            # K4 powtarzalność — drugi build w innym katalogu, bez testów
            repo2 = os.path.join(work, variant, "drugi-runner", "repo")
            shutil.copytree(repo, repo2, ignore=shutil.ignore_patterns("target"))
            time.sleep(2.2)
            code, log = mvn(repo2, "package", "-DskipTests")
            jar2 = os.path.join(repo2, "target", "zamowienia.jar")
            r["K4"] = {"sha1": sha(jar), "sha2": sha(jar2), "identyczne": sha(jar) == sha(jar2)}
            gates["K4"] = r["K4"]["identyczne"]
            # K5 SBOM
            code, log = mvn(repo, "org.cyclonedx:cyclonedx-maven-plugin:2.9.3:makeBom")
            sbom_p = os.path.join(repo, "target", "sbom.json")
            sb = json.load(open(sbom_p, encoding="utf-8")) if os.path.exists(sbom_p) else {}
            r["K5"] = {"komponenty": len(sb.get("components", [])), "format": sb.get("bomFormat"), "wersja_specyfikacji": sb.get("specVersion"),
                       "sha256": sha(sbom_p) if sb else None}
            gates["K5"] = bool(sb.get("components"))
            # K6 obraz
            ctx = os.path.join(work, variant, "ctx")
            os.makedirs(ctx)
            shutil.copy(jar, ctx)
            img = f"{REG}/zamowienia:2.3.0-{variant}"
            code, o, e = dk("build", "-q", "-t", img, "-f", os.path.join(repo, "Dockerfile"), ctx)
            if code:
                raise RuntimeError(f"docker build {variant}: " + e[-1500:])
            info = json.loads(dk("image", "inspect", img)[1])[0]
            user = info["Config"].get("User") or "root"
            shell = "OK" in dk("run", "--rm", "--entrypoint", "sh", img, "-c", "echo OK")[1]
            tar = os.path.join(work, variant, "obraz.tar")
            dk("save", "-o", tar, img)
            code, o, e = run([tv, "image", "--cache-dir", cache, "--input", tar, "--quiet", "--format", "json", "--scanners", "vuln",
                              "--pkg-types", "os", "--severity", "HIGH,CRITICAL", "--ignore-unfixed"], t=3600)
            if code:
                raise RuntimeError("trivy: " + e[-1500:])
            tvj = json.loads(o)
            hc = [{"pakiet": v["PkgName"], "id": v["VulnerabilityID"], "waga": v["Severity"]} for x in tvj.get("Results") or [] for v in x.get("Vulnerabilities") or []]
            os.remove(tar)
            r["K6"] = {"rozmiar_MB": round(info["Size"] / 1e6), "uzytkownik": user, "powloka": shell,
                       "os": "%s %s" % (tvj.get("Metadata", {}).get("OS", {}).get("Family", "?"), tvj.get("Metadata", {}).get("OS", {}).get("Name", "")),
                       "high_critical_z_poprawka": hc}
            gates["K6"] = not hc and user != "root" and not shell
            # K7 podpis i atestacje — tylko dla obrazu, który przeszedł K1–K6
            if all(gates.values()):
                dk("push", img)
                digest = json.loads(dk("image", "inspect", img)[1])[0]["RepoDigests"][0].split("@")[1]
                ref = f"{REG}/zamowienia@{digest}"
                pred = {"buildDefinition": {"buildType": "https://ci.firma.pl/buildtypes/maven-docker@v1",
                                            "externalParameters": {"repository": "https://git.firma.pl/sklep/zamowienia", "ref": "refs/tags/v2.3.0"},
                                            "resolvedDependencies": [{"uri": "pkg:maven/pl.firma.sklep/zamowienia@2.3.0", "digest": {"sha256": sha(jar)}}]},
                        "runDetails": {"builder": {"id": BUILDER}, "metadata": {"invocationId": "https://ci.firma.pl/runs/2412"}}}
                pp = os.path.join(work, variant, "prov.json")
                json.dump(pred, open(pp, "w", encoding="utf-8"))
                k7 = {"digest": digest}
                k7["podpis"] = run([cs, "sign", "--key", key, "--tlog-upload=false", "--use-signing-config=false", *common, ref], env=cenv)[0]
                k7["atestacja_sbom"] = run([cs, "attest", "--key", key, "--type", "cyclonedx", "--predicate", sbom_p, "--tlog-upload=false",
                                            "--use-signing-config=false", *common, ref], env=cenv)[0]
                k7["atestacja_slsa"] = run([cs, "attest", "--key", key, "--type", "slsaprovenance1", "--predicate", pp, "--tlog-upload=false",
                                            "--use-signing-config=false", *common, ref], env=cenv)[0]
                r["K7"] = k7
                gates["K7"] = not any(v for k, v in k7.items() if k != "digest")
                image_ref = ref
            else:
                r["K7"] = {"pominiete": "bramki " + ", ".join(k for k, v in gates.items() if not v) + " nie przeszły — obraz nie dostaje podpisu"}
                gates["K7"] = False
                image_ref = f"{REG}/zamowienia:latest"
            # K8 polityki wdrożenia
            man = os.path.join(work, variant, "deploy.yaml")
            open(man, "w", encoding="utf-8", newline="\n").write(open(os.path.join(repo, "deploy.yaml"), encoding="utf-8").read().replace("@OBRAZ@", image_ref))
            code, o, e = run([ky, "apply", os.path.join(LAB, "polityki", "kyverno.yaml"), "--resource", man, "--remove-color", "--policy-report", "--output-format", "json"])
            txt = o + e
            i = txt.find('{"kind":"ClusterReport"')
            if i < 0:
                raise RuntimeError("kyverno: " + txt[-1500:])
            kr = json.loads(txt[i:].splitlines()[0])
            r["K8"] = {"naruszenia": sorted({x["message"] for x in kr["results"] if x["result"] == "fail"}), "obraz": image_ref}
            gates["K8"] = not r["K8"]["naruszenia"]
            # test dymny: kontener z --read-only (dla obu wariantów — przed tylko w audycie, poza produkcją)
            name, port = f"ns2412-{variant}", PORTS[variant]
            dk("rm", "-f", name)
            run_ref = image_ref if variant == "po" else img
            if variant == "po":
                # ponowna weryfikacja w punkcie wdrożenia: podpis + obie atestacje dla digestu
                ver = {k: run([cs, cmd, "--key", pub, *t_, "--insecure-ignore-tlog=true", *common, image_ref], env=cenv)[0]
                       for k, cmd, t_ in [("podpis", "verify", []), ("sbom", "verify-attestation", ["--type", "cyclonedx"]),
                                          ("slsa", "verify-attestation", ["--type", "slsaprovenance1"])]}
                r["wdrozenie"] = {"weryfikacja": ver}
                dk("pull", image_ref)
            print(f"[{variant}] bramki: {gates}", {k: r[k] for k in ("K2", "K6", "K7", "K8") if k in r}, file=sys.stderr, flush=True)
            if variant == "po" and not all(gates.values()):
                raise RuntimeError("wariant po nie przeszedł bramek: " + json.dumps({k: r.get(k) for k in K_ALL}, ensure_ascii=False)[:3000])
            code_run, _, err_run = dk("run", "-d", "--name", name, "--memory", "400m", "-p", f"127.0.0.1:{port}:8080", "--read-only", "--tmpfs", "/tmp", "-e", "PLATNOSCI_API_KEY=z-sekretu-k8s", run_ref)
            if code_run:
                raise RuntimeError(f"docker run {variant}: " + err_run[-1500:])
            smoke = {}
            for _ in range(150):
                try:
                    smoke["ok"] = urllib.request.urlopen(f"http://127.0.0.1:{port}/zamowienia/Z-1001", timeout=2).read().decode()
                    break
                except Exception:
                    if dk("inspect", "-f", "{{.State.Running}}", name)[1].strip() != "true":
                        break
                    time.sleep(1)
            if "ok" not in smoke:
                state = dk("inspect", "-f", "{{.State.Status}} {{.State.ExitCode}} {{.State.OOMKilled}}", name)[1].strip()
                logs = dk("logs", name)
                raise RuntimeError(f"kontener {variant} nie odpowiada ({state}):\n" + (logs[1] + logs[2])[-2500:])
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{port}/zamowienia/x", timeout=5)
            except urllib.error.HTTPError as he:
                body = he.read().decode("utf-8", "replace")
                smoke["blad_kod"] = he.code
                smoke["slad_stosu_w_odpowiedzi"] = '"trace"' in body
                smoke["dlugosc_odpowiedzi"] = len(body)
            r.setdefault("wdrozenie", {})["test_dymny"] = smoke
            dk("rm", "-f", name)
            r["bramki"] = gates
            r["czas_s"] = round(time.time() - t0)
            # raport dowodów (dla wariantu po: podpisana atestacja obrazu)
            if variant == "po" and all(gates.values()):
                ev = {"pipeline": "zamowienia 2.3.0", "obraz": image_ref, "bramki": gates,
                      "dowody": {"jar_sha256": r["K3"]["jar_sha256"], "sbom_sha256": r["K5"]["sha256"], "testy": r["K3"]["testy"],
                                 "osv_podatnosci": len(r["K2"]["podatnosci"]), "trivy_high_critical": len(r["K6"]["high_critical_z_poprawka"]),
                                 "kyverno_naruszenia": len(r["K8"]["naruszenia"]), "gitleaks": len(r["K1"]["ustalenia"])},
                      "wersje_narzedzi": V}
                ep = os.path.join(work, variant, "dowody.json")
                json.dump(ev, open(ep, "w", encoding="utf-8"), ensure_ascii=False)
                c1 = run([cs, "attest", "--key", key, "--type", "https://ci.firma.pl/dowody/v1", "--predicate", ep, "--tlog-upload=false",
                          "--use-signing-config=false", *common, image_ref], env=cenv)[0]
                c2 = run([cs, "verify-attestation", "--key", pub, "--type", "https://ci.firma.pl/dowody/v1", "--insecure-ignore-tlog=true", *common, image_ref], env=cenv)[0]
                r["raport_dowodow"] = {"tresc": ev, "atestacja_kod": c1, "weryfikacja_kod": c2}
            out["warianty"][variant] = r
    finally:
        for n in ["ns2412-reg", "ns2412-przed", "ns2412-po"]:
            dk("rm", "-f", "-v", n)
        imgs = [l for l in dk("images", "--format", "{{.Repository}}:{{.Tag}}")[1].split() if l.startswith(REG)]
        dig = [l for l in dk("images", "--digests", "--format", "{{.Repository}}@{{.Digest}}")[1].split() if l.startswith(REG)]
        if imgs or dig:
            dk("rmi", "-f", *imgs, *dig)
        if not keep:
            for bimg in BASES:
                if bimg not in had:
                    dk("rmi", "-f", bimg)
            dk("image", "prune", "-f")
            dk("builder", "prune", "-af")
        shutil.rmtree(work, ignore_errors=True)
        for f in glob.glob(os.path.join(base, "mockitoboot*.jar")):   # agent Mockito z testów (java.io.tmpdir)
            try:
                os.remove(f)
            except OSError:
                pass
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
