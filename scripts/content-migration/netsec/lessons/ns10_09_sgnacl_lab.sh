#!/bin/sh
# Lab 10/09 — Security Groups (stanowe, na ENI) i NACL (bezstanowe, na granicy podsieci) na prawdziwym jądrze.
# app 10.0.11.10 (podsieć app 10.0.11.0/24) — router VPC — db 10.0.21.10 (podsieć db 10.0.21.0/24).
# NACL = łańcuchy nftables na routerze bez conntrack (każdy kierunek osobno, pierwsza pasująca reguła, domyślnie DENY).
# SG = nftables w przestrzeni instancji z conntrack (odpowiedzi przechodzą automatycznie).
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { _n=$1; shift; ip netns exec $_n "$@"; }
for n in vpc app db; do ip netns add $n; X $n ip link set lo up; done
ip link add app-e0 netns app type veth peer name r-app netns vpc
ip link add db-e0 netns db type veth peer name r-db netns vpc
X vpc ip addr add 10.0.11.1/24 dev r-app; X vpc ip addr add 10.0.21.1/24 dev r-db
X vpc ip link set r-app up; X vpc ip link set r-db up; X vpc sysctl -qw net.ipv4.ip_forward=1
X app ip addr add 10.0.11.10/24 dev app-e0; X app ip link set app-e0 up; X app ip route add default via 10.0.11.1
X db ip addr add 10.0.21.10/24 dev db-e0; X db ip link set db-e0 up; X db ip route add default via 10.0.21.1
X app sysctl -qw net.ipv4.ip_local_port_range="32768 60999"
X db python3 -c 'import socket;s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(("0.0.0.0",5432));s.listen(50)
while True:
 c,a=s.accept();c.sendall(b"postgres-ok");c.close()' &
sleep 1
PROBE='import socket,time
t=time.time()
try:
 s=socket.create_connection(("10.0.21.10",5432),3);s.settimeout(3);d=s.recv(20);print("OK",d.decode(),s.getsockname()[1],round((time.time()-t)*1000))
except Exception as e: print("FAIL",type(e).__name__,round((time.time()-t)*1000))'
probe() { X app python3 -c "$PROBE"; }
# SG: app — egress do db:5432 (plus odpowiedzi), db — ingress 5432 tylko od app, egress: brak reguł (deny all)
cat > /tmp/sg-app.nft <<'EOF'
table inet sg {
  chain egress { type filter hook output priority filter; policy drop;
    ct state established,related accept
    oifname "lo" accept
    ip daddr 10.0.21.10 tcp dport 5432 counter accept comment "sg-app egress 5432 -> sg-db"
  }
  chain ingress { type filter hook input priority filter; policy drop;
    ct state established,related counter accept comment "stanowe odpowiedzi"
    iifname "lo" accept
  }
}
EOF
cat > /tmp/sg-db.nft <<'EOF'
table inet sg {
  chain ingress { type filter hook input priority filter; policy drop;
    ct state established,related accept
    iifname "lo" accept
    ip saddr 10.0.11.10 tcp dport 5432 counter accept comment "sg-db ingress 5432 from sg-app"
  }
  chain egress { type filter hook output priority filter; policy drop;
    ct state established,related counter accept comment "stanowe odpowiedzi mimo braku regul egress"
    oifname "lo" accept
  }
}
EOF
out sg_load "$(X app nft -f /tmp/sg-app.nft 2>&1; X db nft -f /tmp/sg-db.nft 2>&1; echo done)"
nacl() { # $1 = plik z regułami dla łańcucha db-out (NACL podsieci db, kierunek wychodzący)
cat > /tmp/nacl.nft <<EOF
flush ruleset
table ip nacl {
  chain forwarding { type filter hook forward priority filter; policy accept;
    iifname "r-app" oifname "r-db" jump app_out
    iifname "r-db" oifname "r-app" jump db_out
  }
  chain app_out {
    ip daddr 10.0.21.0/24 tcp dport 5432 counter accept comment "app NACL out 100 allow 5432"
    counter drop comment "app NACL out * deny"
  }
  chain db_out {
$(cat $1)
    counter drop comment "db NACL out * deny"
  }
}
EOF
X vpc nft -f /tmp/nacl.nft 2>&1 | head -3
}
# wariant A: NACL db wychodzący pozwala tylko na port 5432 (błąd — odpowiedzi idą na porty efemeryczne)
printf '    ip daddr 10.0.11.0/24 tcp sport 5432 tcp dport 5432 counter accept comment "db NACL out 100 allow tcp dport 5432"\n' > /tmp/a
nacl /tmp/a
out A_probe "$(probe)"
out A_counters "$(X vpc nft list chain ip nacl db_out | grep counter)"
# wariant B: poprawka — porty efemeryczne 1024-65535 do podsieci app
printf '    ip daddr 10.0.11.0/24 tcp dport 1024-65535 counter accept comment "db NACL out 100 allow tcp 1024-65535"\n' > /tmp/b
nacl /tmp/b
out B_probe "$(probe)"
out B_counters "$(X vpc nft list chain ip nacl db_out | grep counter)"
# wariant C: kolejność reguł — 90 deny podsieci app przed 100 allow
printf '    ip daddr 10.0.11.0/24 counter drop comment "db NACL out 90 deny 10.0.11.0/24"\n    ip daddr 10.0.11.0/24 tcp dport 1024-65535 counter accept comment "db NACL out 100 allow tcp 1024-65535"\n' > /tmp/c
nacl /tmp/c
out C_probe "$(probe)"
out C_counters "$(X vpc nft list chain ip nacl db_out | grep counter)"
# wariant D: NACL poprawny, SG bazy bez reguły dla app (np. zła referencja SG)
nacl /tmp/b
X db nft delete table inet sg
sed 's/ip saddr 10.0.11.10 tcp dport 5432/ip saddr 10.0.99.10 tcp dport 5432/' /tmp/sg-db.nft > /tmp/sg-db2.nft; X db nft -f /tmp/sg-db2.nft
out D_probe "$(probe)"
X db nft delete table inet sg; X db nft -f /tmp/sg-db.nft
out E_probe "$(probe)"
out sg_db "$(X db nft list table inet sg | grep -E 'counter')"
out ports "$(X app sysctl -n net.ipv4.ip_local_port_range)"
true
