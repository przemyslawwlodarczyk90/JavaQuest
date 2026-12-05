#!/bin/bash
# Zbieranie dowodów (triage) z przejętego serwera — lab 19/08. Kolejność wg ulotności (RFC 3227):
# najpierw procesy i połączenia, potem pliki i logi. Każdy plik dowodowy dostaje SHA-256 w manifeście.
# Użycie: triage.sh KATALOG_WYJŚCIOWY PLIK_BAZY_FIM
OUT="$1"; BASE="$2"
mkdir -p "$OUT"/{volatile,files,logs,fim}
log() { echo "$(date -u +%FT%TZ) $*" >> "$OUT/chain_of_custody.txt"; }
log "start triage host=$(hostname) analityk=lab19 narzędzia=bash,procps,iproute2,coreutils"

# --- 1. ulotne: procesy (z prawdziwą ścieżką programu), połączenia, gniazda ---
ps -eo pid,ppid,user,lstart,args --sort=pid > "$OUT/volatile/ps.txt"
for p in /proc/[0-9]*; do
  pid=${p#/proc/}
  exe=$(readlink "$p/exe" 2>/dev/null) || continue
  cmd=$(tr '\0' ' ' < "$p/cmdline" 2>/dev/null)
  printf '%s\t%s\t%s\t%s\n' "$pid" "$(cat $p/comm 2>/dev/null)" "$exe" "$cmd"
done > "$OUT/volatile/proc_exe.tsv"
ss -tanp > "$OUT/volatile/ss.txt" 2>&1
ss -tlnp > "$OUT/volatile/listen.txt" 2>&1
log "ulotne zebrane"

# --- 2. pliki: miejsca trwałości, konta, tymczasowe, z metadanymi (mtime/ctime) ---
for f in /etc/cron.d/* /etc/crontab /root/.ssh/authorized_keys /etc/passwd /etc/sudoers.d/* /opt/app/application.properties; do
  [ -f "$f" ] || continue
  d="$OUT/files$(dirname "$f")"; mkdir -p "$d"; cp -p "$f" "$d/"
  stat -c '%n|%s|%U|%a|%Y|%Z' "$f" >> "$OUT/files/stat.txt"
done
find /tmp /dev/shm /var/tmp -xdev -type f 2>/dev/null | while read -r f; do
  stat -c '%n|%s|%U|%a|%Y|%Z' "$f" >> "$OUT/files/stat.txt"
  sha256sum "$f" >> "$OUT/files/tmp_hashes.txt"
done
log "pliki zebrane"

# --- 3. logi: lokalne i z centralnego kolektora (SIEM) ---
cp -p /var/log/app/access.log "$OUT/logs/access.local.log" 2>/dev/null
cp -p /collector/app-access.log "$OUT/logs/access.central.log" 2>/dev/null
cp -p /nsm/c2.pcap "$OUT/logs/" 2>/dev/null
log "logi zebrane (lokalne + kolektor + pcap NSM)"

# --- 4. FIM: porównanie z bazą sprzed incydentu ---
sha256sum -c "$BASE" 2>/dev/null | grep -v ': OK$' > "$OUT/fim/changed.txt"
find /etc /opt/app /root/.ssh /usr/local -xdev -type f 2>/dev/null | sort > "$OUT/fim/now_files.txt"
awk '{print $2}' "$BASE" | sort > "$OUT/fim/base_files.txt"
comm -13 "$OUT/fim/base_files.txt" "$OUT/fim/now_files.txt" > "$OUT/fim/added.txt"
log "FIM porównany"

# --- 5. manifest ---
(cd "$OUT" && find . -type f ! -name manifest.sha256 -print0 | sort -z | xargs -0 sha256sum > manifest.sha256)
log "manifest: $(wc -l < "$OUT/manifest.sha256") plików"
tar czf "$OUT.tgz" -C "$(dirname "$OUT")" "$(basename "$OUT")"
sha256sum "$OUT.tgz" | cut -d' ' -f1
