"""Lab 24/06: sekrety w repozytorium — wykrywanie (gitleaks), sprzątanie historii (git filter-repo), rotacja
i pre-commit. Bez Dockera: gitleaks 8.30.1 (Windows, z GitHub) i git-filter-repo (pip --target) w katalogu roboczym.

Repozytorium „sklep” budowane przez lab: 5 fikcyjnych sekretów losowanych przy każdym uruchomieniu (nie ma ich w kodzie
labu) w różnych miejscach historii — plik .env usunięty później, skrypt w bieżącym drzewie, log CI usunięty, klucz
prywatny, klucz zakodowany base64 na gałęzi funkcji — plus wewnętrzny token firmy (wymaga własnej reguły) i pułapki
(przykładowy klucz z dokumentacji AWS, „changeme”).
Uruchom (po source env.sh): python -I ns24_06_secrets_lab.py [--json]
"""
import base64
import io
import json
import os
import random
import shutil
import string
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
GL_VER = "8.30.1"
FR_VER = "2.47.0"
R = random.Random()


def pick(alphabet, n):
    return "".join(R.choice(alphabet) for _ in range(n))


AN = string.ascii_letters + string.digits


def run(cmd, cwd=None, inp=None, env=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, input=inp, env=env or os.environ, timeout=600)
    return r.returncode, r.stdout.decode("utf-8", "replace") + r.stderr.decode("utf-8", "replace")


def git(repo, *a):
    code, o = run(["git", "-c", "user.name=Lab", "-c", "user.email=lab@example.invalid", "-c", "commit.gpgsign=false",
                   "-c", "core.autocrlf=false", "-c", "init.defaultBranch=main", *a], cwd=repo)
    if code and a[0] != "commit":
        raise RuntimeError(f"git {a}: {o}")
    return code, o


