#!/bin/sh
# Guided Lab 14/06: NETCONF (Netopeer2 2.1.49 + sysrepo) i RESTCONF (brama RFC 8040 w Pythonie) w obrazie
# sysrepo/sysrepo-netopeer2. Pliki labu (ncdemo.py, restconf_gw.py, RestconfClient.java) dokleja driver do /opt/lab.
# Wyjście: "KLUCZ<TAB>base64".
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null 2>&1
apt-get -qq install -y --no-install-recommends python3-venv openjdk-17-jdk-headless curl >/dev/null 2>&1
python3 -m venv /opt/v
/opt/v/bin/pip -q install "ncclient==0.6.15" >/tmp/pip.log 2>&1 || { tail -5 /tmp/pip.log; exit 1; }
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
PW=Nc-Lab-2026
echo "netconf:$PW" | chpasswd
sysrepoctl -i /opt/dev/libyang/tests/modules/yang/iana-if-type@2014-05-08.yang >/dev/null 2>&1 || true
out MODULES "$(sysrepoctl -l | grep -E 'ietf-interfaces|ietf-ip |iana-if-type|ietf-netconf-acm|ietf-netconf ' | tr -s ' ')"
Y=$(ls /etc/sysrepo/yang 2>/dev/null | head -1 >/dev/null; find / -name 'ietf-interfaces@2018-02-20.yang' -not -path '/proc/*' 2>/dev/null | head -1)
YD=$(dirname "$Y")
out TREE "$(yanglint -p "$YD" -f tree "$Y" "$YD/ietf-ip@2018-02-22.yang" 2>&1 | head -n 60)"
# klucz hosta ECDSA P-256 zamiast domyślnego RSA (paramiko/ncclient przy weryfikacji klucza negocjuje typ z known_hosts,
# a „ssh-rsa” z SHA-1 serwer już odrzuca — dostępne są tylko rsa-sha2-256/512)
openssl ecparam -name prime256v1 -genkey -noout -out /tmp/ec.pem
PRIV=$(openssl pkcs8 -topk8 -nocrypt -in /tmp/ec.pem -outform DER | base64 -w0); PUB=$(openssl ec -in /tmp/ec.pem -pubout -outform DER 2>/dev/null | base64 -w0)
printf '<keystore xmlns="urn:ietf:params:xml:ns:yang:ietf-keystore"><asymmetric-keys><asymmetric-key><name>genkey</name><algorithm>secp256r1</algorithm><public-key>%s</public-key><private-key>%s</private-key></asymmetric-key></asymmetric-keys></keystore>' $PUB $PRIV > /tmp/ks.xml
sysrepocfg --import=/tmp/ks.xml -d running -m ietf-keystore -f xml
netopeer2-server -v1
for i in $(seq 40); do (echo > /dev/tcp/127.0.0.1/830) 2>/dev/null && break || sleep 0.5; done 2>/dev/null || sleep 3
sleep 1
mkdir -p /root/.ssh; ssh-keyscan -p 830 127.0.0.1 2>/dev/null > /root/.ssh/known_hosts
out KNOWN "$(cut -c1-60 /root/.ssh/known_hosts) | $(ssh-keygen -lf /root/.ssh/known_hosts)"
out NC1 "$(/opt/v/bin/python -W ignore /opt/lab/ncdemo.py $PW 2>&1 | tail -n 5)"
cat > /tmp/nacm.xml <<'EOF'
<nacm xmlns="urn:ietf:params:xml:ns:yang:ietf-netconf-acm">
  <enable-nacm>true</enable-nacm>
  <read-default>permit</read-default>
  <write-default>deny</write-default>
  <exec-default>permit</exec-default>
  <groups>
    <group><name>netops</name><user-name>netconf</user-name></group>
  </groups>
  <rule-list>
    <name>netops-interfaces</name>
    <group>netops</group>
    <rule>
      <name>permit-interfaces</name>
      <module-name>ietf-interfaces</module-name>
      <access-operations>*</access-operations>
      <action>permit</action>
    </rule>
  </rule-list>
