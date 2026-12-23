// Ilustracje do lekcji _ns_04/04_RetransmissionAndRto (wyniki labu w Dockerze).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_04_rto_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const { rtoTrace } = require('./ns04_04_rto_model.cjs');
const files = {};

// 1. Estymacja RTO
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'RTO śledzi RTT z zapasem: SRTT (średnia) + margines na zmienność', { size: 16, bold: true, anchor: 'middle' });
  const s = [100, 120, 90, 110, 400, 100, 100, 100, 100, 100];
  const tr = rtoTrace(s, 'linux');
  const x0 = 80, y0 = 330, sx = 62, sy = 0.5;
  b += line(x0, y0, x0 + 9 * sx + 30, y0, { color: C.ink }) + line(x0, y0, x0, 60, { color: C.ink });
  [0, 100, 200, 300, 400, 500].forEach((v) => { b += text(x0 - 8, y0 - v * sy + 4, `${v}`, { size: 10, anchor: 'end' }) + line(x0, y0 - v * sy, x0 + 9 * sx + 30, y0 - v * sy, { color: C.line, dash: true }); });
  const poly = (key, col) => tr.map((t, i) => (i ? line(x0 + (i - 1) * sx, y0 - tr[i - 1][key] * sy, x0 + i * sx, y0 - t[key] * sy, { color: col, w: 2.5 }) : '')).join('');
  b += poly('r', C.host) + poly('srtt', C.net) + poly('rto', C.no);
  tr.forEach((t, i) => { b += box(x0 + i * sx - 3, y0 - t.r * sy - 3, 6, 6, C.host, C.host, 3); });
  b += text(x0 + 4 * sx + 6, y0 - 400 * sy - 8, 'próbka 400 ms', { size: 11, fill: C.host });
  b += box(700, 70, 180, 90, C.card, C.line, 8) + text(712, 92, '● próbki RTT', { size: 12, fill: C.host, bold: true }) + text(712, 114, '— SRTT', { size: 12, fill: C.net, bold: true }) + text(712, 136, '— RTO (Linux)', { size: 12, fill: C.no, bold: true });
  b += text(700, 186, 'SRTT ← 7/8·SRTT + 1/8·R', { size: 11.5, mono: true }) + text(700, 206, 'RTTVAR ← 3/4·RTTVAR', { size: 11.5, mono: true }) + text(700, 224, '         + 1/4·|SRTT − R|', { size: 11.5, mono: true });
  b += text(700, 250, 'RFC: max(1 s, SRTT+4·RTTVAR)', { size: 11.5, mono: true }) + text(700, 270, 'Linux: SRTT + max(4·RTTVAR,', { size: 11.5, mono: true }) + text(700, 288, '              200 ms)', { size: 11.5, mono: true });
  b += text(x0, 360, 'oś pozioma: kolejne próbki RTT; oś pionowa: ms. Jeden skok RTT podnosi RTO na kilka próbek — wolno „zapomina”.', { size: 12 });
  files['ns04-04-rto.svg'] = svg(W, H, 'Wykres: próbki RTT około 100 ms z jednym skokiem do 400 ms, wygładzone SRTT oraz RTO Linuksa, które po skoku wzrasta do około 520 ms i powoli opada. Wzory RFC 6298: SRTT, RTTVAR, RTO oraz wariant Linuksa z minimum 200 ms ponad SRTT.', b);
}

// 2. Fast retransmit vs timeout
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Dwie drogi do retransmisji: szybka (duplikaty ACK / SACK) i wolna (RTO)', { size: 16, bold: true, anchor: 'middle' });
  b += box(30, 50, 410, 330, C.okFill, C.ok, 10) + text(235, 76, 'Fast retransmit (dane płyną dalej)', { anchor: 'middle', bold: true, fill: C.ok });
  ['segmenty 1, 2, [3 ginie], 4, 5, 6', 'odbiorca: ACK 3, ACK 3, ACK 3 (+SACK 4–6)', '3 duplikaty ACK (lub SACK/RACK)', '→ nadawca od razu powtarza segment 3', '', 'Koszt: ok. 1 RTT opóźnienia', 'Liczniki: TcpExtTCPFastRetrans', '', 'Działa, gdy za zgubionym segmentem', 'idą kolejne — duże odpowiedzi.'].forEach((t, i) => { b += text(50, 106 + i * 26, t, { size: 12.5, bold: i === 5 }); });
  b += box(460, 50, 410, 330, C.noFill, C.no, 10) + text(665, 76, 'Timeout RTO (cisza)', { anchor: 'middle', bold: true, fill: C.no });
  ['ginie OSTATNI segment odpowiedzi', 'albo SYN, albo wszystkie ACK', 'brak duplikatów ACK → brak sygnału', '→ czekamy RTO (min. ok. 200 ms na Linuksie,', '   1 s dla SYN), potem 2×, 4×, …', 'Koszt: setki ms – sekundy', 'Liczniki: TcpExtTCPTimeouts', '', 'Łagodzi: Tail Loss Probe (TLP) — sonda', 'po ok. 2 RTT zamiast czekać na RTO.'].forEach((t, i) => { b += text(480, 106 + i * 26, t, { size: 12.5, bold: i === 5 }); });
  files['ns04-04-backoff.svg'] = svg(W, H, 'Porównanie: fast retransmit — gdy ginie segment w środku, odbiorca wysyła trzy duplikaty ACK i nadawca powtarza segment po około jednym RTT; timeout RTO — gdy ginie ostatni segment, SYN lub ACK, brak sygnału i czekanie minimum około 200 ms (dla SYN 1 s) z podwajaniem; Tail Loss Probe łagodzi ten przypadek.', b);
}

