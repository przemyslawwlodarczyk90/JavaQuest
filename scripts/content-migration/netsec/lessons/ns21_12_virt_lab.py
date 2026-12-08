"""Lab 21/12: pomiar izolacji kontenera — domyślny, utwardzony i uprzywilejowany. Sondy tylko sprawdzają możliwości
(montowanie tmpfs wewnątrz kontenera, zapis własnego pliku, odczyt /proc), niczego nie zmieniają na hoście.
Uruchom: python -I ns21_12_virt_lab.py [--json] [--keep-image]
"""
import json
import subprocess
import sys

ALP, DIST = "alpine:3", "gcr.io/distroless/java-base-debian12:latest"
PROBE = r"""s() { sed -n "s/^$1:[[:space:]]*//p" /proc/self/status; }
echo "uid=$(id -u)"; echo "cap=$(s CapEff)"; echo "nnp=$(s NoNewPrivs)"; echo "seccomp=$(s Seccomp)"
(touch /probe) 2>/dev/null && echo rootfs=1 || echo rootfs=0
mkdir -p /tmp/m 2>/dev/null; (mount -t tmpfs none /tmp/m) 2>/dev/null && echo mount=1 || echo mount=0
echo "blk=$(find /dev -type b 2>/dev/null | wc -l)"; echo "pids=$(cat /sys/fs/cgroup/pids.max)"; echo "mem=$(cat /sys/fs/cgroup/memory.max)"
echo "suid=$(find / -xdev -perm -4000 -type f 2>/dev/null | wc -l)"; echo "kernel=$(uname -r)"; echo "host=$(cat /proc/sys/kernel/random/boot_id)"; echo "procs=$(ls /proc | grep -c '^[0-9]')"
"""
VARIANTS = {"domyślny": [], "utwardzony": ["--user", "10001:10001", "--read-only", "--tmpfs", "/tmp", "--cap-drop", "ALL", "--security-opt", "no-new-privileges", "--pids-limit", "128", "--memory", "256m"],
            "uprzywilejowany": ["--privileged"]}


def d(*a, **k):
    r = subprocess.run(["docker", *a], capture_output=True, timeout=300, **k)  # bajty: tekst na Windows dodałby CRLF
    r.stdout, r.stderr = r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace")
    return r


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = {i: d("images", "-q", i).stdout.strip() != "" for i in (ALP, DIST)}
    out = {"variants": {}}
    try:
        for n, o in VARIANTS.items():
            r = d("run", "--rm", "-i", "--network", "none", *o, ALP, "sh", "-s", input=PROBE.encode())
            v = dict(x.split("=", 1) for x in r.stdout.split("\n") if "=" in x)
            v["caps"] = bin(int(v["cap"], 16)).count("1")
            out["variants"][n] = v
        d("pull", "-q", DIST)
        r = d("run", "--rm", "--network", "none", DIST, "sh", "-c", "id")
        out["distroless"] = {"rc": r.returncode, "err": "brak powłoki" if "not found" in r.stderr or "no such file" in r.stderr.lower() else r.stderr[-200:]}
        out["images"] = {i: int(d("image", "inspect", "-f", "{{.Size}}", i).stdout) for i in (ALP, DIST)}
    finally:
        for i, h in had.items():
            if not h and "--keep-image" not in sys.argv:
                d("rmi", i)
    v = out["variants"]
    assert v["utwardzony"]["caps"] == 0 and v["utwardzony"]["mount"] == "0" and v["uprzywilejowany"]["mount"] == "1", out
    assert len({x["host"] for x in v.values()}) == 1, out  # ten sam boot_id = to samo jądro
    for x in v.values():
        x.pop("host")
    out["same_kernel"] = True
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
