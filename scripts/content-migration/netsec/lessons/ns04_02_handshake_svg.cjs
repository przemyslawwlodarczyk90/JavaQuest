// Ilustracje do lekcji _ns_04/02_TcpHandshakeAndStateMachine (wartosci z przechwytu w labie).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_02_handshake_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const { synSchedule, windowsConnect } = require('./ns04_02_handshake_model.cjs');
const files = {};
const nb = (t) => t.replace(/ /g, ' ');

// 1. Handshake z prawdziwymi wartosciami
{
  const W = 900, H = 450;
  let b = text(W / 2, 30, 'Three-way handshake z labu: klient 10.9.0.1:52084 → serwer 10.9.0.2:8080', { size: 16, bold: true, anchor: 'middle' });
  b += box(40, 50, 160, 40, C.hostFill, C.host, 8) + text(120, 75, 'klient', { anchor: 'middle', bold: true });
  b += box(700, 50, 160, 40, C.netFill, C.net, 8) + text(780, 75, 'serwer', { anchor: 'middle', bold: true });
  b += line(120, 92, 120, 370, { color: C.line, dash: true }) + line(780, 92, 780, 370, { color: C.line, dash: true });
  b += text(40, 112, 'SYN_SENT', { size: 11, bold: true, fill: C.host }) + text(860, 190, 'SYN_RECEIVED', { size: 11, bold: true, fill: C.net, anchor: 'end' });
  b += text(40, 268, 'ESTABLISHED', { size: 11, bold: true, fill: C.ok }) + text(860, 362, 'ESTABLISHED', { size: 11, bold: true, fill: C.ok, anchor: 'end' });
  const msg = (y1, y2, l2r, title, l1, l2, col) => {
    const [x1, x2] = l2r ? [122, 778] : [778, 122];
    return line(x1, y1, x2, y2, { arrow: true, color: col, w: 2 }) + text(450, Math.min(y1, y2) - 30, title, { anchor: 'middle', bold: true, fill: col }) + text(450, Math.min(y1, y2) - 14, nb(l1), { anchor: 'middle', size: 11, mono: true }) + text(450, Math.max(y1, y2) + 18, nb(l2), { anchor: 'middle', size: 11, mono: true });
  };
  b += msg(150, 175, true, 'SYN', 'seq=3368035312 (ISN klienta, losowy)', 'mss 1460, sackOK, TS, wscale 7, win 64240', C.host);
  b += msg(240, 265, false, 'SYN-ACK', 'seq=128997693 (ISN serwera), ack=3368035313', 'mss 1460, sackOK, TS, wscale 7, win 65160', C.net);
  b += msg(330, 355, true, 'ACK', 'ack=128997694 (ISN serwera + 1)', 'od teraz Wireshark pokaże seq=1 ack=1 (relative)', C.ok);
  b += box(150, 385, 600, 50, C.card, C.line, 8) + text(450, 407, 'SYN i FIN „zużywają” jeden numer sekwencyjny — stąd ack = ISN + 1.', { anchor: 'middle', size: 12 }) + text(450, 425, 'Opcje (MSS, SACK, znaczniki czasu, skalowanie okna) negocjuje się WYŁĄCZNIE w SYN/SYN-ACK.', { anchor: 'middle', size: 12 });
  files['ns04-02-handshake.svg'] = svg(W, H, 'Wymiana trzech segmentów z przechwytu w labie: SYN klienta z losowym ISN 3368035312 i opcjami MSS 1460, SACK, znaczniki czasu, skalowanie okna 7; SYN-ACK serwera z ISN 128997693 i ack 3368035313; ACK klienta z ack 128997694. Stany: SYN_SENT, SYN_RECEIVED, ESTABLISHED.', b);
}

