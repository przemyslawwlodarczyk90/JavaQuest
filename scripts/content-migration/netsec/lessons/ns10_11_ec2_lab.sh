#!/bin/sh
# Lab 10/11 — diagnoza aplikacji na „EC2” (symulator na prawdziwym jądrze, kontener netsec-ns09:2).
# inet (klient 203.0.113.50) — igw (EIP 198.51.100.40 ↔ 10.0.1.40) — vpc (router, SG na ENI) — ec2 (10.0.1.40)
# Pięć nałożonych przyczyn braku dostępu do http://shop.lab.test:8080: DNS ze starym EIP, brak trasy do IGW w
# tablicy podsieci, SG bez 8080, zapora systemu (nftables w instancji), aplikacja na 127.0.0.1. Naprawiane po kolei.
# Dodatkowo IMDS (169.254.169.254) z IMDSv2: token PUT, hop limit = TTL odpowiedzi 1, kontener za mostem w instancji.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { _n=$1; shift; ip netns exec $_n "$@"; }
for n in inet igw vpc ec2 ctr; do ip netns add $n; X $n ip link set lo up; done
ip link add i0 netns inet type veth peer name g0 netns igw
ip link add g1 netns igw type veth peer name v0 netns vpc
ip link add v1 netns vpc type veth peer name e0 netns ec2
X inet ip addr add 203.0.113.50/24 dev i0; X inet ip link set i0 up; X inet ip route add 198.51.100.0/24 via 203.0.113.1
X igw ip addr add 203.0.113.1/24 dev g0; X igw ip addr add 10.255.0.2/30 dev g1; X igw ip link set g0 up; X igw ip link set g1 up
X igw ip route add 10.0.0.0/16 via 10.255.0.1
X vpc ip addr add 10.255.0.1/30 dev v0; X vpc ip addr add 10.0.1.1/24 dev v1; X vpc ip link set v0 up; X vpc ip link set v1 up
X ec2 ip addr add 10.0.1.40/24 dev e0; X ec2 ip link set e0 up; X ec2 ip route add default via 10.0.1.1
for n in igw vpc ec2; do X $n sysctl -qw net.ipv4.ip_forward=1; done
cat > /tmp/igw.nft <<'EOF'
table ip igw {
  chain prenat {
    type nat hook prerouting priority dstnat;
    ip daddr 198.51.100.40 dnat to 10.0.1.40
  }
  chain postnat {
    type nat hook postrouting priority srcnat;
    ip saddr 10.0.1.40 oifname "g0" snat to 198.51.100.40
  }
}
EOF
X igw nft -f /tmp/igw.nft
# SG na ENI (router VPC, interfejs v1): stanowa, tylko 22 z sieci administracyjnej
cat > /tmp/sg.nft <<'EOF'
table inet sg {
  chain toeni {
    type filter hook forward priority filter; policy accept;
    oifname "v1" ct state established,related accept
    oifname "v1" ip saddr 192.0.2.0/24 tcp dport 22 accept comment "sg-web: 22 z sieci admin"
    oifname "v1" counter drop comment "sg-web: domyslnie odrzuc"
  }
}
EOF
X vpc nft -f /tmp/sg.nft
# tablica podsieci bez trasy do IGW (błąd 2): router VPC bez trasy domyślnej
# zapora systemu instancji (błąd 4)
cat > /tmp/host.nft <<'EOF'
table inet host {
  chain input {
    type filter hook input priority filter; policy accept;
    tcp dport 8080 counter drop comment "firewalld/ufw: 8080 zablokowany"
  }
}
EOF
X ec2 nft -f /tmp/host.nft
# aplikacja (błąd 5) na 127.0.0.1
APP='import http.server,sys
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        b=b"shop OK";self.send_response(200);self.send_header("Content-Length","7");self.end_headers();self.wfile.write(b)
    def log_message(self,*a): pass
http.server.HTTPServer((sys.argv[1],8080),H).serve_forever()'
X ec2 python3 -c "$APP" 127.0.0.1 & APPPID=$!
# DNS „Route 53” w inet: rekord ze starym EIP (błąd 1)
echo "198.51.100.99 shop.lab.test" > /tmp/hosts.old; echo "198.51.100.40 shop.lab.test" > /tmp/hosts.new
GET='import socket,sys
host=open(sys.argv[1]).read().split()[0]
try:
 s=socket.create_connection((host,8080),2);s.sendall(b"GET / HTTP/1.0\r\n\r\n");print(host,"->",s.recv(100).split(b"\r\n")[0].decode())
except Exception as e: print(host,"-> FAIL",type(e).__name__)'
sleep 1
probe() { X inet python3 -c "$GET" $1; }
out step0 "$(probe /tmp/hosts.old)"
out ev1 "rekord DNS: $(cat /tmp/hosts.old); EIP instancji: 198.51.100.40"
out step1 "$(probe /tmp/hosts.new)"
out ev2 "$(X vpc ip route; echo ---; X vpc ip route get 203.0.113.50 from 10.0.1.40 iif v1 2>&1)"
X vpc ip route add default via 10.255.0.2
out step2 "$(probe /tmp/hosts.new)"
out ev3 "$(X vpc nft list chain inet sg toeni | grep -E 'counter|tcp dport')"
X vpc nft insert rule inet sg toeni position 0 oifname "v1" tcp dport 8080 accept comment '"sg-web: 8080 z ALB/Internetu"' 2>/dev/null || \
  X vpc nft add rule inet sg toeni oifname "v1" tcp dport 8080 accept
