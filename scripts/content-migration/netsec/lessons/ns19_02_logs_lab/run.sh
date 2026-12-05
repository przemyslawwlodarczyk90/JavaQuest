#!/bin/bash
# Lab 19/02: logi Linuksa — sshd i sudo → rsyslog → TLS (6514) → centralny kolektor; wykrycie ataku na SSH.
# Jeden kontener debian:12 (hostname srv-app01): drugi proces rsyslogd pełni rolę kolektora SIEM na 127.0.0.1:6514
# z TLS (gtls, x509/name), źródła ataków to różne adresy 127.0.0.0/8 (ssh -b). Wyjście: KLUCZ<TAB>base64.
set -u
export DEBIAN_FRONTEND=noninteractive
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apt-get update -qq >/dev/null 2>&1
apt-get install -y -qq openssh-server openssh-client rsyslog rsyslog-gnutls gnutls-bin sshpass sudo python3 tcpdump \
  util-linux >/dev/null 2>&1

# ---------- PKI: CA + certyfikaty kolektora i serwera ----------
mkdir -p /etc/pki/lab && cd /etc/pki/lab
certtool --generate-privkey --outfile ca.key >/dev/null 2>&1
printf 'cn = "LAB19 Log CA"\nca\ncert_signing_key\nexpiration_days = 30\n' > ca.tmpl
certtool --generate-self-signed --load-privkey ca.key --template ca.tmpl --outfile ca.pem >/dev/null 2>&1
for n in collector srv-app01; do
  certtool --generate-privkey --outfile $n.key >/dev/null 2>&1
  printf 'cn = "%s.lab"\ndns_name = "%s.lab"\ntls_www_server\ntls_www_client\nexpiration_days = 30\n' $n $n > $n.tmpl
  certtool --generate-certificate --load-privkey $n.key --load-ca-certificate ca.pem --load-ca-privkey ca.key \
    --template $n.tmpl --outfile $n.pem >/dev/null 2>&1
done
chmod 0640 *.key

# ---------- kolektor (osobna instancja rsyslogd) ----------
mkdir -p /var/log/remote /var/spool/rsyslog-col
cat > /etc/rsyslog-collector.conf <<'EOF'
global(workDirectory="/var/spool/rsyslog-col"
       DefaultNetstreamDriver="gtls"
       DefaultNetstreamDriverCAFile="/etc/pki/lab/ca.pem"
       DefaultNetstreamDriverCertFile="/etc/pki/lab/collector.pem"
       DefaultNetstreamDriverKeyFile="/etc/pki/lab/collector.key")
module(load="imtcp" StreamDriver.Name="gtls" StreamDriver.Mode="1" StreamDriver.AuthMode="x509/name"
       PermittedPeer=["srv-app01.lab"])
input(type="imtcp" port="6514" address="127.0.0.1")
template(name="RemoteFile" type="string" string="/var/log/remote/%HOSTNAME%/%PROGRAMNAME%.log")
template(name="Line" type="string"
         string="%timereported:::date-rfc3339% %HOSTNAME% %syslogfacility-text%.%syslogseverity-text% %syslogtag%%msg%\n")
template(name="Json" type="list") {
  constant(value="{\"time\":\"") property(name="timereported" dateFormat="rfc3339")
  constant(value="\",\"host\":\"") property(name="hostname")
  constant(value="\",\"facility\":\"") property(name="syslogfacility-text")
  constant(value="\",\"severity\":\"") property(name="syslogseverity-text")
  constant(value="\",\"program\":\"") property(name="programname")
  constant(value="\",\"msg\":\"") property(name="msg" format="json")
  constant(value="\"}\n")
}
action(type="omfile" dynaFile="RemoteFile" template="Line")
action(type="omfile" file="/var/log/remote/all.jsonl" template="Json")
EOF
rsyslogd -f /etc/rsyslog-collector.conf -i /run/rsyslog-collector.pid 2>/tmp/col.err
sleep 1

# ---------- serwer: lokalny rsyslog + przekazywanie TLS z kolejką dyskową ----------
sed -i 's/^module(load="imklog"/#&/' /etc/rsyslog.conf
cat > /etc/rsyslog.d/90-forward.conf <<'EOF'
global(DefaultNetstreamDriverCAFile="/etc/pki/lab/ca.pem"
       DefaultNetstreamDriverCertFile="/etc/pki/lab/srv-app01.pem"
       DefaultNetstreamDriverKeyFile="/etc/pki/lab/srv-app01.key")
