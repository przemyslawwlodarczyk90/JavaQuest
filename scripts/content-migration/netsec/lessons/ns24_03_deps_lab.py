"""Lab 24/03: bezpieczeństwo zależności Maven i Gradle — bez Dockera.

1. Projekt z podatną zależnością przechodnią (commons-configuration2 2.7 → commons-text 1.8): dependency:tree,
   lista rozwiązanych wersji i zapytania do OSV.dev (tylko publiczne współrzędne Maven).
2. Trzy warianty naprawy: dependencyManagement (wymuszenie wersji przechodniej), aktualizacja zależności
   bezpośredniej, oba — z ponownym zapytaniem OSV.
3. Sumy kontrolne Maven: repozytorium plikowe z artefaktem podmienionym po wygenerowaniu .sha1 —
   rozwiązanie zwykłe (ostrzeżenie) i z --strict-checksums (błąd).
4. Dependency confusion: repozytorium „wewnętrzne” (com.sklep:platnosci-core 1.0.0) i „publiczne” (99.0.0) —
   zakres wersji vs wersja przypięta.
5. Gradle 9 dependency verification: --write-verification-metadata sha256, potem zmieniona suma i nowa,
   niezweryfikowana zależność.
Wszystkie pliki robocze (lokalne repozytoria Mavena, Gradle, GRADLE_USER_HOME) w target/tmp — usuwane na końcu.
Uruchom: python -I ns24_03_deps_lab.py [--json]
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
MVNW = os.path.join(ROOT, "mvnw.cmd")
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
GRADLE = "9.9.4"
UA = {"User-Agent": "lab-client", "Content-Type": "application/json"}
ENV = {**os.environ, "JAVA_HOME": JAVA_HOME}


def sh(cmd, cwd=None, t=1800, env=None):
    r = subprocess.run(cmd, capture_output=True, timeout=t, cwd=cwd, env=env or ENV)
    return r.returncode, r.stdout.decode("utf-8", "replace") + r.stderr.decode("utf-8", "replace")


def mvn(pom, *args, repo=None):
    a = [MVNW, "-B", "-f", pom, *args]
    if repo:
        a.append(f"-Dmaven.repo.local={repo}")
    return sh(a, cwd=ROOT)


POM = """<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>lab</groupId><artifactId>ns24-03-{name}</artifactId><version>1.0</version>
  <properties><maven.compiler.release>21</maven.compiler.release></properties>
  {dm}
  <dependencies>
    <dependency><groupId>org.apache.commons</groupId><artifactId>commons-configuration2</artifactId><version>{cfg}</version></dependency>
  </dependencies>
</project>"""
DM = """<dependencyManagement><dependencies>
    <dependency><groupId>org.apache.commons</groupId><artifactId>commons-text</artifactId><version>1.15.0</version></dependency>
  </dependencies></dependencyManagement>"""


def osv(coords):
    q = {"queries": [{"package": {"name": f"{g}:{a}", "ecosystem": "Maven"}, "version": v} for g, a, v in coords]}
    req = urllib.request.Request("https://api.osv.dev/v1/querybatch", data=json.dumps(q).encode(), headers=UA)
    res = json.load(urllib.request.urlopen(req, timeout=60))["results"]
    out = {}
    for (g, a, v), r in zip(coords, res):
        ids = [x["id"] for x in r.get("vulns", [])]
        if ids:
            out[f"{g}:{a}:{v}"] = ids
    return out


def osv_details(ids):
    det = {}
    for i in ids:
        d = json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.osv.dev/v1/vulns/{i}", headers={"User-Agent": "lab-client"}), timeout=60))
        det[i] = {"aliasy": [x for x in d.get("aliases", []) if x.startswith("CVE")], "opis": (d.get("summary") or d.get("details", ""))[:110]}
    return det


def resolve(work, name, cfg, dm):
    d = os.path.join(work, name)
    os.makedirs(d)
    pom = os.path.join(d, "pom.xml")
    open(pom, "w", encoding="utf-8").write(POM.format(name=name, cfg=cfg, dm=DM if dm else ""))
    tree = os.path.join(d, "tree.txt")
    lst = os.path.join(d, "list.txt")
    c1, o1 = mvn(pom, "-q", "dependency:tree", "-Dverbose", f"-DoutputFile={tree}")
    c2, o2 = mvn(pom, "-q", "dependency:list", f"-DoutputFile={lst}", "-DincludeScope=runtime")
    if c1 or c2:
        raise RuntimeError(name + ": " + (o1 + o2)[-2000:])
    coords = []
    for line in open(lst, encoding="utf-8"):
        m = re.match(r"\s+([\w.\-]+):([\w.\-]+):jar:([\w.\-]+):(\w+)", line)
        if m:
            coords.append((m.group(1), m.group(2), m.group(3)))
    vul = osv(coords)
    return {"drzewo": open(tree, encoding="utf-8").read().strip().splitlines(), "rozwiazane": [":".join(c) for c in coords], "podatne": vul}


def checksum_demo(work):
    """Repozytorium plikowe z artefaktem podmienionym po wygenerowaniu sumy SHA-1."""
    remote = os.path.join(work, "remote")
    base = os.path.join(remote, "lab", "evil", "biblioteka", "1.0")
    os.makedirs(base)
    jar = os.path.join(base, "biblioteka-1.0.jar")
    with zipfile.ZipFile(jar, "w") as z:
        z.writestr("lab/Info.txt", "oryginalna biblioteka")
    pomd = os.path.join(base, "biblioteka-1.0.pom")
    open(pomd, "w", encoding="utf-8").write('<project><modelVersion>4.0.0</modelVersion><groupId>lab.evil</groupId><artifactId>biblioteka</artifactId><version>1.0</version></project>')
    for f in (jar, pomd):
        open(f + ".sha1", "w").write(hashlib.sha1(open(f, "rb").read()).hexdigest())
    orig = hashlib.sha1(open(jar, "rb").read()).hexdigest()
    with zipfile.ZipFile(jar, "a") as z:                                  # podmiana po opublikowaniu sumy
        z.writestr("lab/Payload.class", b"\xca\xfe\xba\xbe-podmieniony")
    new = hashlib.sha1(open(jar, "rb").read()).hexdigest()
    d = os.path.join(work, "chk")
    os.makedirs(d)
    pom = os.path.join(d, "pom.xml")
    url = "file:///" + remote.replace("\\", "/")
    open(pom, "w", encoding="utf-8").write(f"""<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion>
  <groupId>lab</groupId><artifactId>chk</artifactId><version>1.0</version>
  <repositories><repository><id>lab-remote</id><url>{url}</url></repository></repositories>
  <dependencies><dependency><groupId>lab.evil</groupId><artifactId>biblioteka</artifactId><version>1.0</version></dependency></dependencies>