X vpc nft flush chain inet sg toeni
X vpc nft add rule inet sg toeni oifname "v1" ct state established,related accept
X vpc nft add rule inet sg toeni oifname "v1" tcp dport 8080 accept comment '"sg-web: 8080"'
X vpc nft add rule inet sg toeni oifname "v1" ip saddr 192.0.2.0/24 tcp dport 22 accept
X vpc nft add rule inet sg toeni oifname "v1" counter drop
out step3 "$(probe /tmp/hosts.new)"
out ev4 "$(X ec2 nft list chain inet host input | grep counter)"
X ec2 nft delete table inet host
out step4 "$(probe /tmp/hosts.new)"
out ev5 "$(X ec2 ss -tlnp 'sport = :8080' | tail -n +2)"
kill $(ip netns pids ec2) 2>/dev/null; sleep 0.5
X ec2 python3 -c "$APP" 0.0.0.0 & sleep 1
out step5 "$(probe /tmp/hosts.new)"
out ev5_fixed "$(X ec2 ss -tlnp 'sport = :8080' | tail -n +2)"
# ---------- IMDSv2 ----------
X vpc ip addr add 169.254.169.254/32 dev lo; X ec2 ip route add 169.254.169.254/32 dev e0   # IMDS „na hiperwizorze” (sąsiedni węzeł)
cat > /tmp/imds.py <<'EOF'
import http.server, secrets, socket, time
TOK = {}
class S(http.server.ThreadingHTTPServer):
    def server_bind(self):
        self.socket.setsockopt(socket.IPPROTO_IP, socket.IP_TTL, 1)   # hop limit 1
        import socketserver; socketserver.TCPServer.server_bind(self)   # bez getfqdn (brak DNS w namespace)
        self.server_name, self.server_port = "imds", 80
class H(http.server.BaseHTTPRequestHandler):
    def send(self, code, body):
        b = body.encode(); self.send_response(code); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_PUT(self):
        if self.path == "/latest/api/token" and self.headers.get("X-aws-ec2-metadata-token-ttl-seconds"):
            t = secrets.token_urlsafe(24); TOK[t] = time.time() + int(self.headers["X-aws-ec2-metadata-token-ttl-seconds"]); self.send(200, t)
        else:
            self.send(400, "missing ttl header")
    def do_GET(self):
        t = self.headers.get("X-aws-ec2-metadata-token")
        if not t or TOK.get(t, 0) < time.time():
            return self.send(401, "Unauthorized")
        data = {"/latest/meta-data/instance-id": "i-0abc123def4567890", "/latest/meta-data/local-ipv4": "10.0.1.40",
                "/latest/meta-data/public-ipv4": "198.51.100.40", "/latest/meta-data/iam/security-credentials/": "shop-web-role"}
        self.send(200 if self.path in data else 404, data.get(self.path, "Not Found"))
    def log_message(self, *a): pass
S(("169.254.169.254", 80), H).serve_forever()
EOF
X vpc python3 /tmp/imds.py 2>/tmp/imds.err & sleep 1
C="curl -s -m 3"
out imds_v1 "$(X ec2 $C -w ' [%{http_code}]' http://169.254.169.254/latest/meta-data/instance-id)"
TOKEN=$(X ec2 $C -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 300' http://169.254.169.254/latest/api/token)
out imds_token_len "${#TOKEN}"
out imds_v2 "$(X ec2 $C -H "X-aws-ec2-metadata-token: $TOKEN" -w ' [%{http_code}]' http://169.254.169.254/latest/meta-data/instance-id)"
out imds_role "$(X ec2 $C -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/iam/security-credentials/)"
# kontener za mostem w instancji (dodatkowy skok): odpowiedź z TTL=1 ginie przy przekazaniu przez instancję
ip link add c0 netns ctr type veth peer name d0 netns ec2
X ec2 ip addr add 172.17.0.1/24 dev d0; X ec2 ip link set d0 up
X ctr ip addr add 172.17.0.2/24 dev c0; X ctr ip link set c0 up; X ctr ip route add default via 172.17.0.1
X ec2 nft add table ip ctrnat; X ec2 nft add chain ip ctrnat postnat '{ type nat hook postrouting priority srcnat; }'
X ec2 nft add rule ip ctrnat postnat ip saddr 172.17.0.0/24 masquerade
X ec2 sysctl -qw net.ipv4.ip_forward=1
out imds_ctr "$(X ctr $C -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 300' -w ' [%{http_code}]' http://169.254.169.254/latest/api/token 2>&1; echo " rc=$?")"
out imds_ctr_ttl "$(X ec2 nstat -az IpInHdrErrors 2>/dev/null | tail -1; X ec2 timeout 4 tcpdump -i e0 -nn -v -c 1 'src host 169.254.169.254' 2>/dev/null & sleep 0.5; X ctr curl -s -m 2 -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 300' http://169.254.169.254/latest/api/token >/dev/null; sleep 2)"
# hop limit 2 (zalecane dla kontenerów na EC2)
sed -i 's/socket.IP_TTL, 1)/socket.IP_TTL, 2)/' /tmp/imds.py
kill $(ip netns pids vpc) 2>/dev/null; sleep 1; X vpc python3 /tmp/imds.py 2>/tmp/imds2.err & sleep 2
out imds_ctr_hop2 "$(X ctr $C -X PUT -H 'X-aws-ec2-metadata-token-ttl-seconds: 300' -w ' [%{http_code}]' http://169.254.169.254/latest/api/token 2>&1)"
true
