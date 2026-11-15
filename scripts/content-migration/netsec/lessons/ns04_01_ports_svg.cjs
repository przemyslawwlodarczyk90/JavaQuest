// Ilustracje do lekcji _ns_04/01_PortsSocketsAndEphemeralPorts.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_01_ports_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const { RANGES, size, maxRate } = require('./ns04_01_ports_model.cjs');
const files = {};

// 1. 5-tuple: jeden port nasluchujacy, wiele polaczen
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Połączenie TCP = 5-tuple. Port 8080 jest jeden, gniazd połączeń — tysiące', { size: 16, bold: true, anchor: 'middle' });
  b += box(560, 60, 300, 300, C.netFill, C.net, 12) + text(710, 86, 'Serwer 10.0.0.5 (Spring Boot)', { anchor: 'middle', bold: true });
  b += box(590, 100, 240, 46, C.okFill, C.ok, 8) + text(710, 120, 'LISTEN  *:8080', { anchor: 'middle', bold: true, mono: true }) + text(710, 138, 'gniazdo nasłuchujące (accept)', { anchor: 'middle', size: 11 });
  const conns = [['10.0.0.20', 51514], ['10.0.0.20', 51516], ['10.0.0.31', 51514], ['192.168.1.7', 40022]];
  conns.forEach(([ip, port], i) => {
    const y = 170 + i * 46;
    b += box(590, y, 240, 38, C.card, C.net, 6) + text(710, y + 24, `ESTAB :8080 ↔ ${ip}:${port}`, { anchor: 'middle', size: 11, mono: true });
    b += box(40, y, 250, 38, C.hostFill, C.host, 6) + text(165, y + 24, `klient ${ip}:${port}`, { anchor: 'middle', size: 12, mono: true });
    b += line(292, y + 19, 588, y + 19, { color: C.muted, arrow: true });
  });
  b += box(40, 60, 480, 96, C.card, C.line, 8);
  ['Unikalna musi być CAŁA krotka:', '(protokół, IP źródłowy, port źródłowy, IP docelowy, port docelowy)', 'Ten sam port klienta 51514 może jednocześnie obsługiwać', 'połączenia do różnych serwerów — i dwa różne hosty mogą go użyć.'].forEach((t, i) => { b += text(56, 82 + i * 20, t, { size: 12, bold: i === 0, mono: i === 1 }); });
  b += text(40, 385, 'accept() zwraca NOWE gniazdo dla każdego połączenia; gniazdo nasłuchujące dalej czeka na kolejne SYN.', { size: 12 });
  files['ns04-01-tuple.svg'] = svg(W, H, 'Serwer z jednym gniazdem nasłuchującym na porcie 8080 i czterema gniazdami połączeń ESTABLISHED z różnymi klientami; połączenie identyfikuje pięć elementów: protokół, IP i port źródłowy, IP i port docelowy; ten sam port klienta może być użyty do różnych celów.', b);
}

