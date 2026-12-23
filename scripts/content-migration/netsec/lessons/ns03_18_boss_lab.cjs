// Model labu Boss _ns_03/18 „Gdzie zniknął mój pakiet?”: 3 routery w namespace'ach, 4 ukryte usterki.
// Skrypty SETUP/CHECK/FIX przetestowane w kontenerze --privileged (Debian, iproute2 + iptables + python3 + curl).
const NODES = [
  ['client', 'eth0', '10.1.0.130/24', 'brama 10.1.0.1'],
  ['r1', 'lan0', '10.1.0.1/24', 'LAN klienta'],
  ['r1', 'wan0', '172.16.12.1/30', 'łącze R1–R2'],
  ['r2', 'a0', '172.16.12.2/30', 'łącze R1–R2'],
  ['r2', 'b0', '172.16.23.1/30', 'łącze R2–R3 (tunel, MTU 1400)'],
  ['r3', 'a0', '172.16.23.2/30', 'łącze R2–R3 (tunel, MTU 1400)'],
  ['r3', 'wan0', '203.0.113.1/24', 'brzeg — „Internet”, NAT'],
  ['server', 'eth0', '203.0.113.10/24', 'serwer HTTP :8080, bez trasy do sieci prywatnych'],
];

const SETUP = `#!/usr/bin/env bash
# setup.sh — Boss 03/18 „Gdzie zniknął mój pakiet?” (root, iproute2, iptables, python3, curl)
# Uruchamiaj WYŁĄCZNIE w maszynie/kontenerze labowym:  docker run --rm -it --privileged debian:12
# apt-get update && apt-get install -y iproute2 iptables procps python3 curl iputils-ping tcpdump
set -euo pipefail
x() { ip netns exec "$@"; }
for ns in client r1 r2 r3 server; do ip netns add $ns; ip -n $ns link set lo up; done
link() {   # para veth: tworzona pod tymczasowymi nazwami, przenoszona i nazywana w namespace'ach
  ip link add vtmpA type veth peer name vtmpB
  ip link set vtmpA netns $1; ip -n $1 link set vtmpA name $2
  ip link set vtmpB netns $3; ip -n $3 link set vtmpB name $4
}
link client eth0 r1 lan0; link r1 wan0 r2 a0; link r2 b0 r3 a0; link r3 wan0 server eth0
for p in client:eth0 r1:lan0 r1:wan0 r2:a0 r2:b0 r3:a0 r3:wan0 server:eth0; do ip -n \${p%%:*} link set \${p#*:} up; done
ip -n r2 link set b0 mtu 1400; ip -n r3 link set a0 mtu 1400          # łącze R2–R3 to „tunel”
for r in r1 r2 r3; do x $r sysctl -qw net.ipv4.ip_forward=1; done

ip -n client addr add 10.1.0.130/25 dev eth0
ip -n client route add default via 10.1.0.1 2>/dev/null || true
ip -n r1 addr add 10.1.0.1/24 dev lan0
ip -n r1 addr add 172.16.12.1/30 dev wan0
ip -n r1 route add default via 172.16.12.2
ip -n r2 addr add 172.16.12.2/30 dev a0
ip -n r2 addr add 172.16.23.1/30 dev b0
ip -n r2 route add default via 172.16.23.2
ip -n r3 addr add 172.16.23.2/30 dev a0
ip -n r3 addr add 203.0.113.1/24 dev wan0
ip -n r3 route add 10.1.0.0/24 via 172.16.23.1
x r3 iptables -t nat -A POSTROUTING -o wan0 -s 10.1.0.0/25 -j MASQUERADE
x r3 iptables -A OUTPUT -p icmp -j DROP
ip -n server addr add 203.0.113.10/24 dev eth0                         # brak trasy domyślnej — jak w Internecie

mkdir -p /tmp/boss-www && echo "ok" > /tmp/boss-www/small.txt
head -c 200000 /dev/urandom > /tmp/boss-www/big.bin
x server python3 -m http.server 8080 --bind 203.0.113.10 --directory /tmp/boss-www > /tmp/boss-srv.log 2>&1 &
sleep 1; echo "Lab gotowy. Cel: ./check.sh = 5/5 OK."`;

const CHECK = `#!/usr/bin/env bash
# check.sh — test akceptacyjny Bossa 03/18
x() { ip netns exec "$@"; }
pass=0
t() { if eval "$2" >/dev/null 2>&1; then echo "OK   $1"; pass=$((pass+1)); else echo "FAIL $1"; fi; }
t "klient → brama R1 (10.1.0.1)"        "x client ping -c1 -W1 10.1.0.1"
t "klient → R2 (172.16.12.2)"           "x client ping -c1 -W1 172.16.12.2"
t "klient → serwer (ICMP)"              "x client ping -c1 -W1 203.0.113.10"
t "HTTP mała odpowiedź (small.txt)"     "x client curl -sf -m5 http://203.0.113.10:8080/small.txt"
t "HTTP duża odpowiedź (200 000 B)"     "[ \\"\\$(x client curl -s -m10 -o /dev/null -w '%{size_download}' http://203.0.113.10:8080/big.bin)\\" = 200000 ]"
echo "Wynik: $pass/5"; [ $pass -eq 5 ]`;

