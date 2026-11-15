// Ilustracje do lekcji _ns_04/10_UdpAndItsUseCases (wyniki labu w Dockerze).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_10_udp_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const files = {};

// 1. Naglowek UDP vs TCP
{
  const W = 900, H = 380;
  let b = text(W / 2, 30, 'Nagłówek UDP: 8 bajtów i nic więcej', { size: 17, bold: true, anchor: 'middle' });
  const x0 = 120, bw = 660;
  b += text(x0, 64, '0', { size: 11 }) + text(x0 + bw / 2, 64, '16', { size: 11, anchor: 'middle' }) + text(x0 + bw, 64, '31', { size: 11, anchor: 'end' });
  b += box(x0, 72, bw / 2, 44, C.netFill, C.net, 4) + text(x0 + bw / 4, 99, 'port źródłowy (16 b)', { anchor: 'middle', bold: true });
  b += box(x0 + bw / 2, 72, bw / 2, 44, C.netFill, C.net, 4) + text(x0 + 3 * bw / 4, 99, 'port docelowy (16 b)', { anchor: 'middle', bold: true });
  b += box(x0, 116, bw / 2, 44, C.hostFill, C.host, 4) + text(x0 + bw / 4, 143, 'długość (nagłówek + dane)', { anchor: 'middle', bold: true });
  b += box(x0 + bw / 2, 116, bw / 2, 44, C.hostFill, C.host, 4) + text(x0 + 3 * bw / 4, 143, 'suma kontrolna', { anchor: 'middle', bold: true });
  b += box(x0, 160, bw, 40, C.card, C.line, 4) + text(x0 + bw / 2, 185, 'dane (do 65 507 B w IPv4)', { anchor: 'middle' });
  b += box(40, 220, 820, 140, C.card, C.line, 8);
  ['Czego UDP NIE ma (a TCP ma): połączenia i handshake, numerów sekwencyjnych, potwierdzeń, retransmisji,', 'kolejności, kontroli przepływu i przeciążenia. Nagłówek TCP: min. 20 B; UDP: 8 B.', 'UDP zachowuje GRANICE wiadomości: jeden send() = jeden datagram = jeden receive() (inaczej niż strumień TCP).', 'Suma kontrolna w IPv4 jest opcjonalna (0 = brak), w IPv6 obowiązkowa.', '„bad udp cksum” w tcpdump na wysyłającym hoście to zwykle offload sumy do karty — nie błąd.'].forEach((t, i) => { b += text(56, 246 + i * 24, t, { size: 12 }); });
  files['ns04-10-header.svg'] = svg(W, H, 'Nagłówek UDP o długości 8 bajtów: port źródłowy, port docelowy, długość i suma kontrolna, a za nim dane do 65 507 bajtów w IPv4. UDP nie ma połączenia, numerów sekwencyjnych, potwierdzeń, retransmisji ani kontroli przeciążenia, ale zachowuje granice wiadomości.', b);
}

// 2. Zastosowania i decyzja
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Gdzie UDP wygrywa — i co musi dorobić aplikacja', { size: 17, bold: true, anchor: 'middle' });
  const uses = [
    ['DNS (53)', 'krótkie zapytanie–odpowiedź; retry robi resolver'], ['NTP (123)', 'czas: spóźniony pakiet jest bezwartościowy'],
    ['syslog (514), StatsD (8125)', 'telemetria: lepiej zgubić metrykę niż blokować aplikację'], ['DHCP (67/68), SNMP (161/162)', 'proste usługi sieciowe, rozgłoszenia'],
    ['VoIP/RTP, wideo, gry', 'aktualność > kompletność; brak head-of-line blocking'], ['QUIC / HTTP/3 (443)', 'własna niezawodność i kontrola przeciążenia nad UDP'],
    ['WireGuard, VXLAN, IPsec NAT-T', 'tunele: kapsułkują ruch bez podwójnej retransmisji'],
  ];
  uses.forEach(([a, c], i) => {
    const y = 52 + i * 38;
    b += box(40, y, 820, 32, i % 2 ? C.card : C.netFill, C.line, 6) + text(56, y + 21, a, { size: 12, bold: true }) + text(320, y + 21, c, { size: 12 });
  });
  b += box(40, 326, 820, 60, C.hostFill, C.host, 8) + text(56, 350, 'Aplikacja na UDP sama odpowiada za: timeouty i ponowienia, numerację/duplikaty, rozmiar (≤ ~1200–1472 B),', { size: 12 }) + text(56, 370, 'tempo wysyłania (kontrola przeciążenia!) i bezpieczeństwo (DTLS, uwierzytelnianie — brak handshake = łatwy spoofing).', { size: 12 });
  files['ns04-10-policy.svg'] = svg(W, H, 'Tabela zastosowań UDP: DNS, NTP, syslog i StatsD, DHCP i SNMP, VoIP i gry, QUIC i HTTP/3, tunele WireGuard i VXLAN, z uzasadnieniem; aplikacja na UDP musi sama zapewnić timeouty, numerację, kontrolę rozmiaru i tempa oraz bezpieczeństwo.', b);
}

