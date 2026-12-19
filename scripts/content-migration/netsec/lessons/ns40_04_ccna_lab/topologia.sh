#!/bin/bash
# Cztery zadania konfiguracyjne w stylu CCNA w jednym kontenerze FRR (przestrzenie sieciowe zamiast osobnych maszyn).
#   pc10, pc20 --- sw --- r1 === r2 --- srv (10.30.0.10)
#                          \--- r3 ---/        (droga zapasowa, bez OSPF)
# Użycie: topologia.sh start            stan początkowy (niczego nie skonfigurowano)
#         topologia.sh rozwiaz 1..4     wzorcowe rozwiązanie jednego zadania
#         topologia.sh sprawdz          cztery wyniki: OK albo BRAK
set -u
w() { ip netns exec "$@"; }
kabel() { ip link add "$1-$2" type veth peer name "$2-$1"; ip link set "$1-$2" netns "$1"; ip link set "$2-$1" netns "$2"; w "$1" ip link set "$1-$2" up; w "$2" ip link set "$2-$1" up; }
cli() { vtysh -N "$1" "${@:2}"; }

start() {
  for n in pc10 pc20 sw r1 r2 r3 srv; do ip netns add $n; w $n ip link set lo up; done
  kabel pc10 sw; kabel pc20 sw; kabel sw r1; kabel r1 r2; kabel r1 r3; kabel r3 r2; kabel r2 srv
  w sw ip link add br0 type bridge vlan_filtering 1 vlan_default_pvid 0; w sw ip link set br0 up
  for p in pc10 pc20 r1; do w sw ip link set sw-$p master br0; done
  w pc10 ip addr add 10.10.10.10/24 dev pc10-sw; w pc10 ip route add default via 10.10.10.1
  w pc20 ip addr add 10.10.20.20/24 dev pc20-sw; w pc20 ip route add default via 10.10.20.1
  w srv ip addr add 10.30.0.10/24 dev srv-r2; w srv ip route add default via 10.30.0.1
  for v in 10 20; do w r1 ip link add link r1-sw name r1-sw.$v type vlan id $v; w r1 ip addr add 10.10.$v.1/24 dev r1-sw.$v; w r1 ip link set r1-sw.$v up; done
  w r1 ip addr add 10.0.12.1/30 dev r1-r2; w r2 ip addr add 10.0.12.2/30 dev r2-r1
  w r1 ip addr add 10.0.13.1/30 dev r1-r3; w r3 ip addr add 10.0.13.2/30 dev r3-r1
  w r3 ip addr add 10.0.23.1/30 dev r3-r2; w r2 ip addr add 10.0.23.2/30 dev r2-r3
  w r2 ip addr add 10.30.0.1/24 dev r2-srv
  w r3 ip route add 10.10.0.0/16 via 10.0.13.1; w r3 ip route add 10.30.0.0/24 via 10.0.23.2
  for r in r1 r2 r3; do w $r sysctl -qw net.ipv4.ip_forward=1; done
  mkdir -p /etc/frr/r1 /etc/frr/r2 /var/run/frr/r1 /var/run/frr/r2
  for r in r1 r2; do
    echo "hostname $r" > /etc/frr/$r/frr.conf; echo "service integrated-vtysh-config" > /etc/frr/$r/vtysh.conf; chown -R frr:frr /etc/frr/$r /var/run/frr/$r
    for d in mgmtd zebra staticd ospfd; do [ -x /usr/lib/frr/$d ] && w $r /usr/lib/frr/$d -d -N $r >/dev/null 2>&1; done
  done
  for p in 22 443; do w srv sh -c "nc -lk -p $p -e /bin/true >/dev/null 2>&1 &"; done
  sleep 1
}

# czekaj najwyżej 15 s, aż warunek będzie prawdziwy
czekaj() { for _ in $(seq 30); do eval "$1" && return 0; sleep 0.5; done; return 1; }
trasa() { w r1 ip route get 10.30.0.10 2>/dev/null | grep -q "$1"; }

rozwiaz() { case $1 in
  1) w sw bridge vlan add dev sw-pc10 vid 10 pvid untagged; w sw bridge vlan add dev sw-pc20 vid 20 pvid untagged
     for v in 10 20; do w sw bridge vlan add dev sw-r1 vid $v; done ;;
  2) cli r1 -c 'conf t' -c 'router ospf' -c 'router-id 1.1.1.1' -c 'passive-interface r1-sw.10' -c 'passive-interface r1-sw.20' -c 'network 10.0.12.0/30 area 0' -c 'network 10.10.0.0/16 area 0' -c 'exit' -c 'int r1-r2' -c 'ip ospf network point-to-point' -c 'ip ospf hello-interval 1' -c 'ip ospf dead-interval 3'
     cli r2 -c 'conf t' -c 'router ospf' -c 'router-id 2.2.2.2' -c 'passive-interface r2-srv' -c 'network 10.0.12.0/30 area 0' -c 'network 10.30.0.0/24 area 0' -c 'exit' -c 'int r2-r1' -c 'ip ospf network point-to-point' -c 'ip ospf hello-interval 1' -c 'ip ospf dead-interval 3'
     czekaj 'trasa 10.0.12.2' ;;
  3) cli r1 -c 'conf t' -c 'ip route 10.30.0.0/24 10.0.13.2 200'; cli r2 -c 'conf t' -c 'ip route 10.10.0.0/16 10.0.23.1 200' ;;
  4) w r1 iptables -A FORWARD -s 10.10.20.0/24 -d 10.30.0.10 -p tcp --dport 443 -j ACCEPT
     w r1 iptables -A FORWARD -s 10.10.20.0/24 -d 10.30.0.0/24 -j DROP ;;
esac; }

ping1() { w "$1" ping -c2 -i0.3 -W1 "$2" >/dev/null 2>&1; }
port() { w "$1" nc -z -w1 "$2" "$3" >/dev/null 2>&1; }
ocena() { [ "$2" = 1 ] && echo "$1 OK" || echo "$1 BRAK"; }
sprawdz() {
  a=0; w sw bridge vlan show dev sw-pc10 | grep -qw 10 && czekaj 'ping1 pc10 10.10.10.1 && ping1 pc20 10.10.20.1' && ! w sw bridge vlan show dev sw-pc10 | grep -qw 20 && a=1; ocena 1 $a
  a=0; cli r1 -c 'show ip ospf neighbor' 2>/dev/null | grep -q Full && cli r1 -c 'show ip route 10.30.0.0/24' 2>/dev/null | grep -q 'ospf.*best' && ! cli r1 -c 'show ip ospf interface r1-sw.10' 2>/dev/null | grep -q 'Hello due' && a=1; ocena 2 $a
  a=0; if w r1 ip route show 10.30.0.0/24 | grep -q 10.0.12.2; then
    w r1 ip link set r1-r2 down; czekaj 'trasa 10.0.13.2' && ping1 pc10 10.30.0.10 && a=1
    w r1 ip link set r1-r2 up; czekaj 'trasa 10.0.12.2' || a=0
  fi; ocena 3 $a
  a=0; port pc20 10.30.0.10 443 && ! port pc20 10.30.0.10 22 && port pc10 10.30.0.10 22 && a=1; ocena 4 $a
}
"$@"