const FIXES = `# 1. Maska klienta: /25 → /24 (brama 10.1.0.1 była poza podsiecią 10.1.0.128/25)
ip -n client addr del 10.1.0.130/25 dev eth0
ip -n client addr add 10.1.0.130/24 dev eth0
ip -n client route add default via 10.1.0.1
# 2. R2 nie zna drogi powrotnej do LAN-u klienta (ruch wraca trasą domyślną do R3 → pętla R2↔R3)
ip -n r2 route add 10.1.0.0/24 via 172.16.12.1
# 3. NAT na R3 obejmował tylko 10.1.0.0/25 — klient .130 wychodził z adresem prywatnym
ip netns exec r3 iptables -t nat -R POSTROUTING 1 -o wan0 -s 10.1.0.0/24 -j MASQUERADE
# 4. R3 blokował WŁASNE ICMP (także „Fragmentation Needed”) → czarna dziura PMTUD na łączu MTU 1400
ip netns exec r3 iptables -D OUTPUT -p icmp -j DROP
ip netns exec r3 iptables -A OUTPUT -p icmp --icmp-type fragmentation-needed -j ACCEPT   # jeśli polityka wymaga filtrowania ICMP
ip netns exec r3 iptables -A OUTPUT -p icmp --icmp-type time-exceeded -j ACCEPT
ip netns exec r3 iptables -t mangle -A FORWARD -p tcp --tcp-flags SYN,RST SYN -j TCPMSS --clamp-mss-to-pmtu   # pas i szelki`;

// [usterka, objaw, dowód, przyczyna, poprawka, lekcja]
const FAULTS = [
  ['Zła maska klienta (/25 zamiast /24)', 'ping 10.1.0.1 → „connect: Network is unreachable”; brak trasy domyślnej w ip route', 'ip -n client addr: 10.1.0.130/25 → podsieć 10.1.0.128–10.1.0.255; brama 10.1.0.1 leży poza nią, więc jądro odrzuciło „default via 10.1.0.1”', 'Klient uważa bramę za hosta w innej sieci — nie może wysłać do niej ramki (ARP tylko w obrębie podsieci)', 'Adres 10.1.0.130/24 + trasa domyślna (w realu: poprawić zakres DHCP)', '03/04, 03/07'],
  ['Brak trasy powrotnej na R2', 'klient pinguje R1, ale nie R2 ani nic dalej; tcpdump na r2 b0 pokazuje tę samą odpowiedź najpierw z TTL 64, potem 63', 'ip -n r2 route: tylko trasy podłączone i default via 172.16.23.2 — brak 10.1.0.0/24; R3 ma 10.1.0.0/24 via R2 → pętla R2↔R3. Własną odpowiedź R2 widać tylko dwa razy, bo Linux odrzuca przychodzący pakiet ze swoim adresem źródłowym. Odpowiedź serwera (po naprawie NAT) krąży aż do TTL 0 i kończy się ICMP Time Exceeded', 'Routing jest jednokierunkowy: trasa „tam” istnieje (domyślne), „z powrotem” — nie', 'ip route add 10.1.0.0/24 via 172.16.12.1 na R2 (w realu: ogłoszenie LAN-u w OSPF)', '03/07, 03/08, 03/10'],
  ['NAT obejmuje tylko 10.1.0.0/25', 'ping do serwera bez odpowiedzi; tcpdump na serwerze: „IP 10.1.0.130 > 203.0.113.10” — adres prywatny w „Internecie”', 'iptables -t nat -L POSTROUTING -v -n na R3: reguła -s 10.1.0.0/25 ma licznik 0 pakietów dla ruchu klienta; serwer nie ma trasy do 10.0.0.0/8', 'Źródło 10.1.0.130 nie pasuje do 10.1.0.0/25 (to zakres .0–.127)', 'Reguła MASQUERADE dla -s 10.1.0.0/24', '03/09'],
  ['Czarna dziura PMTUD', 'ping i small.txt działają, big.bin „wisi” po nagłówkach; ping -M do -s 1372 przechodzi, a -s 1373 z klienta kończy się komunikatem od R2 „Frag needed (mtu = 1400)” — w kierunku od klienta ICMP działa, od serwera R3 milczy', 'Łącze R2–R3 ma MTU 1400; serwer wysyła pakiety 1500 B z DF; R3 musi odesłać ICMP „Fragmentation Needed”, ale reguła OUTPUT -p icmp -j DROP je zjada; tcpdump na serwerze: te same retransmisje 1500 B', 'Blokowanie całego ICMP psuje Path MTU Discovery', 'Przepuść ICMP typ 3 kod 4 (i Time Exceeded) z R3, opcjonalnie MSS clamping', '03/10, 03/11'],
];

module.exports = { NODES, SETUP, CHECK, FIXES, FAULTS };
