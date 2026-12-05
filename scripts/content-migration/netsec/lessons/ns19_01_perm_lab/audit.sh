#!/bin/bash
# Audyt uprawnień serwera Linux (lab 19/01). Wypisuje wiersze: FINDING<TAB>kategoria<TAB>szczegół
# Argument: plik z bazową listą plików SUID/SGID (zrobiony na czystym systemie — jak baza FIM).
BASE="$1"
GTFO="vim vi nano less more find awk gawk python3 perl tar env bash sh cp tee man git zip ruby node java"

# 1) SUID/SGID spoza bazy
find / -xdev \( -perm -4000 -o -perm -2000 \) -type f 2>/dev/null | sort > /tmp/suid_now
comm -13 "$BASE" /tmp/suid_now | while read -r f; do
  printf 'FINDING\tSUID/SGID spoza bazy\t%s (%s)\n' "$f" "$(stat -c '%A %U' "$f")"
done

# 2) reguły sudo
for u in $(awk -F: '$3>=1000 && $3<60000 {print $1}' /etc/passwd); do
  sudo -l -U "$u" 2>/dev/null | sed -n '/may run the following/,$p' | tail -n +2 | sed 's/^ *//' | while read -r rule; do
    [ -z "$rule" ] && continue
    if echo "$rule" | grep -q 'NOPASSWD: ALL\|(ALL) ALL$\|(ALL : ALL) ALL$'; then
      printf 'FINDING\tsudo: pełny root\t%s: %s\n' "$u" "$rule"
    fi
    if echo "$rule" | grep -q '\*'; then
      printf 'FINDING\tsudo: symbol wieloznaczny\t%s: %s\n' "$u" "$rule"
    fi
    for b in $GTFO; do
      if echo "$rule" | grep -Eq "/$b(,|$| )"; then
        printf 'FINDING\tsudo: program z ucieczką do powłoki\t%s: %s\n' "$u" "$b"
      fi
    done
  done
done

# 3) file capabilities
getcap -r / 2>/dev/null | while read -r line; do
  if echo "$line" | grep -Eq 'cap_(setuid|setgid|sys_admin|sys_ptrace|dac_override|dac_read_search|sys_module|chown|fowner)'; then
    printf 'FINDING\tniebezpieczna capability pliku\t%s\n' "$line"
  fi
done

# 4) dodatkowe konta z UID 0
awk -F: '$3==0 && $1!="root" {print $1}' /etc/passwd | while read -r u; do
  printf 'FINDING\tdrugie konto UID 0\t%s\n' "$u"
done

# 5) pliki zapisywalne dla wszystkich w katalogu aplikacji i /etc
find /opt/app /etc -xdev -type f -perm -0002 2>/dev/null | while read -r f; do
  printf 'FINDING\tplik zapisywalny dla wszystkich\t%s (%s)\n' "$f" "$(stat -c '%A %U:%G' "$f")"
done

# 6) sekrety czytelne dla innych
grep -rlE 'password|secret' /opt/app 2>/dev/null | while read -r f; do
  m=$(stat -c '%a' "$f")
  if [ $((8#$m & 4)) -ne 0 ]; then
    printf 'FINDING\tsekret czytelny dla wszystkich\t%s (%s)\n' "$f" "$(stat -c '%A %U:%G' "$f")"
  fi
done

# 7) procesy nasłuchujące jako root
ss -ltnpH 2>/dev/null | while read -r line; do
  pid=$(echo "$line" | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)
  [ -z "$pid" ] && continue
  usr=$(ps -o user= -p "$pid" | tr -d ' ')
  port=$(echo "$line" | awk '{print $4}' | sed 's/.*://')
  cmd=$(ps -o comm= -p "$pid")
  if [ "$usr" = "root" ]; then
    printf 'FINDING\tusługa sieciowa jako root\t%s (pid %s) na porcie %s\n' "$cmd" "$pid" "$port"
  fi
done
exit 0
