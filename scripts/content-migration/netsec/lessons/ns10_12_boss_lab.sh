#!/bin/sh
# Lab 10/12 (Boss) — AWS VPC Incident w symulatorze na prawdziwym jądrze (netsec-ns09:2).
# Podsieci: public 10.0.1.0/24 (alb 10.0.1.10, EIP 198.51.100.10), app 10.0.11.0/24 (ec2 10.0.11.10, nat — błędnie — 10.0.11.20),
# db 10.0.21.0/24 (rds 10.0.21.10). Router VPC z tablicami tras per podsieć (ip rule iif), NACL podsieci db, SG bazy w rds.
# Objaw: ALB → EC2 działa; EC2 → RDS i EC2 → Internet nie. Naprawy krok po kroku z dowodem po każdej.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { _n=$1; shift; ip netns exec $_n "$@"; }
for n in vpc igw inet alb ec2 nat rds; do ip netns add $n; X $n ip link set lo up; done
for br in br-pub br-app br-db; do X vpc ip link add $br type bridge; X vpc ip link set $br up; done
X vpc ip addr add 10.0.1.1/24 dev br-pub; X vpc ip addr add 10.0.11.1/24 dev br-app; X vpc ip addr add 10.0.21.1/24 dev br-db
att() { _h=$1; _b=$2; _ip=$3; _gw=$4
  ip link add $_h-e0 netns $_h type veth peer name v-$_h netns vpc
  X vpc ip link set v-$_h master $_b up; X $_h ip addr add $_ip dev $_h-e0; X $_h ip link set $_h-e0 up; X $_h ip route add default via $_gw; }
att alb br-pub 10.0.1.10/24 10.0.1.1
att ec2 br-app 10.0.11.10/24 10.0.11.1
att nat br-app 10.0.11.20/24 10.0.11.1
att rds br-db 10.0.21.10/24 10.0.21.1
ip link add vpc-igw netns vpc type veth peer name igw-vpc netns igw
X vpc ip addr add 10.255.0.1/30 dev vpc-igw; X vpc ip link set vpc-igw up
X igw ip addr add 10.255.0.2/30 dev igw-vpc; X igw ip link set igw-vpc up; X igw ip route add 10.0.0.0/16 via 10.255.0.1
ip link add igw-net netns igw type veth peer name inet-e0 netns inet
X igw ip addr add 203.0.113.1/24 dev igw-net; X igw ip link set igw-net up
X inet ip addr add 203.0.113.50/24 dev inet-e0; X inet ip link set inet-e0 up; X inet ip route add 198.51.100.0/24 via 203.0.113.1
for n in vpc igw nat; do X $n sysctl -qw net.ipv4.ip_forward=1; done
# tablice tras
X vpc ip rule add pref 100 lookup main suppress_prefixlength 0
X vpc ip rule add pref 200 iif br-pub lookup 101
X vpc ip rule add pref 201 iif br-app lookup 102
X vpc ip rule add pref 202 iif br-db lookup 103
X vpc ip route add default via 10.255.0.2 table 101
X vpc ip route add default via 10.255.0.2 table 102          # BŁĄD 1: app → IGW (bez publicznych IP)
# IGW: EIP dla alb i NAT; ruch bez publicznego IP odrzucany
cat > /tmp/igw.nft <<'EOF'
table ip igw {
  set eips { type ipv4_addr; elements = { 10.0.1.10 } }
  chain prenat {
    type nat hook prerouting priority dstnat;
    ip daddr 198.51.100.10 dnat to 10.0.1.10
  }
  chain postnat {
    type nat hook postrouting priority srcnat;
    ip saddr 10.0.1.10 oifname "igw-net" snat to 198.51.100.10
  }
  chain filterfw {
    type filter hook forward priority filter; policy accept;
    oifname "igw-net" ip saddr 10.0.0.0/16 ip saddr != @eips counter drop comment "brak publicznego IP"
  }
}
EOF
X igw nft -f /tmp/igw.nft
# NAT: masquerade
cat > /tmp/nat.nft <<'EOF'
table ip natgw {
  chain postnat {
    type nat hook postrouting priority srcnat;
    ip saddr 10.0.0.0/16 ip daddr != 10.0.0.0/16 masquerade
  }
}
EOF
X nat nft -f /tmp/nat.nft
# NACL podsieci db (bezstanowy) — BŁĄD 3: egress bez portów efemerycznych
cat > /tmp/nacl.nft <<'EOF'
table ip nacl {
  chain subnetfw {
    type filter hook forward priority filter; policy accept;
    oifname "br-db" jump dbin
    iifname "br-db" jump dbout
  }
  chain dbin {
    ip saddr 10.0.11.0/24 tcp dport 5432 counter accept comment "db in 100 allow 5432 z app"
    counter drop comment "db in * deny"
  }
  chain dbout {
    ip daddr 10.0.11.0/24 tcp sport 5432 tcp dport 5432 counter accept comment "db out 100 allow 5432"
    counter drop comment "db out * deny"
  }
}
EOF
X vpc nft -f /tmp/nacl.nft
# SG bazy (stanowa) — BŁĄD 2: źródło z innej podsieci
cat > /tmp/sg.nft <<'EOF'
table inet sg {
  chain ingress {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    iifname "lo" accept
    ip saddr 10.0.99.0/24 tcp dport 5432 counter accept comment "sg-db 5432 z sg-old-app"
    counter comment "sg-db odrzucone"
  }
}
EOF
X rds nft -f /tmp/sg.nft
SRV='import socket,sys;s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(("0.0.0.0",int(sys.argv[1])));s.listen(50)
while True:
 c,a=s.accept();c.sendall((sys.argv[2]+" widzi "+a[0]).encode());c.close()'
