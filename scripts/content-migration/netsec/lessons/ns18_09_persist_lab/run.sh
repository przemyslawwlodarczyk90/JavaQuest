#!/bin/bash
# Lab 18/09: trwałość i ruch boczny w Windows — wykrywanie regułami Sigma (hayabusa) na zbiorze EVTX-ATTACK-SAMPLES.
# W kontenerze debian:12: pobiera statyczny (musl) silnik hayabusa z regułami Sigma oraz publiczny zbiór nagrań ataków
# (S. Bousseaden), uruchamia dfir-timeline ograniczony do reguł z tagami attack.persistence i attack.lateral_movement
# (JSON), a analyze.py agreguje wykrycia wg poziomu, taktyki i mechanizmu trwałości/ruchu bocznego. Wypisuje JSON.
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq >/dev/null 2>&1
apt-get install -y -qq curl ca-certificates unzip python3 >/dev/null 2>&1
cd /tmp
URL=$(curl -s https://api.github.com/repos/Yamato-Security/hayabusa/releases/latest | grep -o 'https://[^"]*lin-x64-musl.zip' | head -1)
curl -sL "$URL" -o hb.zip
unzip -q hb.zip -d /opt/hb
BIN=$(find /opt/hb -maxdepth 2 -name 'hayabusa*' -type f | head -1)
chmod +x "$BIN"
mkdir -p /data
curl -sL https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES/archive/refs/heads/master.tar.gz | tar xz -C /data
SRC=/data/EVTX-ATTACK-SAMPLES-master
cd "$(dirname "$BIN")"
"$BIN" dfir-timeline -d "$SRC" -o /tmp/out.json -t json -w -Q -C \
  --include-tag attack.persistence,attack.lateral_movement >/dev/null 2>&1
python3 /lab9/analyze.py /tmp/out.json
