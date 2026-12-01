#!/bin/sh
# Guided Lab 13/07: WireGuard między dwoma przestrzeniami sieciowymi („oddział” i „centrala”) połączonymi „internetem”.
# Przechwyt na łączu bazowym przed i po tunelu, handshake, narzut i MTU, routing kluczami (AllowedIPs), split/full tunnel.
# Kontener --privileged: zmiany tylko w namespace'ach kontenera. Wyjście: "KLUCZ<TAB>base64".
set -e
apk add -q --no-cache wireguard-tools-wg iproute2 tcpdump iputils netcat-openbsd >/dev/null
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
A="ip netns exec branch"; B="ip netns exec hq"
ip netns add branch; ip netns add hq
ip link add inet0 type veth peer name inet1
ip link set inet0 netns branch; ip link set inet1 netns hq
$A ip addr add 198.51.100.10/24 dev inet0; $A ip link set inet0 up; $A ip link set lo up
$B ip addr add 198.51.100.20/24 dev inet1; $B ip link set inet1 up; $B ip link set lo up
out UNDERLAY_MTU "$($A cat /sys/class/net/inet0/mtu)"

# --- 1. bez tunelu: „aplikacja” wysyła poufne dane po łączu bazowym (np. stary protokół bez TLS)
$B sh -c 'nc -l -p 8080 > /tmp/plain.rx' &
sleep 0.5
$A tcpdump -i inet0 -nn -A -s0 -w /tmp/plain.pcap tcp port 8080 >/dev/null 2>&1 &
TP=$!; sleep 1
printf 'POST /api/przelew HTTP/1.1\r\nAuthorization: Basic YWxpY2U6VGFqbmUxMjM=\r\n\r\n{"iban":"PL61109010140000071219812874","kwota":125000}' | $A nc -q1 198.51.100.20 8080 || true
sleep 1; kill $TP; wait $TP 2>/dev/null || true
out PLAIN_SEEN "$(tcpdump -nn -A -r /tmp/plain.pcap 2>/dev/null | grep -aoE 'Authorization: Basic [A-Za-z0-9=]+|PL61[0-9]+' | sort -u)"

# --- 2. WireGuard: klucze, interfejsy, peery (AllowedIPs = routing kluczami)
umask 077
for n in branch hq; do wg genkey > /tmp/$n.key; wg pubkey < /tmp/$n.key > /tmp/$n.pub; done
out KEY_LEN "$(head -c 44 /tmp/branch.pub | wc -c) $(base64 -d /tmp/branch.pub | wc -c)"
$A ip link add wg0 type wireguard; $B ip link add wg0 type wireguard
$A wg set wg0 private-key /tmp/branch.key listen-port 51820 peer "$(cat /tmp/hq.pub)" endpoint 198.51.100.20:51820 allowed-ips 10.99.0.2/32,10.20.0.0/16
$B wg set wg0 private-key /tmp/hq.key listen-port 51820 peer "$(cat /tmp/branch.pub)" endpoint 198.51.100.10:51820 allowed-ips 10.99.0.1/32,10.10.0.0/16
$A ip addr add 10.99.0.1/24 dev wg0; $B ip addr add 10.99.0.2/24 dev wg0
$A ip link set wg0 up; $B ip link set wg0 up
$B ip addr add 10.20.0.5/16 dev lo                     # „serwer w centrali” za tunelem
$A ip route add 10.20.0.0/16 dev wg0
$A ip route add default via 198.51.100.1 dev inet0       # „internet” oddziału przez łącze bazowe
out WG_MTU "$($A cat /sys/class/net/wg0/mtu)"

# handshake + dane: przechwyt UDP 51820 na łączu bazowym
$A tcpdump -i inet0 -nn -s0 -w /tmp/wg.pcap udp port 51820 >/dev/null 2>&1 &
TP=$!; sleep 1
$A ping -c 3 -s 100 -W 2 10.99.0.2 >/tmp/ping.txt 2>&1 || true
$B sh -c 'nc -l -p 8080 > /tmp/tun.rx' &
sleep 0.5
printf 'POST /api/przelew HTTP/1.1\r\nAuthorization: Basic YWxpY2U6VGFqbmUxMjM=\r\n\r\n{"iban":"PL61109010140000071219812874","kwota":125000}' | $A nc -q1 10.20.0.5 8080 || true
sleep 1; kill $TP; wait $TP 2>/dev/null || true
out PING "$(grep -E 'packets transmitted|rtt' /tmp/ping.txt)"
out TUN_RX "$(cat /tmp/tun.rx | head -c 60)"
out WG_FIRST "$(tcpdump -nn -r /tmp/wg.pcap 2>/dev/null | head -n 6 | sed -E 's/^[0-9:.]+ //')"
out WG_SEEN "$(tcpdump -nn -A -r /tmp/wg.pcap 2>/dev/null | grep -aoE 'Authorization: Basic [A-Za-z0-9=]+|PL61[0-9]+' | sort -u)"
out WG_LENGTHS "$(tcpdump -nn -r /tmp/wg.pcap 2>/dev/null | grep -oE 'length [0-9]+' | sort | uniq -c | sort -rn | head -n 6)"
out WG_SHOW "$($A wg show wg0 | sed -E 's/(public key|peer): ([A-Za-z0-9+\/=]{8})[A-Za-z0-9+\/=]+/\1: \2.../')"

# --- 3. MTU: największy ping bez fragmentacji po łączu bazowym i przez tunel
mx() { lo=1000; hi=1600; while [ $((hi-lo)) -gt 1 ]; do m=$(((lo+hi)/2)); if $A ping -c1 -W1 -M do -s $m $1 >/dev/null 2>&1; then lo=$m; else hi=$m; fi; done; echo $lo; }
out MAX_PING_UNDERLAY "$(mx 198.51.100.20)"
out MAX_PING_TUNNEL "$(mx 10.99.0.2)"

# --- 4. routing kluczami: centrala wysyła z adresu spoza AllowedIPs oddziału → oddział odrzuca
$B ip addr add 10.99.0.50/32 dev wg0
$B wg set wg0 peer "$(cat /tmp/branch.pub)" allowed-ips 10.99.0.1/32,10.10.0.0/16,10.99.0.0/24
$A sh -c 'cat /proc/net/snmp | grep -A1 "^Ip:" | tail -n1' > /tmp/ip_before
$B ping -c 2 -W 1 -I 10.99.0.50 10.99.0.1 > /tmp/spoof.txt 2>&1 || true
$B ping -c 2 -W 1 -I 10.99.0.2 10.99.0.1 > /tmp/legit.txt 2>&1 || true
out SPOOF "$(grep 'packets transmitted' /tmp/spoof.txt)"
out LEGIT "$(grep 'packets transmitted' /tmp/legit.txt)"
out ALLOWED "$($A wg show wg0 allowed-ips | sed -E 's/^[A-Za-z0-9+\/=]{8}[A-Za-z0-9+\/=]+/peer/')"

# --- 5. split vs full tunnel w oddziale
out SPLIT_ROUTE "$($A ip route get 10.20.0.5 | head -n1); $($A ip route get 203.0.113.80 2>&1 | head -n1)"
$A ip route add 198.51.100.20/32 dev inet0               # trasa do endpointu poza tunelem (inaczej pętla)
$A wg set wg0 peer "$(cat /tmp/hq.pub)" allowed-ips 0.0.0.0/0
$A ip route replace default dev wg0
out FULL_ROUTE "$($A ip route get 10.20.0.5 | head -n1); $($A ip route get 203.0.113.80 | head -n1); $($A ip route get 198.51.100.20 | head -n1)"
