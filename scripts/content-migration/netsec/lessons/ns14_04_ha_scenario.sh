#!/bin/sh
# Failure Lab 14/04: keepalived (VRRP) — czas przełączenia bramy w 7 scenariuszach.
# Topologia: client 10.0.0.10 — [przełącznik LAN] — r1/r2 (VIP 10.0.0.254) — [przełącznik WAN] (VIP 10.9.0.254) — srv 10.9.0.10
# Sonda: klient wysyła UDP co 10 ms do srv przez bramę VIP, srv odsyła; luka w odpowiedziach = przerwa.
# Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends keepalived iproute2 python3 tcpdump nftables procps >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
for n in sw client r1 r2 srv; do ip netns add $n; X $n ip link set lo up; done
X sw ip link add brl type bridge; X sw ip link add brw type bridge; X sw ip link set brl up; X sw ip link set brw up
port() { ip link add $1 type veth peer name p$1; ip link set $1 netns $2; ip link set p$1 netns sw; X sw ip link set p$1 master $3; X sw ip link set p$1 up; X $2 ip link set $1 up; }
port cl client brl; port r1l r1 brl; port r2l r2 brl; port r1u r1 brw; port r2u r2 brw; port sv srv brw
X client ip addr add 10.0.0.10/24 dev cl; X client ip route add default via 10.0.0.254
X r1 ip addr add 10.0.0.1/24 dev r1l; X r1 ip addr add 10.9.0.1/24 dev r1u
X r2 ip addr add 10.0.0.2/24 dev r2l; X r2 ip addr add 10.9.0.2/24 dev r2u
X srv ip addr add 10.9.0.10/24 dev sv; X srv ip route add default via 10.9.0.254
for r in r1 r2; do X $r sysctl -qw net.ipv4.ip_forward=1; done
out MACS "r1 $(X r1 cat /sys/class/net/r1l/address) r2 $(X r2 cat /sys/class/net/r2l/address)"

cat > /tmp/echo.py <<'PYEOF'
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("10.9.0.10", 7000))
while True:
    d, a = s.recvfrom(64); s.sendto(d, a)
PYEOF
cat > /tmp/probe.py <<'PYEOF'
import socket, sys, time, json
dur = float(sys.argv[1]); s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.setblocking(False)
t0 = time.time(); seq = 0; sent = {}; got = []
while time.time() - t0 < dur:
    now = time.time() - t0
    s.sendto(seq.to_bytes(4, "big"), ("10.9.0.10", 7000)); sent[seq] = now; seq += 1
    end = time.time() + 0.01
    while time.time() < end:
        try:
            d = s.recv(64); got.append((int.from_bytes(d, "big"), time.time() - t0))
        except BlockingIOError:
            time.sleep(0.001)
rx = sorted(t for _, t in got); seqs = {q for q, _ in got}
gaps = [b - a for a, b in zip(rx, rx[1:])]
mx = max(gaps) if gaps else dur; at = rx[gaps.index(mx)] if gaps else 0
lost = [q for q in range(seq) if q not in seqs]
print(json.dumps(dict(sent=seq, recv=len(seqs), lost=len(lost), max_gap=round(mx, 3), gap_at=round(at, 2),
                      last_rx=round(rx[-1], 2) if rx else None, lost_tail=len([q for q in lost if sent[q] > dur - 2]))))
PYEOF
X srv sh -c 'python3 /tmp/echo.py >/dev/null 2>&1 &'

conf() {  # router prio advert ver sync preempt track
  name=$1; pr=$2; adv=$3; ver=$4; sync=$5; pre=$6; trk=$7
  { printf 'global_defs {\n router_id %s\n vrrp_version %s\n vrrp_garp_master_repeat 5\n vrrp_garp_master_refresh 0\n}\n' $name $ver
    [ "$sync" = yes ] && printf 'vrrp_sync_group G {\n group {\n  LAN\n  WAN\n }\n}\n'
    for inst in LAN:l:10:10.0.0.254 WAN:u:20:10.9.0.254; do
      IFS=: read i s id vip <<EOF2
$inst
EOF2
      printf 'vrrp_instance %s {\n state BACKUP\n interface %s%s\n virtual_router_id %s\n priority %s\n advert_int %s\n' $i $name $s $id $pr $adv
      [ "$pre" = no ] && printf ' nopreempt\n'
      [ "$trk" = yes ] && [ $i = LAN ] && printf ' track_interface {\n  %su\n }\n' $name
      printf ' virtual_ipaddress {\n  %s/24\n }\n}\n' $vip
    done; } > /tmp/$name.conf
}
start() { X $1 keepalived -n -P -l -f /tmp/$1.conf -p /tmp/$1.pid -r /tmp/$1-vrrp.pid >/tmp/$1.log 2>&1 & }
has_vip() { X $1 ip -4 addr show dev ${1}l | grep -q 10.0.0.254 && echo 1 || echo 0; }
stopall() { pkill -9 keepalived 2>/dev/null || true; sleep 1
  for r in r1 r2; do X $r ip addr del 10.0.0.254/24 dev ${r}l 2>/dev/null || true; X $r ip addr del 10.9.0.254/24 dev ${r}u 2>/dev/null || true
    X $r ip link set ${r}u up; X $r ip link set ${r}l up; X $r nft flush ruleset 2>/dev/null || true; done
  X client ip neigh flush dev cl; X srv ip neigh flush dev sv; sleep 1; }