// 3. Rozmiar datagramu
{
  const W = 900, H = 380;
  let b = text(W / 2, 30, 'Rozmiar datagramu: ile zmieści się bez kłopotów', { size: 17, bold: true, anchor: 'middle' });
  const rows = [
    ['≤ 512 B', 'klasyczny limit DNS po UDP (RFC 1035)', C.ok], ['≤ 1232 B', 'zalecany rozmiar EDNS0 (DNS Flag Day 2020) — bezpieczny w Internecie', C.ok],
    ['≤ 1472 B', 'mieści się w MTU 1500 (IPv4: 1500 − 20 − 8) — bez fragmentacji', C.ok], ['1473–65 507 B', 'fragmentacja IP: zgubiony fragment = zgubiony cały datagram (lab: 3000 B → 3 fragmenty)', C.host],
    ['65 507 B', 'maksimum w IPv4 (65 535 − 20 − 8) — lab: wysłano', C.host], ['≥ 65 508 B', 'Java: SocketException: Message too long (zmierzone)', C.no],
  ];
  rows.forEach(([a, c, col], i) => {
    const y = 52 + i * 46;
    b += box(40, y, 820, 40, i % 2 ? C.card : C.bg, col, 6) + text(56, y + 26, a, { size: 13, bold: true, fill: col, mono: true }) + text(240, y + 26, c, { size: 12 });
  });
  b += text(40, 352, 'Prawdopodobieństwo utraty rośnie z liczbą fragmentów; wiele firewalli porzuca fragmenty. Trzymaj datagramy poniżej MTU ścieżki.', { size: 12, bold: true });
  files['ns04-10-size.svg'] = svg(W, H, 'Tabela rozmiarów datagramu UDP: do 512 bajtów klasyczny DNS, do 1232 zalecany EDNS0, do 1472 bez fragmentacji przy MTU 1500, od 1473 do 65 507 fragmentacja IP, 65 507 maksimum IPv4, od 65 508 Java zgłasza Message too long.', b);
}

// 4. Wyniki labu
{
  const W = 900, H = 420;
  let b = text(W / 2, 30, 'Packet Lab: DNS, StatsD i granice UDP — zmierzone w Dockerze', { size: 16, bold: true, anchor: 'middle' });
  const L = [
    ['DNS (InetAddress.getByName("api.lab"))', 'A? i AAAA? wysłane równolegle z tego samego portu → A 10.9.0.2 (AAAA: Refused)'],
    ['StatsD (DatagramSocket → :8125)', '„orders.created:1|c|#env:lab” — 1 datagram, 0 odpowiedzi, 0 handshake'],
    ['Datagram 3000 B', 'IP flags [+], length 1500 → 3 fragmenty: 1500 + 1500 + 68 B (3008 B ładunku IP)'],
    ['Datagram 65 508 B', 'SocketException: Message too long'],
    ['1000 datagramów przy netem loss 20%', 'odebrano 783 — nadawca nie wie o stratach, brak retransmisji'],
    ['tcpdump na nadawcy', '„bad udp cksum” — offload sumy kontrolnej do karty, nie błąd'],
  ];
  L.forEach(([a, c], i) => {
    const y = 52 + i * 58;
    b += box(40, y, 820, 50, i % 2 ? C.card : C.bg, C.line, 8) + text(56, y + 21, a, { size: 12.5, bold: true, mono: i < 2 }) + text(56, y + 40, c, { size: 12, fill: i === 4 ? C.no : C.ink });
  });
  b += text(40, 405, 'Wniosek: UDP jest szybki i prosty, bo przerzuca niezawodność na aplikację — która musi o tym pamiętać.', { size: 12.5, bold: true });
  files['ns04-10-lab.svg'] = svg(W, H, 'Wyniki labu: zapytania DNS A i AAAA wysłane równolegle i odpowiedź A 10.9.0.2; metryki StatsD jako pojedyncze datagramy bez odpowiedzi; datagram 3000 bajtów pofragmentowany; 65 508 bajtów — Message too long; przy 20 procentach strat dotarło 783 z 1000 datagramów; bad udp cksum to offload.', b);
}

writeSvgs(process.argv[2], files);
