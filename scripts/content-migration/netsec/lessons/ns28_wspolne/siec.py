"""Działa wewnątrz kontenera labu: mała firma w przestrzeniach nazw sieci (ip netns), z bramą, DHCP, DNS i „internetem”.

LAN 10.28.1.0/24 to prawdziwy most Linuksa br0 (tu podsłuchuje tcpdump); brama .1 prowadzi do przestrzeni „inet”,
w której adresy dokumentacyjne (RFC 5737) udają serwery zewnętrzne. Nic nie wychodzi poza kontener.
"""
import os
import signal
import subprocess
import time


def sh(cmd, check=True, **k):
    r = subprocess.run(["sh", "-c", cmd], capture_output=True, text=True, errors="replace", **k)
    if check and r.returncode:
        raise RuntimeError(f"{cmd}\n{r.stdout[-800:]}{r.stderr[-800:]}")
    return r.stdout


def ns(n, cmd, check=True, env=None, **k):
    return sh(f"ip netns exec {n} sh -c '{cmd}'" if "'" not in cmd else cmd, check, env={**os.environ, **(env or {})}, **k)


def w_tle(n, argv, log="/dev/null", env=None):
    return subprocess.Popen(["ip", "netns", "exec", n, *argv], stdout=open(log, "ab"), stderr=subprocess.STDOUT, env={**os.environ, **(env or {})}, start_new_session=True)


class Firma:
    def __init__(self, hosty, zewn, dns, out="/out"):
        """hosty: {nazwa: mac}; zewn: [ip]; dns: {domena: ip}"""
        self.out, self.proc, self.hosty = out, [], hosty
        sh("ip link add br0 type bridge && ip link set br0 up")
        # suma kontrolna i segmentacja liczone programowo, żeby pcap wyglądał jak z przewodu
        for n in ("gw", *hosty):
            mac = hosty.get(n, "02:28:00:00:00:01")
            sh(f"ip netns add {n}; ip link add v-{n} type veth peer name eth0 netns {n}; ip link set v-{n} master br0 up; "
               f"ip -n {n} link set eth0 address {mac}; ip -n {n} link set lo up; ip -n {n} link set eth0 up; "
               f"ip netns exec {n} ethtool -K eth0 tx off tso off gso off gro off >/dev/null 2>&1; ethtool -K v-{n} tx off tso off gso off gro off >/dev/null 2>&1 || true")
        sh("ip netns add inet; ip link add wan netns gw type veth peer name eth0 netns inet; ip -n inet link set lo up; ip -n inet link set eth0 up; ip -n gw link set wan up; "
           "ip -n gw addr add 10.28.1.1/24 dev eth0; ip -n gw addr add 10.99.0.1/30 dev wan; ip -n inet addr add 10.99.0.2/30 dev eth0; ip -n inet route add 10.28.0.0/16 via 10.99.0.1; "
           "ip netns exec gw sysctl -qw net.ipv4.ip_forward=1; ip netns exec gw ethtool -K wan tx off tso off gso off gro off >/dev/null 2>&1; ip netns exec inet ethtool -K eth0 tx off tso off gso off gro off >/dev/null 2>&1 || true")
        for ip in zewn:
            sh(f"ip -n inet addr add {ip}/32 dev lo; ip -n gw route add {ip}/32 via 10.99.0.2")
        with open("/tmp/dnsmasq.conf", "w") as f:
            f.write("interface=eth0\nbind-interfaces\nno-resolv\nno-hosts\nuser=root\npid-file=\nlog-queries\nlog-facility=/tmp/dnsmasq.log\ndhcp-range=10.28.1.100,10.28.1.199,1h\ndhcp-option=3,10.28.1.1\ndhcp-option=6,10.28.1.1\ndomain=firma.example\nlocal=/example/\n")
            f.writelines(f"address=/{d}/{ip}\nhost-record={d},{ip}\n" for d, ip in dns.items())   # host-record: puste AAAA zamiast NXDOMAIN
            f.writelines(f"dhcp-host={m},10.28.1.{100 + i},{n}\n" for i, (n, m) in enumerate(hosty.items(), 1))
        with open("/tmp/udhcpc.sh", "w") as f:
            f.write('#!/bin/sh\n[ "$1" = bound ] || exit 0\nip addr add $ip/24 dev $interface\nip route add default via $router\n')
        os.chmod("/tmp/udhcpc.sh", 0o755)

    def start(self, pcap="lab.pcap"):
        self.cap = subprocess.Popen(["tcpdump", "-i", "br0", "-B", "16384", "-s", "0", "-U", "-w", f"{self.out}/{pcap}"], stderr=open(f"{self.out}/tcpdump.txt", "w"))
        time.sleep(1.5)
        self.proc.append(w_tle("gw", ["dnsmasq", "-k", "-C", "/tmp/dnsmasq.conf"], "/tmp/dnsmasq.out"))
        time.sleep(1)
        for n in self.hosty:
            os.makedirs(f"/etc/netns/{n}", exist_ok=True)
            with open(f"/etc/netns/{n}/resolv.conf", "w") as f:
                f.write("nameserver 10.28.1.1\noptions timeout:2 attempts:1\n")
            sh(f"ip netns exec {n} udhcpc -i eth0 -n -q -f -x hostname:{n} -s /tmp/udhcpc.sh")

    def stop(self):
        time.sleep(1.5)
        self.cap.send_signal(signal.SIGINT)
        self.cap.wait(20)
        for p in self.proc:
            p.kill()
        sh(f"chmod -R a+rwX {self.out}")
