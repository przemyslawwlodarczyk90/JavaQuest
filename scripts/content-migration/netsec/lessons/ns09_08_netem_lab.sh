#!/bin/sh
# Lab 09/08 część A — tc/netem na prawdziwym jądrze (kontener netsec-ns09:2).
# Serwer 10.80.0.1 (namespace główny), klient w namespace "cli"; netem na interfejsie serwera (kierunek do klienta).
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
ip netns add cli
ip link add veth-s type veth peer name veth-c
ip link set veth-c netns cli
ip addr add 10.80.0.1/24 dev veth-s; ip link set veth-s up
C="ip netns exec cli"
$C ip addr add 10.80.0.2/24 dev veth-c; $C ip link set veth-c up; $C ip link set lo up
mkdir -p /srv && head -c 500000 /dev/urandom > /srv/blob.bin
cd /srv && python3 -m http.server 8080 >/dev/null 2>&1 &
sleep 1
ping_stats() { $C ping -q -c 40 -i 0.05 -W 2 10.80.0.1 2>&1 | tail -2 | tr '\n' ' '; }
get_time() { $C curl -s -o /dev/null -m 60 -w '%{time_total} %{size_download} %{speed_download}' http://10.80.0.1:8080/blob.bin; }
D=veth-s
out base_ping "$(ping_stats)"; out base_get "$(get_time)"
tc qdisc add dev $D root netem delay 100ms
out delay_ping "$(ping_stats)"; out delay_get "$(get_time)"
tc qdisc change dev $D root netem delay 100ms 30ms
out jitter_ping "$(ping_stats)"
out jitter_reorder "$($C ping -c 30 -i 0.01 -W 2 10.80.0.1 2>&1 | grep -o 'icmp_seq=[0-9]*' | cut -d= -f2 | tr '\n' ' ')"
tc qdisc change dev $D root netem loss 10%
out loss_ping "$(ping_stats)"
tc qdisc change dev $D root netem delay 20ms
out d20_get "$(get_time)"
nstat -n >/dev/null 2>&1
tc qdisc change dev $D root netem delay 20ms loss 5%
out loss_get "$(get_time)"
out loss_retrans "$(nstat TcpRetransSegs 2>/dev/null | tail -1)"
tc qdisc change dev $D root netem duplicate 20%
out dup_ping "$($C ping -c 20 -i 0.05 10.80.0.1 2>&1 | grep -c DUP)"
tc qdisc change dev $D root netem rate 1mbit
out rate_get "$(get_time)"
out qdisc "$(tc -s qdisc show dev $D)"
tc qdisc change dev $D root netem delay 50ms loss 2% rate 10mbit
out combo_get "$(get_time)"
out combo_qdisc "$(tc qdisc show dev $D)"
tc qdisc del dev $D root
out after_del "$(ping_stats)"
true