</nacm>
EOF
sysrepocfg --edit=/tmp/nacm.xml -d running -f xml -m ietf-netconf-acm
out NACM "$(cat /tmp/nacm.xml)"
out NC2 "$(/opt/v/bin/python -W ignore /opt/lab/ncdemo.py $PW part2 2>&1 | tail -n 5)"

# --- RESTCONF przez HTTPS
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout /tmp/k.pem -out /tmp/c.pem -days 30 \
  -subj /CN=localhost -addext subjectAltName=DNS:localhost >/dev/null 2>&1
/opt/v/bin/python -W ignore /opt/lab/restconf_gw.py /tmp/c.pem /tmp/k.pem >/tmp/gw.log 2>&1 &
sleep 2
R=https://localhost:8443
C="curl -s --cacert /tmp/c.pem -u netconf:$PW -w \n%{http_code}"
J='-H Content-Type:application/yang-data+json'
out RC_HOSTMETA "$(curl -s --cacert /tmp/c.pem $R/.well-known/host-meta)"
out RC_LIST "$($C $R/restconf/data/ietf-interfaces:interfaces)"
out RC_PATCH "$($C -X PATCH $J -d '{"ietf-interfaces:interface":[{"name":"Gi0/1","description":"WAN-A obwod LDZ-4411 (RESTCONF)"}]}' $R/restconf/data/ietf-interfaces:interfaces/interface=Gi0%2F1)"
out RC_ITEM "$($C $R/restconf/data/ietf-interfaces:interfaces/interface=Gi0%2F1)"
out RC_PUT_BAD "$($C -X PUT $J -d '{"ietf-interfaces:interface":[{"name":"Gi0/5","type":"iana-if-type:ethernetCsmacd","ietf-ip:ipv4":{"address":[{"ip":"10.50.0.1","prefix-length":33}]}}]}' $R/restconf/data/ietf-interfaces:interfaces/interface=Gi0%2F5)"
out RC_PUT_OK "$($C -X PUT $J -d '{"ietf-interfaces:interface":[{"name":"Gi0/5","description":"Kamery","type":"iana-if-type:ethernetCsmacd","enabled":true,"ietf-ip:ipv4":{"address":[{"ip":"10.50.0.1","prefix-length":27}]}}]}' $R/restconf/data/ietf-interfaces:interfaces/interface=Gi0%2F5)"
out RC_DEL "$($C -X DELETE $R/restconf/data/ietf-interfaces:interfaces/interface=Gi0%2F5)"
out RC_DEL_MISSING "$($C -X DELETE $R/restconf/data/ietf-interfaces:interfaces/interface=Gi0%2F9)"
out RC_GET_MISSING "$($C $R/restconf/data/ietf-interfaces:interfaces/interface=Gi0%2F9)"
out RC_NOAUTH "$(curl -s --cacert /tmp/c.pem -o /dev/null -w '%{http_code}' $R/restconf/data/ietf-interfaces:interfaces)"
out RC_TLS "$(curl -sv --cacert /tmp/c.pem -o /dev/null -u netconf:$PW $R/restconf/data/ietf-interfaces:interfaces 2>&1 | grep -E 'SSL connection using|subject:' | head -n 2)"

keytool -importcert -noprompt -alias lab -file /tmp/c.pem -keystore /tmp/ts.p12 -storetype PKCS12 -storepass changeit >/dev/null 2>&1
out JAVA "$(NC_PASS=$PW java -Djavax.net.ssl.trustStore=/tmp/ts.p12 -Djavax.net.ssl.trustStorePassword=changeit /opt/lab/RestconfClient.java 2>&1)"
out FINAL "$($C $R/restconf/data/ietf-interfaces:interfaces)"
out VERSION "$(netopeer2-server -V); ncclient $(/opt/v/bin/python -c 'import ncclient;print(ncclient.__version__)'); paramiko $(/opt/v/bin/python -c 'import paramiko;print(paramiko.__version__)')"
