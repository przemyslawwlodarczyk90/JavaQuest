"""Lab 24/04: SBOM CycloneDX + VEX z dowodami osiągalności — bez Dockera.

Aplikacja ns24_04_vex_lab (commons-text 1.9, jackson-databind 2.13.0, snakeyaml 1.33):
1. Maven: package, copy-dependencies, SBOM CycloneDX 1.6 (cyclonedx-maven-plugin).
2. OSV.dev: podatności dla komponentów SBOM-u.
3. Dowody: jdeps (które klasy bibliotek aplikacja używa i co z nich jest osiągalne w grafie klas biblioteki),
   javap (czy kod włącza funkcje wymagane przez CVE), uruchomienie (czy niezaufany YAML tworzy dowolny typ).
4. VEX: CycloneDX 1.6 (vulnerabilities[].analysis) i OpenVEX — not_affected tylko z dowodem; reszta in_triage.
5. Wariant po aktualizacji bibliotek: te same kroki.
Pliki robocze w target/ labu (D:), usuwane na końcu; temp JVM i Pythona — wg TMP/TEMP (env.sh: D:).
Uruchom: python -I ns24_04_vex_lab.py [--json]
"""
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request
from collections import deque

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns24_04_vex_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
JAVA_HOME = os.environ.get("JAVA_HOME") or r"C:\Users\kapit\.jdks\temurin-25.0.5"
JBIN = os.path.join(JAVA_HOME, "bin")
ENV = {**os.environ, "JAVA_HOME": JAVA_HOME}
UA = {"User-Agent": "lab-client"}
VERSIONS = {"przed": {"text.version": "1.9", "jackson.version": "2.13.0", "yaml.version": "1.33"},
            "po": {"text.version": "1.15.0", "jackson.version": "2.23.0", "yaml.version": "2.7"}}
EVIL_YAML = '!!java.io.File ["/nie/istnieje/plik-z-yaml"]'   # nieszkodliwy dowód: YAML tworzy dowolny typ Javy
TEXT4SHELL = {"org.apache.commons.text.lookup.ScriptStringLookup", "org.apache.commons.text.lookup.StringLookupFactory",
              "org.apache.commons.text.lookup.DnsStringLookup", "org.apache.commons.text.lookup.UrlStringLookup"}


def sh(cmd, cwd=None, t=900):
    r = subprocess.run(cmd, capture_output=True, timeout=t, cwd=cwd, env=ENV)
    return r.returncode, r.stdout.decode("utf-8", "replace") + r.stderr.decode("utf-8", "replace")


def build(v):
    shutil.rmtree(os.path.join(LAB, "target"), ignore_errors=True)
    props = [f"-D{k}={x}" for k, x in VERSIONS[v].items()]
    mvn = [os.path.join(ROOT, "mvnw.cmd"), "-q", "-B", "-f", os.path.join(LAB, "pom.xml"), *props]
    # dwa wywołania: obie wtyczki czytają właściwość outputDirectory
    for goals in (["package", "org.cyclonedx:cyclonedx-maven-plugin:2.9.3:makeBom", "-DoutputFormat=json", "-DoutputName=bom", "-DschemaVersion=1.6"],
                  ["dependency:copy-dependencies", "-DoutputDirectory=" + os.path.join(LAB, "target", "libs")]):
        code, o = sh(mvn + goals, cwd=ROOT, t=1800)
        if code:
            raise RuntimeError("maven: " + o[-2500:])
    return json.load(open(os.path.join(LAB, "target", "bom.json"), encoding="utf-8"))


def osv(comps):
    q = {"queries": [{"package": {"name": f'{c["group"]}:{c["name"]}', "ecosystem": "Maven"}, "version": c["version"]} for c in comps]}
    res = json.load(urllib.request.urlopen(urllib.request.Request("https://api.osv.dev/v1/querybatch", data=json.dumps(q).encode(),
                                                                  headers={**UA, "Content-Type": "application/json"}), timeout=60))["results"]
    out = []
    for c, r in zip(comps, res):
        for x in r.get("vulns", []):
            d = json.load(urllib.request.urlopen(urllib.request.Request(f'https://api.osv.dev/v1/vulns/{x["id"]}', headers=UA), timeout=60))
            cve = next((a for a in d.get("aliases", []) if a.startswith("CVE-")), x["id"])
            fixed = sorted({e["fixed"] for a in d["affected"] for rg in a.get("ranges", []) for e in rg["events"] if "fixed" in e})
            out.append({"id": cve, "ghsa": x["id"], "komponent": c["bom-ref"], "nazwa": c["name"], "wersja": c["version"],
                        "opis": (d.get("summary") or "")[:110], "poprawki": fixed})
    return out


