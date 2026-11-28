#!/bin/sh
# Lab 09/10 (Boss) — maraton diagnozy: sześć kolejnych zepsutych środowisk na prawdziwym jądrze (netsec-ns09:2).
# Topologia: cli (10.1.1.2) — rtr (10.1.1.1 | 10.2.2.1) — srv (10.2.2.2). Każdy etap: objaw → dowód → naprawa → weryfikacja.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
for n in cli rtr srv; do ip netns add $n; ip netns exec $n ip link set lo up; done
ip link add c0 netns cli type veth peer name r0 netns rtr
ip link add r1 netns rtr type veth peer name s0 netns srv
C="ip netns exec cli"; R="ip netns exec rtr"; S="ip netns exec srv"
$C ip addr add 10.1.1.2/24 dev c0; $C ip link set c0 up; $C ip route add default via 10.1.1.1
$R ip addr add 10.1.1.1/24 dev r0; $R ip addr add 10.2.2.1/24 dev r1; $R ip link set r0 up; $R ip link set r1 up
$R sysctl -qw net.ipv4.ip_forward=1
$S ip addr add 10.2.2.2/24 dev s0; $S ip link set s0 up; $S ip route add default via 10.2.2.1
mkdir -p /srv/www && head -c 300000 /dev/urandom > /srv/www/big.bin && echo ok > /srv/www/health
cd /tmp
WEB='import http.server,functools,sys;H=functools.partial(http.server.SimpleHTTPRequestHandler,directory="/srv/www");H.log_message=lambda *a:None;http.server.ThreadingHTTPServer((sys.argv[1],int(sys.argv[2])),H).serve_forever()'
GET="$C curl -sS -o /dev/null -m 4 -w %{http_code}/%{size_download}B/%{time_total}s"
sleep 1

# ---------- Etap 1: usługa słucha tylko na 127.0.0.1 ----------
$S python3 -c "$WEB" 127.0.0.1 8080 & P1=$!
sleep 1
out s1_symptom "$($GET http://10.2.2.2:8080/health 2>&1)"
out s1_evidence "$($S ss -tlnp 'sport = :8080' | tail -n +2)"
kill $P1; sleep 0.5
$S python3 -c "$WEB" 0.0.0.0 8080 & P1=$!
sleep 1
out s1_fixed "$($GET http://10.2.2.2:8080/health 2>&1)"

# ---------- Etap 2: zła brama na serwerze (odpowiedzi nie wracają) ----------
$S ip route replace default via 10.2.2.254
out s2_symptom "$($GET http://10.2.2.2:8080/health 2>&1)"
$S ping -c1 -W1 10.1.1.2 >/dev/null 2>&1
out s2_evidence "$($S ip route get 10.1.1.2; $S ip neigh show 10.2.2.254)"
$S ip route replace default via 10.2.2.1
out s2_fixed "$($GET http://10.2.2.2:8080/health 2>&1)"

# ---------- Etap 3: zapora serwera DROP dla podsieci klienta ----------
$S nft add table inet f
$S nft add chain inet f in '{ type filter hook input priority 0; }'
$S nft add rule inet f in ip saddr 10.1.1.0/24 tcp dport 8080 counter drop
out s3_symptom "$($GET http://10.2.2.2:8080/health 2>&1)"
$S timeout 3 tcpdump -i s0 -nn -c 2 'tcp port 8080 and tcp[tcpflags] == tcp-syn' > /tmp/s3.cap 2>/dev/null &
sleep 0.5; $GET http://10.2.2.2:8080/health >/dev/null 2>&1; sleep 0.5
out s3_evidence "$(cat /tmp/s3.cap; $S nft list chain inet f in | grep counter)"
$S nft flush ruleset
out s3_fixed "$($GET http://10.2.2.2:8080/health 2>&1)"

