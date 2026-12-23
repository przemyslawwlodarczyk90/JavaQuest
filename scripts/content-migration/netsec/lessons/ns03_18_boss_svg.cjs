// Ilustracje do lekcji _ns_03/18_BossWhereDidMyPacketGo.
// Uzycie: node scripts/content-migration/netsec/lessons/ns03_18_boss_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const files = {};

// 1. Topologia labu
{
  const W = 900, H = 330;
  let b = text(W / 2, 30, 'Boss Lab: klient → R1 → R2 → R3 (NAT) → serwer — pięć namespace’ów, cztery ukryte usterki', { size: 16, bold: true, anchor: 'middle' });
  const nodes = [['klient', 'client', 70, C.hostFill, C.host], ['R1', 'r1', 245, C.netFill, C.net], ['R2', 'r2', 420, C.netFill, C.net], ['R3', 'r3 (NAT)', 595, C.netFill, C.net], ['serwer', 'server :8080', 790, C.okFill, C.ok]];
  for (const [n, d, x, f, s] of nodes) b += box(x - 55, 90, 110, 60, f, s, 10) + text(x, 116, n, { anchor: 'middle', bold: true }) + text(x, 136, d, { anchor: 'middle', size: 11, mono: true });
  const links = [
    [70, 245, 'eth0 10.1.0.130', 'lan0 10.1.0.1/24', 'LAN 10.1.0.0/24'],
    [245, 420, 'wan0 .1', 'a0 .2', '172.16.12.0/30'],
    [420, 595, 'b0 .1', 'a0 .2', '172.16.23.0/30 · MTU 1400'],
    [595, 790, 'wan0 203.0.113.1', 'eth0 .10', '203.0.113.0/24'],
  ];
  for (const [x1, x2, l, r, net] of links) {
    b += line(x1 + 55, 120, x2 - 55, 120, { color: net.includes('1400') ? C.no : C.line, w: net.includes('1400') ? 4 : 2 });
    b += text((x1 + x2) / 2, 180, net, { anchor: 'middle', size: 11, bold: true, fill: net.includes('1400') ? C.no : C.ink });
    b += text(x1 + 4, 200, l, { size: 10, mono: true }) + text(x2 - 4, 215, r, { size: 10, mono: true, anchor: 'end' });
  }
  b += box(40, 240, 820, 70, C.card, C.line, 8);
  ['Cel: ./check.sh = 5/5 (brama, R2, ping do serwera, mała i duża odpowiedź HTTP). Serwer — jak host w Internecie — nie ma trasy do sieci prywatnych.', 'Łącze R2–R3 udaje tunel (MTU 1400). Narzędzia: ip addr/route, ping (-M do -s), traceroute, tcpdump, iptables -L -v -n, curl -v.'].forEach((t, i) => { b += text(56, 266 + i * 24, t, { size: 12 }); });
  files['ns03-18-topology.svg'] = svg(W, H, 'Topologia Boss Lab: klient 10.1.0.130 w LAN 10.1.0.0/24, router R1 (10.1.0.1, 172.16.12.1/30), R2 (172.16.12.2/30, 172.16.23.1/30), R3 z NAT (172.16.23.2/30, 203.0.113.1/24) i serwer 203.0.113.10 z HTTP na porcie 8080. Łącze R2–R3 ma MTU 1400. Cel: check.sh 5 na 5.', b);
}

// 2. Metoda: od dołu i w obie strony
{
  const W = 900, H = 420;
  let b = text(W / 2, 30, 'Metoda: idź skok po skoku i sprawdzaj OBA kierunki — każdy test zawęża podejrzanych', { size: 16, bold: true, anchor: 'middle' });
  const steps = [
    ['1. Mój adres i maska', 'ip -br addr · czy brama leży w mojej podsieci?', 'ip route · jest „default via”?'],
    ['2. Pierwszy skok', 'ping bramy · ip neigh (ARP REACHABLE?)', 'brak ARP = L2/VLAN/maska'],
    ['3. Kolejne skoki', 'ping każdego routera · traceroute -n', 'R1 odpowiada, R2 nie → kto nie zna drogi powrotnej?'],
    ['4. Droga powrotna', 'ip route get <adres klienta> na każdym routerze', 'tcpdump: ta sama odpowiedź z malejącym TTL = pętla'],
    ['5. Translacja (NAT)', 'tcpdump po stronie serwera: jaki adres źródłowy?', 'iptables -t nat -L -v -n · liczniki reguł'],
    ['6. Rozmiar pakietu', 'curl dużej odpowiedzi · potem ping -M do -s 1372 / 1472', 'małe działa, duże wisi = MTU/PMTUD'],
  ];
  steps.forEach(([h, a, c], i) => {
    const y = 52 + i * 58;
    b += box(40, y, 820, 50, i % 2 ? C.card : C.netFill, C.net, 8) + text(58, y + 30, h, { bold: true, fill: C.net });
    b += text(290, y + 21, a, { size: 12, mono: true }) + text(290, y + 40, c, { size: 12 });
  });
  files['ns03-18-method.svg'] = svg(W, H, 'Metoda diagnozy w sześciu krokach: adres i maska, pierwszy skok i ARP, kolejne skoki z ping i traceroute, droga powrotna z ip route get i tcpdump, translacja NAT z licznikami reguł, rozmiar pakietu z ping -M do i dużą odpowiedzią HTTP.', b);
}

