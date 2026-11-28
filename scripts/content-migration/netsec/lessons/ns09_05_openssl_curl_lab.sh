#!/bin/sh
# Lab 09/05 — openssl i curl jako narzędzia diagnostyczne (kontener netsec-ns09:2, prawdziwe narzędzia).
# Serwer 10.70.0.1 (namespace główny kontenera), klient w namespace "cli"; netem 40 ms na łączu.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
set -e
ip netns add cli
ip link add veth-s type veth peer name veth-c
ip link set veth-c netns cli
ip addr add 10.70.0.1/24 dev veth-s; ip link set veth-s up
tc qdisc add dev veth-s root netem delay 40ms
C="ip netns exec cli"
$C ip addr add 10.70.0.2/24 dev veth-c; $C ip link set veth-c up; $C ip link set lo up
cd /tmp
# PKI: root → intermediate → liście
cat > ext.cnf <<'EOF'
[ca]
basicConstraints=critical,CA:TRUE
keyUsage=critical,keyCertSign,cRLSign
[leaf]
basicConstraints=CA:FALSE
keyUsage=critical,digitalSignature
extendedKeyUsage=serverAuth
subjectAltName=DNS:api.atlas.test,DNS:www.atlas.test
EOF
k() { openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out $1 2>/dev/null; }
k root.key; k int.key; k leaf.key; k old.key; k self.key
openssl req -x509 -new -key root.key -subj "/CN=Atlas Lab Root" -days 30 -out root.pem -extensions ca -config ext.cnf 2>/dev/null || \
  openssl req -x509 -new -key root.key -subj "/CN=Atlas Lab Root" -days 30 -out root.pem -addext basicConstraints=critical,CA:TRUE -addext keyUsage=critical,keyCertSign,cRLSign
openssl req -new -key int.key -subj "/CN=Atlas Lab Issuing CA" -out int.csr
openssl x509 -req -in int.csr -CA root.pem -CAkey root.key -CAcreateserial -days 20 -extfile ext.cnf -extensions ca -out int.pem 2>/dev/null
openssl req -new -key leaf.key -subj "/CN=api.atlas.test" -out leaf.csr
openssl x509 -req -in leaf.csr -CA int.pem -CAkey int.key -CAcreateserial -days 10 -extfile ext.cnf -extensions leaf -out leaf.pem 2>/dev/null
openssl req -new -key old.key -subj "/CN=api.atlas.test" -out old.csr
openssl x509 -req -in old.csr -CA int.pem -CAkey int.key -CAcreateserial -not_before 20250101000000Z -not_after 20250201000000Z -extfile ext.cnf -extensions leaf -out old.pem 2>/dev/null
openssl req -x509 -new -key self.key -subj "/CN=api.atlas.test" -days 10 -addext subjectAltName=DNS:api.atlas.test -out self.pem
cat leaf.pem int.pem > chain.pem; cat old.pem int.pem > oldchain.pem
cat > srv.py <<'EOF'
import http.server, ssl, threading, sys
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def do_GET(self):
        b = b'{"status":"UP"}'
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b)))
        self.send_header("Server", "atlas-api"); self.end_headers(); self.wfile.write(b)
    def do_HEAD(self):
        self.send_response(200); self.send_header("Content-Length", "15"); self.end_headers()
    def log_message(self, *a): pass
def run(port, cert, key, tls13only=False, plain=False):
    s = http.server.ThreadingHTTPServer(("0.0.0.0", port), H)
    if not plain:
        c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); c.load_cert_chain(cert, key); c.set_alpn_protocols(["http/1.1"])
        if tls13only: c.minimum_version = ssl.TLSVersion.TLSv1_3
        s.socket = c.wrap_socket(s.socket, server_side=True, do_handshake_on_connect=True)
    threading.Thread(target=s.serve_forever, daemon=True).start()
