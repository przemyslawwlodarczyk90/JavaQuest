#!/bin/bash
# Lab 19/06: FIM — AIDE (baza i sprawdzenie) oraz osquery (stan + file_events) na serwerze z aplikacją Java.
# Atak: podmieniony app.jar (z podrobionym mtime), nowe konto z sudo, nasłuchujący port. Wyjście: KLUCZ<TAB>base64.
set -u
export DEBIAN_FRONTEND=noninteractive
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apt-get update -qq >/dev/null 2>&1
apt-get install -y -qq aide openjdk-17-jdk-headless python3 curl ca-certificates sudo procps unzip >/dev/null 2>&1
OSQ=$(curl -s https://api.github.com/repos/osquery/osquery/releases/latest | grep -o 'https://[^"]*/osquery_[0-9.]*-1.linux_amd64.deb' | head -1)
curl -sL "$OSQ" -o /tmp/osq.deb && dpkg -i /tmp/osq.deb >/dev/null 2>&1
out VERSIONS "$(aide --version 2>&1 | head -1); $(osqueryi --version 2>&1 | head -1); $(java -version 2>&1 | head -1)"
mkdir -p /w /opt/app /var/osquery /var/log/osquery && cd /w
for f in App.java Updater.java aide.conf aide-broad.conf osquery.conf; do sed 's/\r$//' /lab/$f > /w/$f; done

# ---------- aplikacja v1.4.2 (artefakt z potoku: znany SHA-256) ----------
useradd -r -s /usr/sbin/nologin app
mkdir -p build && javac -encoding UTF-8 -d build App.java
printf 'Main-Class: App\nImplementation-Version: 1.4.2\n' > manifest.txt
jar cfm /opt/app/app.jar manifest.txt -C build App.class
RELEASE_SHA=$(sha256sum /opt/app/app.jar | cut -d' ' -f1)
chown -R root:app /opt/app && chmod 0750 /opt/app && chmod 0640 /opt/app/app.jar
su -s /bin/sh app -c 'java -jar /opt/app/app.jar >/dev/null 2>&1 &'
sleep 3
out RELEASE_SHA "$RELEASE_SHA"
out APP_V1 "$(curl -s http://127.0.0.1:8080/)"

# ---------- bazy: AIDE (dostrojona i szeroka) + stan osquery ----------
aide --config aide.conf --init >/dev/null 2>&1; mv /var/lib/aide/aide.db.new /var/lib/aide/aide.db
aide --config aide-broad.conf --init >/dev/null 2>&1; mv /var/lib/aide/broad.db.new /var/lib/aide/broad.db
Q_JAR="SELECT f.path, h.sha256, f.size, f.mtime, f.ctime FROM file f JOIN hash h USING (path) WHERE f.path LIKE '/opt/app/%.jar';"
Q_USERS="SELECT username, uid, gid, shell, directory FROM users WHERE uid >= 1000 OR uid = 0;"
Q_PORTS="SELECT DISTINCT lp.port, lp.address, p.name, p.uid FROM listening_ports lp JOIN processes p USING (pid) WHERE lp.protocol = 6 AND lp.port > 0;"
Q_SUDO="SELECT f.path, h.sha256 FROM file f JOIN hash h USING (path) WHERE f.directory = '/etc/sudoers.d';"
for q in JAR USERS PORTS SUDO; do v="Q_$q"; osqueryi --json "${!v}" > /w/base_$q.json 2>/dev/null; done
osqueryd --config_path=/w/osquery.conf --flagfile=/dev/null --daemonize=true --disable_watchdog=true >/dev/null 2>&1
sleep 12

# ---------- zwykła praca systemu (szum) ----------
for i in $(seq 1 50); do logger "app heartbeat $i"; echo "$(date) INFO request $i" >> /var/log/app.log; done
apt-get install -y -qq jq >/dev/null 2>&1          # legalna instalacja pakietu (zmienia /var, /etc?)
sleep 2

# ---------- atak ----------
mkdir -p evil && cp build/App.class evil/ && javac -encoding UTF-8 -d evil Updater.java
cp -p /opt/app/app.jar /tmp/orig.jar
jar cfm /opt/app/app.jar manifest.txt -C evil App.class -C evil Updater.class
touch -r /tmp/orig.jar /opt/app/app.jar                      # podrobiony mtime = jak oryginał
chown root:app /opt/app/app.jar && chmod 0640 /opt/app/app.jar
useradd -m -u 1002 -s /bin/bash svc-monitor
echo 'svc-monitor ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/90-monitor && chmod 0440 /etc/sudoers.d/90-monitor
su svc-monitor -c 'python3 -m http.server 4444 --bind 0.0.0.0 >/dev/null 2>&1 &'
sleep 12

# ---------- wykrywanie ----------
out AIDE_TUNED "$(aide --config aide.conf --check 2>&1)"
out AIDE_TUNED_RC "$(aide --config aide.conf --check >/dev/null 2>&1; echo $?)"
out AIDE_BROAD "$(aide --config aide-broad.conf --check 2>&1)"
for q in JAR USERS PORTS SUDO; do v="Q_$q"; osqueryi --json "${!v}" > /w/now_$q.json 2>/dev/null; done
out OSQ_STATE "$(python3 - <<'PY'
import json
r = {}
for q in ("JAR", "USERS", "PORTS", "SUDO"):
    b = json.load(open(f"/w/base_{q}.json")); n = json.load(open(f"/w/now_{q}.json"))
    key = lambda x: json.dumps(x, sort_keys=True)
    bk, nk = {key(x) for x in b}, {key(x) for x in n}
    r[q] = {"base": b, "now": n, "added": [x for x in n if key(x) not in bk], "removed": [x for x in b if key(x) not in nk]}
print(json.dumps(r))
PY
)"
out OSQ_EVENTS "$(cat /var/log/osquery/osqueryd.results.log 2>/dev/null)"
out JAR_LIST "$(unzip -l /tmp/orig.jar | tail -n +4 | head -n -2 | awk '{print $4}'; echo ---; unzip -l /opt/app/app.jar | tail -n +4 | head -n -2 | awk '{print $4}')"
out JAR_STAT "$(stat -c '%n size=%s mtime=%y ctime=%z' /tmp/orig.jar /opt/app/app.jar)"
out NOW_SHA "$(sha256sum /opt/app/app.jar | cut -d' ' -f1)"
echo DONE
