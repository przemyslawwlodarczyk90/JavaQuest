"""Lab 24/10: SLSA, powtarzalne buildy i integralność artefaktów — bez Dockera.

1) Powtarzalny build Mavena: ta sama biblioteka budowana dwukrotnie w różnych katalogach i o różnym czasie,
   z project.build.outputTimestamp i bez niego — porównanie SHA-256 i dat wpisów w JAR-ze.
2) Proweniencja SLSA v1 (in-toto) dla JAR-a, podpisana cosign attest-blob kluczem (offline, bez Rekora),
   i weryfikacja przed wdrożeniem: podpis + polityka (digest, builder.id, repozytorium, ref). Cztery scenariusze ataku.
3) Prawdziwa proweniencja z GitHub Actions: slsa-verifier sprawdza własne wydanie (SLSA Build L3, Rekor online).
Uruchom (po source env.sh): python -I ns24_10_slsa_lab.py [--json]
"""
import base64
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns24_10_slsa_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
COSIGN_V, SLSAV_V = "3.1.6", "2.7.1"
REPO, BUILDER = "https://git.firma.pl/sklep/rozliczenia", "https://ci.firma.pl/builders/izolowany-efemeryczny@v2"
TRUSTED = {BUILDER}


def run(cmd, cwd=None, env=None, t=900):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, timeout=t, env=env or os.environ)
    return r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")


def fetch(url, dest):
    open(dest, "wb").write(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "lab-client"}), timeout=600).read())


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def mvn(d, extra=()):
    code, o, e = run([os.path.join(ROOT, "mvnw.cmd"), "-q", "-B", "-f", os.path.join(d, "pom.xml"), "package", "-DskipTests", *extra],
                     env={**os.environ, "JAVA_HOME": JAVA_HOME})
    if code:
        raise RuntimeError("maven: " + (o + e)[-1500:])
    return os.path.join(d, "target", "rozliczenia-1.4.0.jar")


def zip_dates(p):
    with zipfile.ZipFile(p) as z:
        return {i.filename: i.date_time for i in z.infolist()}


def git(d, *a):
    env = {**os.environ, "GIT_AUTHOR_DATE": "2026-12-01T10:00:00Z", "GIT_COMMITTER_DATE": "2026-12-01T10:00:00Z",
           "GIT_AUTHOR_NAME": "lab", "GIT_AUTHOR_EMAIL": "lab@example.invalid", "GIT_COMMITTER_NAME": "lab", "GIT_COMMITTER_EMAIL": "lab@example.invalid"}
    code, o, e = run(["git", "-c", "core.autocrlf=false", *a], cwd=d, env=env)
    if code:
        raise RuntimeError("git: " + e)
    return o.strip()


def provenance(jar_name, digest, commit, ref, builder, jdk, started, finished):
    """Predykat SLSA Provenance v1 (https://slsa.dev/provenance/v1); cosign dokłada Statement in-toto z subject."""
    return {
        "buildDefinition": {
            "buildType": "https://ci.firma.pl/buildtypes/maven-package@v1",
            "externalParameters": {"repository": REPO, "ref": ref, "goals": "package", "pom": "pom.xml"},
            "internalParameters": {"jdk": jdk, "maven": "mvnw (Maven Wrapper)"},
            "resolvedDependencies": [{"uri": f"git+{REPO}@{ref}", "digest": {"gitCommit": commit}}],
        },
        "runDetails": {
            "builder": {"id": builder},
            "metadata": {"invocationId": "https://ci.firma.pl/runs/24101", "startedOn": started, "finishedOn": finished},
            "byproducts": [{"name": jar_name, "digest": {"sha256": digest}}],
        },
    }


