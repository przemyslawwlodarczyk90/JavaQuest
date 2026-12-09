# Jeden obraz dla całego labu: serwer DNS (BIND), proste usługi WWW (Python) i narzędzia odkrywania (dig, nmap, curl, openssl).
FROM alpine:3.22
RUN apk add --no-cache bind bind-tools nmap nmap-scripts curl openssl python3 jq
COPY srv.py gen_pki.sh discover.sh named.conf db.sklep.test db.chmura.test words.txt /lab/
