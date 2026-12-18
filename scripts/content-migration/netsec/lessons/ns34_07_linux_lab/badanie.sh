#!/bin/bash
# Działa w tym samym kontenerze po zdarzeniu: najpierw dane ulotne, potem pliki. Wynik: KLUCZ<TAB>WARTOŚĆ, wiersze rozdzielone znakiem |.
set -u
export TZ=UTC LC_ALL=C.UTF-8
w() { printf '%s\t%s\n' "$1" "$2"; }
l() { tr '\t' ' ' | tr '\n' '|'; }
S=$(cat /tmp/.start)
# 1. proces z programu, którego nie ma na dysku
P=$(for x in /proc/[0-9]*; do r=$(readlink $x/exe 2>/dev/null) && case "$r" in *' (deleted)') echo "${x#/proc/}";; esac; done | head -1)
w exe "$(readlink /proc/$P/exe)"; w cmdline "$(tr '\0' ' ' < /proc/$P/cmdline)"; w cwd "$(readlink /proc/$P/cwd)"; w uid "$(awk '/^Uid/{print $2}' /proc/$P/status)"
w env "$(tr '\0' '\n' < /proc/$P/environ | grep KLUCZ_LAB)"
cp /proc/$P/exe /dowody/kopia-agent.odzyskany; w exe_zgodny "$(cmp -s /dowody/kopia-agent.odzyskany /usr/bin/perl && echo tak || echo nie)"; w exe_bajtow "$(stat -c %s /dowody/kopia-agent.odzyskany)"
F=$(for x in /proc/$P/fd/*; do case "$(readlink $x)" in *lista.txt*) echo $x;; esac; done | head -1); w fd "$(readlink $F)"
cat $F > /dowody/lista.odzyskana; w lista_wierszy "$(wc -l < /dowody/lista.odzyskana)"; w lista_pierwszy "$(head -1 /dowody/lista.odzyskana)"
I=$(for x in /proc/$P/fd/*; do readlink $x; done | sed -n 's/socket:\[\([0-9]*\)\]/\1/p' | head -1); w gniazdo "$(awk -v i="$I" '$10==i{print $2" "$3" "$4}' /proc/$P/net/tcp)"
# 2. historia i logi
w historia "$(cat /home/deploy/.bash_history | sed 's/^#\([0-9]*\)$/#CZAS/' | l)"; w historia_czasy "$(grep -c '^#[0-9]' /home/deploy/.bash_history)"
w auth_rozmiar "$(stat -c %s /var/log/auth.log)"; w auth_stary "$(zgrep -h '198.51.100.23' /var/log/auth.log.2.gz | l)"; w grep_bez_gz "$(grep -l '198.51.100.23' /var/log/auth.log* 2>/dev/null | wc -l)"; w zgrep_gz "$(zgrep -l '198.51.100.23' /var/log/auth.log* 2>/dev/null | wc -l)"
# 3. czasy pliku, który udaje stary
w cron_stat "$(stat -c '%y|%z|%w' /etc/cron.d/sysstat-old)"; w cron_wpis "$(cat /etc/cron.d/sysstat-old)"
# 4. pliki z pakietów
w dpkg "$(dpkg -V coreutils 2>/dev/null | grep -v ^missing)"
# 5. oś: ctime po początku zdarzenia, sekundy od startu
w os "$(find / -xdev \( -path /proc -o -path /sys -o -path /dowody -o -path /uac -o -path /tmp \) -prune -o \( -type f -o -type d \) -newerct "@$S" -printf '%C@ %T@ %y %p\n' 2>/dev/null | sort -n | awk -v s="$S" '{printf "%.1f %s %s %s\n",$1-s,($2<s?"mtime-stary":"-"),$3,$4}' | l)"
w find_mtime "$(find /etc -xdev -type f -newermt "@$S" 2>/dev/null | grep -c sysstat-old)"; w find_ctime "$(find /etc -xdev -type f -newerct "@$S" 2>/dev/null | grep -c sysstat-old)"