def main():
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2410_", dir=base)
    out = {"wersje": {"cosign": COSIGN_V, "slsa_verifier": SLSAV_V}}
    try:
        # 1) powtarzalność
        b = {}
        for name, extra in [("z_ts_1", ()), ("z_ts_2", ()), ("bez_ts_1", ("-Dproject.build.outputTimestamp=a",)), ("bez_ts_2", ("-Dproject.build.outputTimestamp=a",))]:
            d = os.path.join(work, "budowy", name, "kat-" + name)          # różne ścieżki katalogów
            shutil.copytree(os.path.join(LAB, "app"), d)
            b[name] = mvn(d, extra)
            time.sleep(2.2)                                                   # różny czas (rozdzielczość ZIP: 2 s)
        dz1, dz2 = zip_dates(b["z_ts_1"]), zip_dates(b["z_ts_2"])
        db1, db2 = zip_dates(b["bez_ts_1"]), zip_dates(b["bez_ts_2"])
        out["powtarzalnosc"] = {
            "z_timestamp": {"sha1": sha(b["z_ts_1"]), "sha2": sha(b["z_ts_2"]), "identyczne": sha(b["z_ts_1"]) == sha(b["z_ts_2"]),
                            "daty_wpisow": sorted({"%04d-%02d-%02d %02d:%02d:%02d" % v for v in dz1.values()})},
            "bez_timestamp": {"sha1": sha(b["bez_ts_1"]), "sha2": sha(b["bez_ts_2"]), "identyczne": sha(b["bez_ts_1"]) == sha(b["bez_ts_2"]),
                              "wpisy": len(db1), "rozne_daty": sum(1 for k in db1 if db1[k] != db2.get(k)),
                              "przyklad": [k for k in db1 if db1[k] != db2.get(k)][:3]},
            "rozmiar_jar": os.path.getsize(b["z_ts_1"]),
        }
        jar = b["z_ts_1"]
        digest = sha(jar)
        # 2) proweniencja i podpis
        src = os.path.join(work, "zrodla")
        shutil.copytree(os.path.join(LAB, "app"), src)
        git(src, "init", "-q", "-b", "main")
        git(src, "add", "-A")
        git(src, "commit", "-q", "-m", "Wydanie 1.4.0")
        git(src, "tag", "v1.4.0")
        commit = git(src, "rev-parse", "HEAD")
        jdk = run([os.path.join(JAVA_HOME, "bin", "java"), "-version"])[2].splitlines()[0]
        cs = os.path.join(work, "cosign.exe")
        fetch(f"https://github.com/sigstore/cosign/releases/download/v{COSIGN_V}/cosign-windows-amd64.exe", cs)
        env = {**os.environ, "COSIGN_PASSWORD": "lab-haslo-klucza", "COSIGN_YES": "true"}
        keys = {}
        for who in ["ci", "atakujacy"]:
            kd = os.path.join(work, "klucze-" + who)
            os.makedirs(kd)
            subprocess.run([cs, "generate-key-pair"], cwd=kd, env=env, capture_output=True)
            keys[who] = (os.path.join(kd, "cosign.key"), os.path.join(kd, "cosign.pub"))

        def attest(artifact, pred, key, name):
            pp, bp = os.path.join(work, name + ".pred.json"), os.path.join(work, name + ".bundle")
            json.dump(pred, open(pp, "w", encoding="utf-8"), indent=1)
            code, o, e = run([cs, "attest-blob", "--key", key, "--predicate", pp, "--type", "slsaprovenance1", "--tlog-upload=false",
                              "--use-signing-config=false", "--bundle", bp, artifact], env=env)
            if code:
                raise RuntimeError("attest-blob: " + e[-800:])
            return bp

        def verify(artifact, bundle, pub):
            code, o, e = run([cs, "verify-blob-attestation", "--key", pub, "--type", "slsaprovenance1", "--bundle", bundle,
                              "--insecure-ignore-tlog=true", artifact], env=env)
            msg = [l for l in (o + e).splitlines() if l.strip() and not l.startswith("WARNING")]
            return code, (msg[-1] if msg else "")[:160]

        def policy(artifact, bundle):
            """Polityka wdrożenia: po weryfikacji podpisu — treść proweniencji musi pasować do oczekiwań."""
            env_ = json.load(open(bundle, encoding="utf-8"))["dsseEnvelope"]
            st = json.loads(base64.b64decode(env_["payload"]))
            p = st["predicate"]
            errs = []
            if not any(s["digest"].get("sha256") == sha(artifact) for s in st["subject"]):
                errs.append("digest artefaktu nie zgadza się z subject")
            if p["runDetails"]["builder"]["id"] not in TRUSTED:
                errs.append("niezaufany builder: " + p["runDetails"]["builder"]["id"])
            if p["buildDefinition"]["externalParameters"]["repository"] != REPO:
                errs.append("inne repozytorium")
            if not p["buildDefinition"]["externalParameters"]["ref"].startswith("refs/tags/v"):
                errs.append("build nie z tagu wydania: " + p["buildDefinition"]["externalParameters"]["ref"])
            return errs, st

        now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        good = attest(jar, provenance(os.path.basename(jar), digest, commit, "refs/tags/v1.4.0", BUILDER, jdk, now, now), keys["ci"][0], "dobra")
        code, msg = verify(jar, good, keys["ci"][1])
        errs, st = policy(jar, good)
        out["proweniencja"] = {"statement": st, "commit": commit, "jdk": jdk}
        sc = {"A_prawidlowy": {"podpis_kod": code, "podpis": msg, "polityka": errs}}
        # B: podmieniony JAR (dodana klasa) z tą samą proweniencją
        evil = os.path.join(work, "rozliczenia-1.4.0-podmieniony.jar")
        shutil.copy(jar, evil)
        with zipfile.ZipFile(evil, "a") as z:
            z.writestr("lab/Furtka.class", b"\xca\xfe\xba\xbe")
        code, msg = verify(evil, good, keys["ci"][1])
        sc["B_podmieniony_jar"] = {"podpis_kod": code, "podpis": msg}
        # C: atakujący podpisuje własną proweniencję własnym kluczem (wygląda identycznie)
        fake = attest(evil, provenance(os.path.basename(jar), sha(evil), commit, "refs/tags/v1.4.0", BUILDER, jdk, now, now), keys["atakujacy"][0], "falszywa")
        code, msg = verify(evil, fake, keys["ci"][1])
        sc["C_obcy_klucz"] = {"podpis_kod": code, "podpis": msg}
        # D: prawdziwy klucz CI, ale build z gałęzi funkcji przez niezaufany runner (np. self-hosted dewelopera)
        branch = attest(jar, provenance(os.path.basename(jar), digest, commit, "refs/heads/feature/szybka-poprawka",
                                        "https://ci.firma.pl/builders/self-hosted-dev@v1", jdk, now, now), keys["ci"][0], "galaz")
        code, msg = verify(jar, branch, keys["ci"][1])
        errs, _ = policy(jar, branch)
        sc["D_galaz_i_runner"] = {"podpis_kod": code, "podpis": msg, "polityka": errs}
        # E: niezależna odbudowa (inny katalog, inny czas) — ten sam digest, więc ta sama proweniencja pasuje
        code, msg = verify(b["z_ts_2"], good, keys["ci"][1])
        sc["E_niezalezna_odbudowa"] = {"podpis_kod": code, "podpis": msg, "polityka": policy(b["z_ts_2"], good)[0]}
        out["scenariusze"] = sc
        # 3) prawdziwa proweniencja SLSA L3 z GitHub Actions
        sv = os.path.join(work, "slsa-verifier.exe")
        rel = f"https://github.com/slsa-framework/slsa-verifier/releases/download/v{SLSAV_V}/"
        fetch(rel + "slsa-verifier-windows-amd64.exe", sv)
        for f in ["slsa-verifier-windows-amd64.exe.intoto.jsonl", "slsa-verifier-linux-amd64.intoto.jsonl"]:
            fetch(rel + f, os.path.join(work, f))
        prov = os.path.join(work, "slsa-verifier-windows-amd64.exe.intoto.jsonl")
        line = json.loads(open(prov, encoding="utf-8").readline())
        stmt = json.loads(base64.b64decode(line.get("dsseEnvelope", line).get("payload")))
        pred = stmt["predicate"]
        real = {"predicateType": stmt["predicateType"], "builder": pred.get("builder", {}).get("id") or pred.get("runDetails", {}).get("builder", {}).get("id"),
                "subjects": len(stmt["subject"]), "rozmiar_jsonl": os.path.getsize(prov)}
        def slsav(prov_path, tag):
            code, o, e = run([sv, "verify-artifact", sv, "--provenance-path", prov_path, "--source-uri", "github.com/slsa-framework/slsa-verifier",
                              "--source-tag", tag], t=300)
            lines = [l for l in (o + e).splitlines() if l.strip()]
            return {"kod": code, "wynik": (lines[-1] if lines else "")[:200], "builder": next((l.split("builder")[-1].strip(" :") for l in lines if "Verified build using builder" in l), "")}
        real["dobry_tag"] = slsav(prov, f"v{SLSAV_V}")
        real["zly_tag"] = slsav(prov, "v2.7.0")
        real["zla_proweniencja"] = slsav(os.path.join(work, "slsa-verifier-linux-amd64.intoto.jsonl"), f"v{SLSAV_V}")
        out["slsa_verifier"] = real
    finally:
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
