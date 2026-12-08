# Lab 20/06: inwentaryzacja własnych usług i wykrywanie skanowania. Przestrzenie nazw bez wyjścia do internetu:
# srv 10.60.0.80 (usługi), usr 10.60.0.10 (legalny klient), scn 10.60.0.66 (skaner inwentaryzacyjny labu).
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apk add -q iproute2 nmap suricata nftables python3 coreutils tcpdump >/dev/null 2>&1
mkdir -p /w; for f in srv.py analyze.py lab.rules; do sed 's/\r$//' /lab/$f > /w/$f; done
ip link add br0 type bridge; ip link set br0 up
for n in srv usr scn; do
  ip netns add $n; ip link add v-$n type veth peer name eth0 netns $n
  ip link set v-$n master br0; ip link set v-$n up; ip -n $n link set eth0 up; ip -n $n link set lo up
done
ip -n srv addr add 10.60.0.80/24 dev eth0; ip -n usr addr add 10.60.0.10/24 dev eth0; ip -n scn addr add 10.60.0.66/24 dev eth0
X() { ip netns exec "$@"; }

# ---------- 1. inwentaryzacja: wszystkie porty TCP, porównanie z listą dozwolonych ----------
ip netns exec srv python3 /w/srv.py open & SRV=$!; sleep 1
out INV_BEFORE "$(X scn nmap -n -Pn -sT -p- --open -oG - 10.60.0.80 | grep Ports:)"

# ---------- 2. cztery scenariusze nagrane do pcap i odtworzone przez Suricatę ----------
rec() { # $1 = nazwa, reszta = polecenie
  N=$1; shift
  X srv tcpdump -i eth0 -U -s 200 -w /tmp/$N.pcap tcp 2>/dev/null & T=$!; sleep 1
  S=$(date +%s.%N); "$@" >/dev/null 2>&1; E=$(date +%s.%N)
  sleep 1; kill $T; wait $T 2>/dev/null
  mkdir -p /tmp/$N; suricata -r /tmp/$N.pcap -S /w/lab.rules -k none -l /tmp/$N >/tmp/$N/out 2>&1
  out SC_$N "$(python3 /w/analyze.py /tmp/$N/eve.json $S $E)"
}
rec LOAD X usr python3 -c "
import socket
for _ in range(200):
    s=socket.create_connection(('10.60.0.80',80)); s.close()"
rec FAST X scn nmap -n -Pn -sT -p1-1000 10.60.0.80
rec SLOW X scn nmap -n -Pn -sT -p1-40 --scan-delay 1s --max-retries 0 10.60.0.80
out FASTLOG "$(cat /tmp/FAST/fast.log)"

# ---------- 3. minimalizacja: usługi wewnętrzne na loopback + domyślne odrzucanie ----------
kill $SRV; sleep 1
ip netns exec srv python3 /w/srv.py hard & sleep 1
out LISTEN "$(X srv ss -Hltn | awk "{print $4}" | sort -t: -k2 -n)"
X srv nft -f - <<'EOF'
table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    iif lo accept
    ct state established,related accept
    tcp dport { 22, 80, 443 } ct state new accept
    tcp flags & (syn|ack) == syn counter
  }
}
EOF
rec DROP X scn nmap -n -Pn -sT -p1-1000 -T4 --max-retries 1 10.60.0.80
out NFT "$(X srv nft list ruleset | grep counter)"
out INV_AFTER "$(X scn nmap -n -Pn -sT -p- --open --min-rate 3000 --max-retries 1 -oG - 10.60.0.80 | grep Ports:)"
out LEGAL "$(X usr python3 -c "
import socket
for p in (22,80,443): socket.create_connection(('10.60.0.80',p),2).close()
print('ok')")"
out VER "$(suricata -V; nmap --version | head -1)"
out END ok
