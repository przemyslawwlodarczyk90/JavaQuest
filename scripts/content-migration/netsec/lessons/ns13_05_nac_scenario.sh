#!/bin/sh
# Defense Lab 13/05: NAC na FreeRADIUS 3.2 — 802.1X (EAP-TLS) i MAB z dynamicznym VLAN i Filter-Id (dACL),
# VLAN naprawczy dla urządzenia niezgodnego z polityką (posture) i kwarantanna dla nieznanych.
# Klienci: eapol_test (suplikant na porcie przewodowym, NAS-Port-Type=Ethernet) i radclient (przełącznik robiący MAB).
# Wyjście: linie "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends freeradius freeradius-utils eapoltest openssl ca-certificates >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }

W=/w; mkdir -p $W; cd $W
cat > ca.cnf <<'EOF'
[ ca ]
default_ca = lab
[ lab ]
dir = /w/ca
database = $dir/index.txt
new_certs_dir = $dir/new
serial = $dir/serial
default_md = sha256
policy = any
copy_extensions = copy
[ any ]
commonName = supplied
[ client ]
extendedKeyUsage = clientAuth
[ server ]
extendedKeyUsage = serverAuth
subjectAltName = DNS:radius.lab.test
EOF
mkdir -p ca/new; : > ca/index.txt; echo 1000 > ca/serial
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout ca.key -out ca.pem -days 3650 -subj "/CN=Lab Enterprise CA" 2>/dev/null
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout rogue.key -out rogue.pem -days 3650 -subj "/CN=Rogue CA" 2>/dev/null
mk() {
  openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout $1.key -out $1.csr -subj "/CN=$2" 2>/dev/null
  openssl ca -batch -config ca.cnf -extensions $3 -cert $4 -keyfile $5 -in $1.csr -out $1.pem -days 365 -notext 2>/dev/null
}
mk server radius.lab.test server ca.pem ca.key
mk alice laptop-alice.lab.test client ca.pem ca.key
mk bob laptop-bob.lab.test client ca.pem ca.key
mk mallory laptop-x.lab.test client rogue.pem rogue.key

R=/etc/freeradius/3.0
cp server.pem server.key ca.pem $R/certs/
chown freerad:freerad $R/certs/server.key
sed -i \
  -e 's|^\(\s*\)private_key_file = .*|\1private_key_file = ${certdir}/server.key|' \
  -e 's|^\(\s*\)certificate_file = .*|\1certificate_file = ${certdir}/server.pem|' \
  -e 's|^\(\s*\)ca_file = .*|\1ca_file = ${certdir}/ca.pem|' \
  -e 's|^\(\s*\)default_eap_type = md5|\1default_eap_type = tls|' \
  $R/mods-available/eap
sed -i 's|^\(\s*\)auth = no|\1auth = yes|' $R/radiusd.conf

# --- polityka autoryzacji (kolejność ma znaczenie: pierwsze dopasowanie bez Fall-Through kończy)
cat > /w/policy <<'EOF'
# MAB: znana drukarka (adres MAC z inwentarza) -> VLAN 40, dACL tylko do serwera wydruku
02-00-00-00-00-40	Cleartext-Password := "02-00-00-00-00-40", Service-Type == Call-Check
	Tunnel-Type = VLAN,
	Tunnel-Medium-Type = IEEE-802,
	Tunnel-Private-Group-Id = "40",
	Filter-Id = "printers",
	Reply-Message = "MAB: znana drukarka"

# MAB: nieznane urzadzenie -> Accept do VLAN kwarantanny (tylko portal i DHCP/DNS)
DEFAULT	Service-Type == Call-Check, Auth-Type := Accept
	Tunnel-Type = VLAN,
	Tunnel-Medium-Type = IEEE-802,
	Tunnel-Private-Group-Id = "999",
	Filter-Id = "quarantine",
	Reply-Message = "MAB: nieznane urzadzenie - kwarantanna"