def jdeps_edges(*args):
    code, o = sh([os.path.join(JBIN, "jdeps"), "-verbose:class", "-filter:none", "--multi-release", "21", *args])
    edges = []
    for line in o.splitlines():
        m = re.match(r"\s+(\S+)\s+->\s+(\S+)\s+(\S+)", line)
        if m:
            edges.append((m.group(1), m.group(2), m.group(3)))
    return edges


def evidence():
    libs = os.path.join(LAB, "target", "libs")
    classes = os.path.join(LAB, "target", "classes")
    jars = os.pathsep.join(sorted(glob.glob(os.path.join(libs, "*.jar"))))      # jdeps nie przyjmuje „*”
    app = [e for e in jdeps_edges("-cp", jars, classes) if e[0].startswith("lab.")]
    used = {}
    for src, dst, where in app:
        used.setdefault(where, set()).add(dst)
    # osiągalność w grafie klas commons-text od klas użytych przez aplikację
    tjar = glob.glob(os.path.join(libs, "commons-text-*.jar"))[0]
    graph = {}
    for s, d, _ in jdeps_edges(tjar):
        graph.setdefault(s.split("$")[0], set()).add(d.split("$")[0])
    start = {c for c in used.get(os.path.basename(tjar), set())}
    seen, q = set(start), deque(start)
    while q:
        for n in graph.get(q.popleft(), ()):
            if n.startswith("org.apache.commons.text") and n not in seen:
                seen.add(n)
                q.append(n)
    code, jp = sh([os.path.join(JBIN, "javap"), "-c", "-p", "-constants", os.path.join(classes, "lab", "ImportApp.class")])
    # uruchomienie: czy niezaufany YAML tworzy dowolny typ
    cp = classes + os.pathsep + os.path.join(libs, "*")
    code, run = sh([os.path.join(JBIN, "java"), "-Dstdout.encoding=UTF-8", "-cp", cp, "lab.ImportApp", "katalog zimowy", EVIL_YAML])
    last = [l for l in run.strip().splitlines() if l.strip()]
    return {
        "aplikacja_uzywa": {k: sorted(v) for k, v in used.items() if not k.startswith("java.")},
        "text_osiagalne_klasy": len(seen), "text_klasy_w_jarze": len({s for s in graph if s.startswith("org.apache.commons.text")}),
        "text4shell_osiagalne": sorted(seen & TEXT4SHELL),
        "javap_unwrap": "UNWRAP_SINGLE_VALUE_ARRAYS" in jp, "javap_enable": "DeserializationFeature" in jp,
        "javap_yaml_domyslny": bool(re.search(r'Method org/yaml/snakeyaml/Yaml\."<init>":\(\)V', jp)),
        "javap_objectoutputstream": "ObjectOutputStream" in jp,
        "uruchomienie_kod": code, "uruchomienie": last[-3:] if last else [],
        "yaml_dowolny_typ": any(l.startswith("java.io.File ") for l in last),
        "wyjatek": next((l.strip()[:200] for l in last if "Exception" in l and not l.strip().startswith("at ")), ""),
    }


def analyse(vulns, ev):
    """Reguły VEX: not_affected tylko z dowodem z labu; exploitable, gdy dowód potwierdza; reszta in_triage."""
    out = []
    for v in vulns:
        a = {"state": "in_triage", "justification": None, "response": ["update"], "detail": "brak analizy osiągalności — aktualizacja do wersji z poprawką"}
        if v["id"] == "CVE-2022-42889" and not ev["text4shell_osiagalne"]:
            a = {"state": "not_affected", "justification": "code_not_reachable", "response": ["update"],
                 "detail": f'aplikacja używa tylko {", ".join(c.split(".")[-1] for c in ev["aplikacja_uzywa"].get(next(k for k in ev["aplikacja_uzywa"] if k.startswith("commons-text")), []))}; '
                           f'z {ev["text_osiagalne_klasy"]} osiągalnych klas commons-text żadna nie należy do interpolatora (StringLookupFactory, ScriptStringLookup) — jdeps'}
        elif v["id"] in ("CVE-2022-42003", "CVE-2022-42004") and not ev["javap_unwrap"]:
            a = {"state": "not_affected", "justification": "requires_configuration", "response": ["update"],
                 "detail": "podatność wymaga DeserializationFeature.UNWRAP_SINGLE_VALUE_ARRAYS; bytecode aplikacji nie odwołuje się do tej funkcji (javap), domyślnie jest wyłączona"}
        elif v["id"] == "CVE-2021-46877" and not ev["javap_objectoutputstream"]:
            a = {"state": "not_affected", "justification": "code_not_reachable", "response": ["update"],
                 "detail": "dotyczy serializacji JDK obiektów JsonNode; aplikacja nie używa ObjectOutputStream ani JsonNode (javap, jdeps)"}
        elif v["id"] == "CVE-2022-1471" and ev["yaml_dowolny_typ"]:
            a = {"state": "exploitable", "justification": None, "response": ["update", "workaround_available"],
                 "detail": "aplikacja wczytuje YAML od użytkownika przez new Yaml().load(); dokument z tagiem !!java.io.File utworzył obiekt java.io.File — dowolny typ Javy (uruchomienie)"}
        out.append({**v, "analiza": a})
    return out


