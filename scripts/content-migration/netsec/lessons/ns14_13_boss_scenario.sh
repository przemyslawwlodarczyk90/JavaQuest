#!/bin/sh
# Boss 14/13: dyżur operacyjny. Oddział: LAN 10.1.0.0/24 (mon 10.1.0.20, cli 10.1.0.10), bramy r1/r2 (VRRP: LAN VIP 10.1.0.1,
# WAN VIP 10.9.0.1), łącze WAN 20 Mb/s (+10 ms) do routera centrali core (10.9.0.254 | 10.2.0.1), serwer srv 10.2.0.10
# (HTTP 80, usługa TCP 8443). Monitoring: Prometheus + blackbox + Alertmanager → webhook. Trzy incydenty wstrzykiwane po kolei.
# Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
printf '#!/bin/sh\nexit 101\n' > /usr/sbin/policy-rc.d; chmod +x /usr/sbin/policy-rc.d
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends prometheus prometheus-blackbox-exporter prometheus-alertmanager keepalived \
  iproute2 iputils-ping traceroute iperf3 nftables python3 curl procps ethtool diffutils tcpdump >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
now() { date +%s.%N | cut -c1-14; }
set +e
for n in lan wan mon cli r1 r2 core srv; do ip netns add $n; X $n ip link set lo up; done
X lan ip link add br0 type bridge; X lan ip link set br0 up; X wan ip link add br0 type bridge; X wan ip link set br0 up
plug() { ip link add $2 type veth peer name $3; ip link set $2 netns $1; ip link set $3 netns $4; X $4 ip link set $3 master br0; X $4 ip link set $3 up; X $1 ip link set $2 up; X $1 ethtool -K $2 tso off gso off gro off >/dev/null 2>&1; }
plug mon m0 pm lan; plug cli c0 pc lan; plug r1 r1l p1l lan; plug r2 r2l p2l lan
plug r1 r1w p1w wan; plug r2 r2w p2w wan; plug core k0 pk wan
ip link add k1 type veth peer name s0; ip link set k1 netns core; ip link set s0 netns srv; X core ip link set k1 up; X srv ip link set s0 up
X mon ip addr add 10.1.0.20/24 dev m0; X cli ip addr add 10.1.0.10/24 dev c0
X r1 ip addr add 10.1.0.2/24 dev r1l; X r1 ip addr add 10.9.0.2/24 dev r1w; X r2 ip addr add 10.1.0.3/24 dev r2l; X r2 ip addr add 10.9.0.3/24 dev r2w
X core ip addr add 10.9.0.254/24 dev k0; X core ip addr add 10.2.0.1/24 dev k1; X srv ip addr add 10.2.0.10/24 dev s0
for r in r1 r2; do X $r sysctl -qw net.ipv4.ip_forward=1; X $r ip route add 10.2.0.0/24 via 10.9.0.254; done
X core sysctl -qw net.ipv4.ip_forward=1; X core ip route add 10.1.0.0/24 via 10.9.0.1
X mon ip route add default via 10.1.0.1; X cli ip route add default via 10.1.0.1; X srv ip route add default via 10.2.0.1
# WAN: 20 Mb/s, kolejka FIFO 1000 pakietów (stan „jak zastaliśmy”), +10 ms w core
for r in r1 r2; do X $r tc qdisc add dev ${r}w root handle 1: htb default 1; X $r tc class add dev ${r}w parent 1: classid 1:1 htb rate 20mbit; X $r tc qdisc add dev ${r}w parent 1:1 handle 10: pfifo limit 1000; done
X core tc qdisc add dev k0 root netem delay 10ms
# serwer: HTTP 80, usługa 8443, iperf3
X srv sh -c 'cd /tmp && echo ok > index.html && python3 -m http.server 80 --bind 10.2.0.10 >/dev/null 2>&1 &'
X srv sh -c 'python3 -m http.server 8443 --bind 10.2.0.10 >/dev/null 2>&1 &'
X srv iperf3 -s -D
# core: zapora z „złotym wzorcem” reguł
cat > /tmp/core-golden.nft <<'EOF'
table inet edge {
	chain filt {
		type filter hook forward priority 0; policy accept;
		ip saddr 10.1.0.0/24 tcp dport 8444 counter drop comment "kamery: zablokowany stary port VMS"
	}
}
EOF
X core nft -f /tmp/core-golden.nft

