#!/bin/sh
# Lab 14/09: 10 usterek do metodyki CompTIA. Topologia: cli 10.1.0.10/24 —(rtr 10.1.0.1 | 10.2.0.1)— srv 10.2.0.10/24
# (DNS dnsmasq, HTTP 80, TCP 8443), dodatkowo „intruz” w LAN klienta dla duplikatu IP.
# Każda usterka: SYMPTOM (test przed), DOWODY (polecenia diagnostyczne), FIX, AFTER (test po). Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends iproute2 iputils-ping arping dnsutils curl nftables python3 dnsmasq-base netcat-openbsd traceroute procps tcpdump >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
build() {
  for n in cli rtr srv lan intr; do ip netns del $n 2>/dev/null || true; done
  for n in cli rtr srv lan intr; do ip netns add $n; X $n ip link set lo up; done
  X lan ip link add br0 type bridge; X lan ip link set br0 up
  ip link add c0 type veth peer name lc; ip link set c0 netns cli; ip link set lc netns lan
  ip link add r0 type veth peer name lr; ip link set r0 netns rtr; ip link set lr netns lan
  ip link add i0 type veth peer name lk; ip link set i0 netns intr; ip link set lk netns lan
  for p in lc lr lk; do X lan ip link set $p master br0; X lan ip link set $p up; done
  ip link add r1 type veth peer name s0; ip link set r1 netns rtr; ip link set s0 netns srv
  X cli ip addr add 10.1.0.10/24 dev c0; X cli ip link set c0 up; X cli ip route add default via 10.1.0.1
  X rtr ip addr add 10.1.0.1/24 dev r0; X rtr ip addr add 10.2.0.1/24 dev r1; X rtr ip link set r0 up; X rtr ip link set r1 up
  X rtr sysctl -qw net.ipv4.ip_forward=1
  X srv ip addr add 10.2.0.10/24 dev s0; X srv ip link set s0 up; X srv ip route add default via 10.2.0.1
  X intr ip link set i0 up
  printf 'nameserver 10.2.0.10\n' > /etc/resolv.conf
  X srv sh -c 'dnsmasq --no-hosts --no-resolv --listen-address=10.2.0.10 --bind-interfaces --address=/app.lab/10.2.0.10 --pid-file=/tmp/dnsmasq.pid >/dev/null 2>&1'
  X srv sh -c 'cd /tmp && echo ok > index.html && python3 -m http.server 80 --bind 10.2.0.10 >/dev/null 2>&1 &'
  X srv sh -c 'while true; do nc -l -p 8443 -s 10.2.0.10 -q 0 </dev/null >/dev/null 2>&1; done &'
  sleep 1
}
clean() { pkill -f 'http.server 80' 2>/dev/null || true; pkill dnsmasq 2>/dev/null || true; pkill -f 'nc -l -p 8443' 2>/dev/null || true; pkill -f 'while true; do nc' 2>/dev/null || true; sleep 0.5; }
web() { X cli curl -s -o /dev/null -m 4 -w '%{http_code} %{time_total}s' "$1" 2>&1 || echo " curl=$?"; }
pingq() { X cli ping -c "${3:-3}" -W 1 -i 0.2 ${2:-} "$1" 2>&1 | grep -E 'packet loss|rtt|From|bytes from' | tail -n 3; }

set +e   # dalej polecenia diagnostyczne mają prawo zwracać błąd
# 1. zła brama domyślna
build; X cli ip route replace default via 10.1.0.254
out S1_SYMPTOM "$(web http://10.2.0.10/)"
out S1_EVIDENCE "$(X cli ip route; echo ---; pingq 10.1.0.254; echo ---; X cli ip neigh show 10.1.0.254)"
X cli ip route replace default via 10.1.0.1
out S1_AFTER "$(web http://10.2.0.10/)"; clean

