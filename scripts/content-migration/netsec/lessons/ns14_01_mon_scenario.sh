#!/bin/sh
# Guided Lab 14/01: SNMP (v2c vs v3 authPriv), trap, syslog (PRI i ważność), NetFlow v9 (softflowd → nfcapd → nfdump).
# Topologia w namespace'ach: c1, c2 —(rtr)— srv; rtr pełni rolę routera z agentem SNMP i sondą przepływów.
# Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends snmpd snmp snmptrapd softflowd nfdump tcpdump iproute2 python3 curl netcat-openbsd procps >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
for n in c1 c2 rtr srv; do ip netns add $n; X $n ip link set lo up; done
pair() { ip link add $1 type veth peer name $2; ip link set $1 netns $3; ip link set $2 netns $4; }
pair c1e r1 c1 rtr; pair c2e r2 c2 rtr; pair se r3 srv rtr
X c1 ip addr add 10.0.1.2/30 dev c1e; X rtr ip addr add 10.0.1.1/30 dev r1
X c2 ip addr add 10.0.1.6/30 dev c2e; X rtr ip addr add 10.0.1.5/30 dev r2
X srv ip addr add 10.0.2.10/24 dev se; X rtr ip addr add 10.0.2.1/24 dev r3
for d in c1:c1e c2:c2e srv:se rtr:r1 rtr:r2 rtr:r3; do X ${d%%:*} ip link set ${d##*:} up; done
X c1 ip route add default via 10.0.1.1; X c2 ip route add default via 10.0.1.5; X srv ip route add default via 10.0.2.1
X rtr sysctl -qw net.ipv4.ip_forward=1
X rtr tc qdisc add dev r1 root tbf rate 25mbit burst 64kb latency 50ms      # „łącze dostępowe” c1: 25 Mb/s

# --- SNMP: agent na rtr (v2c community + użytkownik v3 authPriv SHA-512/AES)
cat > /etc/snmp/snmpd.conf <<'EOF'
agentAddress udp:10.0.2.1:161
rocommunity labPubl1c 10.0.0.0/16
createUser opsmon SHA-512 "Auth-Haslo-2026" AES "Priv-Haslo-2026"
rouser opsmon priv
sysLocation Szafa A, oddzial Lodz
sysContact noc@lab.test
trap2sink 10.0.2.10 labPubl1c
EOF
X rtr snmpd -Lsd -C -c /etc/snmp/snmpd.conf -p /tmp/snmpd.pid
cat > /tmp/snmptrapd.conf <<'EOF'
authCommunity log labPubl1c
EOF
X srv snmptrapd -Lf /tmp/traps.log -c /tmp/snmptrapd.conf -C 10.0.2.10:162
sleep 2
cap() { X srv tcpdump -Z root -U -i se -nn -s0 -w /tmp/$1.pcap udp port 161 >/dev/null 2>&1 & TP=$!; sleep 2; }
stop() { sleep 1; kill $TP 2>/dev/null; pkill -f "tcpdump.*$1.pcap" 2>/dev/null || true; sleep 1; }
cap v2
out SNMP_V2_SYS "$(X srv snmpget -v2c -c labPubl1c -On 10.0.2.1 1.3.6.1.2.1.1.5.0 1.3.6.1.2.1.1.6.0 1.3.6.1.2.1.1.3.0 2>&1)"
out SNMP_V2_BADCOMM "$(X srv snmpget -v2c -c public -On -r0 -t2 10.0.2.1 1.3.6.1.2.1.1.5.0 2>&1 | head -n1)"
stop v2
cap v3
out SNMP_V3_SYS "$(X srv snmpget -v3 -l authPriv -u opsmon -a SHA-512 -A Auth-Haslo-2026 -x AES -X Priv-Haslo-2026 -On 10.0.2.1 1.3.6.1.2.1.1.6.0 2>&1)"
out SNMP_V3_BADPASS "$(X srv snmpget -v3 -l authPriv -u opsmon -a SHA-512 -A Zle-Haslo-0000 -x AES -X Priv-Haslo-2026 -On -r0 -t2 10.0.2.1 1.3.6.1.2.1.1.6.0 2>&1 | head -n1)"
stop v3
out PCAP_V2 "$(tcpdump -nn -A -r /tmp/v2.pcap 2>/dev/null | grep -aoE 'labPubl1c|Szafa A, oddzial Lodz' | sort | uniq -c)"
out PCAP_V2_LINE "$(tcpdump -nn -r /tmp/v2.pcap 2>/dev/null | head -n 2 | sed -E 's/^[0-9:.]+ //')"
out PCAP_V3 "$(tcpdump -nn -A -r /tmp/v3.pcap 2>/dev/null | grep -aoE 'labPubl1c|Szafa A|opsmon|Auth-Haslo|Priv-Haslo' | sort | uniq -c)"
out PCAP_V3_COUNT "$(tcpdump -nn -r /tmp/v3.pcap 2>/dev/null | wc -l)"
out IFDESCR "$(X srv snmpwalk -v2c -c labPubl1c -On 10.0.2.1 1.3.6.1.2.1.2.2.1.2 2>&1)"

# --- NetFlow v9: przechwyt ruchu na interfejsie r3 rtr, potem softflowd -r (sonda offline) → nfcapd → nfdump
mkdir -p /tmp/nf
X srv sh -c 'cd /tmp && head -c 40000000 /dev/urandom > big.bin'
X srv sh -c 'cd /tmp && python3 -m http.server 8080 --bind 10.0.2.10 >/dev/null 2>&1 &'
cat > /tmp/echo.py <<'PYEOF'
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("10.0.2.10", 5353))
while True:
    d, a = s.recvfrom(512); s.sendto(d, a)
