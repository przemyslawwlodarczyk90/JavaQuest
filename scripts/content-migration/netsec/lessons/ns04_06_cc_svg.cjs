// Ilustracje do lekcji _ns_04/06_CongestionControl (wyniki labu w Dockerze).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_06_cc_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const files = {};

// 1. cwnd w czasie: slow start, unikanie przeciazenia, piła
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Okno przeciążenia (cwnd) w czasie: slow start, unikanie przeciążenia i „piła” po stratach', { size: 15, bold: true, anchor: 'middle' });
  const x0 = 70, y0 = 340, sx = 26, sy = 3.0;
  b += line(x0, y0, x0 + 30 * sx, y0, { color: C.ink }) + line(x0, y0, x0, 60, { color: C.ink });
  b += text(x0 + 30 * sx, y0 + 20, 'czas [RTT]', { anchor: 'end', size: 11 }) + text(x0 - 8, 66, 'cwnd', { anchor: 'end', size: 11 });
  // symulacja: slow start od 1 (dla czytelnosci w segmentach x10), ssthresh 64, strata przy 80
  const pts = []; let c = 2, ss = 64;
  for (let t = 0; t <= 30; t++) {
    pts.push([t, c]);
    if (c >= 80) { c = Math.floor(c * 0.7); ss = c; continue; }
    c = c < ss ? Math.min(c * 2, ss) : c + 4;
  }
  pts.forEach(([t, v], i) => { if (i) b += line(x0 + pts[i - 1][0] * sx, y0 - pts[i - 1][1] * sy, x0 + t * sx, y0 - v * sy, { color: C.net, w: 2.5 }); });
  b += line(x0, y0 - 64 * sy, x0 + 30 * sx, y0 - 64 * sy, { color: C.host, dash: true }) + text(x0 + 4, y0 - 64 * sy - 6, 'ssthresh', { size: 11, fill: C.host });
  b += text(x0 + 2 * sx, y0 - 30 * sy, 'slow start: ×2 na RTT', { size: 12, fill: C.net, bold: true });
  b += text(x0 + 9 * sx, y0 - 86 * sy, 'congestion avoidance: +1 MSS na RTT (Reno) / funkcja sześcienna (CUBIC)', { size: 12, fill: C.net, bold: true });
  b += text(x0 + 14 * sx, y0 - 46 * sy, 'strata → cwnd × 0,7 (CUBIC; Reno × 0,5)', { size: 12, fill: C.no, bold: true });
  b += text(x0, 380, 'Nowe połączenie zaczyna od initcwnd = 10 segmentów (ok. 14 KB) — i potrzebuje kilku RTT, by „rozpędzić się” do BDP.', { size: 12 });
  files['ns04-06-growth.svg'] = svg(W, H, 'Wykres okna przeciążenia w czasie: wykładniczy wzrost w slow start do progu ssthresh, potem powolny wzrost w fazie unikania przeciążenia, a po każdej stracie redukcja do 70 procent przy CUBIC (50 procent przy Reno), co daje kształt piły.', b);
}

// 2. Algorytmy
{
  const W = 900, H = 380;
  let b = text(W / 2, 30, 'Reno, CUBIC, BBR — jak decydują, ile wysłać', { size: 17, bold: true, anchor: 'middle' });
  const cols = [
    ['Reno (klasyczny)', C.muted, C.card, ['sygnał: strata pakietu', 'AIMD: +1 MSS/RTT, strata ×0,5', 'wolny na łączach z dużym BDP', 'dziś głównie podręcznikowy']],
    ['CUBIC (domyślny Linux, Windows)', C.net, C.netFill, ['sygnał: strata (i ECN)', 'wzrost funkcją sześcienną czasu', 'od ostatniej straty; strata ×0,7', 'szybko odzyskuje duże okna']],
    ['BBR (Google)', C.ok, C.okFill, ['sygnał: model łącza — zmierzona', 'przepustowość i minimalne RTT', 'nie czeka na straty, nie zapycha', 'kolejek; dostępny jako moduł']],
  ];
  cols.forEach(([h, col, fill, lines], i) => {
    const x = 30 + i * 285;
    b += box(x, 56, 270, 200, fill, col, 10) + text(x + 135, 82, h, { anchor: 'middle', bold: true, fill: col, size: 12.5 });
    lines.forEach((t, k) => { b += text(x + 16, 116 + k * 28, t, { size: 12 }); });
  });
  b += box(30, 272, 840, 92, C.card, C.line, 8);
  ['W labie (jądro WSL 6.6) dostępne były tylko reno i cubic: sysctl net.ipv4.tcp_available_congestion_control.', 'BBR włącza się per host (sysctl net.ipv4.tcp_congestion_control=bbr, moduł tcp_bbr) — ma znaczenie dla serwera, który WYSYŁA.', 'Algorytm wybiera NADAWCA: przy pobieraniu z API liczy się algorytm serwera API, nie Twojej aplikacji.'].forEach((t, i) => { b += text(46, 296 + i * 24, t, { size: 12 }); });
  files['ns04-06-timeout.svg'] = svg(W, H, 'Porównanie algorytmów: Reno reaguje na straty, dodaje jeden segment na RTT i połowi okno; CUBIC rośnie funkcją sześcienną i redukuje okno do 70 procent; BBR modeluje przepustowość i minimalne RTT zamiast czekać na straty. Algorytm wybiera nadawca.', b);
}

