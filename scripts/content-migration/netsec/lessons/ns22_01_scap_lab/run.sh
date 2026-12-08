# Lab 22/01: OpenSCAP i CIS Level 1 Server dla AlmaLinux 9. Fazy: BEFORE, FIX (10 poprawek), DRIFT (ręczna zmiana), AUTO (--remediate).
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
# pakiet jądra i brak /.dockerenv sprawiają, że reguły systemowe nie są pomijane jako „kontener”
rm -f /.dockerenv
dnf install -y -q openscap-scanner scap-security-guide openssh-server openssh-clients sudo audit rsyslog chrony firewalld crypto-policies-scripts kernel-core procps-ng python3 >/tmp/dnf.log 2>&1
DS=$(ls /usr/share/xml/scap/ssg/content/*ds.xml | head -1); P=xccdf_org.ssgproject.content_profile_cis_server_l1
ssh-keygen -A >/dev/null; useradd -m jan; echo 'jan ALL=(ALL) NOPASSWD: /usr/bin/id' > /etc/sudoers.d/jan; chmod 440 /etc/sudoers.d/jan
ssh-keygen -q -t ed25519 -N '' -f /root/k; install -d -m 700 -o jan /home/jan/.ssh; install -m 600 -o jan /root/k.pub /home/jan/.ssh/authorized_keys; mkdir -p /root/.ssh; cp /root/k.pub /root/.ssh/authorized_keys; chmod 700 /root/.ssh; chmod 600 /root/.ssh/authorized_keys
rm -f /run/nologin
work() { # czy da się pracować: logowanie jan, sudo, logowanie root
  pkill -x sshd; sleep 0.5; E=$(/usr/sbin/sshd 2>&1); sleep 0.5
  O="-i /root/k -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR -o ConnectTimeout=5 -o BatchMode=yes"
  printf '{"sshd":"%s","jan":"%s","sudo":"%s","root":"%s"}' "$(printf '%s' "$E" | head -c 120 | tr -d '"\n')" "$(ssh $O jan@127.0.0.1 id -un 2>/dev/null | tail -1)" "$(ssh $O jan@127.0.0.1 sudo -n id -u 2>/dev/null | tail -1)" "$(ssh $O root@127.0.0.1 id -un 2>/dev/null | tail -1)"; }
scan() { # $1 = nazwa, reszta = opcje
  N=$1; shift; s=$(date +%s)
  oscap xccdf eval "$@" --profile $P --results /tmp/$N.xml $DS >/tmp/$N.txt 2>/tmp/$N.err; e=$(date +%s)
  out $N "$(python3 - /tmp/$N.xml $((e-s)) <<'EOF'
import json,sys,xml.etree.ElementTree as E
n='{http://checklists.nist.gov/xccdf/1.2}'
t=E.parse(sys.argv[1]).getroot();r=t.findall('.//'+n+'TestResult')[-1]
res={};sev={}
for x in r.findall(n+'rule-result'):
    v=x.find(n+'result').text
    if v=='notselected': continue
    i=x.get('idref').split('content_rule_')[1]
    res.setdefault(v,[]).append(i); sev[i]=x.get('severity')
print(json.dumps({"count":{k:len(v) for k,v in res.items()},"score":round(float(r.find(n+'score').text),1),"fail":sorted(res.get('fail',[])),"fixed":len(res.get('fixed',[])),"sev":{i:sev[i] for i in res.get('fail',[])},"sec":int(sys.argv[2])}))
EOF
)"; }
out W_BEFORE "$(work)"; scan BEFORE
install -m 600 <(sed 's/\r$//' /lab/00-hardening.conf) /etc/ssh/sshd_config.d/00-hardening.conf
echo 'Defaults use_pty' > /etc/sudoers.d/10-cis; chmod 440 /etc/sudoers.d/10-cis; visudo -c >/dev/null || out VISUDO bad
out W_HALF "$(work)"; scan HALF   # sshd blokuje roota, ale obraz ma sprzeczny plik 25-permitrootlogin.conf
rm -f /etc/ssh/sshd_config.d/25-permitrootlogin.conf
out W_FIX "$(work)"; scan FIX
echo 'PermitRootLogin yes' > /etc/ssh/sshd_config.d/00-awaria.conf
out W_DRIFT "$(work)"; scan DRIFT; rm /etc/ssh/sshd_config.d/00-awaria.conf
scan AUTO --remediate; rm -f /run/nologin
out W_AUTO "$(work)"; scan FINAL
out VER "$(oscap --version | head -1); $(rpm -q scap-security-guide)"
out END ok
