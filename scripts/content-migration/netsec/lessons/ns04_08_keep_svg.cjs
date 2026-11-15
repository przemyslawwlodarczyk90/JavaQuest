// Ilustracje do lekcji _ns_04/08_KeepaliveNagleDelayedAck (wyniki labu w Dockerze).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_08_keep_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const files = {};

// 1. Idle timeout NAT/LB — „pierwsze żądanie po przerwie pada”
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, '„Pierwsze żądanie po przerwie pada”: urządzenie pośrednie zapomniało połączenie', { size: 16, bold: true, anchor: 'middle' });
  const xs = [110, 450, 790];
  ['klient Java (pula)', 'NAT / LB / firewall', 'serwer'].forEach((n, i) => { b += box(xs[i] - 90, 50, 180, 40, [C.hostFill, C.vioFill, C.netFill][i], [C.host, C.vio, C.net][i], 8) + text(xs[i], 75, n, { anchor: 'middle', bold: true }); b += line(xs[i], 92, xs[i], 380, { color: C.line, dash: true }); });
  const arr = (x1, x2, y, t, col) => line(x1, y, x2, y, { arrow: true, color: col, w: 2 }) + text((x1 + x2) / 2, y - 6, t, { anchor: 'middle', size: 11.5 });
  b += arr(112, 448, 120, 'żądanie 1', C.ok) + arr(452, 788, 120, 'żądanie 1 (wpis w tablicy NAT)', C.ok) + arr(788, 112, 150, 'odpowiedź — HTTP 200', C.ok);
  b += box(300, 175, 300, 40, C.card, C.muted, 8) + text(450, 200, '8 s ciszy (w produkcji: noc, weekend)', { anchor: 'middle', size: 12 });
  b += box(452, 228, 330, 40, C.noFill, C.no, 8) + text(617, 253, 'po 5 s (AWS NAT/NLB: 350 s) wpis usunięty', { anchor: 'middle', size: 11.5, fill: C.no, bold: true });
  b += arr(112, 448, 300, 'żądanie 2 na „żywym” połączeniu z puli', C.host);
  b += text(470, 304, '✗ nieznane połączenie → DROP (lub RST)', { size: 12, fill: C.no, bold: true });
  b += box(40, 326, 820, 56, C.card, C.line, 8) + text(56, 350, 'Klient i serwer nadal mają ESTABLISHED — nikt ich nie powiadomił. Java: HttpTimeoutException po 5004 ms (DROP)', { size: 12 }) + text(56, 370, 'albo „Connection reset” (gdy urządzenie odpowiada RST). Następna próba na nowym połączeniu już działa.', { size: 12 });
  files['ns04-08-timeline.svg'] = svg(W, H, 'Sekwencja: pierwsze żądanie przechodzi przez NAT i dostaje odpowiedź; po 8 sekundach ciszy NAT usuwa wpis po swoim timeoucie bezczynności; drugie żądanie na połączeniu z puli jest porzucane jako nieznane, a klient Java dostaje timeout po 5 sekundach albo Connection reset.', b);
}

// 2. Nagle + delayed ACK
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Nagle + delayed ACK = ok. 40 ms czekania na każdej wymianie (zmierzone: 44 ms)', { size: 16, bold: true, anchor: 'middle' });
  b += box(40, 50, 160, 40, C.hostFill, C.host, 8) + text(120, 75, 'klient', { anchor: 'middle', bold: true }) + box(700, 50, 160, 40, C.netFill, C.net, 8) + text(780, 75, 'serwer', { anchor: 'middle', bold: true });
  b += line(120, 92, 120, 330, { color: C.line, dash: true }) + line(780, 92, 780, 330, { color: C.line, dash: true });
  b += line(122, 110, 778, 130, { arrow: true, color: C.host, w: 2 }) + text(450, 108, 'write(nagłówek 100 B) → wysłany od razu', { anchor: 'middle', size: 12 });
  b += text(130, 160, 'write(treść 100 B): Nagle WSTRZYMUJE —', { size: 12, fill: C.no, bold: true }) + text(130, 178, 'są niepotwierdzone dane, segment mały', { size: 12, fill: C.no });
  b += text(770, 160, 'delayed ACK: serwer CZEKA ok. 40 ms', { size: 12, fill: C.no, bold: true, anchor: 'end' }) + text(770, 178, 'na dane do „podpięcia” ACK', { size: 12, fill: C.no, anchor: 'end' });
  b += line(778, 230, 122, 245, { arrow: true, color: C.net, w: 2 }) + text(450, 226, 'ACK po ~40 ms (timer delayed ACK)', { anchor: 'middle', size: 12 });
  b += line(122, 262, 778, 278, { arrow: true, color: C.host, w: 2 }) + text(450, 260, 'dopiero teraz treść', { anchor: 'middle', size: 12 });
  b += line(778, 296, 122, 312, { arrow: true, color: C.ok, w: 2 }) + text(450, 294, 'odpowiedź', { anchor: 'middle', size: 12 });
  b += box(40, 336, 820, 50, C.card, C.line, 8) + text(56, 358, 'Lab (200 wymian, sieć bez opóźnień): Nagle włączony 44,09 ms/wymianę, TCP_NODELAY 0,19 ms — ok. 230× szybciej.', { size: 12, bold: true }) + text(56, 376, 'Lepiej niż NODELAY: jeden write() z całym komunikatem (BufferedOutputStream + flush).', { size: 12 });
  files['ns04-08-nagle.svg'] = svg(W, H, 'Diagram: klient wysyła nagłówek, drugi mały zapis jest wstrzymany przez algorytm Nagle’a, bo pierwszy nie jest potwierdzony; serwer opóźnia ACK o około 40 milisekund; dopiero po ACK klient wysyła treść i dostaje odpowiedź. W labie 44 ms na wymianę z Nagle’em i 0,19 ms z TCP_NODELAY.', b);
}

