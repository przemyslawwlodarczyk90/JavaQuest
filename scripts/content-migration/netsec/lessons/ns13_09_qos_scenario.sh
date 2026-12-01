#!/bin/sh
# Guided Lab 13/09: QoS na wąskim gardle 10 Mb/s. snd → rtr (tc na wyjściu do rcv) → rcv.
# Obciążenie: iperf3 (4 strumienie TCP) + „VoIP”: UDP 5004, 50 pakietów/s po 172 B, DSCP EF (TOS 0xb8).
# Tryby: fifo (duża kolejka, bufferbloat), htb (klasa priorytetowa dla EF/UDP 5004), fq_codel (AQM bez klasyfikacji).
# Opóźnienie jednokierunkowe mierzone wspólnym zegarem jądra (wszystkie namespace'y na jednym hoście).
# Wyjście: "KLUCZ<TAB>base64".
set -e
apk add -q --no-cache iproute2 iproute2-tc iperf3 python3 ethtool >/dev/null
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
X() { ip netns exec "$@"; }
for n in snd rtr rcv; do ip netns add $n; X $n ip link set lo up; done
ip link add s0 type veth peer name r0; ip link set s0 netns snd; ip link set r0 netns rtr
ip link add r1 type veth peer name c0; ip link set r1 netns rtr; ip link set c0 netns rcv
X snd ip addr add 10.1.0.2/24 dev s0; X snd ip link set s0 up; X snd ip route add default via 10.1.0.1
X rtr ip addr add 10.1.0.1/24 dev r0; X rtr ip addr add 10.2.0.1/24 dev r1; X rtr ip link set r0 up; X rtr ip link set r1 up
X rtr sysctl -qw net.ipv4.ip_forward=1
X rcv ip addr add 10.2.0.2/24 dev c0; X rcv ip link set c0 up; X rcv ip route add default via 10.2.0.1
# bez offloadów (TSO/GSO/GRO): kolejka liczy zwykłe pakiety ≤ 1514 B, jak na łączu fizycznym
for n in snd rtr rcv; do for i in $(X $n ls /sys/class/net); do X $n ethtool -K $i tso off gso off gro off >/dev/null 2>&1 || true; done; done
out OFFLOAD "$(X rtr ethtool -k r0 | grep -E '^(generic-receive-offload|tcp-segmentation-offload):')"

cat > /tmp/voice.py <<'EOF'
import socket, struct, sys, time, json
mode, dur = sys.argv[1], float(sys.argv[2])
if mode == "send":
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.setsockopt(socket.IPPROTO_IP, socket.IP_TOS, 0xB8)          # DSCP 46 (EF) << 2
    n, t0 = 0, time.time()
    while time.time() - t0 < dur:
        s.sendto(struct.pack("!Iq", n, time.time_ns()) + b"\0" * 160, ("10.2.0.2", 5004))
        n += 1
        time.sleep(max(0, t0 + n * 0.02 - time.time()))            # 20 ms jak G.711
    print(n)
else:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("0.0.0.0", 5004)); s.settimeout(20)   # czekaj na start
    rx = []
    try:
        while True:
            d = s.recv(2048); now = time.time_ns(); s.settimeout(3)
            seq, sent = struct.unpack("!Iq", d[:12]); rx.append((seq, sent, now))
    except socket.timeout:
        pass
    if not rx:
        print(json.dumps(dict(received=0))); sys.exit()
    delays = sorted((r - t) / 1e6 for _, t, r in rx)
    j, prev = 0.0, None                                              # RFC 3550: J += (|D| - J) / 16
    for seq, t, r in sorted(rx):
        tr = (r - t) / 1e6
        if prev is not None:
            j += (abs(tr - prev) - j) / 16
        prev = tr
    q = lambda p: delays[min(len(delays) - 1, int(p * len(delays)))]
    print(json.dumps(dict(received=len(rx), max_seq=max(x[0] for x in rx), p50=round(q(0.5), 1), p99=round(q(0.99), 1),
                          max=round(delays[-1], 1), jitter=round(j, 2))))
EOF

shape() { # tryb
  X rtr tc qdisc del dev r1 root 2>/dev/null || true
  case $1 in
    fifo)
      X rtr tc qdisc add dev r1 root handle 1: htb default 20
      X rtr tc class add dev r1 parent 1: classid 1:20 htb rate 10mbit ceil 10mbit
      X rtr tc qdisc add dev r1 parent 1:20 handle 20: pfifo limit 1000 ;;
    htb)
      X rtr tc qdisc add dev r1 root handle 1: htb default 20
      X rtr tc class add dev r1 parent 1: classid 1:1 htb rate 10mbit ceil 10mbit
      X rtr tc class add dev r1 parent 1:1 classid 1:10 htb rate 1mbit ceil 10mbit prio 0
      X rtr tc class add dev r1 parent 1:1 classid 1:20 htb rate 9mbit ceil 10mbit prio 1
      X rtr tc qdisc add dev r1 parent 1:10 handle 10: pfifo limit 50
      X rtr tc qdisc add dev r1 parent 1:20 handle 20: pfifo limit 1000
      X rtr tc filter add dev r1 parent 1: protocol ip prio 1 u32 match ip tos 0xb8 0xfc flowid 1:10
      X rtr tc filter add dev r1 parent 1: protocol ip prio 2 u32 match ip protocol 17 0xff match ip dport 5004 0xffff flowid 1:10 ;;
    fq_codel)
      X rtr tc qdisc add dev r1 root handle 1: htb default 20
      X rtr tc class add dev r1 parent 1: classid 1:20 htb rate 10mbit ceil 10mbit
      X rtr tc qdisc add dev r1 parent 1:20 handle 20: fq_codel ;;
  esac
}
run() { # tryb obciążenie(1/0)
  shape $1
  X rcv iperf3 -s -D -1 >/dev/null 2>&1; sleep 0.5
  X rcv python3 /tmp/voice.py recv 0 > /tmp/v_$1_$2.json &
  RP=$!; sleep 0.5
  if [ "$2" = 1 ]; then X snd iperf3 -c 10.2.0.2 -t 20 -P 4 -J > /tmp/i_$1.json 2>/dev/null & IP=$!; sleep 3; fi
  if [ "$2" = 1 ]; then (sleep 6; X rtr tc -s qdisc show dev r1 | grep backlog | tail -n 1 > /tmp/bl_$1.txt) & fi
  X snd python3 /tmp/voice.py send 12 > /tmp/sent_$1_$2.txt
  [ "$2" = 1 ] && wait $IP || true
  wait $RP || true
  out "VOICE_${1}_${2}" "$(cat /tmp/v_$1_$2.json)"
  out "SENT_${1}_${2}" "$(cat /tmp/sent_$1_$2.txt)"
  if [ "$2" = 1 ]; then
    out "TCP_$1" "$(python3 -c "import json;d=json.load(open('/tmp/i_$1.json'));e=d['end'];print(round(e['sum_received']['bits_per_second']/1e6,2), e['sum_sent'].get('retransmits',0))")"
    out "STATS_$1" "$(X rtr tc -s qdisc show dev r1 | grep -E 'qdisc|Sent|backlog' | head -n 9)"
    out "BACKLOG_$1" "$(cat /tmp/bl_$1.txt)"
  fi
  X rcv pkill iperf3 2>/dev/null || true
}
run fifo 0
run fifo 1
run htb 1
run fq_codel 1
shape htb
out HTB_CONF "$(X rtr tc class show dev r1; X rtr tc filter show dev r1 | grep -E 'flowid|match')"
