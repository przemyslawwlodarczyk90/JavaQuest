#!/bin/sh
# Lab 14/12 (część wydajnościowa): iperf3 przez router z łączem WAN 50 Mb/s.
# cli 10.1.0.10 — rtr (r0 10.1.0.1 | r1 10.2.0.1, wyjście r1 i r0: tbf/netem) — srv 10.2.0.10
# Wyjście: "KLUCZ<TAB>base64" (JSON z iperf3 -J lub tekst).
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends iproute2 iputils-ping iperf3 ethtool procps python3 >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
for n in cli rtr srv; do ip netns add $n; X $n ip link set lo up; done
ip link add c0 type veth peer name r0; ip link set c0 netns cli; ip link set r0 netns rtr
ip link add s0 type veth peer name r1; ip link set s0 netns srv; ip link set r1 netns rtr
X cli ip addr add 10.1.0.10/24 dev c0; X rtr ip addr add 10.1.0.1/24 dev r0; X rtr ip addr add 10.2.0.1/24 dev r1; X srv ip addr add 10.2.0.10/24 dev s0
for d in cli:c0 rtr:r0 rtr:r1 srv:s0; do X ${d%%:*} ip link set ${d##*:} up; X ${d%%:*} ethtool -K ${d##*:} tso off gso off gro off >/dev/null 2>&1 || true; done
X cli ip route add default via 10.1.0.1; X srv ip route add default via 10.2.0.1; X rtr sysctl -qw net.ipv4.ip_forward=1
X srv iperf3 -s -D -p 5201; X srv iperf3 -s -D -p 5202
sleep 1
set +e
# kształtowanie: wyjście rtr→srv (r1) i rtr→cli (r0) 50 Mb/s + opcjonalnie netem (opóźnienie/straty)
shape() {  # delay_ms loss_pct qdisc(fifo|fq_codel)
  for d in r0 r1; do X rtr tc qdisc del dev $d root 2>/dev/null
    X rtr tc qdisc add dev $d root handle 1: netem delay ${1}ms loss ${2}% limit 10000
    X rtr tc qdisc add dev $d parent 1: handle 2: tbf rate 50mbit burst 64kb latency 400ms
    if [ "$3" = fq_codel ]; then X rtr tc qdisc del dev $d parent 1: handle 2: 2>/dev/null; X rtr tc qdisc add dev $d parent 1: handle 2: htb default 1; X rtr tc class add dev $d parent 2: classid 2:1 htb rate 50mbit; X rtr tc qdisc add dev $d parent 2:1 fq_codel; fi
  done; }
tcp() { X cli iperf3 -c 10.2.0.10 -p 5201 -t ${1:-6} -J ${2:-} 2>/dev/null | python3 -c "import json,sys;j=json.load(sys.stdin);e=j['end'];s=e['streams'][0]['sender'];print(round(e['sum_received']['bits_per_second']/1e6,1), s.get('retransmits',0), j['start']['tcp_mss_default'] if 'tcp_mss_default' in j['start'] else 1448)"; }
pingavg() { X cli ping -c ${1:-10} -i 0.2 -q 10.2.0.10 | grep -oE '[0-9.]+/[0-9.]+/[0-9.]+/[0-9.]+' ; }

shape 0 0 fifo
out IDLE_RTT "$(pingavg 10)"
out T_BASE "$(tcp 6)"
for case in "20 0" "20 0.1" "20 1" "50 0.1"; do set -- $case
  shape $1 $2 fifo; out "T_D${1}_L${2}" "$(tcp 8) $(pingavg 5)"; done
# okno odbiorcze ograniczone do 64 KB przy RTT 40 ms (BDP)
shape 20 0 fifo
out T_WIN64K "$(tcp 6 '-w 64K')"
# wideokonferencja: UDP 4 Mb/s przez 10 s, równolegle 4 strumienie TCP (upload ze stacji), FIFO vs fq_codel
for q in fifo fq_codel; do
  shape 10 0 $q
  X cli iperf3 -c 10.2.0.10 -p 5202 -t 14 -P 4 >/dev/null 2>&1 &
  BG=$!; sleep 3
  U=$(X cli iperf3 -c 10.2.0.10 -p 5201 -u -b 4M -l 1200 -t 10 -J 2>/dev/null | python3 -c "import json,sys;j=json.load(sys.stdin);s=j['end']['sum'];print(round(s['jitter_ms'],2), round(s['lost_percent'],2))")
  P=$(pingavg 20)
  wait $BG
  out "V_$q" "$U $P"
done
shape 10 0 fifo
U0=$(X cli iperf3 -c 10.2.0.10 -p 5201 -u -b 4M -l 1200 -t 6 -J 2>/dev/null | python3 -c "import json,sys;j=json.load(sys.stdin);s=j['end']['sum'];print(round(s['jitter_ms'],2), round(s['lost_percent'],2))")
out V_idle "$U0 $(pingavg 10)"
out VERSION "$(iperf3 --version | head -n1)"
