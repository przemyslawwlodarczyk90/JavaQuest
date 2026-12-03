#!/bin/sh
# Build Lab 14/02: Prometheus + blackbox_exporter + snmp_exporter (SNMPv3) + Alertmanager → webhook.
# Topologia: mon (10.0.9.10) —(rtr)— web (10.0.2.10). Fazy: baseline, ruch (wykorzystanie), straty netem, awaria HTTP, powrót.
# Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
printf '#!/bin/sh\nexit 101\n' > /usr/sbin/policy-rc.d; chmod +x /usr/sbin/policy-rc.d
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends prometheus prometheus-blackbox-exporter prometheus-alertmanager prometheus-snmp-exporter \
  snmpd snmp iproute2 python3 curl procps ca-certificates >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
for n in mon rtr web; do ip netns add $n; X $n ip link set lo up; done
ip link add me type veth peer name rm; ip link set me netns mon; ip link set rm netns rtr
ip link add we type veth peer name rw; ip link set we netns web; ip link set rw netns rtr
X mon ip addr add 10.0.9.10/24 dev me; X rtr ip addr add 10.0.9.1/24 dev rm
X web ip addr add 10.0.2.10/24 dev we; X rtr ip addr add 10.0.2.1/24 dev rw
for d in mon:me rtr:rm rtr:rw web:we; do X ${d%%:*} ip link set ${d##*:} up; done
X mon ip route add default via 10.0.9.1; X web ip route add default via 10.0.2.1
X rtr sysctl -qw net.ipv4.ip_forward=1
X rtr tc qdisc add dev rm root tbf rate 25mbit burst 64kb latency 50ms      # łącze do monitoringu/oddziału: 25 Mb/s

# --- agent SNMPv3 na routerze
cat > /tmp/snmpd.conf <<'EOF'
agentAddress udp:10.0.9.1:161
createUser opsmon SHA-512 "Auth-Haslo-2026" AES "Priv-Haslo-2026"
rouser opsmon priv
sysLocation Szafa A, oddzial Lodz
EOF
X rtr snmpd -Lsd -C -c /tmp/snmpd.conf -p /tmp/snmpd.pid

# --- usługa: HTTP /health i plik do pobrania
mkdir -p /srv/www; echo ok > /srv/www/health; head -c 100000000 /dev/urandom > /srv/www/big.bin
X web sh -c 'cd /srv/www && exec python3 -m http.server 8080 --bind 10.0.2.10 >/dev/null 2>&1' &
WEB=$!

# --- konfiguracje monitoringu
mkdir -p /mon/data /mon/am
cat > /mon/blackbox.yml <<'EOF'
modules:
  icmp:
    prober: icmp
    timeout: 1s
    icmp:
      preferred_ip_protocol: ip4
  http_2xx:
    prober: http
    timeout: 1500ms
    http:
      valid_status_codes: [200]
      preferred_ip_protocol: ip4
  tcp_connect:
    prober: tcp
    timeout: 1s
    tcp:
      preferred_ip_protocol: ip4
EOF
cat > /mon/snmp.yml <<'EOF'
if_mib_v3:
  version: 3
  auth:
    username: opsmon
    security_level: authPriv
    auth_protocol: SHA512
    password: Auth-Haslo-2026
    priv_protocol: AES
    priv_password: Priv-Haslo-2026
  walk:
  - 1.3.6.1.2.1.2.2.1.2
  - 1.3.6.1.2.1.2.2.1.8
  - 1.3.6.1.2.1.31.1.1.1.10
  - 1.3.6.1.2.1.31.1.1.1.6
  metrics:
  - name: ifOperStatus
    oid: 1.3.6.1.2.1.2.2.1.8
    type: gauge
    indexes: [{labelname: ifIndex, type: gauge}]
    lookups: [{labels: [ifIndex], labelname: ifDescr, oid: 1.3.6.1.2.1.2.2.1.2, type: DisplayString}]
  - name: ifHCOutOctets
    oid: 1.3.6.1.2.1.31.1.1.1.10
    type: counter
    indexes: [{labelname: ifIndex, type: gauge}]
    lookups: [{labels: [ifIndex], labelname: ifDescr, oid: 1.3.6.1.2.1.2.2.1.2, type: DisplayString}]
  - name: ifHCInOctets
    oid: 1.3.6.1.2.1.31.1.1.1.6
    type: counter
    indexes: [{labelname: ifIndex, type: gauge}]
    lookups: [{labels: [ifIndex], labelname: ifDescr, oid: 1.3.6.1.2.1.2.2.1.2, type: DisplayString}]
EOF
cat > /mon/rules.yml <<'EOF'
groups:
- name: siec-oddzialu
  interval: 2s
  rules:
  - record: job:icmp_loss:ratio30s
    expr: 1 - avg_over_time(probe_success{job="icmp"}[30s])
  - record: iface:out_bits:rate10s
    expr: rate(ifHCOutOctets[10s]) * 8
  - record: iface:out_bits:rate30s
    expr: rate(ifHCOutOctets[30s]) * 8
  - alert: PacketLossHigh
    expr: job:icmp_loss:ratio30s > 0.1
    for: 10s
    labels: {severity: warning}
    annotations: {summary: "Straty ICMP do {{ $labels.instance }}: {{ $value | humanizePercentage }}"}
  - alert: ServiceDown
    expr: probe_success{job="http"} == 0
    for: 6s
    labels: {severity: critical}
    annotations: {summary: "HTTP {{ $labels.instance }} nie odpowiada"}
  - alert: LinkSaturated
    expr: iface:out_bits:rate30s{ifDescr="rm"} / 25e6 > 0.8
    for: 6s
    labels: {severity: warning}
    annotations: {summary: "Łącze {{ $labels.ifDescr }} > 80% (25 Mb/s)"}
EOF
cat > /mon/prometheus.yml <<'EOF'
global:
  scrape_interval: 2s
  scrape_timeout: 1800ms
  evaluation_interval: 2s
rule_files: [/mon/rules.yml]
alerting:
  alertmanagers: [{static_configs: [{targets: ['127.0.0.1:9093']}]}]
scrape_configs:
- job_name: icmp
  scrape_interval: 1s
  scrape_timeout: 900ms
  metrics_path: /probe
  params: {module: [icmp]}
  static_configs: [{targets: ['10.0.2.10']}]
  relabel_configs: &bb
  - {source_labels: [__address__], target_label: __param_target}
  - {source_labels: [__param_target], target_label: instance}
  - {target_label: __address__, replacement: '127.0.0.1:9115'}
- job_name: http
  metrics_path: /probe
  params: {module: [http_2xx]}
  static_configs: [{targets: ['http://10.0.2.10:8080/health']}]
  relabel_configs: *bb
- job_name: tcp
  metrics_path: /probe
  params: {module: [tcp_connect]}
  static_configs: [{targets: ['10.0.2.10:8080']}]
  relabel_configs: *bb
- job_name: snmp
  metrics_path: /snmp
  params: {module: [if_mib_v3]}
  static_configs: [{targets: ['10.0.9.1']}]
  relabel_configs:
  - {source_labels: [__address__], target_label: __param_target}
  - {source_labels: [__param_target], target_label: instance}
  - {target_label: __address__, replacement: '127.0.0.1:9116'}
EOF
cat > /mon/am.yml <<'EOF'
route:
  receiver: webhook
  group_by: [alertname]
  group_wait: 1s
  group_interval: 2s
  repeat_interval: 1h
receivers:
- name: webhook
  webhook_configs: [{url: 'http://127.0.0.1:5001/alert', send_resolved: true}]
inhibit_rules:
- source_matchers: [alertname="ServiceDown"]
  target_matchers: [severity="warning"]
EOF
cat > /mon/hook.py <<'PYEOF'
import http.server, json, time
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        with open("/mon/hook.log", "a") as f:
            for a in d["alerts"]:
                f.write(json.dumps({"t": round(time.time(), 1), "status": a["status"], "alert": a["labels"]["alertname"],
                                    "severity": a["labels"].get("severity"), "summary": a["annotations"].get("summary")}, ensure_ascii=False) + "\n")
        self.send_response(200); self.end_headers()
    def log_message(self, *a): pass
http.server.HTTPServer(("127.0.0.1", 5001), H).serve_forever()
PYEOF
X mon sh -c 'python3 /mon/hook.py &'
X mon sh -c 'prometheus-blackbox-exporter --config.file=/mon/blackbox.yml --web.listen-address=127.0.0.1:9115 >/mon/bb.log 2>&1 &'
X mon sh -c 'prometheus-snmp-exporter --config.file=/mon/snmp.yml --web.listen-address=127.0.0.1:9116 >/mon/snmp.log 2>&1 &'
X mon sh -c 'prometheus-alertmanager --config.file=/mon/am.yml --storage.path=/mon/am --web.listen-address=127.0.0.1:9093 --cluster.listen-address= >/mon/am.log 2>&1 &'
X mon sh -c 'prometheus --config.file=/mon/prometheus.yml --storage.tsdb.path=/mon/data --web.listen-address=127.0.0.1:9090 >/mon/prom.log 2>&1 &'
for i in $(seq 60); do X mon curl -sf http://127.0.0.1:9090/-/ready >/dev/null 2>&1 && break; sleep 1; done
out SNMP_SCRAPE "$(X mon curl -s 'http://127.0.0.1:9116/snmp?module=if_mib_v3&target=10.0.9.1' | grep -E '^if(OperStatus|HCOutOctets)' | head -n 8)"
out BB_ICMP "$(X mon curl -s 'http://127.0.0.1:9115/probe?module=icmp&target=10.0.2.10' | grep -E '^probe_(success|duration_seconds|icmp_duration)' )"
out BB_HTTP "$(X mon curl -s 'http://127.0.0.1:9115/probe?module=http_2xx&target=http://10.0.2.10:8080/health' | grep -E '^probe_(success|http_status_code|duration_seconds|http_duration_seconds)' )"

T0=$(date +%s); sleep 30; T1=$(date +%s)                       # A: baseline
X mon curl -s -o /dev/null -w '%{size_download} %{time_total}' http://10.0.2.10:8080/big.bin > /tmp/dl.txt
sleep 15; T2=$(date +%s)                                        # B: transfer 100 MB przez 25 Mb/s
X rtr tc qdisc add dev rw root netem loss 25% delay 40ms         # C: straty i opóźnienie
sleep 45; T3=$(date +%s)
X rtr tc qdisc del dev rw root
sleep 6; kill $WEB 2>/dev/null; pkill -f 'http.server 8080' || true; T4=$(date +%s)   # D: awaria HTTP
sleep 25; T5=$(date +%s)
X web sh -c 'cd /srv/www && exec python3 -m http.server 8080 --bind 10.0.2.10 >/dev/null 2>&1' &
sleep 25; T6=$(date +%s)                                         # E: powrót
out PHASES "$T0 $T1 $T2 $T3 $T4 $T5 $T6"
out DOWNLOAD "$(cat /tmp/dl.txt)"
q() { X mon curl -s --get http://127.0.0.1:9090/api/v1/query --data-urlencode "query=$1" --data-urlencode "time=$2"; }
qr() { X mon curl -s --get http://127.0.0.1:9090/api/v1/query_range --data-urlencode "query=$1" --data-urlencode "start=$T0" --data-urlencode "end=$T6" --data-urlencode "step=2"; }
i=0
for P in "A $T0 $T1" "B $T1 $T2" "C $T2 $T3" "D $T4 $T5" "E $T5 $T6"; do
  set -- $P; W=$(( $3 - $2 ))
  for J in icmp http tcp; do
    out "Q_${1}_${J}_succ" "$(q "avg_over_time(probe_success{job=\"$J\"}[${W}s])" $3)"
    out "Q_${1}_${J}_dur" "$(q "avg_over_time(probe_duration_seconds{job=\"$J\"}[${W}s])" $3)"
  done
  out "Q_${1}_util" "$(q "max_over_time(iface:out_bits:rate10s{ifDescr=\"rm\"}[${W}s])" $3)"
  out "Q_${1}_util30" "$(q "max_over_time(iface:out_bits:rate30s{ifDescr=\"rm\"}[${W}s])" $3)"
done
out Q_ALL_http "$(q "avg_over_time(probe_success{job=\"http\"}[$(( T6 - T0 ))s])" $T6)"
out Q_ALL_icmp "$(q "avg_over_time(probe_success{job=\"icmp\"}[$(( T6 - T0 ))s])" $T6)"
out Q_COUNT_http "$(q "count_over_time(probe_success{job=\"http\"}[$(( T6 - T0 ))s])" $T6)"
out R_ALERTS "$(qr 'ALERTS{alertstate="firing"}')"
out R_PENDING "$(qr 'ALERTS{alertstate="pending"}')"
out R_LOSS "$(qr 'job:icmp_loss:ratio30s')"
out R_UTIL "$(qr 'iface:out_bits:rate10s{ifDescr="rm"}')"
out R_UTIL30 "$(qr 'iface:out_bits:rate30s{ifDescr="rm"}')"
sleep 3
out HOOK "$(cat /mon/hook.log 2>/dev/null)"
out VERSIONS "$(prometheus --version 2>&1 | head -n1); $(prometheus-blackbox-exporter --version 2>&1 | head -n1); $(prometheus-snmp-exporter --version 2>&1 | head -n1)"