// 2. Maszyna stanow (uproszczona, RFC 9293)
{
  const W = 900, H = 470;
  let b = text(W / 2, 28, 'Maszyna stanów TCP (RFC 9293) — ścieżki, które zobaczysz w ss i netstat', { size: 16, bold: true, anchor: 'middle' });
  const S = {
    CLOSED: [450, 60], LISTEN: [700, 130], SYN_SENT: [200, 130], SYN_RCVD: [700, 210], EST: [450, 210],
    FIN_WAIT_1: [200, 300], FIN_WAIT_2: [200, 380], TIME_WAIT: [450, 430], CLOSE_WAIT: [700, 300], LAST_ACK: [700, 380],
  };
  const lab = { EST: 'ESTABLISHED', SYN_RCVD: 'SYN_RECEIVED' };
  const edge = (a, c, t, dx = 0, dy = 0) => { const [x1, y1] = S[a], [x2, y2] = S[c]; return line(x1 + (x2 > x1 ? 70 : x2 < x1 ? -70 : 0), y1 + (y2 > y1 ? 18 : y2 < y1 ? -18 : 0), x2 + (x1 > x2 ? 70 : x1 < x2 ? -70 : 0), y2 + (y1 > y2 ? 18 : y1 < y2 ? -18 : 0), { arrow: true, color: C.muted }) + text((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, t, { size: 10.5, anchor: 'middle' }); };
  b += edge('CLOSED', 'SYN_SENT', 'connect() / wyślij SYN', -30, -6) + edge('CLOSED', 'LISTEN', 'listen()', 30, -6);
  b += edge('LISTEN', 'SYN_RCVD', 'SYN / wyślij SYN-ACK', 80, 4) + edge('SYN_SENT', 'EST', 'SYN-ACK / wyślij ACK', 0, -8) + edge('SYN_RCVD', 'EST', 'ACK', 0, -8);
  b += edge('EST', 'FIN_WAIT_1', 'close() / FIN', -10, -6) + edge('FIN_WAIT_1', 'FIN_WAIT_2', 'ACK', 22, 4) + edge('FIN_WAIT_2', 'TIME_WAIT', 'FIN / ACK', -10, 20);
  b += edge('EST', 'CLOSE_WAIT', 'FIN od drugiej strony / ACK', 40, -10) + edge('CLOSE_WAIT', 'LAST_ACK', 'close() / FIN', 50, 4);
  for (const [k, [x, y]] of Object.entries(S)) {
    const col = k === 'EST' ? C.ok : k === 'CLOSE_WAIT' || k === 'TIME_WAIT' ? C.host : k === 'CLOSED' ? C.muted : C.net;
    const fill = k === 'EST' ? C.okFill : k === 'CLOSE_WAIT' || k === 'TIME_WAIT' ? C.hostFill : k === 'CLOSED' ? C.card : C.netFill;
    b += box(x - 70, y - 18, 140, 36, fill, col, 8) + text(x, y + 5, lab[k] ?? k, { anchor: 'middle', bold: true, size: 12, fill: col });
  }
  b += text(450, 470 - 8, '', {});
  b += text(830, 430, 'TIME_WAIT → (60 s) → CLOSED; LAST_ACK → ACK → CLOSED', { size: 10.5, anchor: 'end' });
  b += text(40, 250, 'lewa kolumna: strona', { size: 11, fill: C.muted }) + text(40, 266, 'zamykająca pierwsza', { size: 11, fill: C.muted });
  b += text(860, 250, 'prawa: strona, która', { size: 11, fill: C.muted, anchor: 'end' }) + text(860, 266, 'dostała FIN (pasywna)', { size: 11, fill: C.muted, anchor: 'end' });
  files['ns04-02-states.svg'] = svg(W, H, 'Uproszczona maszyna stanów TCP: CLOSED, przez connect do SYN_SENT lub przez listen do LISTEN i SYN_RECEIVED, następnie ESTABLISHED; zamykanie aktywne FIN_WAIT_1, FIN_WAIT_2, TIME_WAIT; zamykanie pasywne CLOSE_WAIT i LAST_ACK, potem CLOSED.', b);
}

// 3. Otwarty / zamkniety / filtrowany / odrzucony — dowody
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Packet Lab: cztery odpowiedzi na SYN i co widzi Java (pomiar z labu)', { size: 16, bold: true, anchor: 'middle' });
  const rows = [
    ['Otwarty (8080)', 'S → S. → .', 'połączono po 13 ms', C.ok, C.okFill],
    ['Zamknięty (9999)', 'S → R. (RST, ack)', 'ConnectException: Connection refused — 0 ms', C.host, C.hostFill],
    ['REJECT icmp-port-unreachable', 'S → ICMP port unreachable', 'ConnectException: Connection refused', C.host, C.hostFill],
    ['REJECT icmp-host-prohibited', 'S → ICMP host prohibited', 'NoRouteToHostException: No route to host', C.vio, C.vioFill],
    ['Filtrowany DROP (9090)', 'S … S … S … (retransmisje)', 'SocketTimeoutException: Connect timed out — 8009 ms', C.no, C.noFill],
  ];
  b += text(40, 62, 'Sytuacja', { bold: true, size: 12 }) + text(300, 62, 'tcpdump (flagi)', { bold: true, size: 12 }) + text(560, 62, 'Java (connect timeout 8 s)', { bold: true, size: 12 });
  rows.forEach(([a, c, d, col, fill], i) => {
    const y = 72 + i * 52;
    b += box(30, y, 840, 44, fill, col, 6) + text(40, y + 27, a, { size: 12, bold: true }) + text(300, y + 27, nb(c), { size: 11, mono: true }) + text(560, y + 27, d, { size: 11.5 });
  });
  b += text(40, 352, 'Szybka odmowa (RST/ICMP) = coś po drugiej stronie żyje i świadomie odmawia. Cisza (DROP) = firewall, zły adres, trasa', { size: 12 });
  b += text(40, 372, 'lub host wyłączony — czekasz do timeoutu. Bez Socket.connect(addr, timeout) Linux czeka ok. 2 min, Windows ok. 21 s.', { size: 12 });
  files['ns04-02-evidence.svg'] = svg(W, H, 'Tabela z labu: port otwarty — pełny handshake w 13 ms; zamknięty — RST i ConnectException Connection refused natychmiast; REJECT z ICMP port unreachable — również Connection refused; REJECT z ICMP host prohibited — NoRouteToHostException; DROP — retransmisje SYN i SocketTimeoutException po 8 sekundach.', b);
}

