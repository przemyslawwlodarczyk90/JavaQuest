#!/bin/sh
# Lab 20/02: ochrona warstwy 2 na moście Linux — DHCP snooping, Dynamic ARP Inspection i port security
# zrealizowane filtrami tc flower na portach mostu (odpowiedniki funkcji przełączników). Kontener alpine --privileged,
# przestrzenie nazw: sw (most br0), gw (brama + legalny DHCP, port zaufany), vic (ofiara), atk (atakujący).
# Wyjście: KLUCZ<TAB>base64.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apk add -q iproute2 dnsmasq tcpdump python3 coreutils >/dev/null 2>&1
cp /lab/l2tool.py /tmp/l2tool.py; sed -i 's/\r$//' /tmp/l2tool.py
GWM=02:00:00:00:00:01; VICM=02:00:00:00:00:05; ATKM=02:00:00:00:66:66
for n in sw gw vic atk; do ip netns add $n; done
ip -n sw link add br0 type bridge; ip -n sw link set br0 up
for n in gw vic atk; do
  ip link add p-$n netns sw type veth peer name eth0 netns $n
  ip -n sw link set p-$n master br0; ip -n sw link set p-$n up; ip -n $n link set lo up
done
ip -n gw link set eth0 address $GWM; ip -n vic link set eth0 address $VICM; ip -n atk link set eth0 address $ATKM
for n in gw vic atk; do ip -n $n link set eth0 up; done
ip -n gw addr add 10.20.0.1/24 dev eth0
ip -n atk addr add 10.20.0.66/24 dev eth0
ip netns exec gw dnsmasq -k --interface=eth0 --bind-interfaces --port=0 --dhcp-range=10.20.0.100,10.20.0.150,1h \
  --dhcp-option=3,10.20.0.1 --dhcp-leasefile=/tmp/gw.leases --pid-file=/tmp/gw.pid --log-dhcp --log-facility=/tmp/gw-dhcp.log &
ip netns exec atk dnsmasq -k --interface=eth0 --bind-interfaces --port=0 --dhcp-range=10.20.0.200,10.20.0.250,1h \
  --dhcp-option=3,10.20.0.66 --dhcp-option=6,10.20.0.66 --dhcp-leasefile=/tmp/atk.leases --pid-file=/tmp/atk.pid --log-facility=/tmp/atk-dhcp.log &
sleep 2

attack_round() {   # $1 = etykieta
  # 1) DHCP: ofiara prosi o adres; liczymy oferty od każdego serwera (tcpdump na ofierze)
  ip netns exec vic tcpdump -i eth0 -n -l 'udp src port 67' > /tmp/offers_$1.txt 2>/dev/null & TD=$!
  sleep 1
  ip -n vic addr flush dev eth0
  ip netns exec vic udhcpc -i eth0 -n -q -t 4 -T 1 -s /bin/true > /tmp/udhcpc_$1.txt 2>&1
  sleep 1; kill $TD 2>/dev/null
  out "OFFERS_$1" "$(grep -c '10.20.0.1.67 >' /tmp/offers_$1.txt) $(grep -c '10.20.0.66.67 >' /tmp/offers_$1.txt)"
  out "UDHCPC_$1" "$(grep -iE 'lease of|obtained|offer' /tmp/udhcpc_$1.txt | head -3)"
  # przypisz ofierze adres od legalnego serwera (deterministycznie), żeby testować ARP
  ip -n vic addr flush dev eth0; ip -n vic addr add 10.20.0.105/24 dev eth0
  ip -n vic route replace default via 10.20.0.1
  ip netns exec vic ping -c 2 -W 1 10.20.0.1 >/dev/null 2>&1
  out "NEIGH_BEFORE_$1" "$(ip -n vic neigh show 10.20.0.1)"
  # 2) ARP spoofing: atakujący ogłasza „10.20.0.1 jest pod $ATKM”
  ip netns exec atk python3 /tmp/l2tool.py arp eth0 10.20.0.1 $ATKM $VICM 10.20.0.105 20 >/dev/null
  sleep 1
  out "NEIGH_AFTER_$1" "$(ip -n vic neigh show 10.20.0.1)"
  ip -n vic neigh flush dev eth0
  # 3) zalewanie tablicy MAC (FDB) mostu
  B=$(bridge -n sw fdb show br br0 | grep -vc permanent)
  ip netns exec atk python3 /tmp/l2tool.py flood eth0 500 >/dev/null
  sleep 1
  A=$(bridge -n sw fdb show br br0 | grep -vc permanent)
  out "FDB_$1" "$B $A"
  ip -n sw link set dev br0 type bridge ageing_time 100; sleep 3; ip -n sw link set dev br0 type bridge ageing_time 30000
  # 4) legalna łączność nadal działa?
  out "PING_$1" "$(ip netns exec vic ping -c 3 -W 1 10.20.0.1 | grep -o '[0-9]* packets received')"
}

# ---------------- bez ochrony ----------------
attack_round NOPROT

# ---------------- ochrona: tc flower na portach nieufnych (vic, atk) ----------------
protect() {   # $1 port, $2 MAC, $3 IP (wiązanie z tabeli DHCP snooping)
  P=$1
  tc -n sw qdisc add dev $P clsact
  # DHCP snooping: odpowiedzi serwera DHCP (src 67 → dst 68) tylko z portu zaufanego
  tc -n sw filter add dev $P ingress prio 10 protocol ip flower ip_proto udp src_port 67 dst_port 68 action drop
  # DAI: ARP tylko zgodny z wiązaniem IP↔MAC (+ sondy z 0.0.0.0), reszta ARP odrzucana
  tc -n sw filter add dev $P ingress prio 20 protocol arp flower arp_sip $3 arp_sha $2 action pass
  tc -n sw filter add dev $P ingress prio 21 protocol arp flower arp_sip 0.0.0.0 arp_sha $2 action pass
  tc -n sw filter add dev $P ingress prio 22 protocol arp flower action drop
  # port security: tylko znany adres MAC źródła
  tc -n sw filter add dev $P ingress prio 30 protocol all flower src_mac $2 action pass
  tc -n sw filter add dev $P ingress prio 99 protocol all matchall action drop
}
protect p-vic $VICM 10.20.0.105
protect p-atk $ATKM 10.20.0.66
# ofiara: dopuść też DHCP (klient → serwer) przed adresem: IP 0.0.0.0 ma src_mac ofiary — przechodzi przez prio 30
attack_round PROT
out TC_ATK "$(tc -n sw -s filter show dev p-atk ingress)"
out TC_VIC "$(tc -n sw -s filter show dev p-vic ingress)"
out GW_DHCP_LOG "$(grep -E 'DHCPOFFER|DHCPACK' /tmp/gw-dhcp.log | tail -4)"
out ATK_DHCP_LOG "$(grep -E 'DHCPOFFER|DHCPACK' /tmp/atk-dhcp.log | tail -4)"
echo DONE
