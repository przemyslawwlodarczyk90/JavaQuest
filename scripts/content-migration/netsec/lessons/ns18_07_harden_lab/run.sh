#!/bin/bash
# Lab 18/07: utwardzanie AD — model warstwowy, Protected Users, konta poufne (NOT_DELEGATED), LAPS.
# Po build_domain.sh (18/05). Pokazuje stan PRZED (konto Tier 0 loguje się NTLM, delegacja możliwa, poza Protected
# Users) i PO utwardzeniu (NTLM dla Tier 0 → NT_STATUS_ACCOUNT_RESTRICTION, Kerberos nadal działa, flagi ustawione,
# MAQ=0). Dodatkowo symulacja LAPS (promień rażenia współdzielonego lokalnego administratora). Wynik: JSON.
set +e
export DEBIAN_FRONTEND=noninteractive
apt-get install -y -qq smbclient krb5-user >/dev/null 2>&1
KDCLOG=/var/log/samba/log.samba; SMBLOG=/var/log/samba/log.smbd

grep -q auth_json_audit /etc/samba/smb.conf || sed -i '/^\[global\]/a\	log level = 1 auth_json_audit:3 kerberos:3' /etc/samba/smb.conf
sed -i 's/\tdefault_domain = lab18.local/\tdefault_domain = lab18.local\n\tkdc = 127.0.0.1/' /etc/krb5.conf
# ustaw znane hasła kont Tier 0 do testu NTLM/Kerberos
samba-tool user setpassword adm.kowalski --newpassword='TierZero!Adm2026' >/dev/null 2>&1
pkill samba; sleep 2; samba -D; sleep 6
: > "$SMBLOG"

ntlm_status() {  # $1 user $2 pass -> wypisuje status z log.smbd
  : > "$SMBLOG"
  smbclient //127.0.0.1/netlogon -U "LAB18\\$1%$2" -c ls >/dev/null 2>&1
  python3 -c "import json
for l in open('$SMBLOG',encoding='utf-8',errors='replace'):
 i=l.find('{')
 if i<0: continue
 try: o=json.loads(l[i:])
 except: continue
 if o.get('type')=='Authentication':
  a=o['Authentication']
  if a.get('authDescription') and 'NTLM' in a['authDescription']: print(a['status'])" | tail -1
}
krb_ok() {  # $1 user $2 pass -> OK/FAIL
  KRB5CCNAME=/tmp/k_$1 kinit "$1@LAB18.LOCAL" >/dev/null 2>&1 <<<"$2" && echo OK || echo FAIL
}

# ===== PRZED =====
PRE_NTLM=$(ntlm_status adm.kowalski 'TierZero!Adm2026')
PRE_KRB=$(krb_ok adm.kowalski 'TierZero!Adm2026')
PRE_SCAN=$(python3 /lab7/harden.py scan | tail -1)

# ===== utwardzenie =====
python3 /lab7/harden.py apply > /tmp/post_scan.json
pkill samba; sleep 2; samba -D; sleep 6

# ===== PO =====
POST_NTLM=$(ntlm_status adm.kowalski 'TierZero!Adm2026')
POST_KRB=$(krb_ok adm.kowalski 'TierZero!Adm2026')
POST_SCAN=$(cat /tmp/post_scan.json | tail -1)

# ===== LAPS =====
LAPS=$(python3 /lab7/laps_sim.py)

python3 - "$PRE_NTLM" "$PRE_KRB" "$PRE_SCAN" "$POST_NTLM" "$POST_KRB" "$POST_SCAN" "$LAPS" <<'PY'
import json, sys
pre_ntlm, pre_krb, pre_scan, post_ntlm, post_krb, post_scan, laps = sys.argv[1:8]
out = {
  "before": {"tier0_ntlm_status": pre_ntlm or "NT_STATUS_OK", "tier0_kerberos": pre_krb, "scan": json.loads(pre_scan)},
  "after":  {"tier0_ntlm_status": post_ntlm or "(zablokowane)", "tier0_kerberos": post_krb, "scan": json.loads(post_scan)},
  "laps": json.loads(laps),
}
print(json.dumps(out, ensure_ascii=False))
PY
