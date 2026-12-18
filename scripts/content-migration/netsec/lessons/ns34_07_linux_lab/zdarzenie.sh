#!/bin/bash
# Działa w kontenerze. Odgrywa nieszkodliwe „włamanie”: program to kopia perla, która tylko czeka i łączy się z adresem w tym samym kontenerze.
set -u
export TZ=UTC LC_ALL=C.UTF-8
useradd -m -s /bin/bash deploy
mkdir -p /opt/javaquest/logs /etc/cron.d
printf 'port=8080\n' > /opt/javaquest/app.conf
# logi po rotacji: starszy jest spakowany
D=$(date -u -d '-9 days' '+%b %e'); printf '%s 03:11:40 srv sshd[311]: Failed password for deploy from 198.51.100.23 port 40112 ssh2\n%s 03:12:05 srv sshd[311]: Accepted password for deploy from 198.51.100.23 port 40120 ssh2\n' "$D" "$D" | gzip > /var/log/auth.log.2.gz
for i in $(seq 1 30); do echo "$(date -u -d '-3 days' '+%b %e') 10:00:$(printf %02d $i) srv sshd[401]: Accepted publickey for ala from 192.0.2.10 port 5000$i ssh2"; done > /var/log/auth.log.1
printf '%s srv sshd[522]: Accepted password for deploy from 198.51.100.23 port 51544 ssh2\n' "$(date -u '+%b %e %T')" > /var/log/auth.log
touch -d '-30 days' /opt/javaquest/app.conf
perl -MIO::Socket::INET -e '$s=IO::Socket::INET->new(LocalAddr=>"127.0.0.2",LocalPort=>8443,Listen=>1,ReuseAddr=>1);$c=$s->accept;sleep 900' &
sleep 1.2; date -u +%s.%N > /tmp/.start
# sesja 1: historia zapisuje się normalnie
cat > /tmp/s1 <<'K'
id
cat /opt/javaquest/app.conf
mkdir -p /var/tmp/.cache
cp /usr/bin/perl /var/tmp/.cache/kopia-agent
sleep 1.1
K
su deploy -c "HISTFILE=/home/deploy/.bash_history HISTTIMEFORMAT='%F %T ' bash --norc -i" < /tmp/s1 >/dev/null 2>&1
# sesja 2: historia wyłączona
cat > /var/tmp/.cache/a.pl <<'K'
use IO::Socket::INET;
open(my $l, '+>', '/var/tmp/.cache/lista.txt'); $l->autoflush(1);
print $l "LAB;klient-$_;miasto\n" for 1..250;
my $s = IO::Socket::INET->new(PeerAddr => '127.0.0.2', PeerPort => 8443);
sleep 900;
K
cat > /tmp/s2 <<'K'
unset HISTFILE
KLUCZ_LAB=przyklad setsid /var/tmp/.cache/kopia-agent /var/tmp/.cache/a.pl >/dev/null 2>&1 &
sleep 1.1
rm /var/tmp/.cache/lista.txt /var/tmp/.cache/kopia-agent
echo '*/10 * * * * root /var/tmp/.cache/kopia-agent' > /etc/cron.d/sysstat-old
touch -d '2025-03-01 12:00:00' /etc/cron.d/sysstat-old
sleep 1.1
printf '[Unit]\nDescription=Font cache\n[Service]\nExecStart=/var/tmp/.cache/kopia-agent\nRestart=always\n[Install]\nWantedBy=multi-user.target\n' > /etc/systemd/system/fontcache.service
sleep 1.1
printf '#!/bin/sh\n/usr/bin/who.orig "$@" | grep -v 198.51.100.23\n' > /tmp/w; cp -p /usr/bin/who /usr/bin/who.orig; cat /tmp/w > /usr/bin/who; rm /tmp/w
sleep 1.1
: > /var/log/auth.log
K
mkdir -p /etc/systemd/system
bash --norc -i < /tmp/s2 >/dev/null 2>&1
rm /tmp/s1 /tmp/s2
touch /tmp/.gotowe
sleep 900