</project>""")
    res = {"sha1_opublikowany": orig[:12], "sha1_pobrany": new[:12]}
    for mode, extra in (("zwykle", []), ("strict", ["--strict-checksums"])):
        repo = os.path.join(work, "m2-" + mode)
        code, o = mvn(pom, *extra, "dependency:resolve", repo=repo)
        warn = [l.strip() for l in o.splitlines() if "biblioteka-1.0.jar" in l and ("hecksum" in l or "Checksum" in l)]
        res[mode] = {"kod": code, "w_repo_lokalnym": os.path.exists(os.path.join(repo, "lab", "evil", "biblioteka", "1.0", "biblioteka-1.0.jar")),
                     "komunikat": (warn[0] if warn else "")[:200]}
    return res


def confusion_demo(work):
    repos = {}
    for name, ver in (("wewnetrzne", "1.0.0"), ("publiczne", "99.0.0")):
        base = os.path.join(work, "repo-" + name, "com", "sklep", "platnosci-core", ver)
        os.makedirs(base)
        jar = os.path.join(base, f"platnosci-core-{ver}.jar")
        with zipfile.ZipFile(jar, "w") as z:
            z.writestr("pochodzenie.txt", name)
        open(os.path.join(base, f"platnosci-core-{ver}.pom"), "w", encoding="utf-8").write(
            f'<project><modelVersion>4.0.0</modelVersion><groupId>com.sklep</groupId><artifactId>platnosci-core</artifactId><version>{ver}</version></project>')
        meta = os.path.join(work, "repo-" + name, "com", "sklep", "platnosci-core", "maven-metadata.xml")
        open(meta, "w", encoding="utf-8").write(f'<metadata><groupId>com.sklep</groupId><artifactId>platnosci-core</artifactId><versioning><latest>{ver}</latest><release>{ver}</release><versions><version>{ver}</version></versions></versioning></metadata>')
        repos[name] = "file:///" + os.path.join(work, "repo-" + name).replace("\\", "/")
    res = {}
    for case, version in (("zakres", "[1.0,)"), ("przypieta", "1.0.0")):
        d = os.path.join(work, "conf-" + case)
        os.makedirs(d)
        pom = os.path.join(d, "pom.xml")
        open(pom, "w", encoding="utf-8").write(f"""<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion>
  <groupId>lab</groupId><artifactId>conf</artifactId><version>1.0</version>
  <repositories>
    <repository><id>wewnetrzne</id><url>{repos['wewnetrzne']}</url></repository>
    <repository><id>publiczne</id><url>{repos['publiczne']}</url></repository>
  </repositories>
  <dependencies><dependency><groupId>com.sklep</groupId><artifactId>platnosci-core</artifactId><version>{version}</version></dependency></dependencies>