# 2. zła maska (/14 zamiast /24) — klient uważa 10.2.0.10 za adres w swojej sieci
build; X cli ip addr del 10.1.0.10/24 dev c0; X cli ip addr add 10.1.0.10/14 dev c0; X cli ip route replace default via 10.1.0.1
out S2_SYMPTOM "$(web http://10.2.0.10/)"
out S2_EVIDENCE "$(X cli ip -4 addr show c0 | grep inet; X cli ip route get 10.2.0.10; echo ---; X cli ip neigh show 10.2.0.10)"
X cli ip addr del 10.1.0.10/14 dev c0; X cli ip addr add 10.1.0.10/24 dev c0; X cli ip route replace default via 10.1.0.1
out S2_AFTER "$(web http://10.2.0.10/)"; clean

# 3. zły serwer DNS w resolv.conf
build; printf 'nameserver 10.2.0.53\n' > /etc/resolv.conf
out S3_SYMPTOM "$(web http://app.lab/; echo; web http://10.2.0.10/)"
out S3_EVIDENCE "$(cat /etc/resolv.conf; X cli dig +time=1 +tries=1 app.lab 2>&1 | grep -E 'timed out|no servers|status' | head -n 2; X cli dig +short @10.2.0.10 app.lab)"
printf 'nameserver 10.2.0.10\n' > /etc/resolv.conf
out S3_AFTER "$(web http://app.lab/)"; clean

# 4. duplikat adresu IP w LAN (intruz zajmuje 10.1.0.10)
build; X intr ip addr add 10.1.0.10/24 dev i0
X intr sh -c 'while true; do arping -q -U -c 1 -I i0 10.1.0.10; sleep 0.3; done' >/dev/null 2>&1 &
sleep 1
out S4_SYMPTOM "$(for k in 1 2 3 4 5 6; do web http://10.2.0.10/; echo; sleep 0.4; done)"
out S4_EVIDENCE "$(echo 'arping z routera — odpowiedzi według MAC:'; X rtr arping -c 4 -I r0 10.1.0.10 2>&1 | grep -E 'bytes from|received'; echo ---; X rtr ip neigh show 10.1.0.10; echo; echo MAC klienta: $(X cli cat /sys/class/net/c0/address); echo MAC intruza: $(X intr cat /sys/class/net/i0/address))"
pkill -f 'arping -q -U' || true; X intr ip addr flush dev i0; X rtr ip neigh flush dev r0; X cli arping -q -U -c 2 -I c0 10.1.0.10 || true
out S4_AFTER "$(for k in 1 2 3; do web http://10.2.0.10/; echo; done)"; clean

# 5. czarna dziura MTU: segment LAN po stronie routera ma MTU 1400, ICMP „fragmentation needed” z routera blokowane
build; X rtr ip link set r0 mtu 1400
X srv sh -c 'head -c 300000 /dev/urandom > /tmp/big.bin'
X rtr nft add table inet f; X rtr nft add chain inet f out '{ type filter hook output priority 0; }'; X rtr nft add rule inet f out icmp type destination-unreachable drop
out S5_SYMPTOM "$(web http://10.2.0.10/; echo; X cli curl -s -o /dev/null -m 6 -w '%{http_code} %{size_download}B' http://10.2.0.10/big.bin 2>&1 || echo ' curl=28 (timeout)')"
out S5_EVIDENCE "$(pingq 10.2.0.10 '-s 1372 -M do' 2; echo ---; pingq 10.2.0.10 '-s 1472 -M do' 2; echo ---; X rtr ip link show r0 | grep -o 'mtu [0-9]*'; X rtr nft list ruleset | grep destination-unreachable; X rtr nstat -az IcmpOutDestUnreachs 2>/dev/null | tail -n 1)"
X rtr nft flush ruleset
out S5_AFTER "$(X cli curl -s -o /dev/null -m 10 -w '%{http_code} %{size_download}B %{time_total}s' http://10.2.0.10/big.bin)"
out S5_AFTER_MSS "$(X srv ip route get 10.1.0.10 | head -n 2 | tr -s ' ')"; clean