# VRRP: konfiguracja „jak zastaliśmy” — dwie niezależne instancje, bez grupy synchronizacji
kconf() {  # router prio sync (yes = grupa synchronizacji i nopreempt)
  if [ "$3" = yes ]; then NP=' nopreempt\n'; else NP=''; fi
  { printf 'global_defs {\n router_id %s\n}\n' $1
    [ "$3" = yes ] && printf 'vrrp_sync_group G {\n group {\n  LAN\n  WAN\n }\n}\n'
    printf "vrrp_instance LAN {\n state BACKUP\n interface %sl\n virtual_router_id 10\n priority %s\n advert_int 1\n$NP virtual_ipaddress {\n  10.1.0.1/24\n }\n}\n" $1 $2
    printf "vrrp_instance WAN {\n state BACKUP\n interface %sw\n virtual_router_id 20\n priority %s\n advert_int 1\n$NP virtual_ipaddress {\n  10.9.0.1/24\n }\n}\n" $1 $2; } > /tmp/$1.conf; }
kstart() { X $1 keepalived -n -P -l -f /tmp/$1.conf -p /tmp/$1.pid -r /tmp/$1-v.pid >/tmp/$1.klog 2>&1 & }
kconf r1 150 no; kconf r2 100 no; kstart r1; sleep 1; kstart r2
cp /tmp/r1.conf /tmp/r1.conf.przed

# monitoring w przestrzeni mon
mkdir -p /mon/data /mon/am
cat > /mon/bb.yml <<'EOF'
modules:
  icmp: {prober: icmp, timeout: 1s, icmp: {preferred_ip_protocol: ip4}}
  http_2xx: {prober: http, timeout: 1500ms, http: {preferred_ip_protocol: ip4}}
  tcp_connect: {prober: tcp, timeout: 1500ms, tcp: {preferred_ip_protocol: ip4}}
EOF
cat > /mon/rules.yml <<'EOF'
groups:
- name: oddzial
  interval: 2s
  rules:
  - alert: ServiceDown
    expr: probe_success{job="http"} == 0
    for: 6s
    labels: {severity: critical}
    annotations: {summary: "HTTP {{ $labels.instance }} nie odpowiada z oddziału"}
  - alert: PortDown
    expr: probe_success{job="tcp"} == 0
    for: 6s
    labels: {severity: critical}
    annotations: {summary: "Usługa {{ $labels.instance }} niedostępna"}
  - alert: LatencyHigh
    expr: avg_over_time(probe_icmp_duration_seconds{job="icmp",phase="rtt"}[20s]) > 0.08 and on() probe_success{job="icmp"} == 1
    for: 10s
    labels: {severity: warning}
    annotations: {summary: "RTT do centrali {{ $value | humanizeDuration }}"}
EOF
cat > /mon/prom.yml <<'EOF'
global: {scrape_interval: 2s, scrape_timeout: 1800ms, evaluation_interval: 2s}
rule_files: [/mon/rules.yml]
alerting: {alertmanagers: [{static_configs: [{targets: ['127.0.0.1:9093']}]}]}
scrape_configs:
- job_name: icmp
  metrics_path: /probe
  params: {module: [icmp]}
  static_configs: [{targets: ['10.2.0.10']}]
  relabel_configs: &bb
  - {source_labels: [__address__], target_label: __param_target}
  - {source_labels: [__param_target], target_label: instance}
  - {target_label: __address__, replacement: '127.0.0.1:9115'}
- job_name: http
  metrics_path: /probe
  params: {module: [http_2xx]}
  static_configs: [{targets: ['http://10.2.0.10/']}]
  relabel_configs: *bb
- job_name: tcp
  metrics_path: /probe
  params: {module: [tcp_connect]}
  static_configs: [{targets: ['10.2.0.10:8443']}]
  relabel_configs: *bb
EOF
cat > /mon/am.yml <<'EOF'
route: {receiver: hook, group_by: [alertname], group_wait: 1s, group_interval: 2s, repeat_interval: 1h}
receivers: [{name: hook, webhook_configs: [{url: 'http://127.0.0.1:5001/', send_resolved: true}]}]
inhibit_rules: [{source_matchers: [alertname="ServiceDown"], target_matchers: [severity="warning"]}]
EOF
cat > /mon/hook.py <<'PYEOF'
import http.server, json, time
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        with open("/mon/hook.log", "a") as f:
            for a in d["alerts"]:
                f.write(json.dumps({"t": round(time.time(), 1), "status": a["status"], "alert": a["labels"]["alertname"], "severity": a["labels"].get("severity"), "summary": a["annotations"].get("summary")}, ensure_ascii=False) + "\n")
        self.send_response(200); self.end_headers()
    def log_message(self, *a): pass
