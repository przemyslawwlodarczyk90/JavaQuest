// Ilustracje do lekcji _ns_04/03_SequenceNumbersAndAcks (dane z przechwytu w labie, ns04_03_capture.txt).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_03_seq_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const files = {};
const nb = (t) => t.replace(/ /g, ' ');

// 1. Numeracja bajtow: zakres [start, end)
{
  const W = 900, H = 380;
  let b = text(W / 2, 30, 'TCP numeruje BAJTY, nie segmenty: seq = numer pierwszego bajtu, ack = następny oczekiwany', { size: 15, bold: true, anchor: 'middle' });
  const x0 = 60, cw = 26;
  for (let i = 0; i < 30; i++) {
    const seg = i < 10 ? 0 : i < 20 ? 1 : 2;
    b += box(x0 + i * cw, 80, cw - 2, 36, [C.netFill, C.okFill, C.hostFill][seg], [C.net, C.ok, C.host][seg], 3) + text(x0 + i * cw + cw / 2 - 1, 103, String(1 + i), { anchor: 'middle', size: 10, mono: true });
  }
  b += text(x0 + 5 * cw, 70, 'segment A: seq 1, len 10', { anchor: 'middle', size: 12, bold: true, fill: C.net });
  b += text(x0 + 15 * cw, 70, 'segment B: seq 11, len 10', { anchor: 'middle', size: 12, bold: true, fill: C.ok });
  b += text(x0 + 25 * cw, 70, 'segment C: seq 21, len 10', { anchor: 'middle', size: 12, bold: true, fill: C.host });
  b += box(40, 140, 820, 120, C.card, C.line, 8);
  ['tcpdump zapisuje zakres półotwarty: seq 1:11 = bajty 1…10 (bez 11). len = end − start = 10.', 'Następny segment zaczyna się dokładnie od end poprzedniego: 11, potem 21.', 'Po odebraniu A i B odbiorca wysyła ack 21 — „mam wszystko do 20, czekam na 21”. To potwierdzenie KUMULATYWNE.', 'Jeden ACK może potwierdzić wiele segmentów; ACK nie wskazuje, który segment dotarł, tylko granicę ciągłości.'].forEach((t, i) => { b += text(56, 166 + i * 26, t, { size: 12.5 }); });
  b += box(40, 276, 820, 84, C.vioFill, C.vio, 8);
  ['SYN i FIN zajmują po jednym numerze, choć nie niosą bajtów danych: po handshake pierwszy bajt danych ma seq ISN + 1.', 'Każdy kierunek ma WŁASNĄ przestrzeń numerów: seq klienta i seq serwera są niezależne (dwa liczniki).', 'Numery są 32-bitowe i zawijają się po 4 GiB (2^32) — porównania robi się modulo 2^32.'].forEach((t, i) => { b += text(56, 300 + i * 24, t, { size: 12.5 }); });
  files['ns04-03-range.svg'] = svg(W, H, 'Strumień 30 bajtów podzielony na trzy segmenty po 10 bajtów: A z seq 1, B z seq 11, C z seq 21. Zakres seq 1:11 oznacza bajty od 1 do 10. Po odebraniu A i B odbiorca wysyła kumulatywne ack 21. SYN i FIN zużywają po jednym numerze, każdy kierunek ma osobny licznik, numery zawijają się po 2 do 32.', b);
}

// 2. Numery wzgledne i bezwzgledne
{
  const W = 900, H = 330;
  let b = text(W / 2, 30, 'Numery względne (Wireshark, tcpdump) i bezwzględne (na kablu) — ten sam przechwyt', { size: 16, bold: true, anchor: 'middle' });
  const rows = [
    ['SYN klienta', 'seq 3034112111', 'seq 0'],
    ['SYN-ACK serwera', 'seq 1756662189, ack 3034112112', 'seq 0, ack 1'],
    ['GET klienta (85 B)', 'seq 3034112112:3034112197', 'seq 1:86'],
    ['odpowiedź serwera', 'seq 1756662190:1756662395', 'seq 1:206'],
    ['ACK klienta', 'ack 1756662395', 'ack 206'],
  ];
  b += text(60, 64, 'Segment', { bold: true, size: 12 }) + text(270, 64, 'bezwzględnie (tcpdump -S, tcp.seq_raw)', { bold: true, size: 12 }) + text(640, 64, 'względnie (domyślnie)', { bold: true, size: 12 });
  rows.forEach(([a, c, d], i) => {
    const y = 74 + i * 40;
    b += box(40, y, 820, 34, i % 2 ? C.card : C.netFill, C.line, 6) + text(60, y + 22, a, { size: 12 }) + text(270, y + 22, nb(c), { size: 11.5, mono: true }) + text(640, y + 22, nb(d), { size: 11.5, mono: true, bold: true });
  });
  b += text(40, 290, 'względny = bezwzględny − ISN danego kierunku. Odczytujesz od razu „ile bajtów przesłano”: ack 206 = serwer wysłał 205 B.', { size: 12 });
  b += text(40, 312, 'Uwaga: numery względne liczy narzędzie — jeśli przechwyt nie zawiera SYN, „zero” będzie w innym miejscu.', { size: 12 });
  files['ns04-03-relative.svg'] = svg(W, H, 'Porównanie numerów bezwzględnych i względnych z przechwytu w labie: SYN klienta 3034112111 to względnie 0, żądanie GET 85 bajtów to seq 1:86, odpowiedź serwera seq 1:206, ACK klienta 206. Względny numer to bezwzględny minus ISN danego kierunku.', b);
}

