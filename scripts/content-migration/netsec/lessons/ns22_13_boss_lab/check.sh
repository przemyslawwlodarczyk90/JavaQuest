#!/bin/sh
# Sprawdzenie konfiguracji serwera WWW z zewnątrz. Użycie: check.sh HOST. Wyjście: KLUCZ<TAB>base64.
H=$1
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 | tr -d '\n')"; }
out nmap "$(nmap -Pn -n -sV -p 80,443 --script ssl-enum-ciphers -oX - "$H" 2>/dev/null)"
out naglowki "$(curl -sk -D - -o /dev/null "https://$H/" | tr -d '\r')"
out strona "$(curl -sk -o /dev/null -w '%{http_code}' "https://$H/")"
out http "$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "http://$H/")"
out backup "$(curl -sk "https://$H/backup/" | grep -o 'sklep-[0-9-]*\.sql' | head -1)"
out backup_plik "$(curl -sk -o /dev/null -w '%{http_code}' "https://$H/backup/sklep-2026-11-30.sql")"
out status "$(curl -sk "https://$H/nginx_status" | head -1)"
