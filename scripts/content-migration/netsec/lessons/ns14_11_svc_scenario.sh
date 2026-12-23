#!/bin/sh
# Debug Lab 14/11: 8 awarii usług sieciowych w przestrzeniach sieciowych (debian:12, --privileged).
# Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends iproute2 iputils-ping dnsutils curl nftables python3 dnsmasq-base busybox tcpdump faketime openssl conntrack procps arping >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
reset() { for n in $(ip netns list | awk '{print $1}'); do ip netns pids $n 2>/dev/null | xargs -r kill -9 2>/dev/null || true; ip netns del $n; done; sleep 0.5; }
sw() { ip netns add $1; X $1 ip link set lo up; X $1 ip link add br0 type bridge ${2:-}; X $1 ip link set br0 up; }
host() { ip netns add $1; X $1 ip link set lo up; }
plug() { ip link add $2 type veth peer name $3; ip link set $2 netns $1; ip link set $3 netns $4; X $4 ip link set $3 master br0; X $4 ip link set $3 up; X $1 ip link set $2 up; }
set +e

# 1. wyczerpana pula DHCP (pula 3 adresów, 4 klientów)
reset; sw lan; host srv; plug srv s0 ps lan
X srv ip addr add 10.1.0.2/24 dev s0
X srv dnsmasq --no-hosts --no-resolv --port=0 --interface=s0 --bind-interfaces --no-ping --dhcp-range=10.1.0.100,10.1.0.102,255.255.255.0,1h --dhcp-option=3,10.1.0.1 --dhcp-leasefile=/tmp/l1 --log-dhcp --log-facility=/tmp/d1.log --pid-file=/tmp/d1.pid
R=""; for i in 1 2 3 4; do host c$i; plug c$i e0 p$i lan; r=$(X c$i busybox udhcpc -i e0 -n -q -t 3 -T 1 -s /bin/true 2>&1 | grep -E 'lease of|failed|No lease' | tail -n 1); R="$R
c$i: $r"; done
out S1_SYMPTOM "$R"
out S1_EVIDENCE "$(grep -E 'no address available|DHCPACK' /tmp/d1.log | sed -E 's/^.*dnsmasq-dhcp\[[0-9]+\]: //' | tail -n 4; echo ---; cat /tmp/l1 | awk '{print $3, $2, $4}')"
pkill dnsmasq; X srv dnsmasq --no-hosts --no-resolv --port=0 --interface=s0 --bind-interfaces --no-ping --dhcp-range=10.1.0.100,10.1.0.150,255.255.255.0,1h --dhcp-option=3,10.1.0.1 --dhcp-leasefile=/tmp/l1 --pid-file=/tmp/d1.pid
out S1_AFTER "$(X c4 busybox udhcpc -i e0 -n -q -t 3 -T 1 -s /bin/true 2>&1 | grep -E 'lease of|failed')"

# 2. fałszywy serwer DHCP (odpowiada szybciej, daje złą bramę i DNS)
reset; sw lan; host srv; host rogue; host cli; plug srv s0 ps lan; plug rogue r0 pr lan; plug cli e0 pc lan
X srv ip addr add 10.1.0.2/24 dev s0; X rogue ip addr add 10.1.0.66/24 dev r0
X srv dnsmasq --no-hosts --no-resolv --port=0 --interface=s0 --bind-interfaces --no-ping --dhcp-range=10.1.0.100,10.1.0.150,1h --dhcp-option=3,10.1.0.1 --dhcp-option=6,10.1.0.2 --dhcp-reply-delay=1 --dhcp-leasefile=/tmp/l2 --pid-file=/tmp/d2.pid
X rogue dnsmasq --no-hosts --no-resolv --port=0 --interface=r0 --bind-interfaces --no-ping --dhcp-range=10.1.0.200,10.1.0.210,1h --dhcp-option=3,10.1.0.66 --dhcp-option=6,10.1.0.66 --dhcp-leasefile=/tmp/l3 --pid-file=/tmp/d3.pid
cat > /tmp/show.sh <<'EOF'
#!/bin/sh
[ "$1" = bound ] && echo "BOUND ip=$ip router=$router dns=$dns serverid=$serverid"
EOF
chmod +x /tmp/show.sh
X cli timeout 8 tcpdump -nn -i e0 -c 4 'udp port 67 or udp port 68' 2>/dev/null > /tmp/t2 &
sleep 1
out S2_SYMPTOM "$(X cli busybox udhcpc -i e0 -n -q -t 3 -T 2 -s /tmp/show.sh 2>&1 | grep BOUND)"
sleep 1
out S2_EVIDENCE "$(sed -E 's/^[0-9:.]+ //' /tmp/t2 | cut -c1-90)"
# naprawa jak DHCP snooping: port do intruza (pr) i port klienta (pc) są niezaufane — odpowiedzi serwera DHCP
# (UDP z portu 67) wchodzące przez port niezaufany są odrzucane (filtr tc na wejściu portu mostu)
for p in pr pc; do X lan tc qdisc add dev $p ingress; X lan tc filter add dev $p ingress protocol ip prio 1 u32 match ip protocol 17 0xff match ip sport 67 0xffff action drop; done
out S2_AFTER "$(X cli busybox udhcpc -i e0 -n -q -t 3 -T 2 -s /tmp/show.sh 2>&1 | grep BOUND); odrzucone na porcie intruza: $(X lan tc -s filter show dev pr ingress | grep -o 'Sent [0-9]* bytes [0-9]* pkt' | head -n1)"

