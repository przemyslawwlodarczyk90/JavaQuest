#!/bin/sh
# Build Lab 14/05: trzy „urządzenia” MiniIOS za SSH (sshd w osobnych przestrzeniach sieciowych) + host automatyzacji.
# Pliki labu (miniios.py, auto.py, szablon, YAML, ShowVersion.java) dokleja driver jako base64 do /opt/lab.
# Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends openssh-server openssh-client python3 python3-venv iproute2 curl ca-certificates default-jdk-headless >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
python3 -m venv /opt/v >/dev/null
/opt/v/bin/pip -q install "netmiko==4.5.0" "jinja2==3.1.6" "pyyaml==6.0.2" >/tmp/pip.log 2>&1 || { cat /tmp/pip.log; exit 1; }
curl -sfo /opt/lab/jsch.jar https://repo1.maven.org/maven2/com/github/mwiede/jsch/0.2.21/jsch-0.2.21.jar
out JSCH_SHA256 "$(sha256sum /opt/lab/jsch.jar | cut -d' ' -f1)"

useradd -m -s /bin/sh netops; echo 'netops:Lab-Netops-2026' | chpasswd
mkdir -p /var/lib/miniios /run/sshd; date +%s > /var/lib/miniios/boot
ssh-keygen -q -A
python3 - <<'PYEOF'
import json
base = dict(version="17.9.4", model="LAB-4331", interfaces={})
dev = {
 "r1": dict(serial="FDO2611A1B2", ifs={"Gi0/0": ("10.0.0.1", "255.255.255.0", "MGMT", True), "Gi0/1": ("192.0.2.1", "255.255.255.252", "WAN-A obwod LDZ-4411", True), "Gi0/2": ("10.20.10.1", "255.255.255.0", "LAN uzytkownicy", True)}, ntp=["10.10.0.1"], log=["10.10.9.20"]),
 "r2": dict(serial="FDO2611C3D4", ifs={"Gi0/0": ("10.0.0.2", "255.255.255.0", "MGMT", True), "Gi0/1": ("192.0.2.5", "255.255.255.252", "WAN-B obwod KRK-0907", True), "Gi0/2": ("10.30.10.1", "255.255.255.0", "LAN tymczasowo", True)}, ntp=["10.10.0.1"], log=[]),
 "r3": dict(serial="FDO2507E5F6", version="16.12.4", ifs={"Gi0/0": ("10.0.0.3", "255.255.255.0", "MGMT", True), "Gi0/1": ("192.0.2.9", "255.255.255.252", "WAN-A obwod WAW-1200", False), "Gi0/2": ("10.40.10.1", "255.255.255.0", "LAN uzytkownicy", True)}, ntp=["10.10.0.1", "10.10.0.99"], log=["10.10.9.20"]),
}
for n, d in dev.items():
    st = dict(hostname=n, version=d.get("version", base["version"]), model=base["model"], serial=d["serial"],
              interfaces={k: dict(ip=a, mask=m, description=ds, enabled=en) for k, (a, m, ds, en) in d["ifs"].items()}, ntp=d["ntp"], logging=d["log"])
    for suf in ("", ".startup"):
        json.dump(st, open(f"/var/lib/miniios/{n}{suf}.json", "w"), indent=1)
PYEOF
chown -R netops /var/lib/miniios

ip link add br0 type bridge; ip link set br0 up
for i in 1 2 3; do
  ip netns add r$i; X r$i ip link set lo up
  ip link add v$i type veth peer name e$i; ip link set e$i netns r$i; ip link set v$i master br0; ip link set v$i up
  X r$i ip addr add 10.0.0.$i/24 dev e$i; X r$i ip link set e$i up
  cat > /etc/ssh/sshd_r$i <<EOF
Port 22
ListenAddress 10.0.0.$i
PidFile /run/sshd_r$i.pid
HostKey /etc/ssh/ssh_host_ed25519_key
PasswordAuthentication yes
KbdInteractiveAuthentication no
UsePAM yes
ForceCommand /usr/bin/python3 /opt/lab/miniios.py r$i
EOF
  X r$i /usr/sbin/sshd -f /etc/ssh/sshd_r$i
done
ip netns add auto; X auto ip link set lo up
ip link add va type veth peer name ea; ip link set ea netns auto; ip link set va master br0; ip link set va up
X auto ip addr add 10.0.0.100/24 dev ea; X auto ip link set ea up
sleep 1
# known_hosts: klucz hosta zebrany przed pierwszym połączeniem (w praktyce z inwentarza/CMDB)
X auto sh -c 'ssh-keyscan -t ed25519 10.0.0.1 10.0.0.2 10.0.0.3 2>/dev/null > /root/.ssh_known_hosts'
mkdir -p /root/.ssh; cp /root/.ssh_known_hosts /root/.ssh/known_hosts
out KNOWN_HOSTS "$(cut -c1-60 /root/.ssh/known_hosts)"
out AUTO "$(cd /opt/lab && NET_PASS=Lab-Netops-2026 X auto /opt/v/bin/python /opt/lab/auto.py 2>/tmp/auto.err || cat /tmp/auto.err)"
out JAVA "$(cd /opt/lab && NET_PASS=Lab-Netops-2026 X auto java -cp /opt/lab/jsch.jar /opt/lab/ShowVersion.java 10.0.0.1,10.0.0.2,10.0.0.3 /root/.ssh/known_hosts 2>&1)"
out LOG_R2 "$(cat /var/lib/miniios/r2.log | cut -d' ' -f2- )"
out RUN_R3 "$(python3 -c "import json;print(json.dumps(json.load(open('/var/lib/miniios/r3.json'))))")"