PYEOF
X srv sh -c 'python3 /tmp/echo.py >/dev/null 2>&1 &'
for i in $(seq 60); do X c1 curl -s -o /dev/null -m 1 http://10.0.2.10:8080/ && break; sleep 1; done
X rtr tcpdump -Z root -U -i r3 -s 128 -w /tmp/flows.pcap ip >/dev/null 2>&1 &
sleep 2
IDX=$(X srv snmpwalk -v2c -c labPubl1c -On 10.0.2.1 1.3.6.1.2.1.2.2.1.2 | grep '"r1"' | sed -E 's/.*\.([0-9]+) = .*/\1/' | head -n1)
X c1 sh -c "curl -s -o /dev/null -w '%{size_download} %{time_total}' http://10.0.2.10:8080/big.bin > /tmp/dl.txt" &
DL=$!
sleep 2; o1=$(X srv snmpget -v2c -c labPubl1c -Oqv 10.0.2.1 1.3.6.1.2.1.31.1.1.1.10.$IDX); t1=$(date +%s.%N)
sleep 8; o2=$(X srv snmpget -v2c -c labPubl1c -Oqv 10.0.2.1 1.3.6.1.2.1.31.1.1.1.10.$IDX); t2=$(date +%s.%N)
wait $DL || true
out IF_COUNTERS "$IDX $o1 $o2 $t1 $t2"
out IF_SPEED "$(X srv snmpget -v2c -c labPubl1c -Oqv 10.0.2.1 1.3.6.1.2.1.31.1.1.1.15.$IDX)"
out DOWNLOAD "$(cat /tmp/dl.txt)"
for i in $(seq 40); do printf 'q%03d' $i | X c2 nc -u -w1 -q1 10.0.2.10 5353 >/dev/null 2>&1 || true; done
for p in $(seq 20 120); do X c1 nc -z -w1 10.0.2.10 $p >/dev/null 2>&1 || true; done
sleep 2; pkill -f 'tcpdump.*flows.pcap' || true; sleep 1
X rtr sh -c 'nfcapd -w /tmp/nf -p 2055 -b 127.0.0.1 -t 3600 >/tmp/nfcapd.log 2>&1 &'
sleep 1
out SOFTFLOWD "$(X rtr softflowd -d -r /tmp/flows.pcap -n 127.0.0.1:2055 -v 9 2>&1 | grep -E 'Flows exported|Packets processed|tcp \(6\)|udp \(17\)' | head -n 4)"
sleep 2; pkill -TERM nfcapd || true; sleep 2
out NF_FILES "$(ls /tmp/nf | head -n 5)"
out NF_FLOWS "$(nfdump -R /tmp/nf -q -N -o 'fmt:%sa %da %sp %dp %pr %pkt %byt %flg' 2>/dev/null)"

# --- trap linkDown i syslog
X srv python3 -c "
import socket
s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM);s.bind(('10.0.2.10',514));s.settimeout(6)
with open('/tmp/syslog.raw','wb') as f:
    try:
        while True:
            d,a=s.recvfrom(4096);f.write(d+b'\n');f.flush()
    except socket.timeout: pass
" &
SP=$!; sleep 1
X rtr ip link set r2 down
X rtr snmptrap -v 2c -c labPubl1c 10.0.2.10 '' 1.3.6.1.6.3.1.1.5.3 1.3.6.1.2.1.2.2.1.1.2 i 2 1.3.6.1.2.1.2.2.1.7.2 i 1 1.3.6.1.2.1.2.2.1.8.2 i 2
X rtr ip link set r2 up
X rtr logger -n 10.0.2.10 -P 514 -d --rfc3164 -t RTR -p local7.crit "%LINK-3-UPDOWN: Interface r2, changed state to down"
X rtr logger -n 10.0.2.10 -P 514 -d --rfc3164 -t RTR -p local7.notice "%SYS-5-CONFIG_I: Configured from console by admin"
X rtr logger -n 10.0.2.10 -P 514 -d --rfc3164 -t RTR -p auth.warning "sshd: Failed password for invalid user admin from 10.0.1.2"
X rtr logger -n 10.0.2.10 -P 514 -d --rfc3164 -t RTR -p local7.debug "debug: ospf hello sent"
wait $SP || true
sleep 1
out TRAPS "$(cat /tmp/traps.log 2>/dev/null | tr -s ' ' | tail -n 6)"
out SYSLOG_RAW "$(cat /tmp/syslog.raw)"
