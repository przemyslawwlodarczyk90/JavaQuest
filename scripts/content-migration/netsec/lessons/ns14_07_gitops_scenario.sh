#!/bin/sh
# Build Lab 14/07: Ansible (cisco.ios.ios_config) + Git + potok CI na trzech urządzeniach MiniIOS za sshd.
# Pliki (miniios.py i repozytorium) dokleja driver: /opt/lab/miniios.py, /work/repo/...
# Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends ansible python3-paramiko python3-yaml yamllint git openssh-server openssh-client sshpass iproute2 python3 >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
useradd -m -s /bin/sh netops; echo 'netops:Lab-Netops-2026' | chpasswd
mkdir -p /var/lib/miniios /run/sshd; date +%s > /var/lib/miniios/boot; ssh-keygen -q -A
python3 - <<'PYEOF'
import json
for n, k in (("r1", 1), ("r2", 2), ("r3", 3)):
    st = dict(hostname=n, version="17.9.4", model="LAB-4331", serial=f"FDO26{k}", ntp=["10.10.0.1"], logging=["10.10.9.20"],
              interfaces={"Gi0/0": dict(ip=f"10.0.0.{k}", mask="255.255.255.0", description="MGMT", enabled=True),
                          "Gi0/1": dict(ip=f"192.0.2.{4 * k - 3}", mask="255.255.255.252", description="WAN", enabled=True)},
              vlans={"77": {"name": "TEST"}, "99": {"name": "STARE"}} if n == "r3" else {}, acls={})
    for suf in ("", ".startup"):
        json.dump(st, open(f"/var/lib/miniios/{n}{suf}.json", "w"), indent=1)
PYEOF
chown -R netops /var/lib/miniios
ip link add br0 type bridge; ip link set br0 up
for i in 1 2 3; do
  ip netns add r$i; X r$i ip link set lo up
  ip link add v$i type veth peer name e$i; ip link set e$i netns r$i; ip link set v$i master br0; ip link set v$i up
  X r$i ip addr add 10.0.0.$i/24 dev e$i; X r$i ip link set e$i up
  printf 'Port 22\nListenAddress 10.0.0.%s\nPidFile /run/sshd_r%s.pid\nHostKey /etc/ssh/ssh_host_ed25519_key\nPasswordAuthentication yes\nKbdInteractiveAuthentication no\nUsePAM yes\nForceCommand /usr/bin/python3 /opt/lab/miniios.py r%s\n' $i $i $i > /etc/ssh/sshd_r$i
  X r$i /usr/sbin/sshd -f /etc/ssh/sshd_r$i
done
ip netns add ci; X ci ip link set lo up
ip link add va type veth peer name ea; ip link set ea netns ci; ip link set va master br0; ip link set va up
X ci ip addr add 10.0.0.100/24 dev ea; X ci ip link set ea up
sleep 1
mkdir -p /root/.ssh; X ci sh -c 'ssh-keyscan -t ed25519 10.0.0.1 10.0.0.2 10.0.0.3 2>/dev/null' > /root/.ssh/known_hosts

# --- sekret CI i repozytorium
mkdir -p /run/ci-secrets; head -c 24 /dev/urandom | base64 > /run/ci-secrets/vault_pass; chmod 600 /run/ci-secrets/vault_pass
cd /work/repo
printf 'vault_netops_password: Lab-Netops-2026\n' > group_vars/routers/vault.yml
ansible-vault encrypt group_vars/routers/vault.yml --vault-password-file /run/ci-secrets/vault_pass >/dev/null 2>&1
out VAULT_HEAD "$(head -c 120 group_vars/routers/vault.yml)"
git init -q -b main; git config user.email ci@lab.invalid; git config user.name "Zespół sieci"
git add -A; git commit -qm "Inicjalna konfiguracja VLAN i ACL oddziałów"
run() { X ci sh -c "cd /work/repo && sh ./ci.sh $1" 2>&1 | grep '^STAGE' || true; }
show() { printf '%s\nexit\n' "$2" | X ci sshpass -p Lab-Netops-2026 ssh -T netops@$1 2>/dev/null | sed -E 's/^r[0-9]#//' | grep -v '^$'; }
out CI_A_MAIN "$(run main)"
out STATE_A "$(cat /var/lib/miniios/r3.json)"

# --- gałąź z błędną zmianą
git checkout -qb feature/kamery
python3 - <<'PYEOF'
p = "group_vars/routers/main.yml"; t = open(p).read()
t = t.replace("  - {id: 99, name: MGMT}\n", "  - {id: 99, name: MGMT}\n  - {id: 1003, name: kamery-nowe}\n")
t = t.replace("eq 554\n", "eq 554\n    - permit ip any any\n")
open(p, "w").write(t)
PYEOF
git commit -qam "Kamery: nowy VLAN i otwarty dostęp (szkic)"
out CI_B_MR "$(run mr)"
out DIFF_B "$(git diff HEAD~1 -U0 | grep '^[+-] ')"

# --- poprawka
git checkout -q main; git checkout -qb feature/kamery-v2
python3 - <<'PYEOF'
p = "group_vars/routers/main.yml"; t = open(p).read()
t = t.replace("  - {id: 99, name: MGMT}\n", "  - {id: 60, name: GUEST_WIFI}\n  - {id: 99, name: MGMT}\n")
t = t.replace("host 10.10.5.10 eq 554\n", "host 10.10.5.10 eq 554\n    - permit tcp 10.20.20.192 0.0.0.31 host 10.10.5.11 eq 554\n")
open(p, "w").write(t)
PYEOF
out DIFF_C "$(git diff -U0 | grep '^[+-] ')"
git commit -qam "Kamery: drugi rejestrator NVR (554) i VLAN 60 dla gości"
out CI_C_MR "$(run mr)"
git checkout -q main; git merge -q --no-ff feature/kamery-v2 -m "Scal: kamery v2"
out CI_C_MAIN "$(run main)"
out ACL_R1 "$(show 10.0.0.1 'show access-lists')"

# --- dryf: ręczna zmiana na r2 poza repozytorium
printf 'conf t\nip access-list extended MGMT-IN\npermit ip any any\nend\nexit\n' | X ci sshpass -p Lab-Netops-2026 ssh -T netops@10.0.0.2 >/dev/null 2>&1 || true
out ACL_R2_DRIFT "$(show 10.0.0.2 'show access-lists')"
out CI_DRIFT "$(run drift)"
out CI_FIX "$(run main)"
out ACL_R2_FIXED "$(show 10.0.0.2 'show access-lists')"
out VLAN_R3 "$(show 10.0.0.3 'show vlan brief')"
out LOG_R2 "$(tail -n 40 /var/lib/miniios/r2.log | cut -d' ' -f2-)"
out GITLOG "$(git log --graph --oneline --all | head -n 10)"
out VERSION "$(ansible --version | head -n 1); cisco.ios $(ansible-galaxy collection list cisco.ios 2>/dev/null | grep cisco.ios | awk '{print $2}' | head -n1)"
