#!/bin/sh
# Lab 09/09 — środowisko z ośmioma celami (jeden zdrowy, siedem zepsutych na różnych warstwach) i sonda warstwowa.
# Serwer 10.60.1.1: DNS (Python, UDP 53), HTTPS 8443 (aplikacja), 8444 (certyfikat dla innej nazwy),
# 8001 (nic nie słucha), 8002 (nftables DROP). Klient: namespace "cli" z /etc/netns/cli/resolv.conf.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
set -e
ip netns add cli
ip link add veth-s type veth peer name veth-c
ip link set veth-c netns cli
ip addr add 10.60.1.1/24 dev veth-s; ip link set veth-s up
tc qdisc add dev veth-s root netem delay 10ms
ip netns exec cli ip addr add 10.60.1.2/24 dev veth-c
ip netns exec cli ip link set veth-c up; ip netns exec cli ip link set lo up
mkdir -p /etc/netns/cli && echo "nameserver 10.60.1.1" > /etc/netns/cli/resolv.conf
cd /tmp
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout ca.key -out ca.pem -days 5 -subj "/CN=Lab CA" \
  -addext basicConstraints=critical,CA:TRUE -addext keyUsage=critical,keyCertSign 2>/dev/null
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout srv.key -out srv.csr -subj "/CN=ok.atlas.test" 2>/dev/null
printf 'subjectAltName=DNS:ok.atlas.test\nextendedKeyUsage=serverAuth\n' > ext
openssl x509 -req -in srv.csr -CA ca.pem -CAkey ca.key -CAcreateserial -days 3 -extfile ext -out srv.pem 2>/dev/null
cat > dns.py <<'EOF'
import socket, struct
Z = {"ok.atlas.test": "10.60.1.1", "wrong.atlas.test": "10.60.1.1", "db.atlas.test": "10.60.1.1"}
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("10.60.1.1", 53))
while True:
    q, a = s.recvfrom(512); i = 12; lab = []
    while q[i]:
        lab.append(q[i+1:i+1+q[i]].decode()); i += 1 + q[i]
    name, qt = ".".join(lab).lower(), struct.unpack("!H", q[i+1:i+3])[0]; end = i + 5
    if name in Z and qt == 1:
        s.sendto(q[:2] + b"\x81\x80" + q[4:6] + b"\x00\x01\0\0\0\0" + q[12:end] + b"\xc0\x0c\x00\x01\x00\x01" + struct.pack("!IH", 30, 4) + socket.inet_aton(Z[name]), a)
    elif name in Z:
        s.sendto(q[:2] + b"\x81\x80" + q[4:6] + b"\0\0\0\0\0\0" + q[12:end], a)
    else:
        s.sendto(q[:2] + b"\x81\x83" + q[4:6] + b"\0\0\0\0\0\0" + q[12:end], a)
EOF
cat > app.py <<'EOF'
import http.server, ssl, threading, time, json
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def send(self, code, obj, extra=()):
        b = json.dumps(obj).encode(); self.send_response(code)
        for k, v in extra: self.send_header(k, v)
        self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path == "/health": self.send(200, {"status": "UP"})
        elif self.path == "/slow": time.sleep(1.5); self.send(200, {"status": "UP"})
        elif self.path == "/hang": time.sleep(10); self.send(200, {})
        elif self.path == "/orders": self.send(500, {"error": "org.postgresql.util.PSQLException: Connection to db.atlas.test:5432 refused"})
        elif self.path == "/maint": self.send(503, {"error": "maintenance"}, [("Retry-After", "120")])
        else: self.send(404, {"error": "not found"})
    def log_message(self, *a): pass
def run(port, cert, key):
    s = http.server.ThreadingHTTPServer(("10.60.1.1", port), H)
    c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); c.load_cert_chain(cert, key)
    s.socket = c.wrap_socket(s.socket, server_side=True)
    threading.Thread(target=s.serve_forever, daemon=True).start()
run(8443, "srv.pem", "srv.key"); run(8444, "srv.pem", "srv.key")
threading.Event().wait()
EOF
python3 dns.py & python3 app.py &
nft add table inet f; nft add chain inet f in '{ type filter hook input priority 0; }'; nft add rule inet f in tcp dport 8002 drop
sleep 2
set +e
P="ip netns exec cli python3 /lab/ns09_09_probe.py --cafile /tmp/ca.pem"
out probe "$($P https://ok.atlas.test:8443/health https://missing.atlas.test:8443/health https://ok.atlas.test:8001/ https://ok.atlas.test:8002/ https://wrong.atlas.test:8444/health https://ok.atlas.test:8443/slow https://ok.atlas.test:8443/orders https://ok.atlas.test:8443/maint https://ok.atlas.test:8443/hang)"
out dig_missing "$(ip netns exec cli dig +short +time=2 missing.atlas.test @10.60.1.1; ip netns exec cli dig +noall +comments +time=2 missing.atlas.test @10.60.1.1 | grep status)"
out db_check "$(ip netns exec cli nc -zv -w 2 10.60.1.1 5432 2>&1; echo rc=$?)"
true
