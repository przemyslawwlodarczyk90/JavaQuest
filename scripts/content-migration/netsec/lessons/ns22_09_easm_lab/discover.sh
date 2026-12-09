#!/bin/sh
# Odkrywanie zewnętrznej powierzchni własnej domeny: CT → DNS → porty → HTTP/TLS. Wyjście: KLUCZ<TAB>base64.
# Użycie: discover.sh IP_SERWERA_DNS DOMENA
DNS=$1; D=$2
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 | tr -d '\n')"; }

# 1. nazwy z dziennika CT (crt.sh: name_value, kilka nazw rozdzielonych \n)
CT=$(jq -r '.[].name_value' /pki/ct.json | tr 'A-Z' 'a-z' | sort -u)
out ct "$CT"
# 2. słownik: typowe nazwy hostów
BR=$(sed "s/\$/.$D/" /lab/words.txt)
CAND=$(printf '%s\n%s\n%s\n' "$CT" "$BR" "$D" | grep -v '^\*' | sort -u)
# 3. DNS: status, CNAME, adres
DNSRES=""
for n in $CAND; do
  st=$(dig @"$DNS" +norecurse +noall +comments "$n" A | sed -n 's/.*status: \([A-Z]*\).*/\1/p' | head -1)
  cn=$(dig @"$DNS" +norecurse +short "$n" CNAME | head -1)
  a=$(dig @"$DNS" +norecurse +short "$n" A | grep -E '^[0-9.]+$' | head -1)
  if [ -n "$cn" ]; then
    st2=$(dig @"$DNS" +norecurse +noall +comments "$cn" A | sed -n 's/.*status: \([A-Z]*\).*/\1/p' | head -1)
  else st2=""; fi
  DNSRES="$DNSRES$n|$st|$cn|$st2|$a
"
done
out dns "$DNSRES"
# wildcard: losowa nazwa w poddomenie z certyfikatu wieloznacznego
out wildcard "$(dig @"$DNS" +norecurse +noall +comments "x$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n').dev.$D" A | sed -n 's/.*status: \([A-Z]*\).*/\1/p')"
# transfer strefy (ma być odrzucony)
out axfr "$(dig @"$DNS" "$D" AXFR +time=3 +tries=1 2>&1 | tail -3)"
# 4. porty na adresach z DNS
IPS=$(printf '%s' "$DNSRES" | cut -d'|' -f5 | grep . | sort -u)
out nmap "$(nmap -sV -Pn -n --version-light -p 22,25,80,443,8080,8443 -oX - $IPS 2>/dev/null)"
# 5. HTTP i TLS dla każdej nazwy z adresem
WEB=""
for line in $(printf '%s' "$DNSRES" | grep -E '\|[0-9.]+$'); do
  n=$(echo "$line" | cut -d'|' -f1); ip=$(echo "$line" | cut -d'|' -f5)
  for pp in https:443 http:80 http:8080; do
    sch=${pp%%:*}; port=${pp##*:}
    r=$(curl -sk -m 4 -D - -o /tmp/b --resolve "$n:$port:$ip" "$sch://$n:$port/" 2>/dev/null) || continue
    code=$(printf '%s' "$r" | head -1 | cut -d' ' -f2)
    title=$(sed -n 's:.*<title>\(.*\)</title>.*:\1:p' /tmp/b | head -1)
    hdr=$(printf '%s' "$r" | grep -iE '^(server|x-[a-z-]+):' | tr -d '\r' | tr '\n' ';')
    tls=""
    if [ "$sch" = https ]; then
      tls=$(echo | openssl s_client -connect "$ip:$port" -servername "$n" 2>/dev/null | openssl x509 -noout -enddate -ext subjectAltName 2>/dev/null | tr '\n' ' ' | sed 's/  */ /g')
    fi
    WEB="$WEB$n|$sch|$port|$code|$title|$hdr|$tls
"
  done
done
out web "$WEB"