def cdx_vex(bom, analysed):
    serial = bom.get("serialNumber", "urn:uuid:0")
    return {"bomFormat": "CycloneDX", "specVersion": "1.6", "version": 1,
            "vulnerabilities": [{"id": v["id"], "source": {"name": "OSV", "url": f'https://osv.dev/vulnerability/{v["ghsa"]}'},
                                 "analysis": {k: x for k, x in (("state", v["analiza"]["state"]), ("justification", v["analiza"]["justification"]),
                                                                 ("response", v["analiza"]["response"]), ("detail", v["analiza"]["detail"])) if x},
                                 "affects": [{"ref": f'{serial.replace("urn:uuid:", "urn:cdx:")}/1#{v["komponent"]}'}]} for v in analysed]}


def openvex(analysed):
    st = {"not_affected": "not_affected", "exploitable": "affected", "in_triage": "under_investigation"}
    js = {"code_not_reachable": "vulnerable_code_not_in_execute_path", "requires_configuration": "vulnerable_code_cannot_be_controlled_by_adversary"}
    return {"@context": "https://openvex.dev/ns/v0.2.0", "@id": "https://sklep.example/vex/ns24-04-1", "author": "zespół Sklep",
            "timestamp": "2026-12-10T12:00:00Z", "version": 1,
            "statements": [{"vulnerability": {"name": v["id"]}, "products": [{"@id": "pkg:maven/lab/ns24-04-sklep-import@1.0.0"}],
                            "status": st[v["analiza"]["state"]], **({"justification": js[v["analiza"]["justification"]]} if v["analiza"]["justification"] else {}),
                            **({"action_statement": "Aktualizacja snakeyaml do 2.x lub SafeConstructor"} if v["analiza"]["state"] == "exploitable" else {})}
                           for v in analysed]}


def main():
    out = {}
    try:
        for variant in ("przed", "po"):
            bom = build(variant)
            comps = [c for c in bom["components"] if c.get("type") == "library"]
            vulns = osv(comps)
            ev = evidence()
            analysed = analyse(vulns, ev)
            vex = cdx_vex(bom, analysed)
            r = {"wersje": VERSIONS[variant], "sbom": {"komponenty": [f'{c["group"]}:{c["name"]}:{c["version"]}' for c in comps],
                                                       "serial": bom.get("serialNumber"), "przyklad_ref": comps[0]["bom-ref"]},
                 "podatnosci": len(vulns), "na_komponent": {}, "dowody": ev}
            for v in vulns:
                r["na_komponent"][v["nazwa"] + " " + v["wersja"]] = r["na_komponent"].get(v["nazwa"] + " " + v["wersja"], 0) + 1
            states = {}
            for v in analysed:
                states[v["analiza"]["state"]] = states.get(v["analiza"]["state"], 0) + 1
            r["stany"] = states
            r["do_dzialania"] = [v["id"] + " " + v["nazwa"] for v in analysed if v["analiza"]["state"] not in ("not_affected", "false_positive")]
            r["vex_cdx"] = [x for x in vex["vulnerabilities"] if x["analysis"]["state"] != "in_triage"]
            r["vex_cdx_rozmiar"] = len(json.dumps(vex))
            r["openvex"] = [s for s in openvex(analysed)["statements"] if s["status"] != "under_investigation"]
            r["kluczowe"] = [{"id": v["id"], "nazwa": v["nazwa"], "opis": v["opis"], "poprawki": v["poprawki"], "stan": v["analiza"]["state"]}
                             for v in analysed if v["id"] in ("CVE-2022-42889", "CVE-2022-42003", "CVE-2022-42004", "CVE-2021-46877", "CVE-2022-1471", "CVE-2020-36518")]
            out[variant] = r
    finally:
        shutil.rmtree(os.path.join(LAB, "target"), ignore_errors=True)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
