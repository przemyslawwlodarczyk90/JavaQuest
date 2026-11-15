// Ilustracje do lekcji _ns_04/09_JavaNetworkExceptionsDecoded (wyniki labu w Dockerze).
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_09_exc_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const files = {};

// 1. Etapy polaczenia i wyjatki
{
  const W = 900, H = 420;
  let b = text(W / 2, 30, 'Gdzie w życiu połączenia powstaje każdy wyjątek', { size: 17, bold: true, anchor: 'middle' });
  const stages = [
    ['1. DNS', 'nazwa → adres', ['UnknownHostException'], C.vio, C.vioFill],
    ['2. trasa', 'jądro: dokąd wysłać?', ['SocketException:', 'Network is unreachable'], C.muted, C.card],
    ['3. connect', 'SYN → ?', ['ConnectException (RST)', 'SocketTimeoutException:', '  Connect timed out', 'NoRouteToHostException'], C.host, C.hostFill],
    ['4. TLS', 'handshake', ['SSLHandshakeException', 'SSLException: Unsupported', '  or unrecognized SSL'], C.net, C.netFill],
    ['5. dane', 'read / write', ['SocketTimeoutException:', '  Read timed out', 'SocketException:', '  Connection reset', '  Broken pipe'], C.no, C.noFill],
  ];
  stages.forEach(([h, sub, ex, col, fill], i) => {
    const x = 24 + i * 172;
    b += box(x, 56, 160, 56, fill, col, 8) + text(x + 80, 80, h, { anchor: 'middle', bold: true, fill: col }) + text(x + 80, 100, sub, { anchor: 'middle', size: 11 });
    if (i < 4) b += line(x + 161, 84, x + 171, 84, { arrow: true });
    b += box(x, 124, 160, 160, C.card, col, 8);
    ex.forEach((t, k) => { b += text(x + 6, 146 + k * 22, t.replace(/ /g, ' '), { size: 10, mono: true }); });
  });
  b += box(24, 300, 852, 100, C.card, C.line, 8);
  ['Zasada: im wcześniej padło, tym bliżej konfiguracji (DNS, trasy, firewall); im później — tym bliżej aplikacji drugiej strony.', 'Czas do błędu to druga połowa diagnozy: 0–10 ms = ktoś aktywnie odmówił (RST/ICMP), pełny timeout = cisza (DROP, brak hosta).', 'Stack trace mówi, W KTÓRYM etapie (connect/startHandshake/read/write) — przechwyt mówi, CO przyszło z sieci.'].forEach((t, i) => { b += text(40, 326 + i * 26, t, { size: 12 }); });
  files['ns04-09-stages.svg'] = svg(W, H, 'Pięć etapów połączenia i wyjątki Javy: DNS — UnknownHostException; wybór trasy — Network is unreachable; connect — ConnectException, Connect timed out, NoRouteToHostException; TLS — SSLHandshakeException i Unsupported or unrecognized SSL message; dane — Read timed out, Connection reset, Broken pipe. Czas do błędu odróżnia odmowę od ciszy.', b);
}

// 2. Co zrobila druga strona (dowod w pakietach)
{
  const W = 900, H = 430;
  let b = text(W / 2, 30, 'Wyjątek ↔ obraz w tcpdump: co naprawdę przyszło z sieci', { size: 17, bold: true, anchor: 'middle' });
  const rows = [
    ['ConnectException: Connection refused', 'S → R. (RST)  lub  S → ICMP port-unreachable', 'nikt nie nasłuchuje / REJECT'],
    ['SocketTimeoutException: Connect timed out', 'S … S … S (bez odpowiedzi)', 'DROP, brak hosta, brak trasy powrotnej'],
    ['NoRouteToHostException', 'S → ICMP host-prohibited / brak ARP', 'firewall REJECT, host w LAN nie istnieje'],
    ['SocketException: Network is unreachable', '(nic nie wychodzi — błąd lokalny)', 'brak trasy w tablicy klienta'],
    ['UnknownHostException', 'zapytanie DNS: NXDOMAIN / brak odpowiedzi', 'zła nazwa, DNS nieosiągalny'],
    ['SocketTimeoutException: Read timed out', 'połączenie OK, potem cisza od serwera', 'serwer wolny/zawieszony, utracona trasa'],
    ['SocketException: Connection reset', 'R od serwera / LB / firewalla w trakcie', 'crash, SO_LINGER 0, idle timeout LB'],
    ['SocketException: Broken pipe', 'F lub R od serwera, potem nasz zapis', 'serwer zamknął, a my piszemy dalej'],
    ['SSLHandshakeException (PKIX)', 'ClientHello → Certificate → Alert', 'certyfikat niezaufany / zła nazwa / wygasł'],
  ];
  rows.forEach(([a, c, d], i) => {
    const y = 50 + i * 40;
    b += box(24, y, 852, 34, i % 2 ? C.card : C.bg, C.line, 6) + text(34, y + 22, a, { size: 11, mono: true, bold: true }) + text(384, y + 22, c.replace(/ {2}/g, '  '), { size: 11, mono: true }) + text(866, y + 22, d, { size: 11, anchor: 'end', fill: C.muted });
  });
  b += text(24, 418, 'Filtry Wiresharka: tcp.flags.reset==1, icmp.type==3, dns.flags.rcode==3, tls.alert_message, tcp.analysis.retransmission', { size: 11.5, mono: true });
  files['ns04-09-peer.svg'] = svg(W, H, 'Tabela: każdy wyjątek sieciowy Javy z odpowiadającym mu obrazem w przechwycie i typową przyczyną — od Connection refused z RST, przez Connect timed out z retransmisjami SYN, NoRouteToHost z ICMP, Network unreachable bez ruchu, UnknownHost z NXDOMAIN, Read timed out, Connection reset z RST, Broken pipe, po SSLHandshakeException z alertem TLS.', b);
}