</project>""")
        lst = os.path.join(d, "list.txt")
        code, o = mvn(pom, "-q", "dependency:list", f"-DoutputFile={lst}", repo=os.path.join(work, "m2-conf-" + case))
        got = re.findall(r"com\.sklep:platnosci-core:jar:([\w.]+)", open(lst, encoding="utf-8").read()) if os.path.exists(lst) else []
        res[case] = {"deklaracja": version, "kod": code, "rozwiazana": got[0] if got else "-",
                     "zrodlo": "publiczne (atakujący)" if got and got[0] == "99.0.0" else "wewnętrzne"}
    return res


def gradle_demo(work):
    gzip = os.path.join(work, "gradle.zip")
    urllib.request.urlretrieve(f"https://services.gradle.org/distributions/gradle-{GRADLE}-bin.zip", gzip)
    with zipfile.ZipFile(gzip) as z:
        z.extractall(work)
    os.remove(gzip)
    gradle = os.path.join(work, f"gradle-{GRADLE}", "bin", "gradle.bat")
    proj = os.path.join(work, "gproj")
    os.makedirs(proj)
    open(os.path.join(proj, "settings.gradle.kts"), "w").write('rootProject.name = "ns24-03"\n')
    build = os.path.join(proj, "build.gradle.kts")
    deps = 'dependencies {\n    implementation("org.apache.commons:commons-configuration2:2.15.1")\n}\n'
    task = ('\ntasks.register("resolveRuntime") {\n    val cp = configurations.runtimeClasspath\n'
            '    doLast { cp.get().files.forEach { println(it.name) } }\n}\n')   # pobiera artefakty → weryfikacja
    open(build, "w").write('plugins { java }\nrepositories { mavenCentral() }\n' + deps + task)
    env = {**ENV, "GRADLE_USER_HOME": os.path.join(work, "gradle-home"), "GRADLE_OPTS": "-Dorg.gradle.daemon=false"}
    g = lambda *a: sh([gradle, "--no-daemon", "-q", "--console=plain", *a], cwd=proj, env=env, t=1800)
    res = {"wersja": GRADLE}
    code, o = g("--write-verification-metadata", "sha256", "resolveRuntime")
    meta = os.path.join(proj, "gradle", "verification-metadata.xml")
    if code or not os.path.exists(meta):
        raise RuntimeError("gradle write: " + o[-2000:])
    xml = open(meta, encoding="utf-8").read()
    res["metadane"] = {"komponenty": xml.count("<component "), "sumy_sha256": xml.count("<sha256 "), "rozmiar_B": len(xml.encode())}
    res["fragment"] = re.search(r'(<component group="org.apache.commons" name="commons-text".*?</component>)', xml, re.S).group(1)
    code, o = g("resolveRuntime")
    res["zgodne"] = {"kod": code, "pliki": o.split()}
    # 1) zmieniona suma (symulacja podmienionego artefaktu w repozytorium/cache)
    bad = re.sub(r'(<component group="org.apache.commons" name="commons-text".*?<sha256 value=")([0-9a-f]{8})', lambda m: m.group(1) + "00000000", xml, count=1, flags=re.S)
    open(meta, "w", encoding="utf-8").write(bad)
    code, o = g("resolveRuntime")
    res["zmieniona_suma"] = {"kod": code, "komunikat": next((l.strip() for l in o.splitlines() if "erification failed" in l), "")[:220], "wyjscie": [l.strip() for l in o.splitlines() if l.strip()][:12],
                             "szczegol": next((l.strip() for l in o.splitlines() if "commons-text" in l), "")[:220]}
    open(meta, "w", encoding="utf-8").write(xml)
    # 2) nowa zależność bez wpisu w metadanych
    open(build, "w").write('plugins { java }\nrepositories { mavenCentral() }\n' + deps.replace("}\n", '    implementation("com.google.code.gson:gson:2.13.1")\n}\n') + task)
    code, o = g("resolveRuntime")
    res["nowa_zaleznosc"] = {"kod": code, "szczegol": next((l.strip() for l in o.splitlines() if "gson" in l), "")[:220], "wyjscie": [l.strip() for l in o.splitlines() if l.strip()][:12]}
    return res


def wipe(path):
    """Usuwa katalog roboczy także przy plikach tylko do odczytu i chwilowych blokadach (Gradle, antywirus)."""
    import time
    for _ in range(5):
        shutil.rmtree(path, ignore_errors=True)
        if not os.path.exists(path):
            return
        time.sleep(2)
    subprocess.run(["cmd", "/c", "rd", "/s", "/q", path], capture_output=True)
    if os.path.exists(path):
        raise RuntimeError("nie udało się usunąć " + path)


def main():
    base = os.path.join(HERE, "target", "tmp")
    os.makedirs(base, exist_ok=True)
    work = tempfile.mkdtemp(prefix="ns2403_", dir=base)
    out = {}
    try:
        out["warianty"] = {
            "podatny": resolve(work, "podatny", "2.7", False),
            "dependencyManagement": resolve(work, "dm", "2.7", True),
            "aktualizacja_2.11.0": resolve(work, "akt", "2.11.0", False),
            "aktualna_2.15.1": resolve(work, "akt2", "2.15.1", False),
        }
        ids = sorted({i for v in out["warianty"].values() for l in v["podatne"].values() for i in l})
        out["osv"] = osv_details(ids)
        out["sumy"] = checksum_demo(work)
        out["confusion"] = confusion_demo(work)
        out["gradle"] = gradle_demo(work)
    finally:
        wipe(work)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
