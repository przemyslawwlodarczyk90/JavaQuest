// Ilustracje do lekcji _ns_04/05_FlowControlAndWindows (wyniki labu w Dockerze).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_05_flow_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const { bdpBytes, maxMbps, fmtB } = require('./ns04_05_flow_model.cjs');
const files = {};
const nb = (t) => t.replace(/ /g, ' ');

// 1. Przesuwne okno nadawcy
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Przesuwne okno: nadawca może mieć „w locie” najwyżej tyle, ile ogłosił odbiorca', { size: 16, bold: true, anchor: 'middle' });
  const parts = [[60, 220, C.okFill, C.ok, 'wysłane i potwierdzone'], [220, 470, C.hostFill, C.host, 'wysłane, czekają na ACK'], [470, 690, C.netFill, C.net, 'wolno wysłać od razu'], [690, 840, C.card, C.muted, 'poza oknem — czekaj']];
  parts.forEach(([x1, x2, f, s, t]) => { b += box(x1, 80, x2 - x1, 54, f, s, 4) + text((x1 + x2) / 2, 112, t, { anchor: 'middle', size: 12, bold: true, fill: s }); });
  b += line(220, 150, 220, 180, { color: C.ink }) + text(220, 196, 'ostatni ACK (np. 30409)', { anchor: 'middle', size: 11.5 });
  b += line(690, 150, 690, 180, { color: C.ink }) + text(690, 196, 'ACK + okno odbiorcy (rwnd)', { anchor: 'middle', size: 11.5 });
  b += line(222, 166, 688, 166, { color: C.vio, w: 2 }) + text(455, 160, 'okno = min(rwnd, cwnd) — lekcja 06', { anchor: 'middle', size: 12, fill: C.vio, bold: true });
  b += box(40, 220, 820, 120, C.card, C.line, 8);
  ['Każdy ACK niesie nowe okno odbiorcy (pole Window × 2^wscale) = wolne miejsce w jego buforze.', 'Gdy aplikacja odbiorcy czyta, okno się „otwiera” i przesuwa w prawo; gdy nie czyta — kurczy się do zera.', 'win 0 (Zero Window) → nadawca przestaje wysyłać dane i co jakiś czas wysyła sondę okna (window probe).', 'Bufor nadawczy zapełnia się, a write() w Javie BLOKUJE wątek (lub NIO zwraca 0 zapisanych bajtów).'].forEach((t, i) => { b += text(56, 246 + i * 26, t, { size: 12.5 }); });
  files['ns04-05-edges.svg'] = svg(W, H, 'Strumień bajtów nadawcy podzielony na cztery części: wysłane i potwierdzone, wysłane czekające na ACK, które wolno wysłać od razu, oraz poza oknem. Okno zaczyna się od ostatniego ACK i ma szerokość ogłoszoną przez odbiorcę, ograniczoną także oknem przeciążenia. Okno zero zatrzymuje nadawcę i blokuje write w Javie.', b);
}

// 2. Zero Window z przechwytu
{
  const W = 900, H = 380;
  let b = text(W / 2, 30, 'Z przechwytu labu: wolny klient Javy ogłasza win 0, potem otwiera okno po kawałku', { size: 16, bold: true, anchor: 'middle' });
  const rows = [
    ['S→K', 'seq 26065:28961, length 2896', 'dane', C.net],
    ['K→S', 'ack 28961, win 1448', 'w buforze zostało miejsce na 1 segment', C.host],
    ['S→K', 'seq 28961:30409, length 1448', 'serwer wysyła dokładnie tyle', C.net],
    ['K→S', 'ack 30409, win 0', 'ZERO WINDOW — bufor pełny', C.no],
    ['K→S', 'ack 30409, win 2896', 'aplikacja przeczytała 2 KB → window update', C.ok],
    ['S→K', 'seq 30409:33305, length 2896', 'znowu dokładnie tyle, ile wolno', C.net],
    ['K→S', 'ack 33305, win 0', 'i znowu zero…', C.no],
  ];
  rows.forEach(([d, t, n, col], i) => {
    const y = 56 + i * 38;
    b += box(40, y, 820, 32, i % 2 ? C.card : C.bg, C.line, 6) + text(56, y + 21, d, { size: 12, bold: true, fill: col }) + text(110, y + 21, nb(t), { size: 11.5, mono: true }) + text(844, y + 21, n, { size: 11.5, anchor: 'end', fill: col, bold: true });
  });
  b += text(40, 340, 'Serwer: 26 segmentów z win 0, rwnd_limited 99,4% czasu, write() zablokowany 4692 ms.', { size: 12.5, bold: true });
  b += text(40, 362, 'To NIE jest problem sieci: sieć jest szybka, a klient po prostu nie czyta. Filtr: tcp.analysis.zero_window.', { size: 12.5 });
  files['ns04-05-zero.svg'] = svg(W, H, 'Sekwencja z przechwytu: serwer wysyła dane, klient ogłasza okno 1448, potem okno zero, po przeczytaniu przez aplikację okno 2896 (window update), serwer wysyła dokładnie tyle danych i znów okno zero. W labie 26 segmentów z oknem zero i write zablokowany na 4692 ms.', b);
}