// 3. TCP keepalive vs HTTP keep-alive
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Dwa różne „keep-alive”: TCP keepalive (sondy) i HTTP keep-alive (ponowne użycie)', { size: 16, bold: true, anchor: 'middle' });
  b += box(30, 54, 410, 250, C.netFill, C.net, 10) + text(235, 80, 'TCP keepalive (SO_KEEPALIVE)', { anchor: 'middle', bold: true, fill: C.net });
  ['puste sondy ACK po okresie ciszy', 'cel: wykryć martwego partnera,', 'podtrzymać wpis w NAT/firewallu', 'Linux domyślnie: 7200 s ciszy,', 'potem 9 sond co 75 s → 2 h 11 min', 'Java: setKeepAlive(true) +', 'ExtendedSocketOptions.TCP_KEEPIDLE/', 'TCP_KEEPINTERVAL/TCP_KEEPCOUNT'].forEach((t, i) => { b += text(46, 112 + i * 24, t, { size: 12, mono: i >= 5 }); });
  b += box(460, 54, 410, 250, C.okFill, C.ok, 10) + text(665, 80, 'HTTP keep-alive (połączenie trwałe)', { anchor: 'middle', bold: true, fill: C.ok });
  ['wiele żądań HTTP w jednym', 'połączeniu TCP (domyślne w HTTP/1.1)', 'cel: brak handshake, rozgrzane okno', 'serwer/klient zamyka po czasie', 'bezczynności (np. Tomcat 60 s)', 'java.net.http: jdk.httpclient.', 'keepalive.timeout (s);', 'Apache/OkHttp: idle w puli'].forEach((t, i) => { b += text(476, 112 + i * 24, t, { size: 12, mono: i >= 5 && i <= 6 }); });
  b += box(30, 318, 840, 66, C.card, C.line, 8);
  b += text(46, 342, 'Zasada: czas bezczynności w puli klienta < keep-alive serwera < idle timeout urządzeń po drodze (ALB 60 s, NLB/NAT GW 350 s,', { size: 12 });
  b += text(46, 362, 'Azure LB 4 min). Albo TCP keepalive krótszy niż najkrótszy idle timeout — wpis w NAT nie wygaśnie.', { size: 12 });
  files['ns04-08-liveness.svg'] = svg(W, H, 'Porównanie: TCP keepalive wysyła puste sondy po okresie ciszy, by wykryć martwego partnera i podtrzymać wpis w NAT, domyślnie w Linuksie po 2 godzinach; HTTP keep-alive to ponowne użycie połączenia dla wielu żądań, zamykane po czasie bezczynności. Zasada doboru czasów: pula klienta krótsza niż serwer i niż urządzenia pośrednie.', b);
}

// 4. Wyniki labu
{
  const W = 900, H = 360;
  let b = text(W / 2, 30, 'Failure Lab: NAT z idle timeout 5 s, 8 s ciszy między żądaniami', { size: 16, bold: true, anchor: 'middle' });
  const rows = [
    ['HttpClient, domyślnie', 'żądanie 2: HttpTimeoutException po 5004 ms', C.no],
    ['HttpClient, -Djdk.httpclient.keepalive.timeout=3', 'żądanie 2: HTTP 200 po 4 ms (nowe połączenie)', C.ok],
    ['Socket bez keepalive', 'wymiana 2: SocketTimeoutException: Read timed out po 5006 ms', C.no],
    ['Socket z TCP keepalive co 2 s', 'wymiana 2: OK po 1 ms (sondy podtrzymały wpis NAT)', C.ok],
  ];
  rows.forEach(([a, c, col], i) => {
    const y = 56 + i * 66;
    b += box(40, y, 820, 56, i % 2 ? C.card : C.bg, col, 8) + text(56, y + 24, a, { size: 12.5, bold: true, mono: i === 1 }) + text(56, y + 44, c, { size: 12, fill: col, bold: true });
  });
  b += text(40, 340, 'Dwie poprawki: zamykaj bezczynne połączenia wcześniej niż urządzenie po drodze — albo nie pozwól im być bezczynnymi.', { size: 12.5, bold: true });
  files['ns04-08-lab.svg'] = svg(W, H, 'Wyniki labu z NAT o timeoucie bezczynności 5 sekund: domyślny HttpClient dostaje timeout po 5004 ms, z jdk.httpclient.keepalive.timeout równym 3 sekundy drugie żądanie działa po 4 ms; gniazdo bez keepalive dostaje Read timed out, a z TCP keepalive co 2 sekundy wymiana działa.', b);
}

writeSvgs(process.argv[2], files);