http.server.HTTPServer(("127.0.0.1", 5001), H).serve_forever()
PYEOF
X mon sh -c 'python3 /mon/hook.py &'
X mon sh -c 'prometheus-blackbox-exporter --config.file=/mon/bb.yml --web.listen-address=127.0.0.1:9115 >/dev/null 2>&1 &'
X mon sh -c 'prometheus-alertmanager --config.file=/mon/am.yml --storage.path=/mon/am --web.listen-address=127.0.0.1:9093 --cluster.listen-address= >/dev/null 2>&1 &'
X mon sh -c 'prometheus --config.file=/mon/prom.yml --storage.tsdb.path=/mon/data --web.listen-address=127.0.0.1:9090 >/dev/null 2>&1 &'
for i in $(seq 60); do X mon curl -sf http://127.0.0.1:9090/-/ready >/dev/null 2>&1 && break; sleep 1; done
sleep 20
T0=$(now)
out BASE "$(X mon ping -c 5 -i 0.2 -q 10.2.0.10 | tail -n 1); http=$(X mon curl -s -o /dev/null -w '%{http_code}' http://10.2.0.10/) vip_lan_r1=$(X r1 ip -4 -br addr show r1l | grep -c 10.1.0.1/) vip_wan_r1=$(X r1 ip -4 -br addr show r1w | grep -c 10.9.0.1/)"

mark() { MARK=$(cat /mon/hook.log 2>/dev/null | wc -l); }
waitalert() { for i in $(seq 120); do tail -n +$((MARK + 1)) /mon/hook.log 2>/dev/null | grep -q "\"status\": \"$2\", \"alert\": \"$1\"" && break; sleep 1; done; }

# ---------------- INC1: awaria łącza WAN r1 (kabel do operatora)
mark; I1=$(now); X r1 ip link set r1w down
waitalert ServiceDown firing; A1=$(now)
out INC1_DIAG "$(echo '$ ping bramy (VIP)'; X mon ping -c 2 -W 1 -i 0.3 10.1.0.1 | grep -E 'received'
echo '$ traceroute do serwera'; X mon traceroute -n -w 1 -q 1 -m 3 10.2.0.10 2>&1 | tail -n 3
echo '$ r1: interfejsy'; X r1 ip -br addr
echo '$ r1: trasy'; X r1 ip route
echo '$ r2: interfejsy'; X r2 ip -br addr | grep -v lo
echo '$ r1 keepalived.conf'; grep -E 'vrrp_|interface' /tmp/r1.conf | tr '\n' ' ')"
F1=$(now)
kconf r1 150 yes; kconf r2 100 yes
pkill keepalived; sleep 1; for r in r1 r2; do X $r ip addr del 10.1.0.1/24 dev ${r}l 2>/dev/null; X $r ip addr del 10.9.0.1/24 dev ${r}w 2>/dev/null; done
kstart r1; kstart r2
out INC1_CHANGE "$(diff -u /tmp/r1.conf.przed /tmp/r1.conf | tail -n +3)"
waitalert ServiceDown resolved; R1=$(now)
out INC1_AFTER "$(X r2 ip -br addr | grep -E 'r2l|r2w'; X mon curl -s -o /dev/null -w 'http=%{http_code}' http://10.2.0.10/)"
X r1 ip link set r1w up; X r1 ip route replace 10.2.0.0/24 via 10.9.0.254; sleep 8
out INC1_RESTORE "$(X r1 ip -br addr | grep -E 'r1l|r1w')"
out INC1_TIMES "$I1 $A1 $F1 $R1"