// 3. Dziury i SACK na osi bajtow (z przechwytu)
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Z przechwytu: dwie dziury w strumieniu i bloki SACK (bajty 380 000 – 480 000)', { size: 16, bold: true, anchor: 'middle' });
  const a0 = 380000, a1 = 480000, x0 = 60, wpx = 780, sc = (v) => x0 + ((v - a0) / (a1 - a0)) * wpx;
  const bar = (s, e, fill, stroke) => box(sc(s), 80, sc(e) - sc(s), 46, fill, stroke, 2);
  b += bar(a0, 399854, C.okFill, C.ok) + bar(399854, 443294, C.noFill, C.no) + bar(443294, 450534, C.netFill, C.net) + bar(450534, 465014, C.noFill, C.no) + bar(465014, a1, C.netFill, C.net);
  b += text(sc(390000), 108, 'odebrane w kolejności', { anchor: 'middle', size: 11 }) + text(sc(421574), 108, 'DZIURA 1: 43 440 B', { anchor: 'middle', size: 11, bold: true, fill: C.no }) + text(sc(446914), 140, 'SACK', { anchor: 'middle', size: 11, bold: true, fill: C.net }) + text(sc(457774), 108, 'DZIURA 2', { anchor: 'middle', size: 10, bold: true, fill: C.no }) + text(sc(472000), 108, 'SACK …', { anchor: 'middle', size: 11, bold: true, fill: C.net });
  [[399854, 'ack 399854'], [443294, '443294'], [450534, '450534'], [465014, '465014']].forEach(([v, t]) => { b += line(sc(v), 126, sc(v), 160, { color: C.ink }) + text(sc(v), 176, t, { anchor: 'middle', size: 11, mono: true }); });
  b += box(40, 196, 820, 150, C.card, C.line, 8);
  [nb('K→S  ack 399854, sack 2 {465014:660494}{443294:450534}'), '', 'ack 399854 — kumulatywnie: wszystko do 399853 jest u odbiorcy, dalej brakuje.', 'sack {465014:660494} — najnowszy blok PIERWSZY (RFC 2018); {443294:450534} — wcześniejszy blok.', 'Nadawca wie dokładnie, co powtórzyć: 399854–443294 (30 segmentów × 1448 B) i 450534–465014 (10 segmentów).', 'Bez SACK wiedziałby tylko „brakuje od 399854” — i mógłby niepotrzebnie powtórzyć dane już odebrane.'].forEach((t, i) => { b += text(56, 222 + i * 22, t, { size: 12, mono: i === 0, bold: i === 0 }); });
  files['ns04-03-gap.svg'] = svg(W, H, 'Oś bajtów z przechwytu w labie: dane do 399854 odebrane w kolejności, dziura od 399854 do 443294, blok odebrany 443294–450534, druga dziura 450534–465014, kolejny blok od 465014. ACK klienta wynosi 399854, a opcja SACK zawiera bloki 465014–660494 i 443294–450534.', b);
}

// 4. Duplikaty ACK z rosnacym SACK i retransmisja
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Z przechwytu: ACK stoi w miejscu, SACK rośnie, retransmisja przesuwa ACK', { size: 16, bold: true, anchor: 'middle' });
  const lines = [
    ['S→K', 'seq 398406:399854', 'ostatni segment przed dziurą', C.ok],
    ['S→K', 'seq 443294:444742', 'przyszedł segment ZA dziurą', C.net],
    ['K→S', 'ack 399854, sack 1 {443294:444742}', 'duplikat ACK nr 1 + SACK', C.host],
    ['K→S', 'ack 399854, sack 1 {443294:446190}', 'duplikat ACK nr 2, prawa krawędź +1448', C.host],
    ['K→S', 'ack 399854, sack 1 {443294:447638}', 'duplikat nr 3: próg klasycznego fast retransmit', C.host],
    ['…', '…', '', C.muted],
    ['S→K', 'seq 399854:401302', 'RETRANSMISJA brakującego segmentu', C.no],
    ['K→S', 'ack 401302, sack 2 {465014:660494}{443294:450534}', 'ACK przesuwa się o 1448', C.ok],
  ];
  lines.forEach(([d, t, n, col], i) => {
    const y = 60 + i * 38;
    b += box(40, y, 820, 32, i % 2 ? C.card : C.bg, C.line, 6) + text(56, y + 21, d, { size: 12, bold: true, fill: col }) + text(110, y + 21, nb(t), { size: 11.5, mono: true }) + text(844, y + 21, n, { size: 11.5, anchor: 'end', fill: col, bold: true });
  });
  b += text(40, 385, 'Każdy ACK z tym samym numerem to „duplikat ACK” — sygnał, że dane przychodzą, ale coś przed nimi zginęło.', { size: 12, bold: true });
  files['ns04-03-sack.svg'] = svg(W, H, 'Sekwencja z przechwytu: po segmencie 398406–399854 przychodzi segment 443294–444742 za dziurą; klient wysyła duplikaty ACK 399854 z rosnącym blokiem SACK; po trzecim duplikacie nadawca może wykonać fast retransmit; retransmisja 399854–401302 przesuwa ACK do 401302 z dwoma blokami SACK.', b);
}

writeSvgs(process.argv[2], files);