# 3. nieaktualny cache DNS po migracji serwera (TTL 300 s)
reset; sw lan; host auth; host cache; host cli; plug auth a0 pa lan; plug cache k0 pk lan; plug cli e0 pc lan
X auth ip addr add 10.1.0.53/24 dev a0; X cache ip addr add 10.1.0.54/24 dev k0; X cli ip addr add 10.1.0.10/24 dev e0
printf '10.2.0.10 app.lab\n' > /tmp/hosts.auth
X auth dnsmasq --no-resolv --no-hosts --addn-hosts=/tmp/hosts.auth --local-ttl=300 --listen-address=10.1.0.53 --bind-interfaces --pid-file=/tmp/a.pid
X cache dnsmasq --no-resolv --no-hosts --server=10.1.0.53 --listen-address=10.1.0.54 --bind-interfaces --cache-size=1000 --pid-file=/tmp/c.pid
sleep 1
A1=$(X cli dig +noall +answer @10.1.0.54 app.lab)
printf '10.2.0.20 app.lab\n' > /tmp/hosts.auth; kill -HUP $(cat /tmp/a.pid); sleep 3
out S3_SYMPTOM "przed migracją: $A1
po migracji (3 s później) przez resolver firmowy: $(X cli dig +noall +answer @10.1.0.54 app.lab)"
out S3_EVIDENCE "autorytatywny: $(X cli dig +noall +answer @10.1.0.53 app.lab)"
kill -HUP $(cat /tmp/c.pid); sleep 1
out S3_AFTER "$(X cli dig +noall +answer @10.1.0.54 app.lab)"

# 4. split-horizon DNS: klient VPN pyta zewnętrzny DNS i dostaje adres publiczny
reset; sw lan; host dnsi; host dnse; host cli; plug dnsi i0 pi lan; plug dnse x0 px lan; plug cli e0 pc lan
X dnsi ip addr add 10.1.0.53/24 dev i0; X dnse ip addr add 10.1.0.153/24 dev x0; X cli ip addr add 10.1.0.10/24 dev e0
X dnsi dnsmasq --no-resolv --no-hosts --address=/portal.firma.lab/10.2.0.30 --listen-address=10.1.0.53 --bind-interfaces --pid-file=/tmp/i.pid
X dnse dnsmasq --no-resolv --no-hosts --address=/portal.firma.lab/203.0.113.30 --listen-address=10.1.0.153 --bind-interfaces --pid-file=/tmp/e.pid
sleep 1
out S4_SYMPTOM "klient VPN (DNS ISP 10.1.0.153): portal.firma.lab → $(X cli dig +short @10.1.0.153 portal.firma.lab) — połączenie do adresu publicznego z wnętrza tunelu nie działa (brak hairpin NAT)"
out S4_EVIDENCE "DNS wewnętrzny: $(X cli dig +short @10.1.0.53 portal.firma.lab)
DNS zewnętrzny: $(X cli dig +short @10.1.0.153 portal.firma.lab)"
out S4_AFTER "po przekazaniu DNS przez tunel (split DNS dla firma.lab → 10.1.0.53): $(X cli dig +short @10.1.0.53 portal.firma.lab)"

