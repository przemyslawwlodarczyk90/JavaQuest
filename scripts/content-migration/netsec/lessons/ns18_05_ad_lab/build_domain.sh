#!/bin/bash
# Lab 18/05: kontroler domeny Samba AD (LAB18.LOCAL) z małą, realistyczną domeną i celowymi błędami konfiguracji.
# Uruchamiany w kontenerze debian:12 (--privileged — Samba AD wymaga rozszerzonych atrybutów plików).
set +e
export DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8 LC_ALL=C.UTF-8
apt-get update -qq >/dev/null 2>&1
apt-get install -y -qq samba winbind krb5-user ldb-tools python3-samba >/dev/null 2>&1
rm -f /etc/samba/smb.conf /etc/krb5.conf
samba-tool domain provision --realm=LAB18.LOCAL --domain=LAB18 --server-role=dc --dns-backend=SAMBA_INTERNAL \
  --adminpass='Lab18-Adm!n-2026' --use-rfc2307 >/tmp/provision.log 2>&1 || { tail -20 /tmp/provision.log; exit 1; }
cp /var/lib/samba/private/krb5.conf /etc/krb5.conf
samba -D; sleep 4
B="DC=lab18,DC=local"; ST="samba-tool"
PW='Uzytk0wnik!2026'
# --- jednostki organizacyjne (model warstwowy) ---
for ou in "OU=Tier0" "OU=Tier1" "OU=Tier2" "OU=Kadry,OU=Tier2" "OU=IT,OU=Tier2" "OU=ServiceAccounts,OU=Tier1" "OU=Servers,OU=Tier1" "OU=Workstations,OU=Tier2"; do
  $ST ou add "$ou,$B" >/dev/null 2>&1 || $ST ou create "$ou,$B" >/dev/null 2>&1
done
# --- użytkownicy ---
add() { $ST user create "$1" "$PW" --userou="$2" --given-name="$3" --surname="$4" >/dev/null 2>&1; }
add a.kowalska "OU=Kadry,OU=Tier2" Anna Kowalska;   add p.nowak "OU=Kadry,OU=Tier2" Piotr Nowak
add m.wisniewska "OU=Kadry,OU=Tier2" Maria Wiśniewska; add k.wojcik "OU=IT,OU=Tier2" Krzysztof Wójcik
add t.kaminski "OU=IT,OU=Tier2" Tomasz Kamiński;     add e.lewandowska "OU=IT,OU=Tier2" Ewa Lewandowska
add adm.kowalski "OU=Tier0" Jan Kowalski-Admin;      add adm.zielinska "OU=Tier0" Ola Zielińska-Admin
add adm.srv.wojcik "OU=Tier1" Krzysztof Wójcik-Srv;  add b.stary "OU=Kadry,OU=Tier2" Bogdan Stary
add svc-sql "OU=ServiceAccounts,OU=Tier1" SQL Service; add svc-backup "OU=ServiceAccounts,OU=Tier1" Backup Service
add svc-web "OU=ServiceAccounts,OU=Tier1" Web Service; add z.praktykant "OU=Kadry,OU=Tier2" Zenon Praktykant
# --- grupy i zagnieżdżenia ---
for g in Helpdesk IT-Admins Server-Admins SQL-Admins GPO-Editors Kadry-Wszyscy VPN-Users; do $ST group add "$g" --groupou="OU=Tier1" >/dev/null 2>&1; done
$ST group addmembers "Domain Admins" adm.kowalski,adm.zielinska >/dev/null
$ST group addmembers Helpdesk k.wojcik,t.kaminski >/dev/null
$ST group addmembers IT-Admins e.lewandowska,adm.srv.wojcik >/dev/null
$ST group addmembers "Server Operators" Server-Admins >/dev/null        # grupa serwerowa zagnieżdżona w Server Operators (Tier 0)
$ST group addmembers SQL-Admins svc-sql >/dev/null
$ST group addmembers Administrators SQL-Admins >/dev/null               # BŁĄD: grupa aplikacyjna w BUILTIN\Administrators
$ST group addmembers "Backup Operators" svc-backup >/dev/null           # konto usługi w grupie z prawem kopii (Tier 0!)
$ST group addmembers GPO-Editors e.lewandowska >/dev/null
$ST group addmembers Kadry-Wszyscy a.kowalska,p.nowak,m.wisniewska,b.stary,z.praktykant >/dev/null
$ST group addmembers VPN-Users Kadry-Wszyscy,IT-Admins >/dev/null
# --- konta usług: SPN, flagi ---
$ST spn add MSSQLSvc/sql01.lab18.local:1433 svc-sql >/dev/null
$ST spn add HTTP/intranet.lab18.local svc-web >/dev/null
$ST user setexpiry svc-sql --noexpiry >/dev/null; $ST user setexpiry svc-web --noexpiry >/dev/null
$ST user setexpiry svc-backup --noexpiry >/dev/null
# AS-REP roasting: brak wymogu wstępnego uwierzytelnienia (DONT_REQ_PREAUTH 0x400000)
UAC=$(ldbsearch -H /var/lib/samba/private/sam.ldb "(sAMAccountName=z.praktykant)" userAccountControl | awk '/^userAccountControl/{print $2}')
cat > /tmp/m1.ldif <<EOF
dn: CN=Zenon Praktykant,OU=Kadry,OU=Tier2,$B
changetype: modify
replace: userAccountControl
userAccountControl: $((UAC | 0x400000))
EOF
ldbmodify -H /var/lib/samba/private/sam.ldb /tmp/m1.ldif >/dev/null
# konto nieaktywne od dawna i wyłączone? — zostaje włączone (stare konto pracownika)
# komputer z delegacją nieograniczoną (TRUSTED_FOR_DELEGATION 0x80000)
$ST computer create SRV-APP01 --computerou="OU=Servers,OU=Tier1" >/dev/null 2>&1
$ST computer create WS-KADRY01 --computerou="OU=Workstations,OU=Tier2" >/dev/null 2>&1
$ST delegation for-any-service 'SRV-APP01$' on >/dev/null 2>&1
# konta komputerów utworzone bez dołączenia są wyłączone — włącz (symulacja dołączonych maszyn)
for c in 'SRV-APP01$' 'WS-KADRY01$'; do
  DN=$(ldbsearch -H /var/lib/samba/private/sam.ldb "(sAMAccountName=$c)" dn | awk '/^dn: /{sub(/^dn: /,"");print}')
  U=$(ldbsearch -H /var/lib/samba/private/sam.ldb "(sAMAccountName=$c)" userAccountControl | awk '/^userAccountControl/{print $2}')
  printf 'dn: %s
