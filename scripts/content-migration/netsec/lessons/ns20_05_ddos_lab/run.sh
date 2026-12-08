# Lab 20/05: odporność usługi na wyczerpanie zasobów. Trzy wąskie gardła, każde bez ochrony i z ochroną.
# Przestrzenie nazw (bez wyjścia do internetu): srv 10.50.0.80, good 10.50.0.10 (legalny klient), bad 10.50.0.66.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apk add -q iproute2 nginx nftables python3 coreutils >/dev/null 2>&1
mkdir -p /w /run/nginx; for f in load.py backend.py; do sed 's/\r$//' /lab/$f > /w/$f; done
ip link add br0 type bridge; ip link set br0 up
for n in srv good bad; do
  ip netns add $n; ip link add v-$n type veth peer name eth0 netns $n
  ip link set v-$n master br0; ip link set v-$n up; ip -n $n link set eth0 up; ip -n $n link set lo up
done
ip -n srv addr add 10.50.0.80/24 dev eth0; ip -n good addr add 10.50.0.10/24 dev eth0; ip -n bad addr add 10.50.0.66/24 dev eth0
X() { ip netns exec "$@"; }
ngx() { # $1 = limity (tekst), $2 = worker_connections
cat > /tmp/nginx.conf <<EOF
worker_processes 1;
pid /tmp/nginx.pid;
error_log /tmp/nginx-error.log warn;
events { worker_connections $2; }
http {
  access_log /tmp/nginx-access.log;
  limit_req_zone \$binary_remote_addr zone=perip:1m rate=10r/s;
  limit_req_status 429;
  server {
    listen 80 backlog=128;
    location = /health { return 200 "ok\n"; }
    location / { $1 proxy_pass http://127.0.0.1:8080; proxy_read_timeout 10s; }
  }
}
EOF
[ -f /tmp/nginx.pid ] && kill $(cat /tmp/nginx.pid) 2>/dev/null; sleep 1; X srv nginx -c /tmp/nginx.conf; sleep 1; }

# ---------- 1. kolejka półotwartych połączeń: SYN cookies ----------
# Klient bad odrzuca u siebie SYN-ACK, więc jego zwykłe connect() zostają na serwerze w SYN-RECV.
X bad nft -f - <<'EOF'
table inet half {
  chain inp {
    type filter hook input priority 0; policy accept;
    tcp sport 80 tcp flags & (syn|ack) == (syn|ack) drop
  }
}
EOF
X srv sysctl -qw net.ipv4.tcp_max_syn_backlog=128 net.core.somaxconn=128 net.ipv4.tcp_synack_retries=5
for c in 0 1; do
  X srv sysctl -qw net.ipv4.tcp_syncookies=$c
  ngx "" 1024
  X bad python3 /w/load.py half 10.50.0.80 600 30 >/dev/null &
  H=$!; sleep 3
  out SYNRECV_$c "$(X srv ss -Htn state syn-recv | wc -l)"
  out SYN_GOOD_$c "$(X good python3 /w/load.py good http://10.50.0.80/health 20 0.1)"
  out SYN_STAT_$c "$(X srv nstat -az TcpExtSyncookiesSent TcpExtSyncookiesRecv TcpExtTCPReqQFullDrop TcpExtTCPReqQFullDoCookies | tail -n +2)"
  wait $H
done
X bad nft flush ruleset

# ---------- 2. kosztowny endpoint: limit_req na proxy ----------
X srv python3 /w/backend.py >/tmp/backend.log 2>&1 &
sleep 1
ngx "" 1024
out APP_BASE "$(X good python3 /w/load.py good http://10.50.0.80/report 20 0.2)"
for m in OPEN LIMIT; do
  if [ $m = LIMIT ]; then ngx "limit_req zone=perip burst=5 nodelay;" 1024; fi
  X bad python3 /w/load.py hammer http://10.50.0.80/report 60 30 > /tmp/ham.$m &
  H=$!; sleep 3
  out APP_GOOD_$m "$(X good python3 /w/load.py good http://10.50.0.80/report 20 0.2)"
  wait $H; out APP_BAD_$m "$(cat /tmp/ham.$m)"
  sleep 3
done

# ---------- 3. bezczynne połączenia: limit na adres w nftables ----------
ngx "limit_req zone=perip burst=5 nodelay;" 64
for m in OPEN LIMIT; do
  if [ $m = LIMIT ]; then X srv nft -f - <<'EOF'
table inet guard {
  set perip { type ipv4_addr; size 65535; flags dynamic; }
  chain inp {
    type filter hook input priority 0; policy accept;
    tcp dport 80 ct state new add @perip { ip saddr ct count over 20 } counter reject with tcp reset
  }
}
EOF
  fi
  X bad python3 /w/load.py idle 10.50.0.80 150 25 > /tmp/idle.$m &
  H=$!; sleep 2
  out IDLE_EST_$m "$(X srv ss -Htn state established '( sport = :80 )' | wc -l)"
  out IDLE_GOOD_$m "$(X good python3 /w/load.py good http://10.50.0.80/health 20 0.1)"
  wait $H; out IDLE_BAD_$m "$(cat /tmp/idle.$m)"; sleep 1
done
out NGX_ERR "$(grep -m1 -o '[0-9]* worker_connections are not enough' /tmp/nginx-error.log)"
out NFT "$(X srv nft list ruleset | grep counter)"
