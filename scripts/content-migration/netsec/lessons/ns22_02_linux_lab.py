"""Lab 22/02: utwardzanie Linuksa mierzone działaniem. Debian 12 z prawdziwym systemd w kontenerze --privileged.

1) Lynis i lista nasłuchujących usług przed i po minimalizacji; 2) ta sama usługa Java jako root, w piaskownicy systemd
oraz z MemoryDenyWriteExecute, które koliduje z kompilatorem JIT. Klasa Probe jest kompilowana na hoście (--release 17).
Uruchom: JAVA_HOME=… python -I ns22_02_linux_lab.py [--json] [--keep-image]
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, "ns22_02_linux_lab")
IMG, NAME = "debian:12", "ns2202lab"
BOOT = ("export DEBIAN_FRONTEND=noninteractive; echo exit 101 > /usr/sbin/policy-rc.d; chmod +x /usr/sbin/policy-rc.d; apt-get update -qq && apt-get install -y -qq --no-install-recommends "
        "systemd systemd-sysv dbus openjdk-17-jre-headless openssh-server lynis rpcbind vsftpd telnetd-ssl openbsd-inetd avahi-daemon iproute2 curl procps kmod >/tmp/apt.log 2>&1; "
        "rm /usr/sbin/policy-rc.d; systemctl mask systemd-resolved systemd-networkd getty.target console-getty >/dev/null 2>&1; touch /ready; exec /sbin/init")


def dk(*a, inp=None):
    r = subprocess.run(["docker", *a], capture_output=True, input=inp, timeout=900)
    return r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace"), r.returncode


def sh(script):
    return dk("exec", "-i", NAME, "bash", "-s", inp=script.encode())[0].strip()


def lynis():
    o = sh("lynis audit system --quick --no-colors --quiet >/dev/null 2>&1; grep -E '^hardening_index=' /var/log/lynis-report.dat; grep -c '^suggestion' /var/log/lynis-report.dat; grep -c '^warning' /var/log/lynis-report.dat")
    n = re.findall(r"\d+", o)
    return {"index": int(n[0]), "suggestions": int(n[1]), "warnings": int(n[2])}


def ports():
    return sorted({x for x in sh("ss -Hltun | awk '{print $1\"/\"$5}' | grep -v 127.0.0 | grep -v '\\[::1\\]' | sed 's/\\/.*:/ /'").splitlines()})


def unit(name, extra=""):
    sh(f"sed 's/\\r$//' /lab/{name.split('+')[0]}.service > /etc/systemd/system/app.service; printf '%b' '{extra}' >> /etc/systemd/system/app.service; rm -f /etc/cron.d/lab /opt/app/wstawka.txt; rm -rf /var/lib/app /var/lib/private/app; systemctl daemon-reload; systemctl reset-failed app; systemctl restart app")
    res = ""
    for _ in range(20):
        res = sh("cat /var/lib/app/wynik.txt 2>/dev/null; curl -s -m 2 http://127.0.0.1:8080/")
        if res.endswith("ok") and "uid=" in res:
            break
        time.sleep(0.5)
    out = {"probe": dict(x.split("=") for x in res.removesuffix("ok").split()), "http": res.endswith("ok"),
           "exposure": float((re.findall(r"exposure level for app.service: ([\d.]+)", sh("systemd-analyze security app.service --no-pager")) or ["-1"])[0]),
           "state": sh("systemctl show app -p ActiveState -p Result --value | tr '\\n' ' '"), "log": sh("journalctl -u app -o cat --no-pager | grep -iE 'error|fail|memory' | head -3") if not res.endswith("ok") else ""}
    sh("systemctl stop app")
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    had = dk("images", "-q", IMG)[0].strip() != ""
    tmp = tempfile.mkdtemp()
    try:
        subprocess.run([os.path.join(os.environ["JAVA_HOME"], "bin", "javac"), "--release", "17", "-encoding", "UTF-8", "-d", tmp, os.path.join(LAB, "Probe.java")], check=True)
        dk("rm", "-f", NAME)
        _, e, rc = dk("run", "-d", "--name", NAME, "--privileged", "--cgroupns", "private", "--tmpfs", "/run", "--tmpfs", "/tmp", "-v", LAB.replace("\\", "/") + ":/lab:ro", IMG, "bash", "-c", BOOT)
        assert rc == 0, e
        for _ in range(300):
            if dk("exec", NAME, "systemctl", "is-system-running")[0].strip() in ("running", "degraded"):
                break
            time.sleep(1)
        sh("mkdir -p /opt/app; useradd -m jan; echo prywatne > /home/jan/notatki.txt; chmod 644 /home/jan/notatki.txt; chmod 755 /home/jan; systemctl start ssh rpcbind vsftpd inetd avahi-daemon")
        for f in os.listdir(tmp):
            dk("cp", os.path.join(tmp, f), f"{NAME}:/opt/app/{f}")
        sh("chmod -R a+rX /opt/app")
        out = {"before": lynis(), "ports_before": ports()}
        out["naive"] = unit("app-naive")
        out["hard"] = unit("app-hard")
        out["mdwe"] = unit("app-hard", "MemoryDenyWriteExecute=yes\\n")
        sh("""systemctl disable --now rpcbind rpcbind.socket vsftpd inetd avahi-daemon avahi-daemon.socket 2>/dev/null