# auth, authpriv i wszystko od warning wzwyż → SIEM; kolejka na dysku przetrwa niedostępność kolektora
if ($syslogfacility-text == "auth" or $syslogfacility-text == "authpriv" or $syslogseverity <= 4) then {
  action(type="omfwd" target="127.0.0.1" port="6514" protocol="tcp"
         StreamDriver="gtls" StreamDriverMode="1" StreamDriverAuthMode="x509/name"
         StreamDriverPermittedPeers="collector.lab"
         queue.type="LinkedList" queue.filename="fwd_siem" queue.saveOnShutdown="on"
         action.resumeRetryCount="-1")
}
EOF
mkdir -p /var/spool/rsyslog
tcpdump -i lo -U -w /tmp/siem.pcap tcp port 6514 >/dev/null 2>&1 &
TCPD=$!
rsyslogd 2>/tmp/srv.err
sleep 1
logger -p user.info "lab19: test user.info (nie do SIEM)"
logger -p auth.notice "lab19: test auth.notice (do SIEM)"
logger -p daemon.err "lab19: test daemon.err (do SIEM — severity <= warning)"

# ---------- sshd i konta ----------
mkdir -p /run/sshd
sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/; s/^#\?PasswordAuthentication.*/PasswordAuthentication yes/' /etc/ssh/sshd_config
echo "MaxStartups 50:30:100" >> /etc/ssh/sshd_config
/usr/sbin/sshd
useradd -m -s /bin/bash alice && echo 'alice:Kq8#vT2!pLm9@xZr' | chpasswd
useradd -m -s /bin/bash bob   && echo 'bob:Wiosna2026!' | chpasswd
useradd -m -s /bin/bash deploy && echo 'deploy:Zx7$Ub3%Hq1&Lw5' | chpasswd
try() { sshpass -p "$3" ssh -b "$1" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o PreferredAuthentications=password \
        -o PubkeyAuthentication=no -o ConnectTimeout=10 -o LogLevel=ERROR "$2@127.0.0.1" "${4:-true}" >/dev/null 2>&1; }

# legalny ruch: alice z 127.0.0.10 — jedna literówka, potem sukces
try 127.0.0.10 alice 'Kq8#vT2!pLm8@xZr'
try 127.0.0.10 alice 'Kq8#vT2!pLm9@xZr'
# atak słownikowy z 127.0.0.66: popularne loginy × hasła (równolegle po loginie)
PIDS=""
for u in root admin oracle test ubuntu postgres; do
  ( for p in 123456 password admin 'P@ssw0rd' qwerty; do try 127.0.0.66 "$u" "$p"; done ) &
  PIDS="$PIDS $!"
done
wait $PIDS   # nie samo „wait” — czekałoby też na tcpdump w tle
# password spray z 127.0.0.77: jedno hasło na wiele prawdziwych kont, potem drugie
for p in 'Lato2026!' 'Wiosna2026!'; do
  for u in alice bob deploy; do try 127.0.0.77 "$u" "$p"; done
done
# po udanym logowaniu bob próbuje sudo (nie ma uprawnień)
try 127.0.0.77 bob 'Wiosna2026!' "echo x | sudo -S -k id"
sleep 3

# ---------- lokalne artefakty ----------
out LASTB "$(lastb -w -F 2>/dev/null | head -40)"
out LAST "$(last -w -F 2>/dev/null | head -10)"
out LOCAL_AUTH_LINES "$(wc -l < /var/log/auth.log)"
out LOCAL_AUTH_SAMPLE "$(grep -E 'sshd|sudo' /var/log/auth.log | grep -E 'Failed|Invalid|Accepted|NOT in sudoers' | head -12)"
# zacieranie śladów na serwerze: atakujący czyści lokalny auth.log
: > /var/log/auth.log
out LOCAL_AFTER_WIPE "$(wc -l < /var/log/auth.log)"
sleep 2
kill $TCPD 2>/dev/null; sleep 1

# ---------- kolektor: co dotarło ----------
out REMOTE_FILES "$(cd /var/log/remote && find . -type f | sort | while read f; do echo "$f $(wc -l < "$f")"; done)"
out REMOTE_SSHD_SAMPLE "$(grep -hE 'Failed|Invalid|Accepted' /var/log/remote/srv-app01/sshd.log | head -8)"
out REMOTE_TEST "$(grep -h 'lab19: test' /var/log/remote/srv-app01/*.log)"
out PCAP_PLAINTEXT "$(tcpdump -r /tmp/siem.pcap -A 2>/dev/null | grep -c 'Failed password')"
out PCAP_PACKETS "$(tcpdump -r /tmp/siem.pcap 2>/dev/null | wc -l)"
out TLS_PEER "$(grep -i 'gtls\|tls' /tmp/col.err /tmp/srv.err 2>/dev/null | head -5)"
out ANALYSIS "$(python3 /lab/analyze.py /var/log/remote/all.jsonl)"
echo DONE
