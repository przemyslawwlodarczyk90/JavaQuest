#!/bin/sh
# Lab 09/06 — „Docker bez Dockera” na prawdziwym jądrze (kontener netsec-ns09:2 jako „host”).
# Dwa namespace'y-kontenery (c1, c2) na mostku br0 (10.88.0.0/24, brama 10.88.0.1), namespace "world"
# jako Internet (198.51.100.0/24 przez uplink), MASQUERADE i DNAT (port forwarding host:8080 → c1:80).
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
set -e
ip link add br0 type bridge
ip addr add 10.88.0.1/24 dev br0
ip link set br0 up
for n in 1 2; do
  ip netns add c$n
  ip link add veth-c$n type veth peer name eth0 netns c$n
  ip link set veth-c$n master br0 up
  ip netns exec c$n ip addr add 10.88.0.1$n/24 dev eth0
  ip netns exec c$n ip link set eth0 up
  ip netns exec c$n ip link set lo up
  ip netns exec c$n ip route add default via 10.88.0.1
done
# „Internet”
ip netns add world
ip link add uplink type veth peer name wan0 netns world
ip addr add 198.51.100.2/24 dev uplink; ip link set uplink up
ip netns exec world ip addr add 198.51.100.1/24 dev wan0
ip netns exec world ip link set wan0 up; ip netns exec world ip link set lo up
W="ip netns exec world"
set +e
out before_fwd "$(ip netns exec c1 ping -c1 -W1 198.51.100.1 2>&1 | tail -2 | head -1)"
out c1_c2 "$(ip netns exec c1 ping -c2 -W1 10.88.0.12 2>&1 | grep -E 'packets transmitted')"
set -e
sysctl -qw net.ipv4.ip_forward=1
out after_fwd_nonat "$(ip netns exec c1 ping -c1 -W1 198.51.100.1 2>&1 | grep -E 'packets transmitted')"
# NAT jak w Dockerze
nft add table ip nat
nft add chain ip nat postrouting '{ type nat hook postrouting priority srcnat; }'
nft add chain ip nat prerouting '{ type nat hook prerouting priority dstnat; }'
nft add rule ip nat postrouting ip saddr 10.88.0.0/24 oifname "uplink" masquerade
nft add rule ip nat prerouting iifname "uplink" tcp dport 8080 dnat to 10.88.0.11:80
# „world” zapisuje adresy źródłowe przychodzących pakietów
$W python3 -c '
import socket
s=socket.socket(); s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1); s.bind(("0.0.0.0",9000)); s.listen(5)
while True:
    c,a=s.accept(); c.sendall(("widze cie jako %s:%d\n"%a).encode()); c.close()' &
ip netns exec c1 python3 -c '
import http.server
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        b=("c1 widzi klienta %s\n"%self.client_address[0]).encode()
        self.send_response(200); self.send_header("Content-Length",str(len(b))); self.end_headers(); self.wfile.write(b)
    def log_message(self,*a): pass
http.server.HTTPServer(("0.0.0.0",80),H).serve_forever()' &
sleep 1
set +e
out after_nat "$(ip netns exec c1 ping -c2 -W1 198.51.100.1 2>&1 | grep -E 'packets transmitted')"
out seen_c1 "$(ip netns exec c1 python3 -c 'import socket;c=socket.create_connection(("198.51.100.1",9000),2);print(c.recv(100).decode().strip())')"
out seen_c2 "$(ip netns exec c2 python3 -c 'import socket;c=socket.create_connection(("198.51.100.1",9000),2);print(c.recv(100).decode().strip())')"
out dnat "$($W curl -s -m 3 http://198.51.100.2:8080/)"
out dnat_local "$(curl -s -m 3 http://10.88.0.11:80/)"
out fdb "$(bridge fdb show br br0 | grep -v permanent)"
out brlinks "$(bridge -j link show)"
out c1_route "$(ip netns exec c1 ip -j route)"
out host_route "$(ip -j route)"
out nft "$(nft list table ip nat)"
out c1_addr "$(ip netns exec c1 ip -br addr)"
out c1_links "$(ip netns exec c1 ip -br link)"
out host_links "$(ip -br link)"
out netns "$(ip netns list)"
out veth_peer "$(ip -d -j link show veth-c1)"
out conntrack "$(cat /proc/net/nf_conntrack 2>/dev/null | grep -E 'dport=(9000|8080)' | head -3)"
out isolation "$(ip netns exec c1 ss -tln)"
true