export DEBIAN_FRONTEND=noninteractive; apt-get purge -y -qq rpcbind vsftpd telnetd-ssl openbsd-inetd avahi-daemon >/dev/null 2>&1""")
        out["ports_after"], out["min"] = ports(), lynis()
        sh("""printf 'PermitRootLogin no\\nPasswordAuthentication no\\nX11Forwarding no\\nAllowTcpForwarding no\\nAllowAgentForwarding no\\nMaxAuthTries 3\\nMaxSessions 2\\nClientAliveCountMax 2\\nLogLevel VERBOSE\\nTCPKeepAlive no\\n' > /etc/ssh/sshd_config.d/00-h.conf; sshd -t && systemctl reload ssh
printf 'kernel.dmesg_restrict=1\\nkernel.kptr_restrict=2\\nkernel.sysrq=0\\nkernel.yama.ptrace_scope=1\\nfs.protected_fifos=2\\nfs.suid_dumpable=0\\nnet.ipv4.conf.all.rp_filter=1\\nnet.ipv4.conf.all.log_martians=1\\nnet.ipv4.conf.all.send_redirects=0\\nnet.ipv4.conf.all.accept_redirects=0\\nnet.ipv4.conf.default.accept_redirects=0\\nnet.ipv4.conf.default.accept_source_route=0\\nnet.ipv4.conf.default.log_martians=1\\n' > /etc/sysctl.d/99-h.conf
sed -i 's/^UMASK.*/UMASK 027/; s/^PASS_MAX_DAYS.*/PASS_MAX_DAYS 365/; s/^PASS_MIN_DAYS.*/PASS_MIN_DAYS 1/' /etc/login.defs; echo 'Tylko dla uprawnionych. Dostep jest monitorowany.' | tee /etc/issue > /etc/issue.net
printf 'install usb-storage /bin/false\\ninstall dccp /bin/false\\ninstall sctp /bin/false\\ninstall rds /bin/false\\ninstall tipc /bin/false\\n' > /etc/modprobe.d/h.conf""")
        out["after"] = lynis()
    finally:
        dk("rm", "-f", NAME)
        shutil.rmtree(tmp, ignore_errors=True)
        if not had and "--keep-image" not in sys.argv:
            dk("rmi", IMG)
    print(json.dumps(out, ensure_ascii=False, indent=None if "--json" in sys.argv else 1))


if __name__ == "__main__":
    main()
