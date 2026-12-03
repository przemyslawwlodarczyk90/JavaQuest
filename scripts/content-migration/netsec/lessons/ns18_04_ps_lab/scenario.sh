#!/bin/bash
# Scenariusz labu 18/04 (kontener mcr.microsoft.com/powershell:lts-debian-12): PowerShell 7 zapisuje bloki skryptów do syslog.
# Ładunek: trzy warstwy zaciemnienia (-EncodedCommand → Invoke-Expression z Base64 → sklejanie łańcuchów); ostatnia warstwa
# tylko WYPISUJE, co zrobiłby atakujący (bez połączeń sieciowych). Dwa przebiegi: logowanie włączone i wyłączone.
set +e
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq >/dev/null 2>&1 && apt-get install -y -qq rsyslog >/dev/null 2>&1
rsyslogd 2>/dev/null; sleep 1
P=$(dirname "$(readlink -f "$(which pwsh)")")

STAGE3='$u = "http://198.51.100.7/" + "stage2.ps1"; $wc = "Net." + "WebClient"; Write-Output ("[symulacja] pobrałbym " + $u + " przez " + $wc + " i uruchomił w pamięci")'
B3=$(printf '%s' "$STAGE3" | iconv -f UTF-8 -t UTF-16LE | base64 -w0)
STAGE2="\$s = [Text.Encoding]::Unicode.GetString([Convert]::FromBase64String('$B3')); I\`EX \$s"
B2=$(printf '%s' "$STAGE2" | iconv -f UTF-8 -t UTF-16LE | base64 -w0)
STAGE1="\$x = 'Invoke-' + 'Expression'; & \$x ([Text.Encoding]::Unicode.GetString([Convert]::FromBase64String('$B2')))"
ENC=$(printf '%s' "$STAGE1" | iconv -f UTF-8 -t UTF-16LE | base64 -w0)

run() {   # $1 = etykieta, $2 = konfiguracja
  printf '%s' "$2" > "$P/powershell.config.json"
  : > /var/log/syslog
  echo "OUT_$1	$(pwsh -NoLogo -NoProfile -EncodedCommand "$ENC" 2>&1 | tr '\n' ' ')"
  sleep 2
  echo "LOG_$1	$(grep 'powershell\[' /var/log/syslog | base64 -w0)"
}
run ON  '{ "PowerShellPolicies": { "ScriptBlockLogging": { "EnableScriptBlockLogging": true } }, "LogLevel": "Verbose" }'
run OFF '{ "LogLevel": "Verbose" }'
echo "ENC_LEN	${#ENC}"
echo "ENC_HEAD	${ENC:0:60}"
echo "VERSION	$(pwsh -v)"
