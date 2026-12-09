#!/bin/sh
# CA labu i certyfikaty, które sklep wystawiał przez ostatnie lata. Każdy wystawiony certyfikat trafia też do /pki/ct.json
# w formacie zbliżonym do crt.sh — tak jak publiczne CA zapisują certyfikaty w dziennikach Certificate Transparency.
set -e
cd /pki
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout ca.key -out ca.pem -subj "/CN=Lab Public CA R1" \
  -not_before 20240101000000Z -not_after 20341231000000Z 2>/dev/null
echo "[" > ct.json
first=1
cert() { # nazwa_pliku "SAN1,SAN2" od do
  f=$1; sans=$2; nb=$3; na=$4
  cn=$(echo "$sans" | cut -d, -f1)
  ext=$(echo "$sans" | sed 's/^/DNS:/; s/,/,DNS:/g')
  echo "subjectAltName=$ext" > "$f.ext"
  openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout "$f.key" -subj "/CN=$cn" 2>/dev/null \
    | openssl x509 -req -CA ca.pem -CAkey ca.key -set_serial "0x$(openssl rand -hex 8)" -not_before "${nb}000000Z" -not_after "${na}000000Z" \
      -extfile "$f.ext" -out "$f.pem"
  rm -f "$f.ext"
  [ $first = 1 ] || echo "," >> ct.json
  first=0
  printf '{"name_value":"%s","not_before":"%s","not_after":"%s","issuer_name":"CN=Lab Public CA R1","serial_number":"%s"}' \
    "$(echo "$sans" | sed 's/,/\\n/g')" "$nb" "$na" "$(openssl x509 -in "$f.pem" -noout -serial | cut -d= -f2)" >> ct.json
}
cert old-shop "old-shop.sklep.test" 20240101 20250101
cert cdn "cdn.sklep.test" 20250501 20260531
cert vpn "vpn.sklep.test" 20250920 20261020
cert jenkins "jenkins-ops.sklep.test" 20260115 20270210
cert stage-api "stage-api.sklep.test" 20260301 20270331
cert www "sklep.test,www.sklep.test" 20260601 20270601
cert api "api.sklep.test" 20260801 20270901
cert dev "*.dev.sklep.test" 20260901 20270930
echo "]" >> ct.json
chmod 644 /pki/*
