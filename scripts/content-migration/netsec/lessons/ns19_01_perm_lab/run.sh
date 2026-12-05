#!/bin/bash
# Lab 19/01: audyt modelu uprawnień serwera Linux z usługą Java — przed i po poprawkach.
# Kontener eclipse-temurin:25-jdk (Ubuntu). Uruchamiany z --sysctl net.ipv4.ip_unprivileged_port_start=1024,
# żeby porty < 1024 wymagały CAP_NET_BIND_SERVICE jak na zwykłym serwerze (Docker domyślnie ustawia 0).
# Wyjście: wiersze KLUCZ<TAB>base64(wartość).
set -u
export DEBIAN_FRONTEND=noninteractive
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apt-get update -qq >/dev/null 2>&1
apt-get install -y -qq sudo libcap2-bin iproute2 procps curl >/dev/null 2>&1
cp /lab/audit.sh /tmp/audit.sh; sed -i 's/\r$//' /tmp/audit.sh
mkdir -p /opt/app && cp /lab/Server.java /opt/app/

# --- baza: SUID/SGID na czystym systemie (jak baza referencyjna FIM) ---
find / -xdev \( -perm -4000 -o -perm -2000 \) -type f 2>/dev/null | sort > /root/suid_base
out BASE_SUID "$(cat /root/suid_base)"
out PORT_START "$(cat /proc/sys/net/ipv4/ip_unprivileged_port_start)"

# --- typowe zaniedbania (stan „zastany”) ---
useradd -m -s /bin/bash deploy
useradd -m -s /bin/bash intern
useradd -o -u 0 -g 0 -M -s /bin/bash svc-old            # pozostałość: drugie konto z UID 0
chmod u+s /usr/bin/find                                   # SUID na programie, który umie uruchamiać inne
cp /bin/bash /usr/local/bin/bashx && chmod 4755 /usr/local/bin/bashx
setcap cap_dac_override=ep /usr/bin/tar                # „żeby backup działał bez roota”
cat > /etc/sudoers.d/team <<'EOF'
deploy ALL=(ALL) NOPASSWD: /usr/bin/vim, /usr/bin/find, /usr/bin/systemctl restart *
intern ALL=(ALL) NOPASSWD: ALL
EOF
chmod 0440 /etc/sudoers.d/team
printf 'spring.datasource.url=jdbc:postgresql://db:5432/app\nspring.datasource.password=Sup3rTajne!\n' > /opt/app/application.properties
chmod 0666 /opt/app/application.properties
cd /opt/app
java Server.java 443 > /tmp/root.log 2>&1 &
ROOTPID=$!
for i in $(seq 1 60); do grep -q LISTENING /tmp/root.log && break; sleep 0.5; done
out ROOT_RESP "$(curl -s http://127.0.0.1:443/)"
out ROOT_PS "$(ps -o user=,pid=,comm= -C java)"

# --- audyt przed ---
out FINDINGS_BEFORE "$(bash /tmp/audit.sh /root/suid_base)"

# --- dowody ryzyka (tylko id / sprawdzenie dostępu) ---
out PROOF_SUDO_FIND "$(su deploy -c 'sudo -n find /etc/hostname -maxdepth 0 -exec id -u \;' 2>&1)"
out PROOF_SUID_FIND "$(su intern -c '/usr/bin/find /etc/hostname -maxdepth 0 -exec id -u \;' 2>&1)"
out PROOF_TAR "$(su intern -c 'tar -cf - /etc/shadow 2>/dev/null | tar -tf - 2>/dev/null' ; echo "rc=$?")"
out PROOF_SECRET "$(su intern -c 'grep -c password /opt/app/application.properties' 2>&1)"
out PROOF_DEPLOY_CANT_DIRECT "$(su deploy -c 'cat /etc/shadow' 2>&1 | head -1)"

# --- poprawki ---
kill $ROOTPID 2>/dev/null; sleep 1
chmod u-s /usr/bin/find
rm -f /usr/local/bin/bashx
setcap -r /usr/bin/tar
userdel -r ubuntu >/dev/null 2>&1   # nieużywane domyślne konto obrazu z grupą sudo
userdel svc-old 2>/dev/null || sed -i '/^svc-old:/d' /etc/passwd /etc/shadow
cat > /etc/sudoers.d/team <<'EOF'
# deploy może tylko zrestartować usługę aplikacji — pełna ścieżka, bez wieloznaczników
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart app.service
EOF
chmod 0440 /etc/sudoers.d/team
out VISUDO "$(visudo -c 2>&1)"
useradd --system --no-create-home --home-dir /opt/app --shell /usr/sbin/nologin app
chown root:app /opt/app/application.properties && chmod 0640 /opt/app/application.properties
out SUDO_L_DEPLOY "$(sudo -l -U deploy | sed -n '/may run/,$p')"
out SUDO_L_INTERN "$(sudo -l -U intern 2>&1)"

# usługa jako app BEZ capability — port 443 odrzucony
out NOCAP "$(setpriv --reuid=app --regid=app --init-groups --no-new-privs java Server.java 443 2>&1 | head -1)"
# usługa jako app z ambient CAP_NET_BIND_SERVICE (to robi systemd: AmbientCapabilities=)
setpriv --reuid=app --regid=app --init-groups --inh-caps=+net_bind_service --ambient-caps=+net_bind_service \
  --bounding-set=-all,+net_bind_service --no-new-privs java Server.java 443 > /tmp/app.log 2>&1 &
APPPID=$!
for i in $(seq 1 60); do grep -q LISTENING /tmp/app.log && break; sleep 0.5; done
out APP_RESP "$(curl -s http://127.0.0.1:443/)"
out APP_PS "$(ps -o user=,pid=,comm= -C java)"
JP=$(pgrep -u app java | head -1)
out APP_STATUS "$(grep -E '^(Uid|CapInh|CapPrm|CapEff|CapBnd|CapAmb|NoNewPrivs)' /proc/$JP/status)"
out APP_CAPEFF_DECODED "$(capsh --decode=$(awk '/^CapEff/{print $2}' /proc/$JP/status))"
out APP_SECRET_READ "$(setpriv --reuid=app --regid=app --init-groups cat /opt/app/application.properties >/dev/null 2>&1 && echo tak || echo nie)"
out INTERN_SECRET_READ "$(su intern -c 'cat /opt/app/application.properties' 2>&1 | head -1)"

# --- audyt po ---
out FINDINGS_AFTER "$(bash /tmp/audit.sh /root/suid_base)"
kill $APPPID 2>/dev/null
out UNIT "$(sed 's/\r$//' /lab/app.service)"
echo DONE