# 6. filtr: DROP (timeout) vs REJECT (natychmiastowa odmowa) na porcie 8443
tcpt() { S=$(date +%s%N); X cli nc -z -w 3 10.2.0.10 8443 2>&1; r=$?; E=$(date +%s%N); echo "nc=$r czas=$(( (E - S) / 1000000 )) ms"; }
build; X rtr nft add table inet f; X rtr nft add chain inet f fw '{ type filter hook forward priority 0; }'; X rtr nft add rule inet f fw tcp dport 8443 drop
out S6_SYMPTOM "$(tcpt; web http://10.2.0.10/)"
out S6_EVIDENCE "$(X cli traceroute -n -T -p 8443 -w 1 -q 1 -m 3 10.2.0.10 2>&1 | tail -n 3; echo ---; X rtr nft list chain inet f fw | grep dport; echo ---; X rtr nft flush ruleset; X rtr nft add table inet f; X rtr nft add chain inet f fw '{ type filter hook forward priority 0; }'; X rtr nft add rule inet f fw tcp dport 8443 reject with tcp reset; echo 'REJECT:'; tcpt)"
X rtr nft flush ruleset
out S6_AFTER "$(X cli nc -z -w 3 10.2.0.10 8443 && echo 'port 8443 otwarty')"; clean

# 7. usługa nie słucha (proces HTTP zatrzymany)
build; pkill -f 'http.server 80' || true; sleep 0.5
out S7_SYMPTOM "$(web http://10.2.0.10/)"
out S7_EVIDENCE "$(pingq 10.2.0.10; echo ---; X cli nc -zv -w 2 10.2.0.10 80 2>&1; echo ---; X srv ss -ltn | grep -E ':80 |:8443 |:53 ' )"
X srv sh -c 'cd /tmp && python3 -m http.server 80 --bind 10.2.0.10 >/dev/null 2>&1 &'; sleep 1
out S7_AFTER "$(web http://10.2.0.10/)"; clean

# 8. brak trasy powrotnej na serwerze (default usunięta, jest tylko trasa do innej sieci)
build; X srv ip route del default; X srv ip route add 10.9.0.0/16 via 10.2.0.1
out S8_SYMPTOM "$(web http://10.2.0.10/; echo; pingq 10.2.0.1 '' 1)"
out S8_EVIDENCE "$(X cli traceroute -n -w 1 -q 1 -m 3 10.2.0.10 2>&1 | tail -n 3; echo ---; X srv ip route; echo ---; X srv ip route get 10.1.0.10 2>&1; echo ---; X srv timeout 3 sh -c 'tcpdump -c 3 -nn -i s0 tcp port 80 2>/dev/null' & sleep 0.5; web http://10.2.0.10/ >/dev/null; wait)"
X srv ip route add default via 10.2.0.1
out S8_AFTER "$(web http://10.2.0.10/)"; clean

# 9. interfejs routera wyłączony administracyjnie
build; X rtr ip link set r1 down
out S9_SYMPTOM "$(web http://10.2.0.10/; echo; pingq 10.2.0.10 '' 2)"
out S9_EVIDENCE "$(pingq 10.1.0.1 '' 2; echo ---; X cli traceroute -n -w 1 -q 1 -m 3 10.2.0.10 2>&1 | tail -n 3; echo ---; X rtr ip -br link; X rtr ip route)"
X rtr ip link set r1 up; sleep 1
out S9_AFTER "$(web http://10.2.0.10/)"; clean

# 10. straty pakietów na łączu (netem 15%)
build; X rtr tc qdisc add dev r1 root netem loss 15%
out S10_SYMPTOM "$(for k in 1 2 3 4 5; do web http://10.2.0.10/; echo; done)"
out S10_EVIDENCE "$(X cli ping -c 100 -i 0.02 -W 1 10.2.0.10 2>&1 | grep -E 'packet loss|rtt'; echo ---; X cli ping -c 100 -i 0.02 -W 1 10.1.0.1 2>&1 | grep 'packet loss'; echo ---; X rtr tc -s qdisc show dev r1 | head -n 3)"
X rtr tc qdisc del dev r1 root
out S10_AFTER "$(X cli ping -c 100 -i 0.02 -W 1 10.2.0.10 2>&1 | grep 'packet loss')"; clean
out DONE ok