// 4. Retransmisje SYN w czasie
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Ile trwa connect() do „ciszy”: retransmisje SYN', { size: 17, bold: true, anchor: 'middle' });
  const x0 = 230, sc = (t) => x0 + t * 3.6;
  b += line(x0, 300, sc(135), 300, { color: C.ink }) + [0, 20, 40, 60, 80, 100, 120].map((t) => line(sc(t), 296, sc(t), 304, { color: C.ink }) + text(sc(t), 320, `${t} s`, { anchor: 'middle', size: 11 })).join('');
  const rows = [
    ['Linux klasycznie (retries 6)', synSchedule(6).sends, 127, C.net, 'błąd ok. 127–131 s'],
    ['Linux 6.x, linear_timeouts=4', [0, 1, 2, 3, 4, 5, 7], 135, C.vio, 'błąd po 135 s (pomiar)'],
    ['Linux, tcp_syn_retries=2', synSchedule(2).sends, 7, C.ok, 'zmierzone 7,1 s'],
    ['Windows (starsze wersje)', windowsConnect().sends, 21, C.host, 'ok. 21 s'],
  ];
  rows.forEach(([n, sends, end, col, note], i) => {
    const y = 80 + i * 52;
    b += text(x0 - 10, y + 5, n, { anchor: 'end', size: 12, bold: true });
    b += line(x0, y, sc(end), y, { color: col, w: 2 });
    sends.forEach((t) => { b += box(sc(t) - 2, y - 8, 4, 16, col, col, 1); });
    b += text(sc(end) + 8, y + 5, note, { size: 11, fill: col, bold: true });
  });
  b += text(40, 345, 'Kreski = wysłane SYN. Wniosek: ZAWSZE ustawiaj connect timeout (np. 1–3 s w sieci wewnętrznej) — inaczej wątek czeka minutami.', { size: 12, bold: true });
  files['ns04-02-retries.svg'] = svg(W, H, 'Oś czasu retransmisji SYN: Linux klasycznie wysyła SYN w 0, 1, 3, 7, 15, 31, 63 s i zgłasza błąd po ok. 127–131 s; Linux 6.x z liniowymi timeoutami co 1 s na początku, błąd zmierzony po 135 s; przy tcp_syn_retries 2 błąd po 7 s; starszy Windows wysyła SYN w 0, 3 i 9 s i kończy po ok. 21 s.', b);
}

writeSvgs(process.argv[2], files);