sleep 10
# ---------------- INC2: przeciążenie łącza WAN (kopia zapasowa z oddziału, 4 strumienie)
mark; I2=$(now)
X cli iperf3 -c 10.2.0.10 -t 70 -P 4 >/dev/null 2>&1 &
BK=$!
waitalert LatencyHigh firing; A2=$(now)
M=$(X r1 ip -br addr show r1l | grep -c 10.1.0.1/); [ "$M" = 1 ] && GW=r1 || GW=r2
out INC2_DIAG "$(echo "aktywna brama: $GW"; echo '$ ping do serwera w trakcie'; X mon ping -c 10 -i 0.2 -q 10.2.0.10 | tail -n 1
echo "\$ tc -s qdisc ($GW WAN)"; X $GW tc -s qdisc show dev ${GW}w | grep -A2 pfifo | head -n 3
echo "\$ tc -s class ($GW WAN)"; X $GW tc -s class show dev ${GW}w | grep -E 'class htb|rate [0-9]' | head -n 2
echo '$ przechwyt 2 s: najwięksi nadawcy przez bramę'; X $GW timeout 2 tcpdump -nn -q -i ${GW}l 2>/dev/null | awk '{print $3}' | cut -d. -f1-4 | sort | uniq -c | sort -rn | head -n 2)"
F2=$(now)
E1=$(X $GW tc qdisc replace dev ${GW}w parent 1:1 handle 10: fq_codel 2>&1); Q1=$(X $GW tc qdisc show dev ${GW}w | grep -oE 'qdisc (pfifo|fq_codel) 10:')
sleep 3; P1=$(X mon ping -c 10 -i 0.2 -q 10.2.0.10 | tail -n 1)
out INC2_FIRSTTRY "$ tc qdisc replace dev ${GW}w parent 1:1 handle 10: fq_codel
$E1 (kod wyjścia bez błędu = $([ -z "$E1" ] && echo tak || echo nie))
$ tc qdisc show → $Q1
$ ping w trakcie kopii → $P1"
F2b=$(now)
for r in r1 r2; do X $r tc qdisc del dev ${r}w parent 1:1 handle 10: 2>/dev/null; X $r tc qdisc add dev ${r}w parent 1:1 handle 10: fq_codel; done
out INC2_CHANGE "$(echo "$ tc qdisc del dev ${GW}w parent 1:1 handle 10: && tc qdisc add dev ${GW}w parent 1:1 handle 10: fq_codel (oba routery)"; X $GW tc qdisc show dev ${GW}w | grep -oE 'qdisc (pfifo|fq_codel) 10:.*' | cut -c1-80)"
sleep 4
out INC2_AFTER "$(X mon ping -c 10 -i 0.2 -q 10.2.0.10 | tail -n 1) (kopia nadal trwa: $(kill -0 $BK 2>/dev/null && echo tak || echo nie))"
waitalert LatencyHigh resolved; R2=$(now)
out INC2_FIX2 "$F2b"
out INC2_TIMES "$I2 $A2 $F2 $R2"
wait $BK

sleep 8
# ---------------- INC3: błędna zmiana ACL na routerze centrali (CHG-2026-0517: „blokada nowego portu VMS 8444”)
mark; I3=$(now)
X core nft add rule inet edge filt ip saddr 10.1.0.0/24 tcp dport 8443 counter drop comment \"CHG-2026-0517 kamery VMS\"
waitalert PortDown firing; A3=$(now)
out INC3_DIAG "$(echo '$ test usługi z oddziału'; X mon curl -s -o /dev/null -m 3 -w 'tcp8443=%{http_code}' http://10.2.0.10:8443/; echo " (curl=$?)"
echo '$ http 80'; X mon curl -s -o /dev/null -m 3 -w '%{http_code}' http://10.2.0.10/
echo; echo '$ traceroute -T -p 8443'; X mon traceroute -n -T -p 8443 -w 1 -q 1 -m 4 10.2.0.10 2>&1 | tail -n 2
echo '$ diff reguł core względem złotego wzorca'; X core nft list ruleset > /tmp/core-now.nft; diff -u /tmp/core-golden.nft /tmp/core-now.nft | grep -E '^[+-][^+-]' | sed -E 's/counter packets [0-9]+ bytes [0-9]+/counter …/'
echo '$ licznik reguły'; X core nft list ruleset | grep 8443 | grep -oE 'packets [0-9]+')"
F3=$(now)
X core nft flush ruleset; X core nft -f /tmp/core-golden.nft
out INC3_CHANGE "wycofanie CHG-2026-0517: nft -f core-golden.nft (reguła miała dotyczyć portu 8444, wpisano 8443)"
waitalert PortDown resolved; R3=$(now)
out INC3_AFTER "$(X mon curl -s -o /dev/null -m 3 -w 'tcp8443=%{http_code}' http://10.2.0.10:8443/)"
out INC3_TIMES "$I3 $A3 $F3 $R3"
sleep 3
out PROM_RTT "$(X mon curl -s --get http://127.0.0.1:9090/api/v1/query_range --data-urlencode 'query=probe_icmp_duration_seconds{phase="rtt"}' --data-urlencode "start=${I2%.*}" --data-urlencode "end=${R2%.*}" --data-urlencode step=4)"
out PROM_RULE "$(X mon curl -s --get http://127.0.0.1:9090/api/v1/query_range --data-urlencode 'query=avg_over_time(probe_icmp_duration_seconds{job="icmp",phase="rtt"}[20s])' --data-urlencode "start=${I2%.*}" --data-urlencode "end=${R2%.*}" --data-urlencode step=4)"
out T0 "$T0"
out HOOK "$(cat /mon/hook.log)"
out DONE ok
