"""Lab 22/05: jedna aplikacja Spring Boot 4.1 w czterech konfiguracjach: dev na produkcji, „poprawiona do połowy”,
utwardzona w pierwszym podejściu (z domyślną obsługą sesji) i końcowa.

Sieć Dockera --internal (bez internetu, bez portów na hoście). Sondy z kontenera curl, potem Trivy, nuclei i ZAP baseline.
Hasło jest labowe; szukamy go w /actuator/env i w zrzucie sterty.
Uruchom: python -I ns22_05_spring_lab.py [--json] [--keep-image]   (pierwszy raz ok. 10 min, obrazy ok. 6 GB, usuwane po labie)
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns22_05_spring_lab")
NET, CURL = "ns2205net", "curlimages/curl:8.17.0"
TRIVY, NUC, ZAP = "aquasec/trivy:latest", "projectdiscovery/nuclei:latest", "ghcr.io/zaproxy/zaproxy:stable"
HARD = ["--read-only", "--tmpfs", "/tmp:size=64m", "--cap-drop", "ALL", "--security-opt", "no-new-privileges", "--memory", "512m"]
VAR = {"dev": ("zwykly", [], []), "polowa": ("zwykly", [], ["java", "-jar", "/app.jar", "--spring.profiles.active=polowa"]), "pierwszy": ("twardy", HARD, ["--lab.sesje=true"]), "twardy": ("twardy", HARD, [])}

PROBE = r"""B=http://$1:8080; M=http://$1:9090; cd /tmp
code() { curl -s -m 20 -o /dev/null -w '%{http_code}' "$@"; }
echo "api=$(code $B/api/produkty)"
echo "env=$(code $B/actuator/env)"
echo "env_haslo=$(curl -s -m 20 $B/actuator/env | grep -c Tajne-Labowe)"
curl -s -m 60 -o heap $B/actuator/heapdump
echo "heap_mb=$(( $(wc -c < heap) / 1000000 ))"
echo "heap_haslo=$(grep -a -c Tajne-Labowe heap)"
curl -s -m 20 $B/api/blad > e
echo "stos=$(grep -c 'lab.App' e)"
echo "host_bazy=$(grep -c 'db-prod-01' e)"
echo "naglowki=$(curl -s -m 20 -D - -o /dev/null $B/api/produkty | grep -ciE '^(x-content-type-options|x-frame-options|content-security-policy|cache-control):')"
head -c 20000000 /dev/zero | tr '\0' a > big
echo "duze=$(code -H 'Content-Type: text/plain' --data-binary @big $B/api/zamowienia)"
echo "kawalki=$(code -H 'Content-Type: text/plain' -H 'Transfer-Encoding: chunked' --data-binary @big $B/api/zamowienia)"
echo "male=$(code -H 'Content-Type: text/plain' --data-binary kubek $B/api/zamowienia)"
echo "jdwp=$( (printf JDWP-Handshake; sleep 1) | nc -w 2 $1 5005 2>/dev/null | grep -a -c JDWP-Handshake)"
echo "odmowa=$(code $B/cokolwiek)"
echo "sesja=$(curl -s -m 20 -D - -o /dev/null $B/cokolwiek | grep -ci '^set-cookie: JSESSIONID')"
echo "zdrowie=$(code $B/actuator/health)"
echo "zdrowie_9090=$(code $M/actuator/health/readiness)"
echo "env_9090=$(code $M/actuator/env)"
"""


def dk(*a, inp=None, t=900):
    r = subprocess.run(["docker", *a], capture_output=True, input=inp, timeout=t)
    return r.stdout.decode("utf-8", "replace").strip(), r.stderr.decode("utf-8", "replace").strip()


def trivy(tag):
    o, e = dk("run", "--rm", "-v", "/var/run/docker.sock:/var/run/docker.sock", "-v", "ns2205trivy:/root/.cache", TRIVY, "image", "-q", "--format", "json", "--scanners", "vuln", f"ns2205:{tag}")
    d = json.loads(o)
    c, fix, high, inne = {}, 0, {}, []
    for r in d["Results"]:
        for v in r.get("Vulnerabilities") or []:
            c[v["Severity"]] = c.get(v["Severity"], 0) + 1
            fix += bool(v.get("FixedVersion"))
            if v["Severity"] in ("HIGH", "CRITICAL"):
                k = v["PkgName"] + (" (jest poprawka)" if v.get("FixedVersion") else "")
                high[k] = high.get(k, 0) + 1
            if r["Class"] != "os-pkgs":
                inne.append(f'{v["PkgName"]} w {r["Target"]} ({v["Severity"]})')
    o, _ = dk("run", "--rm", "-v", "/var/run/docker.sock:/var/run/docker.sock", "-v", "ns2205trivy:/root/.cache", TRIVY, "image", "-q", "--format", "json", "--list-all-pkgs", "--scanners", "vuln", f"ns2205:{tag}")
    pk = sum(len(r.get("Packages") or []) for r in json.loads(o)["Results"] if r["Class"] == "os-pkgs")
    size = int(dk("image", "inspect", "-f", "{{.Size}}", f"ns2205:{tag}")[0])
    return {"system": d["Metadata"]["OS"]["Family"] + " " + d["Metadata"]["OS"]["Name"], "cve": c, "razem": sum(c.values()), "z_poprawka": fix, "high": high, "poza_os": inne, "pakiety_os": pk, "pobranie_mb": round(size / 1e6)}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = {}
    try:
        for t in ("zwykly", "twardy"):
            assert dk("build", "-q", "--target", t, "-t", f"ns2205:{t}", LAB)[0], "budowanie"
        dk("network", "create", "--internal", NET)
        dk("volume", "create", "ns2205sec")
        dk("run", "--rm", "-u", "0", "-v", "ns2205sec:/s", "--entrypoint", "sh", CURL, "-c", "printf Tajne-Labowe-2205 > /s/sklep.baza.haslo; chmod 444 /s/*")
        dk("run", "--rm", "-v", "ns2205nuc:/root", NUC, "-ut")
        for v, (img, opt, cmd) in VAR.items():
            name = f"ns2205-{v}"
            dk("rm", "-f", name)
            dk("run", "-d", "--name", name, "--network", NET, *(["-v", "ns2205sec:/run/sekrety:ro"] if img == "twardy" else []), *opt, f"ns2205:{img}", *cmd)
            for _ in range(60):
                if "kubek" in dk("run", "--rm", "--network", NET, CURL, "-s", "-m", "2", f"http://{name}:8080/api/produkty")[0]:
                    break
                time.sleep(1)
            else:
                raise RuntimeError(dk("logs", name)[0][-2000:])
            o, _ = dk("run", "--rm", "-i", "--network", NET, "--entrypoint", "sh", CURL, "-s", name, inp=PROBE.encode())
            r = dict(x.split("=", 1) for x in o.splitlines())
            r["uid"] = dk("top", name, "-o", "uid,pid")[0].split()[2]
            r["powloka"] = "tak" if dk("exec", name, "sh", "-c", "echo tak")[0] == "tak" else "nie"
            o, e = dk("run", "--rm", "--network", NET, "-v", "ns2205nuc:/root", NUC, "-u", f"http://{name}:8080", "-t", "http/misconfiguration/springboot/", "-t", "http/misconfiguration/http-missing-security-headers.yaml", "-jsonl", "-silent", "-ni", "-duc")
            hits = [json.loads(x) for x in o.splitlines() if x.startswith("{")]
            r["nuclei"] = sorted({h["template-id"] + (":" + h["matcher-name"] if h["template-id"].startswith("http-missing") else "") for h in hits})
            o, e = dk("run", "--rm", "--network", NET, ZAP, "zap-baseline.py", "-t", f"http://{name}:8080/api/produkty", "-I", "-m", "1")
            r["zap"] = sorted(set(re.findall(r"WARN-NEW: (.*?) \[", o)))
            r["zap_pass"] = int((re.findall(r"PASS: (\d+)", o) or ["-1"])[-1])
            out[v] = r
            dk("rm", "-f", name)
        out["obraz"] = {t: trivy(t) for t in ("zwykly", "twardy")}
    finally:
        for v in VAR:
            dk("rm", "-f", f"ns2205-{v}")
        dk("network", "rm", NET)
        dk("volume", "rm", "ns2205sec")
        if "--keep-image" not in sys.argv:
            dk("volume", "rm", "ns2205nuc", "ns2205trivy")
            dk("rmi", "-f", "ns2205:zwykly", "ns2205:twardy", CURL, TRIVY, NUC, ZAP)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