# 802.1X, ale ocena stanu (posture z agenta/MDM): brak wymaganych poprawek -> VLAN naprawczy
DEFAULT	Calling-Station-Id == "02-00-00-00-00-02", EAP-Message =* ANY
	Tunnel-Type = VLAN,
	Tunnel-Medium-Type = IEEE-802,
	Tunnel-Private-Group-Id = "900",
	Filter-Id = "remediation",
	Reply-Message = "posture: brak wymaganych poprawek"

# 802.1X zgodne -> VLAN firmowy
DEFAULT	EAP-Message =* ANY
	Tunnel-Type = VLAN,
	Tunnel-Medium-Type = IEEE-802,
	Tunnel-Private-Group-Id = "10",
	Filter-Id = "corp"

EOF
cat /w/policy $R/mods-config/files/authorize > /w/auth.new && cp /w/auth.new $R/mods-config/files/authorize
out POLICY "$(cat /w/policy)"
freeradius -X > /w/radius.log 2>&1 &
for i in $(seq 30); do grep -q "Ready to process requests" /w/radius.log && break; sleep 1; done

reply() { # wycina z logu serwera ostatnią odpowiedź (Accept/Reject) i jej atrybuty
  awk '/Sent Access-(Accept|Reject)/{buf=$0; grab=1; next} grab && /^\([0-9]+\)   /{buf=buf"\n"$0; next} grab{grab=0} END{print buf}' /w/radius.log | sed 's/^([0-9]*) *//'
}
dot1x() { # nazwa użytkownik ca_klienta MAC port
  cat > /w/$1.conf <<EOF
network={
  key_mgmt=IEEE8021X
  eap=TLS
  identity="host/$2"
  ca_cert="/w/ca.pem"
  domain_match="radius.lab.test"
  client_cert="/w/$2.pem"
  private_key="/w/$2.key"
  eapol_flags=0
}
EOF
  eapol_test -c /w/$1.conf -a 127.0.0.1 -s testing123 -M $(echo $4 | tr - :) -N 61:d:15 -N 87:s:$5 -N 4:x:0a000101 -t 8 > /w/$1.out 2>&1 || true
  sleep 0.5
  out "${1}_RESULT" "$(tail -n 1 /w/$1.out)"
  out "${1}_REPLY" "$(reply)"
  out "${1}_LOG" "$(grep 'Login' /w/radius.log | tail -n 1 | sed 's/^([0-9]*) *//')"
}
mab() { # nazwa MAC port
  printf 'User-Name = "%s", User-Password = "%s", Service-Type = Call-Check, Calling-Station-Id = "%s", NAS-Port-Type = Ethernet, NAS-Port-Id = "%s", NAS-IP-Address = 10.0.1.1, Message-Authenticator = 0x00\n' $2 $2 $2 $3 \
    | radclient -x 127.0.0.1 auth testing123 > /w/$1.out 2>&1 || true
  sleep 0.5
  out "${1}_RESULT" "$(grep -oE 'Received Access-(Accept|Reject)' /w/$1.out | head -n 1)"
  out "${1}_REPLY" "$(reply)"
  out "${1}_LOG" "$(grep 'Login' /w/radius.log | tail -n 1 | sed 's/^([0-9]*) *//')"
  out "${1}_REQUEST" "$(grep -E '^\s+(User-Name|Service-Type|Calling-Station-Id|NAS-Port-Type|NAS-Port-Id)' /w/$1.out | head -n 5)"
}
dot1x corp alice ca.pem 02-00-00-00-00-01 Gi1/0/5
dot1x posture bob ca.pem 02-00-00-00-00-02 Gi1/0/6
dot1x rogue mallory ca.pem 02-00-00-00-00-03 Gi1/0/8
mab printer 02-00-00-00-00-40 Gi1/0/7
mab unknown 02-00-00-00-00-77 Gi1/0/9
mab spoof 02-00-00-00-00-40 Gi1/0/12
out MAB_REQ_ATTRS "$(grep -cE 'Service-Type = Call-Check' /w/radius.log)"
kill %1 2>/dev/null || true
