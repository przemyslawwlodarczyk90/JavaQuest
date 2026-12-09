#!/bin/bash
# Łatanie glibc na serwerze z obrazu Debian 12.0 (lipiec 2023): wersja, test podatności, aktualizacja, procesy ze starą
# biblioteką, restart. Wyjście: KLUCZ<TAB>base64. Uruchamiane w debian:12.0 przez stdin (bash -s).
set +e
export DEBIAN_FRONTEND=noninteractive
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
ver() { dpkg-query -W -f='${Version}' libc6; }
# Test opublikowany przez Qualys dla CVE-2023-4911 (Looney Tunables): podatny ld.so przepełnia bufor przy podwójnym
# tunable i program setuid kończy się SIGSEGV (kod 139). Uruchamiany jako nobody, by su działał w trybie AT_SECURE.
tun() {
  setpriv --reuid 65534 --regid 65534 --clear-groups \
    env -i "GLIBC_TUNABLES=glibc.malloc.mxfast=glibc.malloc.mxfast=A" "Z=$(printf '%08192x' 1)" /usr/bin/su --help >/dev/null 2>&1
  echo $?
}
# procesy z usuniętymi (starymi) plikami bibliotek w pamięci, bez podpowłok samego skryptu (bash o PID innym niż 1)
stale() {
  for p in /proc/[0-9]*; do
    n=$(cat "$p/comm" 2>/dev/null); i=${p#/proc/}
    [ "$n" = bash ] && [ "$i" != 1 ] && continue
    grep -q 'lib.*(deleted)' "$p/maps" 2>/dev/null && echo "$i $n"
  done | sort -n
}
libmap() { grep -E 'libc\.so|libc-' "/proc/$1/maps" | awk '{print $6, $7}' | sort -u; }

out wersja_przed "$(ver)"
out test_przed "$(tun)"
# „usługa” uruchomiona przed łatką
sleep 3600 &
SVC=$!
apt-get update -qq >/dev/null 2>&1
UPG=$(apt list --upgradable 2>/dev/null | grep /)
out do_aktualizacji "$(printf '%s\n' "$UPG" | grep -c .)"
out z_security "$(printf '%s\n' "$UPG" | grep -c -- '-security')"
out lista "$UPG"
apt-get install -y -qq --only-upgrade libc6 libc-bin >/tmp/apt.log 2>&1
out apt_kod "$?"
out wersja_po "$(ver)"
CL=$(zcat /usr/share/doc/libc6/changelog.Debian.gz)
# wersja, która wprowadziła poprawkę CVE-2023-4911
out poprawka "$(printf '%s\n' "$CL" | awk '/^glibc \(/{v=$2} /CVE-2023-4911/{print v; exit}' | tr -d '()')"
# CVE wymienione w changelogu od wersji 2.36-9
NEWCL=$(printf '%s\n' "$CL" | awk '/^glibc \(2\.36-9\)/{exit} {print}')
out cve_w_changelogu "$(printf '%s\n' "$NEWCL" | grep -oE 'CVE-[0-9]{4}-[0-9]+' | sort -u)"
out wpisy_changelogu "$(printf '%s\n' "$NEWCL" | grep -c '^glibc (')"
out test_po "$(tun)"
out mapa_uslugi "$(libmap $SVC)"
sleep 30 &
NEW=$!
out mapa_nowego "$(libmap $NEW)"
kill $NEW
# jak checkrestart/needrestart: procesy, które nadal mają w pamięci usunięte (stare) pliki bibliotek
out do_restartu "$(stale)"
kill $SVC
sleep 3600 &
SVC2=$!
out mapa_po_restarcie "$(libmap $SVC2)"
out do_restartu_po "$(stale)"
kill $SVC2