// 2. bind/listen/accept/connect i kolejki
{
  const W = 900, H = 420;
  let b = text(W / 2, 30, 'Cykl życia gniazd: bind → listen → accept po stronie serwera, connect po stronie klienta', { size: 16, bold: true, anchor: 'middle' });
  b += box(40, 56, 230, 340, C.hostFill, C.host, 10) + text(155, 80, 'Klient (Java)', { anchor: 'middle', bold: true });
  ['new Socket()', 'connect(10.0.0.5:8080)', '→ jądro wybiera port', '  efemeryczny i wysyła SYN', '← SYN-ACK, → ACK', 'getOutputStream() …', 'close() → FIN'].forEach((t, i) => { b += text(56, 110 + i * 26, t, { size: 12, mono: i < 2 || i > 4 }); });
  b += box(630, 56, 230, 340, C.netFill, C.net, 10) + text(745, 80, 'Serwer (Java)', { anchor: 'middle', bold: true });
  ['new ServerSocket()', 'bind(0.0.0.0:8080)', 'listen(backlog) — LISTEN', 'accept() — blokuje,', 'aż kolejka coś ma', '→ nowe Socket', '   (ESTABLISHED)'].forEach((t, i) => { b += text(646, 110 + i * 26, t, { size: 12, mono: i < 3 || i === 5 }); });
  b += box(300, 100, 300, 90, C.card, C.vio, 10) + text(450, 124, 'Kolejka SYN (półotwarte)', { anchor: 'middle', bold: true, fill: C.vio }) + text(450, 146, 'otrzymano SYN, wysłano SYN-ACK', { anchor: 'middle', size: 11 }) + text(450, 166, 'tcp_max_syn_backlog, SYN cookies', { anchor: 'middle', size: 11, mono: true });
  b += line(450, 192, 450, 216, { arrow: true }) + text(462, 210, 'ACK klienta', { size: 11 });
  b += box(300, 218, 300, 100, C.card, C.ok, 10) + text(450, 242, 'Kolejka accept (gotowe)', { anchor: 'middle', bold: true, fill: C.ok }) + text(450, 264, 'połączenia ESTABLISHED czekające', { anchor: 'middle', size: 11 }) + text(450, 282, 'na accept(); limit = min(backlog,', { anchor: 'middle', size: 11 }) + text(450, 300, 'net.core.somaxconn)', { anchor: 'middle', size: 11, mono: true });
  b += line(602, 268, 628, 268, { arrow: true });
  b += line(272, 145, 298, 145, { arrow: true }) + text(285, 135, 'SYN', { size: 10, anchor: 'middle' });
  b += box(300, 336, 300, 60, C.noFill, C.no, 8) + text(450, 358, 'Pełna kolejka accept = aplikacja', { anchor: 'middle', size: 12, bold: true, fill: C.no }) + text(450, 378, 'za wolno woła accept() (wątki zajęte)', { anchor: 'middle', size: 11 });
  files['ns04-01-listener.svg'] = svg(W, H, 'Cykl życia gniazd: klient tworzy Socket i wywołuje connect, jądro przydziela port efemeryczny i wysyła SYN; serwer wykonuje bind, listen i accept. Między nimi kolejka SYN z połączeniami półotwartymi oraz kolejka accept z połączeniami gotowymi, ograniczona przez backlog i net.core.somaxconn.', b);
}

// 3. Zakresy portow i wyczerpanie
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Porty efemeryczne: ile ich jest i kiedy się kończą', { size: 17, bold: true, anchor: 'middle' });
  const x0 = 60, wpx = 780, sc = (p) => x0 + (p / 65535) * wpx;
  b += box(sc(0), 60, sc(1023) - sc(0) + 2, 30, C.vioFill, C.vio, 2) + box(sc(1024), 60, sc(49151) - sc(1024), 30, C.card, C.line, 2) + box(sc(49152), 60, sc(65535) - sc(49152), 30, C.okFill, C.ok, 2);
  b += text(sc(0), 110, '0–1023 systemowe', { size: 11 }) + text(sc(20000), 80, '1024–49151 zarejestrowane', { size: 11 }) + text(sc(49152) + 4, 80, '49152–65535', { size: 11 });
  [['linux', 140, C.net], ['windows', 190, C.host]].forEach(([k, y, col]) => {
    const r = RANGES[k];
    b += box(sc(r.lo), y, sc(r.hi) - sc(r.lo), 26, col === C.net ? C.netFill : C.hostFill, col, 4) + text(sc(r.lo) - 8, y + 18, `${r.name}: ${r.lo}–${r.hi} = ${size(r.lo, r.hi)} portów`, { size: 12, anchor: 'end', bold: true });
  });
  b += box(60, 240, 780, 140, C.card, C.line, 8);
  [`Jednocześnie do JEDNEGO celu (IP:port) z jednego IP źródłowego: maks. ${size(32768, 60999)} połączeń (Linux).`, `Klient zamyka pierwszy → port czeka 60 s w TIME_WAIT → maks. ok. ${maxRate(32768, 60999)} NOWYCH połączeń/s do jednego celu.`, 'Przekroczenie: java.net.BindException: Cannot assign requested address.', 'Ratunek: pula połączeń i keep-alive, więcej IP docelowych lub źródłowych, szerszy zakres, tcp_tw_reuse.', 'Typowe miejsca: proxy/bramka API, NAT bramy, klient HTTP tworzący nowe połączenie na każde żądanie.'].forEach((t, i) => { b += text(76, 266 + i * 24, t, { size: 12, bold: i === 2 }); });
  files['ns04-01-ranges.svg'] = svg(W, H, 'Oś portów od 0 do 65535: systemowe 0–1023, zarejestrowane 1024–49151, dynamiczne 49152–65535; zakres efemeryczny Linuksa 32768–60999 (28232 porty) i Windowsa 49152–65535 (16384 porty). Limity: 28232 jednoczesne połączenia do jednego celu, ok. 470 nowych połączeń na sekundę przy TIME_WAIT 60 s; objaw wyczerpania BindException.', b);
}

