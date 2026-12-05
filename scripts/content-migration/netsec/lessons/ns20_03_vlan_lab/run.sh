#!/bin/sh
# Lab 20/03: VLAN hopping przez double tagging na dwóch mostach Linux z filtrowaniem VLAN (sw1 — trunk — sw2).
# atk: dostęp VLAN 10 na sw1; vic: dostęp VLAN 20 na sw2; vic2: dostęp VLAN 20 na sw1 (test legalnej łączności).
# Runda 1: native VLAN trunku = 10 (VLAN atakującego). Runda 2: native VLAN = 999 (nieużywany), trunk tylko
# znakowany + odrzucanie ramek znakowanych na porcie dostępowym. Wyjście: KLUCZ<TAB>base64.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apk add -q iproute2 tcpdump python3 coreutils >/dev/null 2>&1
cp /lab/dtag.py /tmp/dtag.py; sed -i 's/\r$//' /tmp/dtag.py
ATKM=02:00:00:00:66:66
for n in sw1 sw2 atk vic vic2; do ip netns add $n; done
for s in 1 2; do
  ip -n sw$s link add br$s type bridge vlan_filtering 1 vlan_default_pvid 0
  ip -n sw$s link set br$s up
done
ip link add t1 netns sw1 type veth peer name t2 netns sw2
attach() { # ns_host sw port
  ip link add $3 netns $2 type veth peer name eth0 netns $1
  ip -n $2 link set $3 master br${2#sw}; ip -n $2 link set $3 up
  ip -n $1 link set eth0 up; ip -n $1 link set lo up
}
attach atk sw1 p-atk; attach vic2 sw1 p-vic2; attach vic sw2 p-vic
ip -n atk link set eth0 address $ATKM
ip -n sw1 link set t1 master br1; ip -n sw1 link set t1 up
ip -n sw2 link set t2 master br2; ip -n sw2 link set t2 up
ip -n vic addr add 10.20.20.10/24 dev eth0; ip -n vic2 addr add 10.20.20.11/24 dev eth0
ip -n atk addr add 10.20.10.66/24 dev eth0
# porty dostępowe
bridge -n sw1 vlan add dev p-atk vid 10 pvid untagged
bridge -n sw1 vlan add dev p-vic2 vid 20 pvid untagged
bridge -n sw2 vlan add dev p-vic vid 20 pvid untagged

trunk() { # native
  for s in 1 2; do
    P=t$s
    for v in 10 20 999; do bridge -n sw$s vlan del dev $P vid $v 2>/dev/null; done
    bridge -n sw$s vlan add dev $P vid $1 pvid untagged
    for v in 10 20; do [ $v = $1 ] || bridge -n sw$s vlan add dev $P vid $v; done
  done
}

round() { # tag
  ip netns exec vic tcpdump -i eth0 -n -l 'ether proto 0x88b5' > /tmp/cap_$1.txt 2>/dev/null & TD=$!
  sleep 1
  ip netns exec atk python3 /tmp/dtag.py eth0 $ATKM 10 20 25 >/dev/null
  sleep 1; kill $TD 2>/dev/null; sleep 0.5
  out "RECV_$1" "$(grep -c ethertype /tmp/cap_$1.txt)"
  out "PING_$1" "$(ip netns exec vic2 ping -c 3 -W 1 10.20.20.10 | grep -o '[0-9]* packets received')"
  out "VLAN_$1" "$(bridge -n sw1 vlan show; bridge -n sw2 vlan show)"
}

# ---------- runda 1: native VLAN trunku = VLAN atakującego (10) ----------
trunk 10
round VULN
# ---------- runda 2: native VLAN nieużywany (999), 10 i 20 znakowane, port dostępowy odrzuca ramki znakowane ----------
trunk 999
tc -n sw1 qdisc add dev p-atk clsact
tc -n sw1 filter add dev p-atk ingress prio 1 protocol 802.1Q matchall action drop
round FIXED
out TC "$(tc -n sw1 -s filter show dev p-atk ingress | grep -E 'Sent|protocol')"
# ---------- runda 3 (kontrola): tylko native 999, bez filtra na porcie dostępowym ----------
tc -n sw1 qdisc del dev p-atk clsact
round NATIVE_ONLY
echo DONE