def write(repo, path, text):
    p = os.path.join(repo, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def commit(repo, msg):
    git(repo, "add", "-A")
    return git(repo, "commit", "-q", "-m", msg)


def build_repo(repo, s):
    os.makedirs(repo)
    git(repo, "init", "-q")
    write(repo, "src/main/resources/application.properties", "spring.datasource.url=jdbc:postgresql://db:5432/sklep\nspring.datasource.password=${DB_PASSWORD}\n")
    write(repo, "README.md", "Sklep. Przykład z dokumentacji AWS: AKIAIOSFODNN7EXAMPLE\nHasło testowe w docker-compose: changeme\n")
    commit(repo, "Szkielet aplikacji")
    write(repo, ".env", f"AWS_ACCESS_KEY_ID={s['aws_id']}\nAWS_SECRET_ACCESS_KEY={s['aws_secret']}\nDB_PASSWORD={s['db']}\n")
    commit(repo, "Konfiguracja lokalna")
    write(repo, ".gitignore", ".env\n")
    os.remove(os.path.join(repo, ".env"))
    commit(repo, "Usuń .env, dodaj .gitignore")
    write(repo, "scripts/deploy.sh", f"#!/bin/sh\n# wdrożenie z laptopa\nexport GITHUB_TOKEN={s['github']}\ngh release create v1.0\n")
    commit(repo, "Skrypt wdrożenia")
    write(repo, "ci/build.log", f"[INFO] Building sklep\n[INFO] notify {s['slack']}\n[INFO] BUILD SUCCESS\n")
    commit(repo, "Log z nieudanego buildu do analizy")
    os.remove(os.path.join(repo, "ci/build.log"))
    commit(repo, "Usuń log")
    write(repo, "src/main/resources/certs/klient.pem", s["pem"])
    commit(repo, "Certyfikat klienta mTLS")
    os.remove(os.path.join(repo, "src/main/resources/certs/klient.pem"))
    commit(repo, "Usuń klucz")
    write(repo, "src/main/resources/application-dev.properties", f"sklep.internal.token={s['internal']}\n")
    commit(repo, "Token API wewnętrznego")
    git(repo, "checkout", "-q", "-b", "feature/platnosci")
    enc = base64.b64encode(f"stripe.api-key={s['stripe']}".encode()).decode()
    write(repo, "src/main/resources/platnosci.b64", enc + "\n")
    commit(repo, "Płatności: konfiguracja (base64)")
    git(repo, "checkout", "-q", "main")


def secrets():
    pem_body = "\n".join(base64.b64encode(bytes(R.getrandbits(8) for _ in range(48))).decode() for _ in range(8))
    return {
        "aws_id": "AK" + "IA" + pick(string.ascii_uppercase + "234567", 16),
        "aws_secret": pick(AN + "/+", 40),
        "db": pick(AN, 20),
        "github": "gh" + "p_" + pick(AN, 36),
        "slack": "https://hooks." + "slack.com/services/T" + pick(string.ascii_uppercase + string.digits, 10) + "/B" + pick(string.ascii_uppercase + string.digits, 10) + "/" + pick(AN, 24),
        "pem": "-----BEGIN " + "RSA PRIVATE KEY-----\n" + pem_body + "\n-----END RSA PRIVATE KEY-----\n",
        "stripe": "sk_" + "live_" + pick(AN, 32),
        "internal": "SKLEP-" + pick(string.ascii_uppercase + string.digits, 32),
    }


def gitleaks(gl, mode, target, *extra):
    rep = os.path.join(os.path.dirname(gl), f"r{R.randint(0, 10**9)}.json")
    code, o = run([gl, mode, target, "--no-banner", "--redact", "--report-format", "json", "--report-path", rep, *extra])
    d = json.load(open(rep, encoding="utf-8")) if os.path.exists(rep) else []
    if os.path.exists(rep):
        os.remove(rep)
    return {"kod": code, "liczba": len(d), "ustalenia": sorted({(x["RuleID"], x["File"].replace("\\", "/"), (x.get("Commit") or "")[:7]) for x in d})}


def main():
    base = os.environ.get("LAB_TMP") or os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2406_", dir=base)
    out = {}
    try:
        data = urllib.request.urlopen(urllib.request.Request(
            f"https://github.com/gitleaks/gitleaks/releases/download/v{GL_VER}/gitleaks_{GL_VER}_windows_x64.zip", headers={"User-Agent": "lab-client"}), timeout=120).read()
        zipfile.ZipFile(io.BytesIO(data)).extract("gitleaks.exe", work)
        gl = os.path.join(work, "gitleaks.exe")
        code, o = run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--target", os.path.join(work, "py"), f"git-filter-repo=={FR_VER}"])
        if code:
            raise RuntimeError("pip: " + o)
        s = secrets()
        repo = os.path.join(work, "sklep")
        build_repo(repo, s)
        out["historia"] = git(repo, "log", "--all", "--oneline")[1].strip().splitlines()
        # skany
        out["skan_drzewo"] = gitleaks(gl, "dir", repo)
        out["skan_historia"] = gitleaks(gl, "git", repo)
        out["skan_historia_dekodowanie"] = gitleaks(gl, "git", repo, "--max-decode-depth", "2")
        cfg = os.path.join(work, "gitleaks.toml")
        open(cfg, "w", encoding="utf-8").write('[extend]\nuseDefault = true\n\n[[rules]]\nid = "sklep-internal-token"\ndescription = "Wewnętrzny token API sklepu"\nregex = \'\'\'SKLEP-[A-Z0-9]{32}\'\'\'\nkeywords = ["sklep-"]\n')
        out["skan_wlasna_regula"] = gitleaks(gl, "git", repo, "--max-decode-depth", "2", "--config", cfg)
        shallow = os.path.join(work, "plytki")
        run(["git", "clone", "-q", "--depth", "1", "file://" + repo.replace("\\", "/"), shallow])
        out["skan_plytki_klon"] = gitleaks(gl, "git", shallow, "--config", cfg)
        # klon zrobiony przed sprzątaniem (współpracownik, fork, cache CI)
        stary = os.path.join(work, "stary-klon")
        run(["git", "clone", "-q", "--mirror", repo, stary])
        # sprzątanie historii
        before = set(git(repo, "rev-list", "--all")[1].split())
        repl = os.path.join(work, "zamiany.txt")
        open(repl, "w", encoding="utf-8").write("\n".join(f"{v.strip()}==>***USUNIETE***" for k, v in s.items() if k != "pem") + "\n")
        env = {**os.environ, "PYTHONPATH": os.path.join(work, "py")}
        fr = [sys.executable, "-m", "git_filter_repo", "--force"]
        c1, o1 = run(fr + ["--invert-paths", "--path", ".env", "--path", "ci/build.log", "--path", "src/main/resources/certs/klient.pem",
                           "--path", "src/main/resources/platnosci.b64"], cwd=repo, env=env)
        c2, o2 = run(fr + ["--replace-text", repl], cwd=repo, env=env)
        if c1 or c2:
            raise RuntimeError("filter-repo: " + o1[-800:] + o2[-800:])
        after = set(git(repo, "rev-list", "--all")[1].split())
        out["filter_repo"] = {"commity_przed": len(before), "commity_po": len(after), "wspolne": len(before & after)}
        out["skan_po_sprzataniu"] = gitleaks(gl, "git", repo, "--max-decode-depth", "2", "--config", cfg)
        out["skan_stary_klon"] = gitleaks(gl, "git", stary, "--max-decode-depth", "2", "--config", cfg)
        # rotacja (symulacja dostawcy): stary klucz unieważniony, nowy tylko w menedżerze sekretów
        provider = {k: {"aktywny": False, "powod": "ujawniony w repozytorium"} for k in ("aws_id", "github", "slack", "stripe", "internal", "db", "pem")}
        out["rotacja"] = {"uniewaznione": len(provider), "nowe_w_menedzerze": len(provider), "w_repo": 0}
        # pre-commit
        hook = os.path.join(repo, ".git", "hooks", "pre-commit")
        with open(hook, "w", encoding="utf-8", newline="\n") as f:
            f.write("#!/bin/sh\n# gitleaks na zmianach w indeksie — blokuje commit z sekretem\n"
                    f'"{gl.replace(chr(92), "/")}" git --pre-commit --staged --redact --no-banner --config "{cfg.replace(chr(92), "/")}"\n')
        nowy = "sk_" + "live_" + pick(AN, 32)
        write(repo, "src/main/resources/application-prod.properties", f"stripe.api-key={nowy}\n")
        c, o = commit(repo, "Klucz produkcyjny")
        out["pre_commit_sekret"] = {"kod": c, "komunikat": next((l.strip() for l in o.splitlines() if "leaks found" in l or "Finding" in l), o.strip()[-160:])}
        write(repo, "src/main/resources/application-prod.properties", "stripe.api-key=${STRIPE_API_KEY}\n")
        c, o = commit(repo, "Klucz ze zmiennej środowiskowej")
        out["pre_commit_czysty"] = {"kod": c}
        write(repo, "src/test/resources/fixture.properties", f"stripe.api-key={nowy}  # gitleaks:allow\n")
        c, o = commit(repo, "Fikstura testowa")
        out["pre_commit_allow"] = {"kod": c}
        out["wersje"] = {"gitleaks": run([gl, "version"])[1].strip(), "git-filter-repo": FR_VER}
    finally:
        shutil.rmtree(work, ignore_errors=True)
        if os.path.exists(work):
            subprocess.run(["cmd", "/c", "rd", "/s", "/q", work], capture_output=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