run(8443, "chain.pem", "leaf.key"); run(8444, "oldchain.pem", "old.key"); run(8445, "self.pem", "self.key")
run(8446, "leaf.pem", "leaf.key"); run(8447, "chain.pem", "leaf.key", tls13only=True); run(8080, None, None, plain=True)
threading.Event().wait()
EOF
python3 srv.py & SP=$!
nft add table inet f; nft add chain inet f in '{ type filter hook input priority 0; }'
nft add rule inet f in tcp dport 9999 drop
nft add rule inet f in tcp dport 9998 reject with tcp reset
sleep 2
set +e
S="$C openssl s_client -connect 10.70.0.1"
out sc_ok "$(echo | $S:8443 -servername api.atlas.test -CAfile root.pem -verify_hostname api.atlas.test -showcerts 2>&1)"
out sc_wrongname "$(echo | $S:8443 -servername admin.atlas.test -CAfile root.pem -verify_hostname admin.atlas.test 2>&1 | grep -E 'Verify return code|verify error')"
out sc_expired "$(echo | $S:8444 -servername api.atlas.test -CAfile root.pem 2>&1 | grep -E 'Verify return code|verify error')"
out sc_self "$(echo | $S:8445 -servername api.atlas.test -CAfile root.pem 2>&1 | grep -E 'Verify return code|verify error')"
out sc_nochain "$(echo | $S:8446 -servername api.atlas.test -CAfile root.pem 2>&1 | grep -E 'Verify return code|verify error|depth')"
out sc_tls12 "$(echo | $S:8447 -servername api.atlas.test -CAfile root.pem -tls1_2 2>&1 | grep -iE 'alert|error|Protocol' | head -3)"
out sc_alpn "$(echo | $S:8443 -servername api.atlas.test -CAfile root.pem -alpn h2,http/1.1 2>&1 | grep -E 'ALPN|Protocol  *:|Cipher  *:|^New')"
out x509 "$(openssl x509 -in leaf.pem -noout -subject -issuer -dates -ext subjectAltName,extendedKeyUsage,basicConstraints)"
out verify_ok "$(openssl verify -CAfile root.pem -untrusted int.pem leaf.pem 2>&1)"
out verify_noint "$(openssl verify -CAfile root.pem leaf.pem 2>&1 | head -2)"
out verify_old "$(openssl verify -CAfile root.pem -untrusted int.pem old.pem 2>&1 | head -2)"
R="--resolve api.atlas.test:8443:10.70.0.1 --resolve api.atlas.test:8444:10.70.0.1 --resolve api.atlas.test:8446:10.70.0.1"
W='dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} total=%{time_total} code=%{http_code} ver=%{http_version} ssl_verify=%{ssl_verify_result}'
out curl_w "$($C curl -s -o /dev/null $R --cacert root.pem -w "$W" https://api.atlas.test:8443/health)"
out curl_w_plain "$($C curl -s -o /dev/null -w "$W" http://10.70.0.1:8080/health)"
out curl_v "$($C curl -sv $R --cacert root.pem https://api.atlas.test:8443/health 2>&1 | grep -E '^\* (Connected|SSL connection|ALPN|Server certificate|  subject|  expire|  issuer|  SSL certificate verify)|^> (GET|Host|User-Agent)|^< (HTTP|Server|Content-Type)')"
out curl_expired "$($C curl -sS $R --cacert root.pem https://api.atlas.test:8444/health 2>&1; echo " rc=$?")"
out curl_k "$($C curl -sk $R https://api.atlas.test:8444/health; echo " rc=$?")"
out curl_nochain "$($C curl -sS $R --cacert root.pem https://api.atlas.test:8446/health 2>&1; echo " rc=$?")"
out curl_I "$($C curl -sI http://10.70.0.1:8080/health)"
out nc_open "$($C nc -zv -w 3 10.70.0.1 8080 2>&1)"
out nc_closed "$($C nc -zv -w 3 10.70.0.1 7777 2>&1; echo " rc=$?")"
out nc_reject "$($C nc -zv -w 3 10.70.0.1 9998 2>&1; echo " rc=$?")"
T0=$(date +%s)
out nc_drop "$($C nc -zv -w 3 10.70.0.1 9999 2>&1; echo " rc=$?")"
out nc_drop_s "$(( $(date +%s) - T0 ))"
out curl_closed "$($C curl -sS -o /dev/null http://10.70.0.1:7777/ 2>&1; echo " rc=$?")"
out curl_reject "$($C curl -sS -o /dev/null http://10.70.0.1:9998/ 2>&1; echo " rc=$?")"
out curl_drop "$($C curl -sS -o /dev/null --connect-timeout 2 -w ' %{time_total}' http://10.70.0.1:9999/ 2>&1; echo " rc=$?")"
kill $SP
true
