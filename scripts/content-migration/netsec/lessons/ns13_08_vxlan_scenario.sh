#!/bin/sh
# Lab 13/08: VXLAN — dwa VTEP-y (leaf1, leaf2) połączone routowanym rdzeniem (spine), hosty w jednej podsieci L2
# rozciągniętej nad siecią L3. VNI 10010 i 10020, przechwyt UDP 4789 na spine, narzut i MTU (1500 vs jumbo 9000).
# Kontener --privileged, wszystko w namespace'ach kontenera. Wyjście: "KLUCZ<TAB>base64".
set -e
apk add -q --no-cache iproute2 tcpdump iputils >/dev/null
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
for n in h1 h2 h3 leaf1 leaf2 spine; do ip netns add $n; ip netns exec $n ip link set lo up; done
X() { ip netns exec "$@"; }

# underlay L3: leaf1 —(10.0.1.0/30)— spine —(10.0.2.0/30)— leaf2
ip link add l1up type veth peer name sp1; ip link set l1up netns leaf1; ip link set sp1 netns spine
ip link add l2up type veth peer name sp2; ip link set l2up netns leaf2; ip link set sp2 netns spine
X leaf1 ip addr add 10.0.1.1/30 dev l1up; X leaf1 ip link set l1up up
X leaf2 ip addr add 10.0.2.1/30 dev l2up; X leaf2 ip link set l2up up
X spine ip addr add 10.0.1.2/30 dev sp1; X spine ip addr add 10.0.2.2/30 dev sp2
X spine ip link set sp1 up; X spine ip link set sp2 up; X spine sysctl -qw net.ipv4.ip_forward=1
X leaf1 ip route add 10.0.2.0/30 via 10.0.1.2; X leaf2 ip route add 10.0.1.0/30 via 10.0.2.2
out UNDERLAY "$(X leaf1 ip route get 10.0.2.1 | head -n1)"

# overlay: VNI 10010 (h1 na leaf1, h2 na leaf2) i VNI 10020 (h3 na leaf1) — wszystkie hosty w 172.16.10.0/24
vtep() { # leaf vni lokalny zdalny interfejs_underlay
  X $1 ip link add vx$2 type vxlan id $2 local $3 remote $4 dev $5 dstport 4789 nolearning
  X $1 ip link add br$2 type bridge; X $1 ip link set vx$2 master br$2
  X $1 ip link set vx$2 up; X $1 ip link set br$2 up
}
vtep leaf1 10010 10.0.1.1 10.0.2.1 l1up; vtep leaf2 10010 10.0.2.1 10.0.1.1 l2up
vtep leaf1 10020 10.0.1.1 10.0.2.1 l1up; vtep leaf2 10020 10.0.2.1 10.0.1.1 l2up
attach() { # host leaf vni ip
  ip link add $1-eth type veth peer name $1-port
  ip link set $1-eth netns $1; ip link set $1-port netns $2
  X $2 ip link set $1-port master br$3; X $2 ip link set $1-port up
  X $1 ip addr add $4/24 dev $1-eth; X $1 ip link set $1-eth up
}
attach h1 leaf1 10010 172.16.10.1
attach h2 leaf2 10010 172.16.10.2
attach h3 leaf1 10020 172.16.10.3
out FDB_DEFAULT "$(X leaf1 bridge fdb show dev vx10010 | grep '00:00:00:00:00:00')"
out VX_DETAIL "$(X leaf1 ip -d link show vx10010 | grep -oE 'vxlan id [0-9]+ remote [0-9.]+ local [0-9.]+|dstport [0-9]+|mtu [0-9]+' | tr '\n' ' ')"

X spine tcpdump -i sp1 -nn -s0 -w /tmp/vx.pcap udp port 4789 >/dev/null 2>&1 &
TP=$!; sleep 1
X h1 ping -c 3 -s 100 -W 2 172.16.10.2 > /tmp/p12.txt 2>&1 || true
X h3 ping -c 2 -W 1 172.16.10.2 > /tmp/p32.txt 2>&1 || true
sleep 1; kill $TP; wait $TP 2>/dev/null || true
out PING_SAME_VNI "$(grep -E 'transmitted' /tmp/p12.txt)"
out PING_OTHER_VNI "$(grep -E 'transmitted' /tmp/p32.txt)"
out CAPTURE "$(X spine tcpdump -nn -e -r /tmp/vx.pcap 2>/dev/null | grep -B1 -E 'ICMP echo request' | head -n 2 | sed -E 's/^[0-9:.]+ //')"
out CAPTURE_VNI "$(X spine tcpdump -nn -r /tmp/vx.pcap 2>/dev/null | grep -oE 'vni [0-9]+' | sort | uniq -c)"
out ARP_IN_VXLAN "$(X spine tcpdump -nn -r /tmp/vx.pcap 2>/dev/null | grep -cE 'ARP, Request')"
out MAC_TABLE "$(X leaf1 bridge fdb show br br10010 | grep -vE 'permanent|self' | head -n 4)"
out H2_MAC "$(X h2 cat /sys/class/net/h2-eth/address)"
out H1_MAC "$(X h1 cat /sys/class/net/h1-eth/address)"

# MTU: vxlan z dev → auto 1450 (1500 − 50); host 1500 → ramki 1451–1500 B giną bez ICMP (czarna dziura)
flush() { for n in h1 h2 leaf1 leaf2; do X $n ip route flush cache 2>/dev/null || true; done; }
mx() { lo=1000; hi=1600; while [ $((hi-lo)) -gt 1 ]; do m=$(((lo+hi)/2)); if X h1 ping -c1 -W1 -M do -s $m 172.16.10.2 >/dev/null 2>&1; then lo=$m; else hi=$m; fi; done; echo $lo; }
big() { X h1 ping -c1 -W1 -s 1472 172.16.10.2 2>&1 | grep -E 'transmitted'; }
out MTU_VX_AUTO "$(X leaf1 cat /sys/class/net/vx10010/mtu) $(X leaf1 cat /sys/class/net/br10010/mtu) $(X h1 cat /sys/class/net/h1-eth/mtu)"
flush; out MAXPING_DEFAULT "$(mx)"; out BIG_DEFAULT "$(big)"
out CURL_LIKE "$(X h1 ping -c1 -W1 -s 1200 172.16.10.2 2>&1 | grep transmitted)"
# naprawa 1: MTU hosta = MTU nakładki (tak robią chmury: DHCP opcja 26 / 1450 w OpenStack, 8951 w AWS z jumbo)
X h1 ip link set h1-eth mtu 1450; X h2 ip link set h2-eth mtu 1450; flush
out MAXPING_HOST1450 "$(mx)"; out BIG_HOST1450 "$(big)"
# naprawa 2: jumbo 9000 w underlay, nakładka i hosty 1500
for ns in leaf1:l1up spine:sp1 spine:sp2 leaf2:l2up; do X ${ns%%:*} ip link set ${ns##*:} mtu 9000; done
for l in leaf1 leaf2; do X $l ip link set vx10010 mtu 1500; done
for p in leaf1:h1-port leaf2:h2-port; do X ${p%%:*} ip link set ${p##*:} mtu 1500; done
X h1 ip link set h1-eth mtu 1500; X h2 ip link set h2-eth mtu 1500; flush
out MTU_JUMBO "$(X leaf1 cat /sys/class/net/vx10010/mtu) $(X leaf1 cat /sys/class/net/br10010/mtu) $(X leaf1 cat /sys/class/net/l1up/mtu)"
out MAXPING_JUMBO "$(mx)"; out BIG_JUMBO "$(big)"
