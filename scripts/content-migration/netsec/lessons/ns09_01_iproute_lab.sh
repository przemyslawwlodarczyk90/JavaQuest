#!/bin/sh
# Lab 09/01 — scenariusz uruchamiany w kontenerze netsec-ns09:1 (--privileged): prawdziwe iproute2.
# Buduje namespace "app" z parą veth, adresami IPv4/IPv6, trasą domyślną, trasą statyczną, dummy,
# regułą routingu źródłowego i tablicą 100; zbiera wyniki ip -j jako JSON (jeden obiekt na linię "KEY<TAB>JSON").
set -e
out() { printf '%s\t%s\n' "$1" "$2"; }
ip netns add app
ip link add veth-h type veth peer name veth-a
ip link set veth-a netns app
ip addr add 10.50.0.1/24 dev veth-h
ip -6 addr add 2001:db8:50::1/64 dev veth-h nodad
ip link set veth-h up
N="ip netns exec app"
$N ip link set lo up
$N ip addr add 10.50.0.10/24 dev veth-a
$N ip -6 addr add 2001:db8:50::10/64 dev veth-a nodad
$N ip link set veth-a up mtu 1450
$N ip link add dummy0 type dummy
$N ip addr add 192.168.77.1/24 dev dummy0
$N ip link set dummy0 up
$N ip route add default via 10.50.0.1
$N ip route add 172.16.0.0/16 via 10.50.0.254
$N ip route add 203.0.113.0/24 via 10.50.0.1 metric 50
$N ip route add 203.0.113.0/24 via 10.50.0.254 metric 200
$N ip route add default via 10.50.0.1 table 100 src 192.168.77.1
$N ip rule add from 192.168.77.0/24 lookup 100 priority 1000
# ruch, by wypełnić tablicę sąsiadów i liczniki
$N ping -c 3 -W 1 10.50.0.1 >/dev/null
$N ping -c 1 -W 1 10.50.0.254 >/dev/null 2>&1 || true
sleep 1
out addr "$($N ip -j addr show)"
out link "$($N ip -j -s link show veth-a)"
out route "$($N ip -j route show)"
out route100 "$($N ip -j route show table 100)"
out rule "$($N ip -j rule show)"
out neigh "$($N ip -j neigh show)"
out get_internet "$($N ip -j route get 8.8.8.8)"
out get_172 "$($N ip -j route get 172.16.5.5)"
out get_dummy "$($N ip -j route get 192.168.77.9)"
out get_203 "$($N ip -j route get 203.0.113.7)"
out get_src "$($N ip -j route get 1.1.1.1 from 192.168.77.1 iif lo 2>/dev/null || $N ip -j route get 1.1.1.1 from 192.168.77.1)"
out get_v6 "$($N ip -j -6 route get 2001:db8:50::1)"
out ss_listen "$($N ss -tln | wc -l)"
$N ip link set veth-a down
out link_down "$($N ip -j link show veth-a)"
out get_after_down "$($N ip route get 8.8.8.8 2>&1 || true)"