// 3. ECN
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'ECN: router ostrzega o kolejce, zamiast wyrzucać pakiety', { size: 17, bold: true, anchor: 'middle' });
  const nodes = [[110, 'nadawca'], [450, 'router z AQM'], [790, 'odbiorca']];
  nodes.forEach(([x, n], i) => { b += box(x - 80, 60, 160, 44, [C.hostFill, C.vioFill, C.netFill][i], [C.host, C.vio, C.net][i], 8) + text(x, 87, n, { anchor: 'middle', bold: true }); });
  b += line(192, 130, 368, 130, { arrow: true, color: C.host, w: 2 }) + text(280, 122, 'IP: ECT (ECN-capable)', { anchor: 'middle', size: 11 });
  b += line(532, 130, 708, 130, { arrow: true, color: C.no, w: 2 }) + text(620, 122, 'IP: CE (Congestion Experienced)', { anchor: 'middle', size: 11, fill: C.no, bold: true });
  b += text(450, 156, 'kolejka rośnie → oznacz zamiast porzucić', { anchor: 'middle', size: 11.5 });
  b += line(708, 196, 192, 196, { arrow: true, color: C.net, w: 2 }) + text(450, 188, 'TCP ACK z flagą ECE (echo)', { anchor: 'middle', size: 12, bold: true, fill: C.net });
  b += line(192, 236, 708, 236, { arrow: true, color: C.host, w: 2 }) + text(450, 228, 'nadawca zmniejsza cwnd (jak po stracie) i ustawia CWR', { anchor: 'middle', size: 12, bold: true, fill: C.host });
  b += box(40, 260, 820, 84, C.card, C.line, 8);
  ['Zysk: reakcja na przeciążenie bez utraty i retransmisji — niższe opóźnienia ogona (p99).', 'Negocjacja w SYN (flagi ECE+CWR); Linux: net.ipv4.tcp_ecn (domyślnie 2 = akceptuj, gdy druga strona prosi).', 'W centrach danych: DCTCP i L4S używają ECN do utrzymania bardzo krótkich kolejek.'].forEach((t, i) => { b += text(56, 284 + i * 24, t, { size: 12 }); });
  files['ns04-06-ecn.svg'] = svg(W, H, 'Mechanizm ECN: nadawca oznacza pakiety jako ECN-capable, router z aktywnym zarządzaniem kolejką przy rosnącej kolejce oznacza pakiet jako Congestion Experienced, odbiorca odsyła flagę ECE w ACK, nadawca zmniejsza okno i ustawia CWR — bez utraty pakietu.', b);
}

// 4. Wyniki labu
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Performance Lab: 10 MB, RTT 80 ms, łącze 100 Mb/s, CUBIC (mediana z 3 pomiarów)', { size: 15, bold: true, anchor: 'middle' });
  const rows = [
    ['nowe połączenie', 1518, 'handshake + ok. 7 RTT slow startu', C.no],
    ['rozgrzane połączenie (od razu)', 963, 'pełne okno od pierwszego bajtu', C.ok],
    ['po 2 s bezczynności, slow_start_after_idle=1', 1053, 'okno zresetowane po bezczynności', C.host],
    ['po 2 s bezczynności, slow_start_after_idle=0', 964, 'okno zachowane', C.ok],
  ];
  const x0 = 370, sc = 0.28;
  rows.forEach(([n, v, note, col], i) => {
    const y = 64 + i * 62;
    b += text(x0 - 12, y + 22, n, { anchor: 'end', size: 12, bold: true }) + box(x0, y + 6, v * sc, 24, col, col, 3) + text(x0 + v * sc + 8, y + 23, `${v} ms`, { size: 12, bold: true, fill: col }) + text(x0, y + 48, note, { size: 11 });
  });
  b += line(x0 + 920 * sc, 60, x0 + 920 * sc, 312, { color: C.muted, dash: true }) + text(x0 + 920 * sc, 328, 'fizyczne minimum ≈ 920 ms (10 MB / 100 Mb/s + 1 RTT)', { size: 11, anchor: 'middle', fill: C.muted });
  b += text(40, 350, 'Pula połączeń oszczędza ok. 550 ms na każdym dużym pobraniu przez WAN — to slow start, nie „wolny serwer”.', { size: 12.5, bold: true });
  files['ns04-06-lab.svg'] = svg(W, H, 'Wykres wyników labu: pobranie 10 MB przy RTT 80 ms i łączu 100 Mb/s trwa około 1518 ms na nowym połączeniu, 963 ms na rozgrzanym, 1053 ms po dwóch sekundach bezczynności z tcp_slow_start_after_idle równym 1 i 964 ms przy wartości 0. Fizyczne minimum około 920 ms.', b);
}

writeSvgs(process.argv[2], files);