// 3. Reakcja: retry czy nie
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Co zrobić z wyjątkiem: ponowić, przełączyć, przerwać czy eskalować?', { size: 16, bold: true, anchor: 'middle' });
  const cols = [
    ['Ponów (z backoffem)', C.ok, C.okFill, ['Connection refused → INNA instancja', 'Connection reset (idempotentne)', 'Read timed out (idempotentne,', '  z limitem prób)', 'Connect timed out — raz, potem', '  circuit breaker']],
    ['Nie ponawiaj — napraw konfigurację', C.no, C.noFill, ['UnknownHostException (zła nazwa)', 'Network is unreachable', 'NoRouteToHost (REJECT w firewallu)', 'SSLHandshakeException (zaufanie,', '  nazwa w certyfikacie)', 'SSLException: Unsupported … (port)']],
    ['Uważaj', C.host, C.hostFill, ['POST po Read timed out — mógł', '  się wykonać (klucz idempotencji)', 'Broken pipe — serwer zamknął,', '  sprawdź limity rozmiaru/czasu', 'UnknownHost przejściowy', '  (DNS chwilowo niedostępny)']],
  ];
  cols.forEach(([h, col, fill, lines], i) => {
    const x = 24 + i * 288;
    b += box(x, 56, 276, 270, fill, col, 10) + text(x + 138, 82, h, { anchor: 'middle', bold: true, fill: col, size: 12.5 });
    lines.forEach((t, k) => { b += text(x + 14, 114 + k * 30, t.replace(/ /g, ' '), { size: 11.5 }); });
  });
  b += text(24, 352, 'Loguj zawsze: typ wyjątku, komunikat, cel (host:port), czas do błędu, numer próby. Bez tego diagnoza po fakcie jest zgadywaniem.', { size: 12, bold: true });
  b += text(24, 376, 'Metryki: licznik per typ wyjątku i cel (Micrometer tags: exception, host) + histogram czasu do błędu.', { size: 12 });
  files['ns04-09-retry.svg'] = svg(W, H, 'Trzy kolumny decyzji: ponawiać z backoffem — Connection refused do innej instancji, Connection reset i Read timed out dla żądań idempotentnych, Connect timed out raz i circuit breaker; nie ponawiać, tylko naprawić konfigurację — UnknownHost, Network unreachable, NoRouteToHost, błędy TLS; uważać — POST po timeoucie, Broken pipe, przejściowe błędy DNS.', b);
}

// 4. Wyniki labu
{
  const W = 900, H = 440;
  let b = text(W / 2, 30, 'Debug Lab: 10 scenariuszy, 10 różnych wyjątków (JDK 25, Linux 6.6) — zmierzone', { size: 15, bold: true, anchor: 'middle' });
  const rows = [
    ['port zamknięty', '9 ms', 'ConnectException: Connection refused'],
    ['port filtrowany (DROP)', '3003 ms', 'SocketTimeoutException: Connect timed out'],
    ['REJECT icmp-host-prohibited', '2 ms', 'NoRouteToHostException: No route to host'],
    ['adres bez trasy', '0 ms', 'SocketException: Network is unreachable'],
    ['DNS niedostępny', '5 ms', 'UnknownHostException: … Temporary failure in name resolution'],
    ['serwer milczy (soTimeout 2 s)', '2004 ms', 'SocketTimeoutException: Read timed out'],
    ['serwer RST po żądaniu', '5 ms', 'SocketException: Connection reset'],
    ['zapis po zamknięciu przez serwer', '326 ms', 'SocketException: Broken pipe'],
    ['TLS do portu HTTP', '163 ms', 'SSLException: Unsupported or unrecognized SSL message'],
    ['TLS, certyfikat self-signed', '77 ms', 'SSLHandshakeException: PKIX path building failed'],
  ];
  rows.forEach(([a, t, c], i) => {
    const y = 48 + i * 37;
    const slow = parseInt(t, 10) >= 1000;
    b += box(24, y, 852, 31, i % 2 ? C.card : C.bg, C.line, 6) + text(34, y + 20, a, { size: 11.5, bold: true }) + text(300, y + 20, t, { size: 11.5, anchor: 'end', bold: true, fill: slow ? C.no : C.ok }) + text(316, y + 20, c, { size: 11, mono: true });
  });
  b += text(24, 428, 'Zielone = szybka, jednoznaczna odpowiedź; czerwone = czekanie do timeoutu (cisza).', { size: 12 });
  files['ns04-09-lab.svg'] = svg(W, H, 'Tabela wyników labu z czasem do błędu: port zamknięty 9 ms Connection refused, DROP 3003 ms Connect timed out, REJECT 2 ms No route to host, brak trasy 0 ms Network unreachable, DNS 5 ms UnknownHost, serwer milczy 2004 ms Read timed out, RST 5 ms Connection reset, zapis po zamknięciu 326 ms Broken pipe, TLS do HTTP 163 ms Unsupported SSL message, self-signed 77 ms PKIX path building failed.', b);
}

writeSvgs(process.argv[2], files);
