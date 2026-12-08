# Lab 21/06: audyt dwóch konfiguracji sshd (ssh-audit) oraz zdzieranie STARTTLS. Wszystko na loopback kontenera.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apk add -q openssh ssh-audit python3 openssl coreutils >/dev/null 2>&1
ssh-keygen -A >/dev/null; mkdir -p /run/sshd; addgroup ssh-users; adduser -D -G ssh-users jan; echo 'jan:Haslo-labu-1' | chpasswd 2>/dev/null
ssh-keygen -q -t ed25519 -N '' -f /root/k; mkdir -p /home/jan/.ssh; cp /root/k.pub /home/jan/.ssh/authorized_keys; chown -R jan /home/jan/.ssh; chmod 700 /home/jan/.ssh
for c in legacy:2222 hardened:2223; do
  n=${c%:*}; p=${c#*:}; sed 's/\r$//' /lab/$n.conf > /$n.conf
  /usr/sbin/sshd -f /$n.conf || out ERR_$n "$(/usr/sbin/sshd -t -f /$n.conf 2>&1)"; sleep 0.5
  # audyt na końcu: OpenSSH 10 domyślnie karze adresy skanujące (PerSourcePenalties)
  O="-p $p -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR"
  out KEY_$n "$(ssh $O -i /root/k jan@127.0.0.1 'echo ok' 2>&1)"
  out AUTH_$n "$(ssh $O -o PreferredAuthentications=none jan@127.0.0.1 true 2>&1)"
  ssh-audit -p $p -jj 127.0.0.1 > /$n.json 2>/dev/null
  out AUD_$n "$(python3 - /$n.json <<'EOF'
import json,sys
d=json.load(open(sys.argv[1]));r={"fail":[],"warn":[],"all":0}
for k in("kex","key","enc","mac"):
    for a in d[k]:
        r["all"]+=1
        n=a.get("notes",{})
        if n.get("fail"): r["fail"].append([k,a["algorithm"],n["fail"][0]])
        elif n.get("warn"): r["warn"].append([k,a["algorithm"],n["warn"][0]])
r["banner"]=d["banner"]["raw"]
print(json.dumps(r))
EOF
)"
done
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 5 -subj /CN=mail.lab -addext subjectAltName=DNS:mail.lab -keyout /k.pem -out /c.pem 2>/dev/null
sed 's/\r$//' /lab/smtp.py > /smtp_lab.py; out SMTP "$(python3 /smtp_lab.py 2>&1)"
out END ok
