#!/bin/bash
# Lab 19/07: obowiązkowa kontrola dostępu — Landlock (realna blokada), AppArmor (kompilacja profilu),
# SELinux (audit2why/audit2allow na odmowach AVC). Kontener debian:12. Wyjście: KLUCZ<TAB>base64.
set -u
export DEBIAN_FRONTEND=noninteractive
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apt-get update -qq >/dev/null 2>&1
apt-get install -y -qq openjdk-17-jdk-headless gcc libc6-dev linux-libc-dev curl apparmor \
  policycoreutils-python-utils selinux-policy-default procps >/dev/null 2>&1
mkdir -p /w /opt/app /var/lib/app/tmp && cd /w
for f in sandbox.c MacApp.java opt.app.orders avc.log; do sed 's/\r$//' /lab/$f > /w/$f; done
gcc -O2 -o /usr/local/bin/sandbox sandbox.c 2>&1 | head -5
cp MacApp.java /opt/app/
printf 'spring.datasource.password=Sup3rTajne!\n' > /opt/app/application.properties
JAVA=/usr/lib/jvm/java-17-openjdk-amd64/bin/java
JOPTS="-XX:-UsePerfData -Djava.io.tmpdir=/var/lib/app/tmp"
ACTIONS="r_props:/read?f=/opt/app/application.properties
r_shadow:/read?f=/etc/shadow
w_data:/write?f=/var/lib/app/data.txt
w_cron:/write?f=/etc/cron.d/backdoor
w_code:/write?f=/opt/app/evil.jar
exec_sh:/exec?cmd=id"
run_actions() {
  local res=""
  while IFS=: read -r name path; do
    res="$res$name	$(curl -s "http://127.0.0.1:8080$path")
"
  done <<< "$ACTIONS"
  printf '%s' "$res"
}
wait_up() { for i in $(seq 1 180); do curl -s http://127.0.0.1:8080/ >/dev/null 2>&1 && return 0; sleep 0.5; done; return 1; }

# ---------- 1) bez MAC: Java jako root ----------
$JAVA $JOPTS /opt/app/MacApp.java > /tmp/a.log 2>&1 &
P=$!; wait_up
out WHOAMI_PLAIN "$(curl -s http://127.0.0.1:8080/)"
out PLAIN "$(run_actions)"
kill $P; wait $P 2>/dev/null; rm -f /etc/cron.d/backdoor /opt/app/evil.jar /var/lib/app/data.txt

# ---------- 2) Landlock: ten sam root, ta sama aplikacja ----------
RULES="--exec /usr/lib/jvm /usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2
--ro /usr /lib /lib64 /opt/app /proc /sys /dev/urandom /dev/random /etc/java-17-openjdk /etc/ssl /etc/passwd /etc/group /etc/nsswitch.conf /etc/hosts /etc/host.conf /etc/resolv.conf /etc/localtime /etc/ld.so.cache
--rw /var/lib/app /dev/null"
out SANDBOX_RULES "$RULES"
sandbox $RULES -- $JAVA $JOPTS /opt/app/MacApp.java > /tmp/b.log 2>&1 &
P=$!; wait_up || out SANDBOX_FAIL "$(cat /tmp/b.log)"
out WHOAMI_LL "$(curl -s http://127.0.0.1:8080/)"
out LANDLOCK "$(run_actions)"
JP=$(pgrep -f 'MacApp.java' | head -1)
out LL_STATUS "$(grep -E '^(Uid|NoNewPrivs)' /proc/$JP/status)"
out LL_STDERR "$(head -3 /tmp/b.log)"
out LL_FILES "$(ls /etc/cron.d/backdoor /opt/app/evil.jar /var/lib/app/data.txt 2>&1)"
kill $P; wait $P 2>/dev/null

# ---------- 3) AppArmor: kompilacja profilu (bez ładowania — AppArmor wyłączony w jądrze WSL2) ----------
out AA_ENABLED "$(cat /sys/module/apparmor/parameters/enabled 2>&1)"
out AA_PARSE "$(apparmor_parser -Q -T -K /w/opt.app.orders 2>&1; echo rc=$?)"
sed 's/network inet stream,/network inet stream/' /w/opt.app.orders > /w/broken
out AA_BROKEN "$(apparmor_parser -Q -T -K /w/broken 2>&1; echo rc=$?)"
out AA_RULES "$(grep -cE '^\s+(/|deny|network|capability|@)' /w/opt.app.orders)"

# ---------- 4) SELinux: audit2why i audit2allow na odmowach AVC ----------
POL=$(ls /etc/selinux/default/policy/policy.* | head -1)
out SE_WHY "$(audit2why -p $POL -i /w/avc.log 2>&1)"
out SE_ALLOW "$(audit2allow -p $POL -i /w/avc.log 2>&1)"
(cd /w && audit2allow -p $POL -i /w/avc.log -M blindfix >/dev/null 2>&1)
out SE_TE "$(cat /w/blindfix.te 2>&1)"
out SE_BOOL "$(getsebool -a 2>&1 | head -2; sesearch --version 2>&1 | head -1)"
echo DONE