X ec2 python3 -c "$SRV" 8080 ec2 & X rds python3 -c "$SRV" 5432 rds & X inet python3 -c "$SRV" 8080 internet &
# ALB: proxy TCP 80 → ec2:8080
X alb python3 -c 'import socket,threading
s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(("0.0.0.0",80));s.listen(50)
def h(c):
  u=socket.create_connection(("10.0.11.10",8080),2);c.sendall(b"alb->"+u.recv(100));u.close();c.close()
while True:
  c,_=s.accept();threading.Thread(target=h,args=(c,)).start()' &
sleep 1
P='import socket,sys
try:
 s=socket.create_connection((sys.argv[1],int(sys.argv[2])),2);print("OK",s.recv(100).decode())
except Exception as e: print("FAIL",type(e).__name__)'
pr() { X $1 python3 -c "$P" $2 $3; }
matrix() { echo "alb: $(pr inet 198.51.100.10 80) | db: $(pr ec2 10.0.21.10 5432) | net: $(pr ec2 203.0.113.50 8080)"; }
out m0 "$(matrix)"
# --- ścieżka do Internetu ---
out e1 "$(X vpc ip route get 203.0.113.50 from 10.0.11.10 iif br-app | head -1); $(X igw nft list chain ip igw filterfw | grep counter | sed 's/^[[:space:]]*//')"
X vpc ip route replace default via 10.0.11.20 table 102       # naprawa 1: trasa do NAT (ale NAT stoi w podsieci app!)
out m1 "$(matrix)"
out e2 "$(X vpc ip route get 203.0.113.50 from 10.0.11.20 iif br-app | head -1)"
# naprawa 2: NAT do podsieci publicznej z EIP
X vpc ip link del v-nat
ip link add nat-e1 netns nat type veth peer name v-nat netns vpc
X vpc ip link set v-nat master br-pub up; X nat ip addr add 10.0.1.20/24 dev nat-e1; X nat ip link set nat-e1 up
X nat ip route replace default via 10.0.1.1
X igw nft add element ip igw eips '{ 10.0.1.20 }'
X igw nft add rule ip igw postnat ip saddr 10.0.1.20 oifname "igw-net" snat to 198.51.100.20
X vpc ip route replace default via 10.0.1.20 table 102
out m2 "$(matrix)"
# --- ścieżka do bazy ---
out e3 "$(X rds nft list chain inet sg ingress | grep counter | sed 's/^[[:space:]]*//')"
X rds nft flush chain inet sg ingress
X rds nft add rule inet sg ingress ct state established,related accept
X rds nft add rule inet sg ingress iifname "lo" accept
X rds nft add rule inet sg ingress ip saddr 10.0.11.0/24 tcp dport 5432 counter accept comment '"sg-db 5432 z sg-app"'
out m3 "$(matrix)"
out e4 "$(X vpc nft list chain ip nacl dbout | grep counter | sed 's/^[[:space:]]*//')"
X vpc nft flush chain ip nacl dbout
X vpc nft add rule ip nacl dbout ip daddr 10.0.11.0/24 tcp dport 1024-65535 counter accept comment '"db out 100 allow 1024-65535"'
X vpc nft add rule ip nacl dbout counter drop
out m4 "$(matrix)"
out final_routes "$(echo pub; X vpc ip route show table 101; echo app; X vpc ip route show table 102; echo db; X vpc ip route show table 103)"
out db_isolated "$(pr rds 203.0.113.50 8080)"
true