# 5. przesunięty zegar klienta psuje TLS (libfaketime) — certyfikat ważny od teraz przez 90 dni
reset; host srv; host cli; ip link add c0 type veth peer name s0; ip link set c0 netns cli; ip link set s0 netns srv
X srv ip addr add 10.5.0.1/24 dev s0; X srv ip link set s0 up; X cli ip addr add 10.5.0.10/24 dev c0; X cli ip link set c0 up
cd /tmp; openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout k.pem -out c.pem -days 90 -subj /CN=app.lab -addext subjectAltName=DNS:app.lab >/dev/null 2>&1
X srv sh -c 'cd /tmp && openssl s_server -quiet -accept 8443 -cert c.pem -key k.pem -www >/dev/null 2>&1 &'
sleep 1
FT=/usr/lib/x86_64-linux-gnu/faketime/libfaketime.so.1; [ -f $FT ] || FT=$(find / -name 'libfaketime.so.1' 2>/dev/null | head -n1)
tls() { X cli env LD_PRELOAD=$FT FAKETIME="$1" curl -s -o /dev/null -w '%{http_code}' --cacert /tmp/c.pem --resolve app.lab:8443:10.5.0.1 https://app.lab:8443/ 2>&1; echo " curl=$? $(X cli env LD_PRELOAD=$FT FAKETIME="$1" date -u +%F)"; }
out S5_SYMPTOM "zegar klienta −2 dni: $(tls '-2d')
zegar klienta +120 dni: $(tls '+120d')"
out S5_EVIDENCE "$(openssl x509 -in /tmp/c.pem -noout -dates); $(X cli env LD_PRELOAD=$FT FAKETIME='-2d' openssl s_client -connect 10.5.0.1:8443 -CAfile /tmp/c.pem -servername app.lab </dev/null 2>&1 | grep -E 'verify error|Verify return code' | head -n 2)"
out S5_AFTER "zegar zsynchronizowany: $(tls '+0')"

# 6. niezgodny native VLAN na trunku: ruch VLAN 99 (switch A) trafia do VLAN 1 (switch B)
reset; sw swa "vlan_filtering 1"; sw swb "vlan_filtering 1"; host mgmt; host user; host guest
plug mgmt e0 pm swa; plug user e0 pu swb; plug guest e0 pg swb
ip link add ta type veth peer name tb; ip link set ta netns swa; ip link set tb netns swb
X swa ip link set ta master br0; X swb ip link set tb master br0; X swa ip link set ta up; X swb ip link set tb up
X swa bridge vlan del dev pm vid 1; X swa bridge vlan add dev pm vid 99 pvid untagged
X swa bridge vlan del dev ta vid 1; X swa bridge vlan add dev ta vid 99 pvid untagged; X swa bridge vlan add dev ta vid 10
X swb bridge vlan add dev tb vid 10; X swb bridge vlan add dev tb vid 99
X swb bridge vlan del dev pg vid 1; X swb bridge vlan add dev pg vid 10 pvid untagged
X mgmt ip addr add 10.99.0.5/24 dev e0; X user ip addr add 10.99.0.6/24 dev e0; X guest ip addr add 10.99.0.7/24 dev e0
out S6_SYMPTOM "mgmt (VLAN 99 na A) → host w VLAN 1 na B: $(X mgmt ping -c 2 -W 1 -i 0.3 10.99.0.6 | grep -o '[0-9]* received')
mgmt → host w VLAN 10 na B: $(X mgmt ping -c 2 -W 1 -i 0.3 10.99.0.7 | grep -o '[0-9]* received')"
out S6_EVIDENCE "switch A trunk ta: $(X swa bridge vlan show dev ta | tr -s ' ' | tail -n +2 | tr '\n' ';')
switch B trunk tb: $(X swb bridge vlan show dev tb | tr -s ' ' | tail -n +2 | tr '\n' ';')"
X swb bridge vlan add dev tb vid 99 pvid untagged; X swb bridge vlan del dev tb vid 1
X swb bridge vlan del dev pu vid 1; X swb bridge vlan add dev pu vid 1 pvid untagged
X swa bridge vlan add dev ta vid 99; X swa bridge vlan add dev ta vid 999 pvid untagged; X swb bridge vlan add dev tb vid 99; X swb bridge vlan add dev tb vid 999 pvid untagged
out S6_AFTER "native 999 po obu stronach, VLAN 99 tagowany: mgmt → host VLAN 1: $(X mgmt ping -c 2 -W 1 -i 0.3 10.99.0.6 | grep -o '[0-9]* received')"

# 7. pętla L2 bez STP: dwa łącza między przełącznikami, jedna ramka rozgłoszeniowa
reset; sw s1 "stp_state 0 forward_delay 400"; sw s2 "stp_state 0 forward_delay 400"; host h1; plug h1 e0 p1 s1
for k in 1 2; do ip link add a$k type veth peer name b$k; ip link set a$k netns s1; ip link set b$k netns s2; X s1 ip link set a$k master br0; X s2 ip link set b$k master br0; X s1 tc qdisc add dev a$k root tbf rate 20mbit burst 32kb latency 50ms; X s1 ip link set a$k up; X s2 ip link set b$k up; done
X h1 ip addr add 10.7.0.1/24 dev e0
sleep 1
c0=$(X s2 cat /sys/class/net/b1/statistics/rx_packets)
X h1 arping -c 1 -I e0 10.7.0.99 >/dev/null 2>&1
sleep 2; c1=$(X s2 cat /sys/class/net/b1/statistics/rx_packets)
out S7_SYMPTOM "jedno zapytanie ARP z h1 → po 2 s łącze b1 odebrało $((c1 - c0)) ramek i liczba rośnie"
out S7_EVIDENCE "$(X h1 timeout 1 tcpdump -nn -i e0 arp 2>/dev/null | head -n 3; echo; X s1 ip -d link show br0 | grep -o 'stp_state [0-9]'; X s1 bridge fdb show br0 | grep -c master) wpisów fdb, rx b1 kolejne 2 s: $(a=$(X s2 cat /sys/class/net/b1/statistics/rx_packets); sleep 2; b=$(X s2 cat /sys/class/net/b1/statistics/rx_packets); echo $((b - a)))"
X s1 ip link set br0 type bridge stp_state 1; X s2 ip link set br0 type bridge stp_state 1
X s1 ip link set br0 type bridge priority 4096
sleep 12
a=$(X s2 cat /sys/class/net/b1/statistics/rx_packets); b2=$(X s2 cat /sys/class/net/b2/statistics/rx_packets); sleep 2
b=$(X s2 cat /sys/class/net/b1/statistics/rx_packets); b3=$(X s2 cat /sys/class/net/b2/statistics/rx_packets)
out S7_AFTER "STP włączony: stany portów s2: $(X s2 bridge link | grep -oE 'b[12].*state [a-z]+' | sed -E 's/:.*state/ state/' | tr '\n' ';') ramki w 2 s: b1 $((b - a)), b2 $((b3 - b2))"

# 8. asymetryczny routing przez stanową zaporę: żądania przez fw1, odpowiedzi przez r2
reset; sw lanc; sw lans; host cli; host fw1; host r2; host srv
plug cli e0 pc lanc; plug fw1 f0 pf0 lanc; plug r2 g0 pg0 lanc; plug fw1 f1 pf1 lans; plug r2 g1 pg1 lans; plug srv s0 ps lans
X cli ip addr add 10.1.0.10/24 dev e0; X cli ip route add 10.2.0.0/24 via 10.1.0.1
X fw1 ip addr add 10.1.0.1/24 dev f0; X fw1 ip addr add 10.2.0.1/24 dev f1; X fw1 sysctl -qw net.ipv4.ip_forward=1
X r2 ip addr add 10.1.0.2/24 dev g0; X r2 ip addr add 10.2.0.2/24 dev g1; X r2 sysctl -qw net.ipv4.ip_forward=1
X srv ip addr add 10.2.0.10/24 dev s0; X srv ip route add default via 10.2.0.2
X srv sh -c 'cd /tmp && echo ok > index.html && python3 -m http.server 80 --bind 10.2.0.10 >/dev/null 2>&1 &'
X fw1 sysctl -qw net.netfilter.nf_conntrack_tcp_loose=0
X fw1 nft add table inet fw; X fw1 nft add chain inet fw filt '{ type filter hook forward priority 0; policy drop; }'
X fw1 nft add rule inet fw filt ct state established,related accept; X fw1 nft add rule inet fw filt ct state invalid counter drop
X fw1 nft add rule inet fw filt ip daddr 10.2.0.10 tcp dport 80 ct state new counter accept; X fw1 nft add rule inet fw filt icmp type echo-request accept
sleep 1
out S8_SYMPTOM "ping: $(X cli ping -c 2 -W 1 -i 0.3 10.2.0.10 | grep -o '[0-9]* received'); curl: $(X cli curl -s -o /dev/null -m 4 -w '%{http_code}' http://10.2.0.10/; echo " curl=$?")"
out S8_EVIDENCE "trasa powrotna serwera: $(X srv ip route get 10.1.0.10 | head -n1 | tr -s ' ')
conntrack na fw1: $(X fw1 conntrack -L -p tcp 2>/dev/null | head -n 1 | grep -oE 'SYN_SENT|ESTABLISHED|UNREPLIED|src=[0-9.]+ dst=[0-9.]+ sport=[0-9]+ dport=80' | head -n 3 | tr '\n' ' ')
liczniki fw1: $(X fw1 nft list chain inet fw filt | grep -oE '(invalid|new) counter packets [0-9]*' | tr '\n' ';')"
X srv ip route replace default via 10.2.0.1
out S8_AFTER "$(X cli curl -s -o /dev/null -m 4 -w '%{http_code}' http://10.2.0.10/)"
reset
out DONE ok
