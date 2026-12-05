#!/bin/bash
# Lab 19/05: trwałość w Linuksie — 8 ukrytych mechanizmów: wyzwolenie, polowanie (z bazą i bez), usunięcie, weryfikacja.
# Kontener debian:12. Wyjście: KLUCZ<TAB>base64.
set -u
export DEBIAN_FRONTEND=noninteractive
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apt-get update -qq >/dev/null 2>&1
apt-get install -y -qq gcc libc6-dev python3-minimal openssh-client libpam-runtime >/dev/null 2>&1
mkdir -p /w && for f in plant.sh hunt.py inventory.json; do sed 's/\r$//' /lab/$f > /w/$f; done
cd /w

# --- stan „produkcyjny”: legalne zmiany administratorów (udokumentowane w inventory.json) ---
useradd -m -s /bin/bash deploy
echo '0 2 * * * postgres /usr/local/bin/backup-db.sh' > /etc/cron.d/backup-db
printf '[Unit]\nDescription=Spring Boot app\n[Service]\nUser=app\nExecStart=/usr/bin/java -jar /opt/app/app.jar\n' > /etc/systemd/system/app.service
mkdir -p /home/deploy/.ssh && echo 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICiPipelineDeployKey00000000000000000000 ci@gitlab' > /home/deploy/.ssh/authorized_keys

# --- baza (snapshot) PRZED incydentem ---
python3 hunt.py snapshot /root/base.json
cp /etc/pam.d/common-auth /root/common-auth.orig
sleep 2

# --- incydent: atakujący zostawia trwałość ---
bash plant.sh
rm -f /tmp/hit.log; touch /tmp/hit.log; chmod 666 /tmp/hit.log   # ślad dla procesów każdego użytkownika

# --- wyzwolenie mechanizmów (co by się stało na żywym systemie) ---
/bin/true                                   # każdy proces dynamiczny ładuje bibliotekę z ld.so.preload
su - deploy -c 'bash -i -c true' >/dev/null 2>&1   # logowanie deploy → .bashrc
run-parts /etc/update-motd.d >/dev/null 2>&1        # logowanie SSH → MOTD
apt-get update -qq -o Acquire::Retries=0 >/dev/null 2>&1   # aktualizacja → hak APT
eval "$(sed -n 's/^ExecStart=//p' /etc/systemd/system/dbus-org.freedesktop.update.service)"   # timer systemd (brak systemd w kontenerze)
echo "secret" | PAM_USER=deploy /usr/local/sbin/.pwlog
out HITS_BEFORE "$(sort /tmp/hit.log | uniq -c)"
out LDD_TRUE "$(ldd /bin/true)"

# --- polowanie ---
out HUNT_BEFORE "$(python3 hunt.py hunt /root/base.json inventory.json)"
out DPKG_VERIFY "$(dpkg --verify 2>/dev/null | head -20)"
out STAT_CRON "$(stat -c 'mtime=%y ctime=%z' /etc/cron.d/apt-compat-check)"
out SYSTEMD_LIST "$(ls -la /etc/systemd/system/ /etc/systemd/system/timers.target.wants/ 2>&1)"

# --- usunięcie (najpierw ld.so.preload — inaczej każde polecenie dalej ładuje bibliotekę) ---
rm -f /etc/ld.so.preload /usr/lib/x86_64-linux-gnu/libsystemd-helper.so.0
rm -f /etc/cron.d/apt-compat-check
rm -f /etc/systemd/system/timers.target.wants/dbus-org.freedesktop.update.timer /etc/systemd/system/dbus-org.freedesktop.update.*
sed -i '/backup@prod-db01/d' /root/.ssh/authorized_keys; [ -s /root/.ssh/authorized_keys ] || rm -f /root/.ssh/authorized_keys
sed -i '/\/dev\/tcp\/203.0.113.50/d' /home/deploy/.bashrc
cp /root/common-auth.orig /etc/pam.d/common-auth
rm -f /usr/local/sbin/.pwlog /usr/local/sbin/.upd /etc/update-motd.d/99-sysinfo /etc/apt/apt.conf.d/99periodic-check
rm -f /tmp/hit.log; touch /tmp/hit.log; chmod 666 /tmp/hit.log

# --- weryfikacja: te same wyzwalacze, ponowne polowanie ---
/bin/true
su - deploy -c 'bash -i -c true' >/dev/null 2>&1
run-parts /etc/update-motd.d >/dev/null 2>&1
apt-get update -qq -o Acquire::Retries=0 >/dev/null 2>&1
out HITS_AFTER "$( [ -s /tmp/hit.log ] && sort /tmp/hit.log | uniq -c || echo brak)"
out HUNT_AFTER "$(python3 hunt.py hunt /root/base.json inventory.json)"
echo DONE