setup() {  # advert ver sync preempt track
  stopall; conf r1 150 $1 $2 $3 $4 $5; conf r2 100 $1 $2 $3 $4 $5; start r1; sleep 1; start r2
  for i in $(seq 40); do [ "$(has_vip r1)" = 1 ] && break; sleep 0.25; done; sleep 2; }
probe() { X client python3 /tmp/probe.py $1 > /tmp/probe.json & PP=$!; }
master_pid() { cat /tmp/$1-vrrp.pid; }
nodedown() { X r1 ip link set r1l down; X r1 ip link set r1u down; kill -9 $(master_pid r1) $(cat /tmp/r1.pid) 2>/dev/null || true; }   # „wyłączenie zasilania” r1
nodeup() { X r1 ip link set r1l up; X r1 ip link set r1u up; }

# S1: awaria węzła głównego (kill -9), advert 1 s, VRRPv2, grupa synchronizacji
setup 1 2 yes yes no
X client tcpdump -Z root -U -i cl -nn -e -w /tmp/garp.pcap arp >/dev/null 2>&1 & TD=$!
probe 12; sleep 1; ARP0=$(X client ip neigh show 10.0.0.254); sleep 2; nodedown; wait $PP
sleep 1; kill $TD 2>/dev/null || true; sleep 1
out S1 "$(cat /tmp/probe.json)"
out S1_ARP "$ARP0 => $(X client ip neigh show 10.0.0.254)"
out S1_GARP "$(tcpdump -tt -nn -e -r /tmp/garp.pcap 2>/dev/null | grep 'tell 10.0.0.254,' | awk '{print $1, $2}')"
out S1_GARP_LINE "$(tcpdump -nn -e -r /tmp/garp.pcap 2>/dev/null | grep 'tell 10.0.0.254' | head -n1 | sed -E 's/^[0-9:.]+ //')"
out S1_LOG "$(grep -E 'Entering (MASTER|BACKUP)|Transition' /tmp/r2.log | head -n 4)"
out S1_VRRP "$(X sw tcpdump -c 2 -nn -i brl -v 'ip proto 112' 2>/dev/null & sleep 3; true)"

# S2: łagodne zatrzymanie (SIGTERM → ogłoszenie z priorytetem 0)
setup 1 2 yes yes no
probe 10; sleep 3; kill -TERM $(cat /tmp/r1.pid); sleep 0.2; X r1 ip link set r1l down; X r1 ip link set r1u down; wait $PP
out S2 "$(cat /tmp/probe.json)"

# S3: szybkie VRRPv3 (advert 0.1 s), kill -9
setup 0.1 3 yes yes no
probe 8; sleep 3; nodedown; wait $PP
out S3 "$(cat /tmp/probe.json)"

# S4: powrót r1 z preempcją (domyślnie) i z nopreempt
setup 1 2 yes yes no
nodedown; sleep 6
probe 10; sleep 3; nodeup; start r1; wait $PP
out S4_PRE "$(cat /tmp/probe.json) vip_r1=$(has_vip r1) vip_r2=$(has_vip r2)"
setup 1 2 yes no no
nodedown; sleep 6
probe 10; sleep 3; nodeup; start r1; wait $PP
out S4_NOPRE "$(cat /tmp/probe.json) vip_r1=$(has_vip r1) vip_r2=$(has_vip r2)"

# S5: awaria uplinku r1 — bez grupy synchronizacji i bez śledzenia, potem z grupą synchronizacji
setup 1 2 no yes no
probe 12; sleep 3; X r1 ip link set r1u down; wait $PP
out S5_NOSYNC "$(cat /tmp/probe.json) lan_vip_r1=$(has_vip r1) lan_vip_r2=$(has_vip r2)"
setup 1 2 yes yes no
probe 12; sleep 3; X r1 ip link set r1u down; wait $PP
out S5_SYNC "$(cat /tmp/probe.json) lan_vip_r1=$(has_vip r1) lan_vip_r2=$(has_vip r2)"

# S6: split-brain — reklamy VRRP blokowane między routerami
setup 1 2 yes yes no
for r in r1 r2; do X $r nft add table inet t; X $r nft add chain inet t i '{ type filter hook input priority 0; }'; X $r nft add rule inet t i ip protocol 112 drop; done
sleep 6
out S6 "lan_vip_r1=$(has_vip r1) lan_vip_r2=$(has_vip r2)"
out S6_LOG "$(grep -E 'Entering MASTER' /tmp/r2.log | tail -n 1)"
stopall
out VERSION "$(keepalived --version 2>&1 | head -n1)"
