#!/bin/sh
# Lab 10/08 — lokalny symulator VPC (prawdziwe jądro, kontener netsec-ns09:2).
# vpc  : router VPC (10.0.0.0/16), podsieć publiczna 10.0.1.0/24 (br-pub), prywatna 10.0.11.0/24 (br-priv),
#        tablice tras per podsieć: rt-public (0.0.0.0/0 → IGW), rt-private (0.0.0.0/0 → NAT GW, S3 → endpoint).
# igw  : Internet Gateway — mapowanie 1:1 adresów publicznych (EIP) i odrzucanie ruchu bez adresu publicznego.
# natgw: NAT Gateway w podsieci publicznej (10.0.1.20, EIP 198.51.100.20).
# inet : „Internet” 203.0.113.0/25 z serwerem 203.0.113.50; s3: usługa 203.0.113.200 (prefiks „S3” 203.0.113.128/25).
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
for n in vpc pub priv natgw igw inet s3; do ip netns add $n; ip netns exec $n ip link set lo up; done
X() { _n=$1; shift; ip netns exec $_n "$@"; }
# podsieci jako mosty w routerze VPC
X vpc ip link add br-pub type bridge; X vpc ip link add br-priv type bridge
X vpc ip addr add 10.0.1.1/24 dev br-pub; X vpc ip addr add 10.0.11.1/24 dev br-priv
X vpc ip link set br-pub up; X vpc ip link set br-priv up
att() { ns=$1; br=$2; ip=$3; gw=$4; ip link add $ns-e0 netns $ns type veth peer name v-$ns netns vpc
  X vpc ip link set v-$ns master $br up; X $ns ip addr add $ip dev $ns-e0; X $ns ip link set $ns-e0 up; X $ns ip route add default via $gw; }
att pub br-pub 10.0.1.10/24 10.0.1.1
att natgw br-pub 10.0.1.20/24 10.0.1.1
att priv br-priv 10.0.11.10/24 10.0.11.1
# router VPC ↔ IGW, router ↔ endpoint S3
ip link add vpc-igw netns vpc type veth peer name igw-vpc netns igw
X vpc ip addr add 10.255.0.1/30 dev vpc-igw; X vpc ip link set vpc-igw up
X igw ip addr add 10.255.0.2/30 dev igw-vpc; X igw ip link set igw-vpc up
ip link add vpc-s3 netns vpc type veth peer name s3-e0 netns s3
X vpc ip addr add 10.255.1.1/30 dev vpc-s3; X vpc ip link set vpc-s3 up
X s3 ip addr add 203.0.113.200/25 dev s3-e0; X s3 ip addr add 10.255.1.2/30 dev s3-e0; X s3 ip link set s3-e0 up; X s3 ip route add 10.0.0.0/16 via 10.255.1.1
# IGW ↔ Internet
ip link add igw-net netns igw type veth peer name inet-e0 netns inet
X igw ip addr add 203.0.113.1/25 dev igw-net; X igw ip link set igw-net up
X inet ip addr add 203.0.113.50/25 dev inet-e0; X inet ip link set inet-e0 up; X inet ip route add 198.51.100.0/24 via 203.0.113.1
X igw ip route add 10.0.0.0/16 via 10.255.0.1
for n in vpc igw natgw; do X $n sysctl -qw net.ipv4.ip_forward=1; done
# tablice tras per podsieć (asocjacja przez iif)
X vpc ip rule add pref 100 lookup main suppress_prefixlength 0
X vpc ip route add default via 10.255.0.2 table 101          # rt-public
X vpc ip route add default via 10.0.1.20 table 102           # rt-private → NAT GW
X vpc ip route add 203.0.113.128/25 via 10.255.1.2 table 102 # gateway endpoint S3 w rt-private
X vpc ip rule add pref 200 iif br-pub lookup 101
X vpc ip rule add pref 201 iif br-priv lookup 102
# IGW: 1:1 NAT dla EIP, brak adresu publicznego = brak wyjścia
cat > /tmp/igw.nft <<'EOF'
table ip igw {
  chain prenat {
    type nat hook prerouting priority dstnat;
    ip daddr 198.51.100.10 dnat to 10.0.1.10
    ip daddr 198.51.100.20 dnat to 10.0.1.20
  }
  chain postnat {
    type nat hook postrouting priority srcnat;
    ip saddr 10.0.1.10 oifname "igw-net" snat to 198.51.100.10
    ip saddr 10.0.1.20 oifname "igw-net" snat to 198.51.100.20
  }
  chain filterfw {
    type filter hook forward priority filter; policy accept;
    oifname "igw-net" ip saddr 10.0.0.0/16 ip saddr != { 10.0.1.10, 10.0.1.20 } counter drop comment "brak publicznego IP"
  }
}
EOF
# NAT GW: masquerade ruchu z VPC; brak przyjmowania połączeń z Internetu
cat > /tmp/natgw.nft <<'EOF'
table ip natgw {
  chain postnat {
    type nat hook postrouting priority srcnat;
    ip saddr 10.0.0.0/16 ip daddr != 10.0.0.0/16 masquerade
  }
  chain inbound {
    type filter hook input priority filter; policy accept;
    ip saddr != 10.0.0.0/16 tcp dport 8080 counter drop
  }
}
EOF
out nft_load "$(X igw nft -f /tmp/igw.nft 2>&1; X natgw nft -f /tmp/natgw.nft 2>&1; echo done)"
# serwisy: echo „kto mnie woła”
SRV='import socket,sys;s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(("0.0.0.0",int(sys.argv[1])));s.listen(20)
while True:
 c,a=s.accept();c.sendall((sys.argv[2]+" widzi "+a[0]).encode());c.close()'
X inet python3 -c "$SRV" 8080 inet & X s3 python3 -c "$SRV" 8080 s3 & X pub python3 -c "$SRV" 8080 pub-a &
X priv python3 -c "$SRV" 8080 priv-a & X natgw python3 -c "$SRV" 8080 natgw &
sleep 1
C='import socket,sys
try:
 s=socket.create_connection((sys.argv[1],8080),2);print(s.recv(60).decode())
except Exception as e: print("FAIL",type(e).__name__)'
t() { X $1 python3 -c "$C" $2; }
out pub_out "$(t pub 203.0.113.50)"
out priv_out "$(t priv 203.0.113.50)"
out in_pub "$(t inet 198.51.100.10)"
out in_nat "$(t inet 198.51.100.20)"
out in_priv "$(t inet 10.0.11.10)"
out priv_s3 "$(t priv 203.0.113.200)"
out pub_s3 "$(t pub 203.0.113.200)"
out pub_priv "$(t pub 10.0.11.10)"
out rules "$(X vpc ip rule)"
out rt_public "$(X vpc ip route show table 101)"
out rt_private "$(X vpc ip route show table 102)"
out get_priv "$(X vpc ip route get 203.0.113.50 from 10.0.11.10 iif br-priv)"
out get_priv_s3 "$(X vpc ip route get 203.0.113.200 from 10.0.11.10 iif br-priv)"
# błąd 1: podsieć prywatna z trasą do IGW (bez publicznego IP)
X vpc ip route replace default via 10.255.0.2 table 102
out bad_igw "$(t priv 203.0.113.50)"
out bad_igw_counter "$(X igw nft list chain ip igw filterfw | grep counter)"
# błąd 2: brak trasy domyślnej w rt-private
X vpc ip route del default table 102
out no_route "$(t priv 203.0.113.50)"
X vpc ip route add default via 10.0.1.20 table 102
out restored "$(t priv 203.0.113.50)"
true
