# Nieszkodliwy ślad udający kopalnię: kopia programu nc o innej nazwie łączy się z pustym portem w sieci labu.
cp /usr/bin/nc.openbsd /tmp/kworkerd
sleep 900 | /tmp/kworkerd pula.lab 3333 &
sleep 2
rm /tmp/kworkerd
mkdir -p /etc/cron.d /root/.ssh
echo '*/5 * * * * root /tmp/kworkerd' > /etc/cron.d/apt-sync
echo 'ssh-ed25519 AAAAPRZYKLAD-LABU nieznany@host' > /root/.ssh/authorized_keys
wait