changetype: modify
replace: userAccountControl
userAccountControl: %s
' "$DN" $((U & ~2)) > /tmp/c.ldif
  ldbmodify -H /var/lib/samba/private/sam.ldb /tmp/c.ldif >/dev/null
done
# --- GPO: jedna dla stacji Kadr, jedna (błędnie delegowana) dla OU z kontami administratorów ---
AUTH="-H ldap://127.0.0.1 -U Administrator --password=Lab18-Adm!n-2026"
G1=$($ST gpo create "Stacje-Kadry" $AUTH 2>/dev/null | grep -o '{[0-9A-Fa-f-]*}')
G2=$($ST gpo create "Tier0-Bazowa" $AUTH 2>/dev/null | grep -o '{[0-9A-Fa-f-]*}')
$ST gpo setlink "OU=Workstations,OU=Tier2,$B" "$G1" $AUTH >/dev/null 2>&1
$ST gpo setlink "OU=Tier0,$B" "$G2" $AUTH >/dev/null 2>&1
# --- delegowane uprawnienia (ACL) z błędami ---
HD=$(wbinfo --name-to-sid 'LAB18\Helpdesk' 2>/dev/null | awk '{print $1}')
[ -z "$HD" ] && HD=$(ldbsearch -H /var/lib/samba/private/sam.ldb "(sAMAccountName=Helpdesk)" objectSid | awk '/^objectSid/{print $2}')
sid() { ldbsearch -H /var/lib/samba/private/sam.ldb "(sAMAccountName=$1)" objectSid | awk '/^objectSid/{print $2}'; }
HD=$(sid Helpdesk); ITA=$(sid IT-Admins); GPE=$(sid GPO-Editors); KW=$(sid Kadry-Wszyscy)
# Helpdesk: reset hasła użytkowników w OU Tier2 (poprawne) ...
$ST dsacl set --objectdn="OU=Tier2,$B" --sddl="(OA;CIIO;CR;00299570-246d-11d0-a768-00aa006e0529;bf967aba-0de6-11d0-a285-00aa003049e2;$HD)" >/dev/null
# ... ale ktoś nadał też reset hasła na całym OU Tier0 (BŁĄD — ścieżka do Domain Admins)
$ST dsacl set --objectdn="OU=Tier0,$B" --sddl="(OA;CIIO;CR;00299570-246d-11d0-a768-00aa006e0529;bf967aba-0de6-11d0-a285-00aa003049e2;$HD)" >/dev/null
# IT-Admins: GenericAll na grupie Server-Admins (do zarządzania członkostwem) — zbędne, ale nie krytyczne
$ST dsacl set --objectdn="CN=Server-Admins,OU=Tier1,$B" --sddl="(A;;GA;;;$ITA)" >/dev/null
# Kadry-Wszyscy: WriteProperty member na grupie IT-Admins (BŁĄD z „projektu uprawnień kadrowych”)
$ST dsacl set --objectdn="CN=IT-Admins,OU=Tier1,$B" --sddl="(OA;;WP;bf9679c0-0de6-11d0-a285-00aa003049e2;;$KW)" >/dev/null
# GPO-Editors: WriteDacl na obiekcie domeny (BŁĄD — prowadzi do DCSync)
$ST dsacl set --objectdn="$B" --sddl="(A;;WD;;;$GPE)" >/dev/null
# GPO-Editors edytują GPO stacji (poprawne); IT-Admins dostali GenericWrite na GPO OU Tier0 (BŁĄD — wykonanie kodu jako administrator domeny przy logowaniu)
$ST dsacl set --objectdn="CN=$G1,CN=Policies,CN=System,$B" --sddl="(A;CI;RPWPCCDCLCLORCWDWOSDDTSW;;;$GPE)" >/dev/null
$ST dsacl set --objectdn="CN=$G2,CN=Policies,CN=System,$B" --sddl="(A;CI;RPWPSW;;;$ITA)" >/dev/null
echo "GPO $G1 $G2"
echo READY
