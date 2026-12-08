# Boss 21/13: przegląd architektury przychodni. Pięć stref za routerem fw, 12 ryzyk i 5 funkcji sprawdzanych przed i po poprawkach.
out() { printf '%s\t%s\n' "$1" "$(printf '%s' "$2" | base64 -w0)"; }
apk add -q iproute2 nginx nftables python3 coreutils curl openssl setpriv >/dev/null 2>&1
mkdir -p /w /srv/www/static; for f in app.py bad.conf good.conf fw.nft; do sed 's/\r$//' /lab/$f > /w/$f; done
echo logo > /srv/www/static/logo.txt; echo 'DB_PASSWORD=sekret-labu' > /srv/www/app.env
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 5 -subj /CN=klinika.lab -addext subjectAltName=DNS:klinika.lab -keyout /w/k.pem -out /w/c.pem 2>/dev/null
ip netns add fw; ip -n fw link set lo up
for z in world:0 edge:1 app:2 db:3 adm:4; do
  n=${z%:*}; i=${z#*:}; ip netns add $n; ip -n $n link set lo up
  ip link add h0 netns $n type veth peer name ${n}0 netns fw
  ip -n $n addr add 10.13.$i.10/24 dev h0; ip -n $n link set h0 up; ip -n fw addr add 10.13.$i.1/24 dev ${n}0; ip -n fw link set ${n}0 up
  ip -n $n route add default via 10.13.$i.1
done
X() { ip netns exec "$@"; }
X fw sysctl -qw net.ipv4.ip_forward=1
ip netns exec world nc -lk -p 4443 -e true &
for h in edge app db; do ip netns exec $h nc -lk -p 22 -e true & done
ip netns exec db nc -lk -p 5432 -e true &
export PANEL_KEY=klucz-labu
TOKEN=admin.$(printf admin | openssl dgst -sha256 -hmac $PANEL_KEY | sed 's/.* //')
T() { X $1 nc -z -w 1 $2 $3 2>/dev/null && echo 1 || echo 0; }
C() { n=$1; shift; X $n curl -s -m 3 --path-as-is --cacert /w/c.pem --resolve klinika.lab:443:10.13.1.10 --resolve klinika.lab:80:10.13.1.10 "$@"; }
code() { C "$@" -o /dev/null -w '%{http_code}'; }
is() { [ "$1" = "$2" ] && echo 1 || echo 0; }
check() {
  H=https://klinika.lab
  P=$(sed -n 's/^Uid:[[:space:]]*\([0-9]*\).*/\1/p' /proc/$APP/status)
  L=$(for i in $(seq 40); do code world $H/api/wizyty & done)
  N=$(printf '%s' "$L" | grep -o 200 | wc -l); sleep 3
  printf '{"risk":{"db_internet":%s,"panel_internet":%s,"ssh_internet":%s,"app_c2":%s,"edge_db":%s,"omija_brzeg":%s,"alias":%s,"http_jawne":%s,"brak_limitu":%s,"root":%s,"baza_boczny":%s,"naglowek":%s},' \
    $(T world 10.13.3.10 5432) $(is "$(code world -H 'X-User: admin' $H/admin)" 200) $(T world 10.13.1.10 22) $(T app 10.13.0.10 4443) $(T edge 10.13.3.10 5432) $(T world 10.13.2.10 8080) \
    $(C world $H/static../app.env | grep -c DB_PASSWORD) $(is "$(code world http://klinika.lab/login)" 200) $(is $N 40) $(is "$P" 0) $(T db 10.13.2.10 22) $(is "$(code edge -H 'X-User: admin' http://10.13.2.10:8080/admin)" 200)
  printf '"func":{"strona":%s,"api":%s,"app_db":%s,"ssh_admin":%s,"panel_admin":%s},"n200":%s}' \
    $(is "$(code world $H/static/logo.txt)" 200) $(is "$(code world $H/api/wizyty)" 200) $(T app 10.13.3.10 5432) $(is "$(T adm 10.13.1.10 22)$(T adm 10.13.2.10 22)$(T adm 10.13.3.10 22)" 111) \
    $(is "$(code adm -H "X-User: admin" -H "Authorization: Bearer $TOKEN" http://10.13.2.10:8080/admin)" 200) $N
}
ip netns exec app python3 /w/app.py BAD & APP=$!
X edge nginx -c /w/bad.conf; sleep 1.5
out BAD "$(check)"
kill $APP; kill $(cat /tmp/ngx.pid); sleep 1
X fw nft -f /w/fw.nft
ip netns exec app setpriv --reuid 65534 --regid 65534 --clear-groups --bounding-set=-all --no-new-privs python3 /w/app.py GOOD & APP=$!
X edge nginx -c /w/good.conf; sleep 1.5
out GOOD "$(check)"
out DROP "$(X fw nft list ruleset | grep -o 'counter packets [0-9]*')"
out END ok
