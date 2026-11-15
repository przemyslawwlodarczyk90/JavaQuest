// Ilustracje do lekcji _ns_04/07_ConnectionTeardownTimeWaitCloseWait (wyniki labu w Dockerze).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_07_close_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const files = {};

// 1. Czterofazowe zamkniecie
{
  const W = 900, H = 430;
  let b = text(W / 2, 30, 'Zamknięcie połączenia: FIN w każdą stronę osobno (strona A zamyka pierwsza)', { size: 16, bold: true, anchor: 'middle' });
  b += box(40, 50, 160, 40, C.hostFill, C.host, 8) + text(120, 75, 'A (aktywna)', { anchor: 'middle', bold: true }) + box(700, 50, 160, 40, C.netFill, C.net, 8) + text(780, 75, 'B (pasywna)', { anchor: 'middle', bold: true });
  b += line(120, 92, 120, 400, { color: C.line, dash: true }) + line(780, 92, 780, 400, { color: C.line, dash: true });
  const arrow = (y1, y2, l2r, t, col) => { const [a, c] = l2r ? [122, 778] : [778, 122]; return line(a, y1, c, y2, { arrow: true, color: col, w: 2 }) + text(450, Math.min(y1, y2) - 6, t, { anchor: 'middle', size: 12, bold: true, fill: col }); };
  b += arrow(120, 150, true, 'FIN (A: close())', C.host) + arrow(170, 200, false, 'ACK', C.net) + arrow(262, 290, false, 'FIN (B: close())', C.net) + arrow(300, 330, true, 'ACK', C.host);
  const st = (x, y, t, col, anchor) => text(x, y, t, { size: 11.5, bold: true, fill: col, anchor });
  b += st(110, 118, 'FIN_WAIT_1', C.host, 'end') + st(110, 208, 'FIN_WAIT_2', C.host, 'end') + st(110, 300, 'TIME_WAIT', C.no, 'end') + st(110, 318, '(60 s)', C.no, 'end') + st(110, 392, 'CLOSED', C.muted, 'end');
  b += st(790, 158, 'CLOSE_WAIT', C.no, 'start') + st(790, 176, 'aplikacja B musi', C.no, 'start') + st(790, 192, 'wywołać close()!', C.no, 'start') + st(790, 270, 'LAST_ACK', C.net, 'start') + st(790, 342, 'CLOSED', C.muted, 'start');
  b += box(250, 208, 400, 28, C.card, C.line, 6) + text(450, 227, 'między ACK a FIN B może jeszcze wysyłać dane (half-close)', { anchor: 'middle', size: 11.5 });
  b += box(200, 360, 500, 56, C.card, C.line, 8) + text(450, 382, 'TIME_WAIT ma strona, która zamknęła PIERWSZA.', { anchor: 'middle', size: 12, bold: true }) + text(450, 402, 'CLOSE_WAIT ma strona, która dostała FIN, a jeszcze nie zamknęła.', { anchor: 'middle', size: 12, bold: true });
  files['ns04-07-states.svg'] = svg(W, H, 'Sekwencja zamknięcia: strona A wysyła FIN i przechodzi do FIN_WAIT_1, po ACK do FIN_WAIT_2; strona B po otrzymaniu FIN jest w CLOSE_WAIT, aż aplikacja wywoła close i wyśle FIN (LAST_ACK); A potwierdza i przechodzi do TIME_WAIT na 60 sekund. TIME_WAIT ma strona zamykająca pierwsza, CLOSE_WAIT strona, która dostała FIN.', b);
}

// 2. Half-close
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Half-close: „skończyłem wysyłać, ale nadal słucham” — shutdownOutput() w Javie', { size: 16, bold: true, anchor: 'middle' });
  b += box(40, 56, 400, 280, C.hostFill, C.host, 10) + text(240, 82, 'Klient', { anchor: 'middle', bold: true });
  ['out.write(dane żądania)', 'socket.shutdownOutput()   → FIN', '   (serwer dostaje EOF: -1 z read)', 'in.readAllBytes()          ← odpowiedź', '   … dopóki serwer nie wyśle FIN', 'socket.close()'].forEach((t, i) => { b += text(56, 116 + i * 30, t.replace(/ /g, ' '), { size: 12, mono: true }); });
  b += box(460, 56, 400, 280, C.netFill, C.net, 10) + text(660, 82, 'Serwer', { anchor: 'middle', bold: true });
  ['while (read() != -1) czytaj żądanie', '   → koniec danych = FIN klienta', 'przetwarzaj', 'out.write(odpowiedź)', 'socket.close()             → FIN', '', 'Stan po FIN klienta: CLOSE_WAIT —', 'to tu NORMALNE (serwer jeszcze pisze).'].forEach((t, i) => { b += text(476, 116 + i * 28, t.replace(/ /g, ' '), { size: 12, mono: i < 5 }); });
  b += text(40, 352, 'Różnica: close() zamyka oba kierunki; shutdownOutput() tylko wysyłanie. Gdy po close() przyjdą dane — jądro odpowie RST.', { size: 12 });
  files['ns04-07-half-close.svg'] = svg(W, H, 'Half-close: klient wysyła żądanie i wywołuje shutdownOutput, co wysyła FIN; serwer czyta do końca danych, przetwarza i wysyła odpowiedź, po czym zamyka; klient czyta odpowiedź do końca i zamyka gniazdo. close zamyka oba kierunki, shutdownOutput tylko wysyłanie.', b);
}

