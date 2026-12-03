"""Build Lab 17/08: prywatne CA (step-ca w Dockerze) + Spring Boot 3.4 z SSL bundle PEM i reload-on-update.

Kroki: CA z minimalną ważnością certyfikatu 1 min; certyfikat serwera na 3 min; start aplikacji; sonda (numer seryjny,
ważność, PID); odnowienie `step ca renew` i podmiana plików — sonda widzi nowy certyfikat przy tym samym PID (bez restartu);
certyfikat na 1 min bez odnowienia — sonda po wygaśnięciu; sprzątanie (aplikacja, kontener, obraz step-ca).
Wymaga Dockera i JDK (JAVA_HOME). Uruchom: python -I ns17_08_cert_lab.py [--json] [--keep-image]
"""
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns17_08_cert_lab")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
IMG = "smallstep/step-ca:0.28.4"
JAVA_HOME = os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")
JAVA = os.path.join(JAVA_HOME, "bin", "java")
EXEC = ["docker", "exec", "ns17ca"]
PW = ["--provisioner", "admin", "--provisioner-password-file", "/home/step/pw"]


def sh(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)
    return (r.stdout + r.stderr).strip()


def install(cert_dir):
    """Pobiera certyfikat i klucz z kontenera i podmienia pliki atomowo (najpierw klucz, potem certyfikat)."""
    for name in ("srv.key", "srv.crt"):
        tmp = os.path.join(cert_dir, name + ".new")
        sh(["docker", "cp", f"ns17ca:/home/step/{name}", tmp])
        os.replace(tmp, os.path.join(cert_dir, name))


def probe(cert_dir):
    out = sh([JAVA, "-Dstdout.encoding=UTF-8", os.path.join(LAB, "CertProbe.java"), os.path.join(cert_dir, "root_ca.crt"), "https://localhost:18443/info"])
    line = [l for l in out.splitlines() if l.startswith("{")][-1]
    d = json.loads(line); d["t"] = round(time.time() - T0, 1)
    return d


def main():
    global T0
    sys.stdout.reconfigure(encoding="utf-8")
    had = bool(sh(["docker", "images", "-q", IMG]))
    cert_dir = tempfile.mkdtemp(prefix="ns17cert")
    app = None
    res = {}
    try:
        sh(["docker", "rm", "-f", "ns17ca"])
        sh(["docker", "run", "-d", "--name", "ns17ca", "-e", "DOCKER_STEPCA_INIT_NAME=Lab17 CA", "-e", "DOCKER_STEPCA_INIT_DNS_NAMES=localhost",
            "-e", "DOCKER_STEPCA_INIT_PROVISIONER_NAME=admin", "-e", "DOCKER_STEPCA_INIT_PASSWORD=Lab17-CA-Haslo", IMG])
        for _ in range(60):
            if "ok" in sh(EXEC + ["step", "ca", "health"]): break
            time.sleep(1)
        sh(EXEC + ["sh", "-c", "printf Lab17-CA-Haslo > /home/step/pw"])
        res["ca_init"] = sh(EXEC + ["step", "ca", "provisioner", "update", "admin", "--x509-min-dur=1m", "--x509-default-dur=3m", "--ca-config=/home/step/config/ca.json"])
        sh(["docker", "restart", "ns17ca"])
        for _ in range(60):
            if "ok" in sh(EXEC + ["step", "ca", "health"]): break
            time.sleep(1)
        res["root_fp"] = sh(EXEC + ["step", "certificate", "fingerprint", "/home/step/certs/root_ca.crt"])
        sh(["docker", "cp", "ns17ca:/home/step/certs/root_ca.crt", os.path.join(cert_dir, "root_ca.crt")])
        res["issue"] = sh(EXEC + ["step", "ca", "certificate", "localhost", "/home/step/srv.crt", "/home/step/srv.key", "--not-after=3m", "--kty=EC", "-f"] + PW)
        install(cert_dir)
        res["cert_text"] = "\n".join(l for l in sh(EXEC + ["step", "certificate", "inspect", "/home/step/srv.crt", "--short"]).splitlines()[:6])
        # aplikacja
        mvnw = os.path.join(ROOT, "mvnw.cmd" if os.name == "nt" else "mvnw")
        build = sh([mvnw, "-q", "-f", os.path.join(LAB, "pom.xml"), "package", "-DskipTests"], env=dict(os.environ, JAVA_HOME=JAVA_HOME), shell=os.name == "nt")
        jar = [f for f in os.listdir(os.path.join(LAB, "target")) if f.endswith(".jar")][0]
        log = open(os.path.join(cert_dir, "app.log"), "w", encoding="utf-8")
        app = subprocess.Popen([JAVA, "-jar", os.path.join(LAB, "target", jar)], env=dict(os.environ, CERT_DIR=cert_dir.replace("\\", "/")), stdout=log, stderr=subprocess.STDOUT)
        for _ in range(90):
            try:
                socket.create_connection(("127.0.0.1", 18443), 1).close(); break
            except OSError:
                time.sleep(1)
        T0 = time.time()
        p1 = probe(cert_dir)
        time.sleep(5)
        res["renew"] = sh(EXEC + ["step", "ca", "renew", "--force", "/home/step/srv.crt", "/home/step/srv.key"])
        install(cert_dir); t_renew = round(time.time() - T0, 1)
        time.sleep(12)
        p2 = probe(cert_dir)
        # certyfikat na 1 minutę bez odnowienia
        sh(EXEC + ["step", "ca", "certificate", "localhost", "/home/step/srv.crt", "/home/step/srv.key", "--not-after=1m", "--kty=EC", "-f"] + PW)
        install(cert_dir); t_short = round(time.time() - T0, 1)
        time.sleep(12)
        p3 = probe(cert_dir)
        wait = max(0, p3.get("left_s", 60)) + 8 if p3.get("ok") else 70
        time.sleep(wait)
        p4 = probe(cert_dir)
        log.flush()
        reloads = [l.split(" : ")[-1][:140] for l in open(os.path.join(cert_dir, "app.log"), encoding="utf-8", errors="replace") if "reload" in l.lower() or "ssl bundle" in l.lower()][-6:]
        res.update(probes=[p1, p2, p3, p4], t_renew=t_renew, t_short=t_short, reload_log=reloads, build=build[-300:])
        res["versions"] = sh(EXEC + ["step", "version"]).splitlines()[0] + "; " + sh(EXEC + ["step-ca", "version"]).splitlines()[0]
    finally:
        if app:
            app.terminate()
            try: app.wait(10)
            except Exception: app.kill()
        sh(["docker", "rm", "-f", "ns17ca"])
        if not had and "--keep-image" not in sys.argv:
            sh(["docker", "rmi", IMG])
        shutil.rmtree(cert_dir, ignore_errors=True)
    p1, p2, p3, p4 = res["probes"]
    assert p1["ok"] and p2["ok"] and p1["serial"] != p2["serial"] and p1["info"]["pid"] == p2["info"]["pid"]
    assert p3["ok"] and not p4["ok"]
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False))
        return
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
