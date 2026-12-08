# Lab 21/02: pięć polityk zapory na tych samych przepływach. Przestrzenie nazw bez internetu:
# srv 10.21.1.80 (serwer aplikacji) — fw (router, nftables, proxy tinyproxy) — ext 10.21.9.10 i 10.21.9.66 (świat).
# 10.21.9.10 to współdzielony adres CDN: stoi za nim legalne repo.lab i obce evil.lab. 10.21.9.66 to serwer C2 labu.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apk add -q iproute2 nftables python3 coreutils tinyproxy >/dev/null 2>&1
sed 's/\r$//' /lab/flow.py > /flow.py
for n in srv fw ext; do ip netns add $n; ip -n $n link set lo up; done
ip link add a0 netns srv type veth peer name in0 netns fw; ip link add b0 netns ext type veth peer name out0 netns fw
ip -n srv addr add 10.21.1.80/24 dev a0; ip -n srv link set a0 up; ip -n fw addr add 10.21.1.1/24 dev in0; ip -n fw link set in0 up
ip -n ext addr add 10.21.9.10/24 dev b0; ip -n ext addr add 10.21.9.99/24 dev b0; ip -n ext addr add 10.21.9.66/24 dev b0; ip -n ext link set b0 up
ip -n fw addr add 10.21.9.1/24 dev out0; ip -n fw link set out0 up
ip -n srv route add default via 10.21.1.1; ip -n ext route add 10.21.1.0/24 via 10.21.9.1
X() { ip netns exec "$@"; }
X fw sysctl -qw net.ipv4.ip_forward=1
mkdir -p /etc/netns/fw; printf '10.21.9.10 repo.lab evil.lab\n' > /etc/netns/fw/hosts
ip netns exec srv python3 /flow.py serve 10.21.1.80 22 443 &
ip netns exec ext python3 /flow.py serve 10.21.9.10 443 &
ip netns exec ext python3 /flow.py serve 10.21.9.66 443 4444 &
printf '^repo\\.lab$\n' > /tmp/allow
cat > /tmp/tp.conf <<EOF
Port 3128
Listen 10.21.1.1
Timeout 10
LogFile "/tmp/tp.log"
MaxClients 20
Allow 10.21.1.0/24
Filter "/tmp/allow"
FilterDefaultDeny Yes
FilterType ere
ConnectPort 443
EOF
ip netns exec fw tinyproxy -d -c /tmp/tp.conf >/dev/null 2>&1 &
sleep 1

policy() { X fw nft flush ruleset; case $1 in
NONE) ;;
STATELESS) X fw nft -f - <<'EOF'
table ip f { chain fwd1 { type filter hook forward priority 0; policy drop;
  iifname out0 ip daddr 10.21.1.80 tcp dport 443 accept
  iifname in0 tcp sport 443 accept
  iifname in0 tcp dport 443 accept
  iifname out0 tcp sport 443 accept
}
}
EOF
;;
PORT) X fw nft -f - <<'EOF'
table ip f { chain fwd1 { type filter hook forward priority 0; policy drop;
  ct state established,related accept
  ct state invalid drop
  iifname out0 ip daddr 10.21.1.80 tcp dport 443 ct state new accept
  iifname in0 tcp dport 443 ct state new accept
}
}
EOF
;;
IP) X fw nft -f - <<'EOF'
table ip f { chain fwd1 { type filter hook forward priority 0; policy drop;
  ct state established,related accept
  ct state invalid drop
  iifname out0 ip daddr 10.21.1.80 tcp dport 443 ct state new accept
  iifname in0 ip daddr 10.21.9.10 tcp dport 443 ct state new accept
}
}
EOF
;;
PROXY) X fw nft -f - <<'EOF'
table ip f {
  chain fwd1 { type filter hook forward priority 0; policy drop;
    ct state established,related accept
    ct state invalid drop
    iifname out0 ip daddr 10.21.1.80 tcp dport 443 ct state new accept
    iifname in0 counter log prefix "egress-deny " drop
  }
  chain inp { type filter hook input priority 0; policy drop;
    iifname lo accept
    ct state established,related accept
    iifname in0 ip saddr 10.21.1.80 tcp dport 3128 accept
  }
}
EOF
;; esac; }
for p in NONE STATELESS PORT IP PROXY; do
  policy $p
  V=""; [ $p = PROXY ] && V=10.21.1.1:3128
  r() { printf '"%s":%s,' "$1" "$(X $2 python3 /flow.py try "$3" "$4" "${5:-0}" "${6:-}")"; }
  J="$(r legal_in ext 10.21.1.80 443; r legal_out srv 10.21.9.10 443 0 ${V:+$V/repo.lab}; r ssh_in ext 10.21.1.80 22; r ssh_sport443 ext 10.21.1.80 22 443
       r c2_4444 srv 10.21.9.66 4444; r c2_443 srv 10.21.9.66 443; r evil_shared srv 10.21.9.10 443 0 ${V:+$V/evil.lab})"
  out P_$p "{${J%,}}"
done
out EGRESS "$(X fw nft list ruleset | grep -o 'counter packets [0-9]*')"
out PROXYLOG "$(grep -iE 'refused|filtered|denied|established conn' /tmp/tp.log | sed 's/^[A-Z]* *//' | cut -c1-150)"
out END ok