// 3. Petla na drodze powrotnej
{
  const W = 900, H = 330;
  let b = text(W / 2, 30, 'Usterka „bez drogi powrotnej”: odpowiedź krąży między R2 i R3, aż TTL spadnie do zera', { size: 16, bold: true, anchor: 'middle' });
  b += box(120, 80, 200, 70, C.netFill, C.net, 10) + text(220, 108, 'R2', { anchor: 'middle', bold: true }) + text(220, 130, 'default via R3', { anchor: 'middle', size: 12, mono: true });
  b += box(580, 80, 200, 70, C.netFill, C.net, 10) + text(680, 108, 'R3', { anchor: 'middle', bold: true }) + text(680, 130, '10.1.0.0/24 via R2', { anchor: 'middle', size: 12, mono: true });
  b += line(322, 100, 578, 100, { arrow: true, color: C.no, w: 2 }) + text(450, 92, 'do 10.1.0.130: „nie znam, domyślna → R3”', { anchor: 'middle', size: 11 });
  b += line(578, 132, 322, 132, { arrow: true, color: C.no, w: 2 }) + text(450, 150, 'do 10.1.0.130: „to przez R2”', { anchor: 'middle', size: 11 });
  b += box(60, 180, 780, 125, C.card, C.line, 8);
  ['tcpdump -ni b0 -v icmp na R2 — ta sama odpowiedź echo reply pojawia się wiele razy:', '  IP (… ttl 64 …) 172.16.12.2 > 10.1.0.130: ICMP echo reply', '  IP (… ttl 63 …) 172.16.12.2 > 10.1.0.130: ICMP echo reply   ← wróciła od R3, przechodzi znowu', 'Naprawa: ip -n r2 route add 10.1.0.0/24 via 172.16.12.1 (w realu: ogłoś LAN w OSPF, sprawdź „passive-interface”).'].forEach((t, i) => { b += text(76, 206 + i * 26, t, { size: 12, mono: i === 1 || i === 2 }); });
  files['ns03-18-loop.svg'] = svg(W, H, 'Pętla routingu na drodze powrotnej: R2 nie ma trasy do 10.1.0.0/24 i wysyła odpowiedź trasą domyślną do R3, a R3 odsyła ją do R2; tcpdump na R2 pokazuje tę samą odpowiedź z TTL 64, potem 63. Naprawa: trasa do 10.1.0.0/24 przez R1 na R2.', b);
}

// 4. Czarna dziura PMTUD
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Czarna dziura PMTUD: małe odpowiedzi przechodzą, duże giną bez śladu', { size: 16, bold: true, anchor: 'middle' });
  const xs = [100, 330, 570, 800];
  ['klient', 'R2', 'R3', 'serwer'].forEach((n, i) => { b += box(xs[i] - 55, 56, 110, 40, C.hostFill, C.host, 8) + text(xs[i], 81, n, { anchor: 'middle', bold: true }) + line(xs[i], 98, xs[i], 330, { color: C.line, dash: true }); });
  b += text(450, 76, 'MTU 1400', { anchor: 'middle', size: 11, bold: true, fill: C.no });
  const arr = (x1, x2, y, t, col) => line(x1, y, x2, y, { arrow: true, color: col ?? C.net, w: 2 }) + text((x1 + x2) / 2, y - 6, t, { anchor: 'middle', size: 11 });
  b += arr(100, 800, 130, 'SYN (MSS 1460) → GET /big.bin');
  b += arr(800, 100, 165, 'nagłówki HTTP 200 (mały segment) — przechodzą', C.ok);
  b += arr(800, 570, 200, 'segment 1500 B, DF=1', C.no) + text(560, 205, '✗ za duży na 1400', { anchor: 'end', size: 11, fill: C.no, bold: true });
  b += line(570, 230, 800, 230, { arrow: true, color: C.muted, dash: true }) + text(685, 224, 'ICMP „Frag Needed, MTU 1400”', { anchor: 'middle', size: 11 }) + text(685, 246, 'zjedzone przez OUTPUT -p icmp -j DROP', { anchor: 'middle', size: 11, fill: C.no, bold: true });
  b += arr(800, 570, 280, 'retransmisja 1500 B… i znowu… (curl: exit 28)', C.no);
  b += text(450, 318, 'Naprawa: przepuść ICMP typ 3 kod 4 (i Time Exceeded) albo MSS clamping na routerze tunelu.', { anchor: 'middle', size: 12, bold: true });
  files['ns03-18-pmtud.svg'] = svg(W, H, 'Sekwencja czarnej dziury PMTUD: klient wysyła SYN z MSS 1460 i żądanie GET; małe nagłówki HTTP wracają, ale segment 1500 bajtów z DF nie mieści się na łączu MTU 1400 przy R3, a komunikat ICMP Fragmentation Needed jest blokowany przez regułę OUTPUT na R3; serwer retransmituje bez końca, curl kończy się timeoutem.', b);
}

writeSvgs(process.argv[2], files);
