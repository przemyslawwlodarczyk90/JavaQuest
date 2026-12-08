# Lab 20/09: ruch boczny na drucie. Kontener zeek/zeek --privileged, przestrzenie nazw na jednym moście bez internetu:
# ws1 .11 (przejęta stacja), ws2 .12, ws3 .13, adm .5 (stacja administratora), fs .20 (serwer plików), srv .30 (Linux).
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
export DEBIAN_FRONTEND=noninteractive
(apt-get update -qq; apt-get install -y -qq --no-install-recommends iproute2 samba smbclient samba-common-bin openssh-server openssh-client nftables tcpdump python3 procps) >/tmp/apt.log 2>&1
export PATH=$PATH:/usr/local/zeek/bin:/usr/sbin
mkdir -p /w /run/sshd; for f in peers.py analyze.py; do sed 's/\r$//' /lab/$f > /w/$f; done
ip link add br0 type bridge ageing_time 0; ip link set br0 up   # ageing 0: most działa jak hub, sensor widzi wszystko
i=0; for h in ws1:11 ws2:12 ws3:13 adm:5 fs:20 srv:30; do
  n=${h%:*}; ip netns add $n; ip link add v-$n type veth peer name eth0 netns $n
  ip link set v-$n master br0; ip link set v-$n up; ip -n $n link set eth0 up; ip -n $n link set lo up
  ip -n $n addr add 10.70.0.${h#*:}/24 dev eth0
done
X() { ip netns exec "$@"; }

# ---------- usługi ----------
useradd -M jan; useradd -M admin1
samba_up() { # $1 = host
  D=/srv/$1; mkdir -p $D/dane $D/admin $D/lock $D/state $D/cache $D/pid $D/priv $D/nc; chmod 777 $D/dane $D/admin
  cat > $D/smb.conf <<EOF
[global]
  netbios name = $1
  workgroup = LAB
  lock directory = $D/lock
  state directory = $D/state
  cache directory = $D/cache
  pid directory = $D/pid
  private dir = $D/priv
  ncalrpc dir = $D/nc
  log file = $D/log
  disable netbios = yes
  smb ports = 445
  load printers = no
[dane]
  path = $D/dane
  read only = no
[ADMIN\$]
  path = $D/admin
  read only = no
  valid users = admin1
EOF
  printf 'Haslo.1\nHaslo.1\n' | smbpasswd -c $D/smb.conf -s -a jan >/dev/null
  printf 'Haslo.2\nHaslo.2\n' | smbpasswd -c $D/smb.conf -s -a admin1 >/dev/null
  ip netns exec $1 smbd -D -s $D/smb.conf
}
for h in ws2 ws3 fs; do samba_up $h; done
ssh-keygen -q -t ed25519 -N '' -f /root/.ssh/id_ed25519 <<<y >/dev/null 2>&1 || { mkdir -p /root/.ssh; ssh-keygen -q -t ed25519 -N '' -f /root/.ssh/id_ed25519; }
cp /root/.ssh/id_ed25519.pub /root/.ssh/authorized_keys; ssh-keygen -A >/dev/null
ip netns exec srv /usr/sbin/sshd
for h in ws2 ws3; do ip netns exec $h python3 /w/peers.py serve & done
sleep 3
SSH() { X $1 ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=2 -o LogLevel=ERROR root@$2 true; }
dd if=/dev/zero bs=1k count=8 of=/tmp/raport.xlsx 2>/dev/null
printf 'MZ\220\000lab - plik testowy, nie jest programem' > /tmp/updsvc.exe; dd if=/dev/zero bs=1k count=4 2>/dev/null >> /tmp/updsvc.exe

# ---------- ruch ----------
legal() {
  for h in ws1 ws2 ws3; do X $h smbclient //10.70.0.20/dane -U jan%Haslo.1 -t 3 -c "put /tmp/raport.xlsx $h.xlsx; get $h.xlsx /tmp/x" >/dev/null 2>&1 && echo "$h-fs ok"; done
  SSH adm 10.70.0.30 && echo "adm-srv ok"
  X adm python3 /w/peers.py winrm 10.70.0.12 && echo "adm-ws2 ok"
}
lateral() { # poświadczenia administratora użyte z przejętej stacji użytkownika
  for t in 12 13; do
    X ws1 smbclient "//10.70.0.$t/ADMIN\$" -U admin1%Haslo.2 -t 3 -c 'put /tmp/updsvc.exe updsvc.exe' >/dev/null 2>&1 && echo "smb-$t ok"
    X ws1 timeout 8 net rpc service create updsvc updsvc 'C:\Windows\updsvc.exe' -S 10.70.0.$t -U admin1%Haslo.2 >/dev/null 2>&1
    X ws1 timeout 8 net rpc service start updsvc -S 10.70.0.$t -U admin1%Haslo.2 >/dev/null 2>&1
  done
  X ws1 python3 /w/peers.py rdp 10.70.0.12 && echo "rdp-12 ok"
  X ws1 python3 /w/peers.py winrm 10.70.0.13 && echo "winrm-13 ok"
  SSH ws1 10.70.0.30 2>/dev/null && echo "ssh-30 ok"
}
rec() { # $1 = nazwa, $2 = funkcje
  tcpdump -i br0 -U -s 0 -w /tmp/$1.pcap tcp 2>/dev/null & T=$!; sleep 1
  R=""; for f in $2; do R="$R $f: $($f | tr '\n' ',')"; done
  sleep 2; kill $T; wait $T 2>/dev/null
  mkdir -p /tmp/z$1; (cd /tmp/z$1; zeek -C -r /tmp/$1.pcap LogAscii::use_json=T local 'Site::local_nets += { 10.70.0.0/24 }' >zeek.out 2>&1)
  out RUN_$1 "$R"
}
rec BASE legal
rec ATTACK "legal lateral"
# ten sam zapis do ADMIN$, ale SMB3 z szyfrowaniem: co jeszcze widzi sensor sieciowy?
encrypted() { X ws1 smbclient '//10.70.0.12/ADMIN$' --client-protection=encrypt -m SMB3 -U admin1%Haslo.2 -t 3 -c 'put /tmp/updsvc.exe updsvc2.exe' >/dev/null 2>&1 && echo "smb-enc ok"; }
rec ENC encrypted
# ---------- mikrosegmentacja: zapora hosta na stacjach i serwerze ----------
for h in ws1 ws2 ws3 srv; do
  P='22, 135, 445, 3389, 5985, 5986'
  ip netns exec $h nft -f - <<EOF
table inet hostfw {
  chain input {
    type filter hook input priority 0; policy drop;
    iif lo accept
    ct state established,related accept
    ip saddr 10.70.0.5 tcp dport { $P } accept
    tcp dport { $P } counter reject with tcp reset
  }
}
EOF
done
rec SEG "legal lateral"
out DROPS "$(for h in ws2 ws3 srv; do echo $h $(ip netns exec $h nft list ruleset | grep -o 'packets [0-9]*' | tail -1); done)"
out ANALYZE "$(python3 /w/analyze.py /tmp/zBASE /tmp/zATTACK /tmp/zSEG /tmp/zENC)"
out LOGS "$(ls /tmp/zATTACK; tail -3 /tmp/zATTACK/zeek.out)"
out END ok