# ---------- Etap 4: TLS bez certyfikatu pośredniego ----------
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout root.key -out root.pem -days 5 -subj "/CN=Marathon Root" -addext basicConstraints=critical,CA:TRUE -addext keyUsage=critical,keyCertSign 2>/dev/null
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout int.key -out int.csr -subj "/CN=Marathon Issuing" 2>/dev/null
printf 'basicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign\n' > ca.ext
openssl x509 -req -in int.csr -CA root.pem -CAkey root.key -CAcreateserial -days 4 -extfile ca.ext -out int.pem 2>/dev/null
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout leaf.key -out leaf.csr -subj "/CN=api.marathon.test" 2>/dev/null
printf 'subjectAltName=DNS:api.marathon.test\nextendedKeyUsage=serverAuth\n' > leaf.ext
openssl x509 -req -in leaf.csr -CA int.pem -CAkey int.key -CAcreateserial -days 3 -extfile leaf.ext -out leaf.pem 2>/dev/null
cat leaf.pem int.pem > full.pem
TLS='import http.server,ssl,sys,functools;H=functools.partial(http.server.SimpleHTTPRequestHandler,directory="/srv/www");H.log_message=lambda *a:None;s=http.server.ThreadingHTTPServer(("0.0.0.0",8443),H);c=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);c.load_cert_chain(sys.argv[1],"/tmp/leaf.key");s.socket=c.wrap_socket(s.socket,server_side=True);s.serve_forever()'
$S python3 -c "$TLS" /tmp/leaf.pem & P4=$!
sleep 1
RES="--resolve api.marathon.test:8443:10.2.2.2 --cacert /tmp/root.pem"
out s4_symptom "$($GET $RES https://api.marathon.test:8443/health 2>&1)"
out s4_evidence "$(echo | $C openssl s_client -connect 10.2.2.2:8443 -servername api.marathon.test -CAfile /tmp/root.pem 2>&1 | grep -E '^ [0-9] s:|Verify return code')"
kill $P4; sleep 0.5
$S python3 -c "$TLS" /tmp/full.pem & P4=$!
sleep 1
out s4_fixed "$($GET $RES https://api.marathon.test:8443/health 2>&1)"
out s4_fixed_chain "$(echo | $C openssl s_client -connect 10.2.2.2:8443 -servername api.marathon.test -CAfile /tmp/root.pem 2>&1 | grep -E '^ [0-9] s:|Verify return code')"

# ---------- Etap 5: czarna dziura MTU (PMTUD zablokowane) ----------
$R ip link set r0 mtu 1400
$R nft add table inet rf
$R nft add chain inet rf out '{ type filter hook output priority 0; }'
$R nft add rule inet rf out icmp type destination-unreachable counter drop
out s5_symptom_small "$($GET http://10.2.2.2:8080/health 2>&1)"
out s5_symptom_big "$($GET http://10.2.2.2:8080/big.bin 2>&1)"
out s5_evidence "$($S ping -c1 -W1 -M do -s 1372 10.1.1.2 2>&1 | grep -E 'transmitted'; $S ping -c1 -W1 -M do -s 1400 10.1.1.2 2>&1 | grep -E 'transmitted'; $R nft list chain inet rf out | grep counter; $R ip link show r0 | grep -o "mtu [0-9]*")"
$R nft add table inet mss
$R nft add chain inet mss clamp '{ type filter hook forward priority mangle; }'
$R nft add rule inet mss clamp tcp flags syn tcp option maxseg size set 1360 2>&1
out s5_fixed "$($GET http://10.2.2.2:8080/big.bin 2>&1)"
out s5_fix_rule "$($R nft list chain inet mss clamp | grep maxseg)"

# ---------- Etap 6: martwy pierwszy resolver ----------
cat > dns.py <<'EOF'
import socket, struct
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("10.2.2.2", 53))
while True:
    q, a = s.recvfrom(512); i = 12
    while q[i]: i += 1 + q[i]
    e = i + 5
    s.sendto(q[:2] + b"\x81\x80" + q[4:6] + b"\x00\x01\0\0\0\0" + q[12:e] + b"\xc0\x0c\x00\x01\x00\x01" + struct.pack("!IH", 60, 4) + socket.inet_aton("10.2.2.2"), a)
EOF
$S python3 dns.py & P6=$!
mkdir -p /etc/netns/cli && printf 'nameserver 10.2.2.53\nnameserver 10.2.2.2\noptions timeout:2 attempts:1\n' > /etc/netns/cli/resolv.conf
sleep 1
out s6_symptom "$($C curl -sS -o /dev/null -m 10 -w '%{http_code} dns=%{time_namelookup}s total=%{time_total}s' http://api.marathon.test:8080/health 2>&1)"
out s6_evidence "$($C dig +time=1 +tries=1 api.marathon.test @10.2.2.53 2>&1 | grep -E 'timed out|no servers' | head -1; $C dig +short api.marathon.test @10.2.2.2; cat /etc/netns/cli/resolv.conf)"
printf 'nameserver 10.2.2.2\noptions timeout:2 attempts:1\n' > /etc/netns/cli/resolv.conf
out s6_fixed "$($C curl -sS -o /dev/null -m 10 -w '%{http_code} dns=%{time_namelookup}s total=%{time_total}s' http://api.marathon.test:8080/health 2>&1)"
kill $P1 $P4 $P6 2>/dev/null
true
