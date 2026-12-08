# Lab 21/04: Suricata jako most inline (AF_PACKET) między cli i srv. Akcja alert = IDS (przepuszcza wszystko), drop = IPS.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apk add -q iproute2 suricata python3 coreutils tcpdump curl openssl ethtool >/dev/null 2>&1
for f in srv.py rules.txt; do sed 's/\r$//' /lab/$f > /$f; done
for n in cli ips srv; do ip netns add $n; ip -n $n link set lo up; done
ip link add c0 netns cli type veth peer name s0 netns ips; ip link add v0 netns srv type veth peer name s1 netns ips
for x in "cli c0" "srv v0" "ips s0" "ips s1"; do set -- $x; ip -n $1 link set $2 up; ip netns exec $1 ethtool -K $2 tx off rx off gso off gro off tso off >/dev/null 2>&1; done
ip -n cli addr add 10.4.0.10/24 dev c0; ip -n srv addr add 10.4.0.80/24 dev v0
X() { ip netns exec "$@"; }
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 5 -subj /CN=app.lab -addext subjectAltName=DNS:app.lab -keyout /k.pem -out /c.pem 2>/dev/null
ip netns exec srv python3 /srv.py /c.pem /k.pem &
start() { # $1 = tryb kopiowania, $2 = akcja, $3 = numery reguł (regex)
  sed -n "s/^ACT /$2 /p" /rules.txt | grep -E "sid:210000$3;" > /active.rules
  cat > /s.yaml <<EOF
%YAML 1.1
---
vars: { address-groups: { HOME_NET: "any", EXTERNAL_NET: "any" } }
default-log-dir: /log
outputs: [ { eve-log: { enabled: yes, filename: eve.json, types: [ alert, http, tls ] } } ]
app-layer: { protocols: { http: { enabled: yes }, tls: { enabled: yes, detection-ports: { dp: 443 } } } }
stream: { inline: $([ $1 = ips ] && echo yes || echo no), checksum-validation: no }
af-packet:
  - { interface: s0, cluster-id: 98, cluster-type: cluster_flow, defrag: no, use-mmap: yes, tpacket-v3: no, threads: 1, copy-mode: $1, copy-iface: s1 }
  - { interface: s1, cluster-id: 97, cluster-type: cluster_flow, defrag: no, use-mmap: yes, tpacket-v3: no, threads: 1, copy-mode: $1, copy-iface: s0 }
EOF
  rm -rf /log; mkdir -p /log
  ip netns exec ips suricata -c /s.yaml -S /active.rules --af-packet -l /log > /log/out 2>&1 & SP=$!
  for i in $(seq 40); do X cli curl -s -m 1 http://10.4.0.80/ready >/dev/null && break; sleep 0.5; done; }
stop() { kill $SP; wait $SP 2>/dev/null; }
G() { X cli curl -s -m 2 -o /tmp/b -w '%{http_code}' --path-as-is "$@" >/tmp/c 2>/dev/null; C=$(cat /tmp/c); grep -q root:x /tmp/b 2>/dev/null && C="$C+passwd"; rm -f /tmp/b; echo $C; }
B=http://10.4.0.80
tests() {
  for t in "jawny|$B/static/../../etc/passwd" "zakodowany|$B/static/%2e%2e/%2e%2e/%65tc/passwd" "tls|https://app.lab/static/../../etc/passwd" "artykul|$B/blog?q=/etc/passwd" "strona|$B/index.html"; do
    echo "$(date +%s.%N | cut -c1-14) ${t%%|*} $(G -k --resolve app.lab:443:10.4.0.80 "${t#*|}")"; sleep 0.4; done; sleep 2; }
eve() { python3 - "$1" <<'EOF'
import json,sys
from datetime import datetime
t=[l.split() for l in sys.argv[1].splitlines()]
r={x[1]:{"wynik":x[2],"sid":[]} for x in t}
for l in open('/log/eve.json'):
    e=json.loads(l)
    if e['event_type']=='alert':
        ts=datetime.strptime(e['timestamp'],'%Y-%m-%dT%H:%M:%S.%f%z').timestamp()
        n=[x[1] for x in t if float(x[0])<=ts][-1]
        sid=e['alert']['signature_id']-2100000
        if sid not in r[n]["sid"]: r[n]["sid"].append(sid)
print(json.dumps(r))
EOF
}
start ips alert '[123]'
X srv tcpdump -i v0 -U -s 0 -w /tmp/t.pcap tcp 2>/dev/null & sleep 1
T="$(tests)"; out IDS "$(eve "$T")"; out TLS_EVE "$(grep -m1 '"event_type":"tls"' /log/eve.json)"
out PCAP "$(base64 -w0 /tmp/t.pcap)"
out OUT "$(tail -5 /log/out)"
stop
start ips drop 1; T="$(tests)"; out IPS1 "$(eve "$T")"; stop
start ips drop '[23]'; T="$(tests)"; out IPS2 "$(eve "$T")"
kill -9 $SP; pkill -9 -f s.yaml; sleep 1; out FAIL "$(G $B/index.html)"
out VER "$(suricata -V)"; out END ok
