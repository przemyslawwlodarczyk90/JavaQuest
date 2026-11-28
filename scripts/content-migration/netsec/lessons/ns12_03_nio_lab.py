"""Lab 12/03: Java NIO — ByteBuffer (flip/compact), częściowy zapis nieblokujący, serwer echo na Selectorze
vs wątek-na-połączenie przy 10 000 połączeń (wątki i RSS procesu z /proc). Kontener eclipse-temurin:25-jdk-alpine.
Uruchom: python -I ns12_03_nio_lab.py [--json]
"""
import json
import os
import re
import subprocess
import sys

LAB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ns12_03_nio_lab").replace("\\", "/")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    r = subprocess.run(["docker", "run", "--rm", "--ulimit", "nofile=65536:65536", "-v", f"{LAB}:/lab:ro", "eclipse-temurin:25-jdk-alpine", "sh", "/lab/run.sh"],
                       capture_output=True, timeout=600, env=dict(os.environ, MSYS_NO_PATHCONV="1"))
    t = r.stdout.decode("utf-8", "replace")
    out = {"buffers": t.split("BUFFERS<<\n")[1].split("\n>>")[0].splitlines()}
    for mode in ("nio-server", "thread-server"):
        for phase in ("idle", "loaded"):
            m = re.search(rf"{mode} {phase}: VmRSS: (\d+) Threads: (\d+)", t)
            out[f"{mode}_{phase}"] = dict(rss_mb=round(int(m.group(1)) / 1024), threads=int(m.group(2)))
        c = re.search(rf"{mode} client: connections=(\d+) connect_ms=(\d+) echoed=(\d+) echo_ms=(\d+)", t)
        out[f"{mode}_client"] = dict(connections=int(c.group(1)), connect_ms=int(c.group(2)), echoed=int(c.group(3)), echo_ms=int(c.group(4)))
    pw = re.search(r"write\(\) = \[(\d+), 0\], przyjęto łącznie (\d+) B, remaining=(\d+)", t)
    out["partial_first"], out["partial_total"], out["partial_remaining"] = int(pw.group(1)), int(pw.group(2)), int(pw.group(3))
    n, th = out["nio-server_loaded"], out["thread-server_loaded"]
    assert out["nio-server_client"]["echoed"] == 10000 and out["thread-server_client"]["echoed"] == 10000
    assert n["threads"] < 40 and th["threads"] > 9000 and th["rss_mb"] > 5 * n["rss_mb"]
    assert out["partial_remaining"] > 0 and "LLO!" in " ".join(out["buffers"])
    if "--json" in sys.argv:
        print(json.dumps(out, ensure_ascii=False))
        return
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT: OK")


if __name__ == "__main__":
    main()