// 4. Obserwacja: ss -tanp
{
  const W = 900, H = 380;
  let b = text(W / 2, 30, 'Guided Lab: co pokazuje „ss -tanp” przy serwerze echo w Javie', { size: 16, bold: true, anchor: 'middle' });
  b += box(30, 50, 840, 190, '#1f1a14', C.ink, 8);
  ['$ ss -tanp \'( sport = :7000 or dport = :7000 )\'', 'State   Recv-Q Send-Q   Local Address:Port    Peer Address:Port   Process', 'LISTEN  0      128                  *:7000               *:*      users:(("java",pid=41,fd=7))', 'ESTAB   0      0            127.0.0.1:44422      127.0.0.1:7000   users:(("java",pid=41,fd=9))', 'ESTAB   0      0            127.0.0.1:7000       127.0.0.1:44422  users:(("java",pid=41,fd=10))', 'ESTAB   0      0            127.0.0.1:44432      127.0.0.1:7000   …', 'ESTAB   0      0            127.0.0.1:7000       127.0.0.1:44432  …'].forEach((t, i) => { b += text(46, 76 + i * 24, t.replace(/ /g, ' '), { size: 11.5, mono: true, fill: i === 0 ? '#9fd39f' : '#f3ece2' }); });
  const notes = [
    ['LISTEN, Send-Q 128', '= backlog; Recv-Q = połączenia czekające na accept()'],
    ['ESTAB ×2 na połączenie', 'klient i serwer w jednym procesie — widzisz oba końce'],
    ['port 44422, 44432 …', 'efemeryczne; Linux przy connect() woli parzyste'],
    ['Recv-Q > 0 przy ESTAB', 'dane czekają, aż aplikacja je przeczyta (wolny konsument)'],
  ];
  notes.forEach(([a, c], i) => { b += box(30 + (i % 2) * 425, 256 + Math.floor(i / 2) * 58, 415, 50, C.netFill, C.net, 8) + text(46 + (i % 2) * 425, 276 + Math.floor(i / 2) * 58, a, { size: 12, bold: true, mono: true }) + text(46 + (i % 2) * 425, 294 + Math.floor(i / 2) * 58, c, { size: 11.5 }); });
  files['ns04-01-observe.svg'] = svg(W, H, 'Wynik ss -tanp dla serwera echo w Javie: gniazdo LISTEN na porcie 7000 z backlogiem 128 i pary gniazd ESTABLISHED dla każdego połączenia z portami efemerycznymi 44422 i 44432; objaśnienia kolumn Recv-Q i Send-Q.', b);
}

writeSvgs(process.argv[2], files);