// 3. BDP
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Bandwidth-Delay Product: ile bajtów musi być „w locie”, by wykorzystać łącze', { size: 16, bold: true, anchor: 'middle' });
  b += box(40, 50, 820, 60, C.vioFill, C.vio, 8) + text(450, 76, 'BDP = przepustowość × RTT   •   maks. przepustowość połączenia ≈ okno / RTT', { anchor: 'middle', bold: true, size: 14 }) + text(450, 98, 'Okno mniejsze niż BDP = łącze się „nudzi”, choć nic nie ginie.', { anchor: 'middle', size: 12 });
  const cases = [[100, 10], [1000, 10], [1000, 80], [10000, 1], [100, 300]];
  b += text(60, 140, 'Łącze', { bold: true, size: 12 }) + text(260, 140, 'RTT', { bold: true, size: 12 }) + text(380, 140, 'BDP', { bold: true, size: 12 }) + text(560, 140, 'Limit przy oknie 64 KiB bez skalowania', { bold: true, size: 12 });
  cases.forEach(([mb, rtt], i) => {
    const y = 152 + i * 40;
    b += box(40, y, 820, 34, i % 2 ? C.card : C.netFill, C.line, 6) + text(60, y + 22, `${mb >= 1000 ? `${mb / 1000} Gb/s` : `${mb} Mb/s`}`, { size: 12 }) + text(260, y + 22, `${rtt} ms`, { size: 12 }) + text(380, y + 22, fmtB(bdpBytes(mb, rtt)), { size: 12, bold: true, mono: true }) + text(560, y + 22, `${String(Math.min(mb, maxMbps(65535, rtt)).toFixed(1)).replace('.', ',')} Mb/s`, { size: 12, mono: true, fill: maxMbps(65535, rtt) < mb ? C.no : C.ok, bold: true });
  });
  b += text(40, 372, 'Dlatego istnieje skalowanie okna (RFC 7323) i autotuning buforów w Linuksie (tcp_rmem do 6 MiB w labie).', { size: 12.5 });
  files['ns04-05-budget.svg'] = svg(W, H, 'Tabela BDP: 100 Mb/s przy 10 ms to około 122 KiB, 1 Gb/s przy 10 ms około 1,19 MiB, 1 Gb/s przy 80 ms około 9,5 MiB; okno 64 KiB bez skalowania ogranicza połączenie do około 52 Mb/s przy 10 ms i 6,5 Mb/s przy 80 ms.', b);
}

// 4. Wyniki labu
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Failure Lab: ten sam serwer, RTT 10 ms, trzy klienty Javy (6 s transferu)', { size: 16, bold: true, anchor: 'middle' });
  const rows = [
    ['domyślny bufor (autotuning do 6 MiB)', 2064256, '≈ 2 GB — łącze wykorzystane', C.ok],
    ['setReceiveBufferSize(16 KiB) → 32 KiB', 13248, '≈ 13 MB — okno ogranicza (155× wolniej)', C.host],
    ['16 KiB + czyta 1 KiB co 50 ms', 158, '158 KB w 8 s — zero window', C.no],
  ];
  const x0 = 330, wpx = 520, sc = (v) => Math.max(4, (Math.log10(v) / Math.log10(2064256)) * wpx);
  rows.forEach(([n, kb, note, col], i) => {
    const y = 70 + i * 70;
    b += text(x0 - 12, y + 24, n, { anchor: 'end', size: 12, bold: true }) + box(x0, y + 6, sc(kb), 28, col, col, 3) + text(x0 + 6, y + 54, note, { size: 11.5, fill: col, bold: true });
  });
  b += text(x0, 290, '(skala logarytmiczna)', { size: 11, fill: C.muted });
  b += text(40, 320, 'Ustawienie SO_RCVBUF wyłącza autotuning — mały bufor = małe okno = niska przepustowość na łączach z dużym RTT.', { size: 12.5, bold: true });
  b += text(40, 342, 'Wolna aplikacja zatrzymuje nadawcę niezależnie od szybkości sieci: write() serwera czekał 4,7 s.', { size: 12.5 });
  files['ns04-05-bdp.svg'] = svg(W, H, 'Wykres wyników labu w skali logarytmicznej: klient z domyślnym buforem odebrał około 2 GB w 6 sekund, klient z buforem 16 KiB około 13 MB, a wolny klient czytający 1 KiB co 50 ms tylko 158 KB w 8 sekund przy oknie zero.', b);
}

writeSvgs(process.argv[2], files);
