#!/bin/sh
# Lab 09/02 — scenariusz w kontenerze netsec-ns09:1: gniazda widziane przez ss i lsof na prawdziwym jądrze.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
# namespace klienta "cli" połączony parą veth z kontenerem (serwer = 10.60.0.1)
ip netns add cli
ip link add veth-s type veth peer name veth-c
ip link set veth-c netns cli
ip addr add 10.60.0.1/24 dev veth-s; ip link set veth-s up
ip netns exec cli ip addr add 10.60.0.2/24 dev veth-c
ip netns exec cli ip link set veth-c up
ip netns exec cli ip link set lo up
sleep 1

cat > /tmp/srv.py <<'EOF'
import socket, sys, time
mode, host, port = sys.argv[1], sys.argv[2], int(sys.argv[3])
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind((host, port))
if mode == "noaccept":
    s.listen(2)            # backlog 2, nigdy accept()
    time.sleep(120)
elif mode == "noread":
    s.listen(16); c, _ = s.accept(); time.sleep(120)   # przyjmuje, ale nie czyta
else:
    s.listen(128)
    while True:
        c, _ = s.accept(); c.recv(100); c.sendall(b"ok\n"); c.close()
EOF
python3 /tmp/srv.py echo 0.0.0.0 8080 & P1=$!
python3 /tmp/srv.py echo 127.0.0.1 9090 & P2=$!
python3 /tmp/srv.py noaccept 0.0.0.0 7070 & P3=$!
python3 /tmp/srv.py noread 0.0.0.0 6060 & P4=$!
sleep 1
# 1. drugi proces na zajętym porcie
out inuse "$(python3 -c 'import socket;s=socket.socket();s.bind(("0.0.0.0",8080))' 2>&1 | tail -1)"
# 2. połączenia z innego namespace
out c8080 "$(ip netns exec cli python3 -c 'import socket;c=socket.create_connection(("10.60.0.1",8080),2);c.sendall(b"hi");print(c.recv(10).decode().strip())' 2>&1 | tail -1)"
out c9090 "$(ip netns exec cli python3 -c 'import socket;socket.create_connection(("10.60.0.1",9090),2)' 2>&1 | tail -1)"
out c9090local "$(python3 -c 'import socket;c=socket.create_connection(("127.0.0.1",9090),2);c.sendall(b"x");print(c.recv(10).decode().strip())' 2>&1 | tail -1)"
out c5555 "$(ip netns exec cli python3 -c 'import socket;socket.create_connection(("10.60.0.1",5555),2)' 2>&1 | tail -1)"
# 3. pełny backlog: 6 klientów do serwera bez accept()
cat > /tmp/many.py <<'EOF'
import socket, time
cs = []
for i in range(6):
    c = socket.socket(); c.setblocking(False)
    try:
        c.connect(("10.60.0.1", 7070))
    except BlockingIOError:
        pass
    cs.append(c)
time.sleep(60)
EOF
ip netns exec cli python3 /tmp/many.py & P5=$!
# 4. dane nieodczytane przez serwer
cat > /tmp/push.py <<'EOF'
import socket, time
c = socket.create_connection(("10.60.0.1", 6060)); c.setblocking(False)
sent = 0
try:
    while True:
        sent += c.send(b"x" * 65536)
except BlockingIOError:
    pass
print(sent, flush=True)
time.sleep(60)
EOF
ip netns exec cli python3 /tmp/push.py > /tmp/pushed & P6=$!
sleep 3
out ss_listen "$(ss -tlnp)"
out ss_listen_7070 "$(ss -tln 'sport = :7070')"
out ss_cli_7070 "$(ip netns exec cli ss -tan 'dport = :7070')"
out ss_srv_6060 "$(ss -tan 'sport = :6060')"
out ss_cli_6060 "$(ip netns exec cli ss -tan 'dport = :6060')"
out pushed "$(cat /tmp/pushed)"
out ss_info "$(ip netns exec cli ss -tni 'dport = :6060')"
out lsof8080 "$(lsof -nP -iTCP:8080 -sTCP:LISTEN)"
# 5. TIME_WAIT po stronie zamykającej (serwer 8080 zamyka pierwszy)
for i in 1 2 3 4 5; do ip netns exec cli python3 -c 'import socket;c=socket.create_connection(("10.60.0.1",8080));c.sendall(b"a");c.recv(10)'; done
sleep 1
out tw_srv "$(ss -tan state time-wait | tail -n +2 | wc -l)"
out tw_cli "$(ip netns exec cli ss -tan state time-wait | tail -n +2 | wc -l)"
out summary "$(ss -s | head -3)"
kill $P1 $P2 $P3 $P4 $P5 $P6 2>/dev/null
true