// 3. Diagnoza stanow
{
  const W = 900, H = 420;
  let b = text(W / 2, 30, 'Diagnoza z ss -tan: który stan, czyja to sprawa i co zrobić', { size: 16, bold: true, anchor: 'middle' });
  const rows = [
    ['TIME_WAIT (dużo)', 'strona zamykająca pierwsza', 'zwykle normalne; dużo = brak keep-alive → pula, keep-alive', C.host],
    ['CLOSE_WAIT (rośnie)', 'NASZA aplikacja', 'wyciek: brak close() — try-with-resources, zamykanie odpowiedzi', C.no],
    ['FIN_WAIT_2 (dużo)', 'czekamy na FIN drugiej strony', 'druga strona ma CLOSE_WAIT (jej wyciek) lub zniknęła', C.vio],
    ['LAST_ACK (dużo)', 'czekamy na ostatni ACK', 'utrata pakietów lub zniknięty klient', C.muted],
    ['RST zamiast FIN', 'przerwanie (brak gniazda, LB, linger 0)', 'Java: „Connection reset” — sprawdź, kto wysłał RST', C.net],
  ];
  b += text(50, 64, 'Stan / zdarzenie', { bold: true, size: 12 }) + text(250, 64, 'Kogo dotyczy', { bold: true, size: 12 }) + text(520, 64, 'Co zrobić', { bold: true, size: 12 });
  rows.forEach(([a, c, d, col], i) => {
    const y = 74 + i * 58;
    b += box(40, y, 820, 50, i % 2 ? C.card : C.bg, col, 6) + text(50, y + 30, a, { size: 12, bold: true, fill: col }) + text(250, y + 30, c, { size: 11.5 }) + text(520, y + 30, d, { size: 11.5 });
  });
  b += text(40, 380, 'ss -tan state close-wait | wc -l   •   ss -tanp state close-wait (users → PID i proces)', { size: 12, mono: true });
  b += text(40, 402, 'nstat TcpEstabResets TcpOutRsts TcpExtTCPAbortOnClose TcpExtTCPAbortOnData', { size: 12, mono: true });
  files['ns04-07-diagnosis.svg'] = svg(W, H, 'Tabela diagnozy: dużo TIME_WAIT dotyczy strony zamykającej pierwsza i zwykle oznacza brak keep-alive; rosnące CLOSE_WAIT to wyciek w naszej aplikacji; dużo FIN_WAIT_2 oznacza wyciek po drugiej stronie; LAST_ACK — utrata pakietów; RST zamiast FIN — przerwanie połączenia, w Javie Connection reset.', b);
}

// 4. Wyniki labu
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Debug Lab: 200 żądań do serwera HTTP/1.0 (zamyka po odpowiedzi) — stany po 5 s', { size: 15, bold: true, anchor: 'middle' });
  const rows = [
    ['leak — brak close()', 'klient: 200 × CLOSE-WAIT', 'serwer: 200 × FIN-WAIT-2', 'S S. . P. . … F. — klient nigdy nie odpowiada FIN', C.no],
    ['fixed — try-with-resources', 'klient: 0', 'serwer: 200 × TIME-WAIT', 'S S. . P. . … F. F. . — czyste zamknięcie', C.ok],
    ['linger — SO_LINGER(0)', 'klient: 0', 'serwer: 0', 'S S. . P. . … F. R. — RST kasuje połączenie od razu', C.host],
  ];
  rows.forEach(([n, a, c, d, col], i) => {
    const y = 56 + i * 92;
    b += box(40, y, 820, 82, C.card, col, 8) + text(56, y + 26, n, { size: 13, bold: true, fill: col }) + text(330, y + 26, a, { size: 12, bold: true }) + text(600, y + 26, c, { size: 12, bold: true }) + text(56, y + 56, d.replace(/ /g, ' '), { size: 11.5, mono: true });
  });
  b += text(40, 340, 'Serwer zamykał pierwszy, więc to SERWER trzyma TIME_WAIT. CLOSE_WAIT u klienta = błąd w kodzie klienta.', { size: 12.5, bold: true });
  files['ns04-07-lab.svg'] = svg(W, H, 'Wyniki labu dla 200 żądań: wariant bez zamykania gniazd daje 200 połączeń CLOSE-WAIT u klienta i 200 FIN-WAIT-2 na serwerze; wariant z try-with-resources nie zostawia nic u klienta, a serwer ma 200 TIME-WAIT; wariant z SO_LINGER 0 wysyła RST i nie zostawia stanów po żadnej stronie.', b);
}

writeSvgs(process.argv[2], files);
