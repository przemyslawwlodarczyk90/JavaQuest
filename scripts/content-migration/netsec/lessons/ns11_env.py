"""Wspólne środowisko laboratoriów _ns_11: aplikacja Spring Boot (ns11_spring_app, budowana offline z ~/.m2),
kontenery eclipse-temurin:21-jre z jarem, nginx:1.27-alpine, caddy:2-alpine i netsec-ns09:2 w sieci Dockera.
"""
import os
import subprocess
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, "ns11_spring_app")
JAR = os.path.join(APP, "target", "app.jar")
JRE, NGINX, CADDY, TOOLS = "eclipse-temurin:21-jre", "nginx:1.27-alpine", "caddy:2-alpine", "netsec-ns09:2"
ENV = dict(os.environ, MSYS_NO_PATHCONV="1")


def sh(*a, check=True, timeout=300, inp=None):
    r = subprocess.run(list(a), capture_output=True, timeout=timeout, input=inp, env=ENV)
    o = r.stdout.decode("utf-8", errors="replace") + r.stderr.decode("utf-8", errors="replace")
    if check and r.returncode != 0:
        raise RuntimeError(" ".join(a[:12]) + "\n" + o[-2000:])
    return o.strip()


def vol(p):
    return p.replace("\\", "/")


def build_app():
    if os.path.exists(JAR):
        return
    jh = os.environ.get("JAVA_HOME", r"C:\Users\kapit\.jdks\temurin-25.0.5")
    mvnw = os.path.join(HERE, "..", "..", "..", "..", "mvnw.cmd" if os.name == "nt" else "mvnw")
    subprocess.run([mvnw, "-o", "-q", "-f", os.path.join(APP, "pom.xml"), "package", "-DskipTests"], check=True,
                   env=dict(os.environ, JAVA_HOME=jh), capture_output=True, timeout=900)


def network(name, subnet=None):
    sh("docker", "network", "rm", name, check=False)
    sh("docker", "network", "create", *(["--subnet", subnet] if subnet else []), name)


def rm(*names):
    for n in names:
        sh("docker", "rm", "-f", n, check=False)


def app(name, net, env=(), ip=None):
    args = ["docker", "run", "-d", "--name", name, "--network", net, "--network-alias", name, "-v", f"{vol(APP)}/target:/app:ro"]
    if ip:
        args += ["--ip", ip]
    for k, v in env:
        args += ["-e", f"{k}={v}"]
    sh(*args, JRE, "java", "-jar", "/app/app.jar")


def wait_http(container, port=8080, path="/actuator/health", timeout=120):
    t0 = time.time()
    while time.time() - t0 < timeout:
        o = sh("docker", "run", "--rm", "--network", f"container:{container}", TOOLS, "curl", "-s", "-m", "2", f"http://127.0.0.1:{port}{path}", check=False)
        if '"UP"' in o or "UP" in o:
            return round(time.time() - t0, 1)
        time.sleep(1)
    raise RuntimeError("aplikacja nie wstała: " + sh("docker", "logs", "--tail", "30", container, check=False))


def tools(net, cmd, timeout=120, extra=()):
    return sh("docker", "run", "--rm", "--network", net, *extra, TOOLS, "sh", "-c", cmd, check=False, timeout=timeout)
