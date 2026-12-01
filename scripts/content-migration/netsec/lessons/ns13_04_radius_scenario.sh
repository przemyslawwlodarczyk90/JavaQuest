#!/bin/sh
# Defense Lab 13/04: FreeRADIUS 3.2 + eapol_test (Debian 12) w jednym kontenerze. Wyjście: linie "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null
apt-get -qq install -y --no-install-recommends freeradius eapoltest openssl ca-certificates >/dev/null 2>&1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }

W=/w; mkdir -p $W; cd $W
# --- PKI: CA firmowe (lab) i obce CA (rogue), certyfikat serwera RADIUS z SAN, klienci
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
mk() { # nazwa CN rozszerzenie CA_cert CA_key [start koniec]
  openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout $1.key -out $1.csr -subj "/CN=$2" 2>/dev/null
  if [ -n "$6" ]; then
    openssl ca -batch -config ca.cnf -extensions $3 -cert $4 -keyfile $5 -in $1.csr -out $1.pem -startdate $6 -enddate $7 -notext 2>/dev/null
  else
    openssl ca -batch -config ca.cnf -extensions $3 -cert $4 -keyfile $5 -in $1.csr -out $1.pem -days 365 -notext 2>/dev/null
  fi
}
mk server radius.lab.test server ca.pem ca.key
mk alice alice@lab.test client ca.pem ca.key
mk mallory mallory@lab.test client rogue.pem rogue.key
mk bob bob@lab.test client ca.pem ca.key 20240101000000Z 20250101000000Z
out SERVER_CERT "$(openssl x509 -in server.pem -noout -subject -issuer -ext subjectAltName,extendedKeyUsage 2>&1)"
out BOB_DATES "$(openssl x509 -in bob.pem -noout -dates)"

# --- FreeRADIUS: EAP z naszym certyfikatem, domyślny typ TLS, użytkownik PEAP, logowanie uwierzytelnień
R=/etc/freeradius/3.0
cp server.pem server.key ca.pem $R/certs/
chown freerad:freerad $R/certs/server.key
sed -i \
  -e 's|^\(\s*\)private_key_file = .*|\1private_key_file = ${certdir}/server.key|' \
  -e 's|^\(\s*\)certificate_file = .*|\1certificate_file = ${certdir}/server.pem|' \
  -e 's|^\(\s*\)ca_file = .*|\1ca_file = ${certdir}/ca.pem|' \
  -e 's|^\(\s*\)default_eap_type = md5|\1default_eap_type = tls|' \
  -e 's|^\(\s*\)tls_min_version = .*|\1tls_min_version = "1.2"|' \
  $R/mods-available/eap
sed -i 's|^\(\s*\)auth = no|\1auth = yes|' $R/radiusd.conf
printf 'alice@lab.test Cleartext-Password := "Correct-Horse-Battery-9"\n' >> $R/mods-config/files/authorize
freeradius -X > /w/radius.log 2>&1 &
for i in $(seq 30); do grep -q "Ready to process requests" /w/radius.log && break; sleep 1; done
out RADIUS_READY "$(grep -c 'Ready to process requests' /w/radius.log)"

# --- klient: eapol_test (suplikant 802.1X wpa_supplicant bez radia), Called-Station-Id jak z AP
run() { # nazwa plik_konfiguracji
  n=$(grep -c "Login" /w/radius.log || true)
  eapol_test -c $2 -a 127.0.0.1 -s testing123 -M 02:00:00:00:00:01 -N 30:s:AA-BB-CC-DD-EE-FF:LabCorp -t 8 > /w/$1.out 2>&1 || true
  sleep 0.5
  out "${1}_RESULT" "$(tail -n 1 /w/$1.out)"
  out "${1}_CLIENT" "$(grep -E 'CTRL-EVENT-EAP-(STARTED|PROPOSED|METHOD|SUCCESS|FAILURE|PEER-CERT)|TLS: (Certificate verification failed|.*alert)|OpenSSL: tls_connection|domain|Domain' /w/$1.out | head -n 12)"
  out "${1}_SERVER" "$(grep 'Login' /w/radius.log | tail -n +$((n+1)))"
  out "${1}_ATTR" "$(grep -E 'Access-(Accept|Reject|Challenge)|MS-MPPE-Recv-Key|Message-Authenticator|Called-Station-Id|NAS-Port-Type|EAP-Message' /w/$1.out | sort | uniq -c | sort -rn | head -n 8)"
}
tls() { # nazwa użytkownik(plik cert/klucz) ca_klienta domena
  cat > /w/$1.conf <<EOF
network={
  key_mgmt=WPA-EAP
  eap=TLS
  identity="$2@lab.test"
  ca_cert="/w/$3"
  domain_match="$4"
  client_cert="/w/$2.pem"
  private_key="/w/$2.key"
}
EOF
  run $1 /w/$1.conf
}
tls tls_ok alice ca.pem radius.lab.test
tls tls_rogue mallory ca.pem radius.lab.test
tls tls_expired bob ca.pem radius.lab.test
tls client_wrong_ca alice rogue.pem radius.lab.test
tls client_wrong_domain alice ca.pem radius.evil.test
peap() { # nazwa hasło
  cat > /w/$1.conf <<EOF
network={
  key_mgmt=WPA-EAP
  eap=PEAP
  identity="alice@lab.test"
  anonymous_identity="anonymous@lab.test"
  password="$2"
  phase2="auth=MSCHAPV2"
  ca_cert="/w/ca.pem"
  domain_match="radius.lab.test"
}
EOF
  run $1 /w/$1.conf
}
peap peap_ok Correct-Horse-Battery-9
peap peap_bad Password123
out OUTER_IDENTITY "$(grep -E 'User-Name = ' /w/radius.log | sort | uniq -c | sort -rn | head -n 6)"
out TLS_VERSION "$(grep -oE 'TLS 1\.[0-3]' /w/radius.log | sort | uniq -c)"
out TLS_ERRORS "$(grep -iE 'certificate (has )?expired|unknown ca|unable to get local issuer|verify error|alert' /w/radius.log | sed 's/^([0-9]*) *//' | sort | uniq -c | head -n 8)"
kill %1 2>/dev/null || true