// 3. Karn
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Algorytm Karna: z retransmitowanego segmentu nie wolno brać próbki RTT', { size: 16, bold: true, anchor: 'middle' });
  b += box(40, 50, 120, 36, C.hostFill, C.host, 8) + text(100, 74, 'nadawca', { anchor: 'middle', bold: true }) + box(740, 50, 120, 36, C.netFill, C.net, 8) + text(800, 74, 'odbiorca', { anchor: 'middle', bold: true });
  b += line(100, 88, 100, 320, { color: C.line, dash: true }) + line(800, 88, 800, 320, { color: C.line, dash: true });
  b += line(102, 110, 798, 150, { arrow: true, color: C.host, w: 2 }) + text(440, 116, 'seg 1 (oryginał) — t = 0', { size: 12 });
  b += line(102, 210, 798, 240, { arrow: true, color: C.host, w: 2 }) + text(440, 214, 'seg 1 (retransmisja po RTO) — t = 300 ms', { size: 12 });
  b += line(798, 255, 102, 290, { arrow: true, color: C.ok, w: 2 }) + text(440, 296, 'ACK — t = 340 ms', { size: 12, anchor: 'middle' });
  b += text(110, 180, 'RTT = 340 ms (od oryginału)?', { size: 12, fill: C.no, bold: true }) + text(110, 198, 'czy 40 ms (od retransmisji)?', { size: 12, fill: C.no, bold: true });
  b += box(40, 320, 820, 34, C.card, C.line, 6) + text(56, 342, 'Rozwiązanie: Karn — pomiń próbkę i zachowaj podwojone RTO; ze znacznikami czasu (TS ecr) wiadomo, którą kopię potwierdzono.', { size: 12 });
  files['ns04-04-karn.svg'] = svg(W, H, 'Dwuznaczność pomiaru RTT: oryginalny segment wysłany w chwili 0, retransmisja po 300 ms, ACK w 340 ms — nie wiadomo, czy RTT wynosi 340 czy 40 ms. Algorytm Karna pomija takie próbki; znaczniki czasu TCP rozwiązują problem.', b);
}

// 4. Wyniki labu: p50 i p99
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Failure Lab: 400 żądań po 20 KB, RTT 20 ms — pomiar w Dockerze', { size: 16, bold: true, anchor: 'middle' });
  const data = [
    ['0% strat, pula', 43, 47, C.ok], ['0% strat, nowe połączenie', 64, 70, C.ok],
    ['5% strat, pula', 83, 659, C.host], ['5% strat, nowe połączenie', 66, 1337, C.no],
  ];
  const x0 = 260, sc = 0.4;
  data.forEach(([n, p50, p99, col], i) => {
    const y = 70 + i * 66;
    b += text(x0 - 12, y + 26, n, { anchor: 'end', size: 12.5, bold: true });
    b += box(x0, y + 4, p50 * sc, 20, C.netFill, C.net, 3) + text(x0 + p50 * sc + 6, y + 19, `p50 ${p50} ms`, { size: 11 });
    b += box(x0, y + 28, p99 * sc, 20, col, col, 3) + text(x0 + p99 * sc + 6, y + 43, `p99 ${p99} ms`, { size: 11, bold: true, fill: col });
  });
  b += box(30, 334, 840, 56, C.card, C.line, 8);
  b += text(46, 356, 'Przy 5% strat: serwer 360 retransmisji (295 fast, 19 RTO, 79 sond TLP) z pulą; bez puli 745 i 39 utraconych SYN', { size: 12 });
  b += text(46, 376, '→ 37 z 400 żądań trwało ≥ 1 s. Mediana urosła najwyżej o 40 ms — strata „mieszka” w ogonie (p99).', { size: 12, bold: true });
  files['ns04-04-p99.svg'] = svg(W, H, 'Wykres słupkowy wyników labu: bez strat p50 43 ms i p99 47 ms z pulą, 64 i 70 ms przy nowym połączeniu; przy 5 procentach strat z pulą p50 83 ms i p99 659 ms, bez puli p50 66 ms i p99 1337 ms; 37 żądań ponad sekundę z powodu utraconych SYN.', b);
}

writeSvgs(process.argv[2], files);
