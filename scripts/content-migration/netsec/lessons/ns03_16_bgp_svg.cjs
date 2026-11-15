// Ilustracje do lekcji _ns_03/16_DynamicRoutingAndBgp.
// Uzycie: node scripts/content-migration/netsec/lessons/ns03_16_bgp_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const { STEPS } = require('./ns03_16_bgp_model.cjs');
const files = {};

// 1. Internet jako siec AS
{
  const W = 900, H = 430;
  let b = text(W / 2, 30, 'Internet = ok. 75 000 systemów autonomicznych połączonych sesjami eBGP', { size: 17, bold: true, anchor: 'middle' });
  const as = {
    t1a: [200, 90, 'AS 3356', 'tranzyt Tier 1'], t1b: [700, 90, 'AS 1299', 'tranzyt Tier 1'],
    isp: [140, 250, 'AS 64510', 'Twój ISP'], ix: [450, 250, 'IXP', 'punkt wymiany'], cloud: [760, 250, 'AS 16509', 'chmura'],
    firma: [140, 370, 'AS 64500', 'firma (multihoming)'], cdn: [450, 370, 'AS 13335', 'CDN'],
  };
  const link = (a, c, kind) => { const [x1, y1] = as[a], [x2, y2] = as[c]; return line(x1, y1, x2, y2, { color: kind === 'peer' ? C.ok : C.net, w: 2, dash: kind === 'peer' }); };
  b += link('t1a', 't1b', 'peer') + link('t1a', 'isp') + link('t1b', 'cloud') + link('isp', 'ix', 'peer') + link('cloud', 'ix', 'peer') + link('cdn', 'ix', 'peer') + link('firma', 'isp') + link('firma', 'cdn', 'peer') + link('t1a', 'cloud') + link('t1b', 'isp');
  for (const [k, [x, y, n, d]] of Object.entries(as)) b += box(x - 70, y - 26, 140, 52, k === 'ix' ? C.vioFill : C.hostFill, k === 'ix' ? C.vio : C.host, 10) + text(x, y - 4, n, { anchor: 'middle', bold: true }) + text(x, y + 14, d, { anchor: 'middle', size: 11 });
  b += line(560, 405, 600, 405, { color: C.net, w: 2 }) + text(606, 409, 'tranzyt (płatny: klient → dostawca)', { size: 11 });
  b += line(560, 422, 600, 422, { color: C.ok, w: 2, dash: true }) + text(606, 426, 'peering (wymiana ruchu własnego)', { size: 11 });
  files['ns03-16-internet.svg'] = svg(W, H, 'Schemat Internetu jako sieci systemów autonomicznych: dwa operatorzy tranzytowi Tier 1 połączeni peeringiem, ISP, chmura i CDN połączone w punkcie wymiany ruchu IXP, firma z multihomingiem podłączona do ISP i CDN. Linie ciągłe oznaczają tranzyt, przerywane peering.', b);
}

// 2. Proces wyboru
{
  const W = 900, H = 420;
  let b = text(W / 2, 30, 'Wybór najlepszej ścieżki BGP — sprawdzaj po kolei, pierwsza różnica rozstrzyga', { size: 17, bold: true, anchor: 'middle' });
  STEPS.forEach(([n, , rule], i) => {
    const y = 52 + i * 38;
    const col = i < 2 ? C.vio : i < 6 ? C.net : C.muted;
    b += box(40, y, 520, 32, i < 2 ? C.vioFill : i < 6 ? C.netFill : C.card, col, 6) + text(56, y + 21, `${i + 1}. ${n}`, { bold: true, size: 13, fill: col }) + text(544, y + 21, rule, { anchor: 'end', size: 12 });
  });
  b += box(580, 52, 280, 340, C.card, C.line, 8);
  ['Jak tego używać:', '', 'LOCAL_PREF — „którędy WYCHODZĘ”', '(polityka wewnątrz mojego AS,', 'np. drogi operator → 50, tani → 200)', '', 'AS_PATH prepending — „którędy', 'do mnie WCHODZĄ” (sztucznie', 'wydłużam ścieżkę przez łącze', 'zapasowe)', '', 'MED — podpowiedź dla sąsiada,', 'którym z MOICH łączy wejść', '', 'Uproszczenie: pełna lista ma', 'jeszcze m.in. najstarszą trasę eBGP.'].forEach((t, i) => { b += text(596, 76 + i * 20, t, { size: 12, bold: i === 0 }); });
  files['ns03-16-bestpath.svg'] = svg(W, H, 'Kolejność wyboru najlepszej ścieżki BGP: weight, LOCAL_PREF, trasa lokalna, długość AS_PATH, ORIGIN, MED przy tym samym sąsiednim AS, eBGP przed iBGP, metryka IGP do next hop, najniższy Router ID. LOCAL_PREF steruje ruchem wychodzącym, AS_PATH prepending i MED — przychodzącym.', b);
}

// 3. AS_PATH
{
  const W = 900, H = 380;
  let b = text(W / 2, 30, 'AS_PATH: lista systemów, przez które przeszło ogłoszenie — i ochrona przed pętlą', { size: 17, bold: true, anchor: 'middle' });
  const hops = [['AS 15169', '142.250.0.0/15', '15169'], ['AS 3356', '', '3356 15169'], ['AS 64510', '', '64510 3356 15169'], ['AS 64500', '(Ty)', '64510 3356 15169']];
  hops.forEach(([as, pfx, path], i) => {
    const x = 50 + i * 205;
    b += box(x, 70, 170, 56, i === 0 ? C.okFill : C.hostFill, i === 0 ? C.ok : C.host, 8) + text(x + 85, 94, as, { anchor: 'middle', bold: true }) + text(x + 85, 114, pfx, { anchor: 'middle', size: 11, mono: true });
    b += text(x + 85, 150, `${i < 3 ? 'wysyła' : 'widzi'}: ${path}`, { anchor: 'middle', size: 11, mono: true, bold: true });
    if (i < 3) b += line(x + 172, 98, x + 203, 98, { arrow: true });
  });
  b += text(60, 182, 'Każdy AS przekazujący ogłoszenie dopisuje swój numer na początku. Krótsza AS_PATH = (zwykle) lepsza ścieżka.', { size: 12 });
  b += box(60, 202, 380, 160, C.noFill, C.no, 8) + text(80, 226, 'Ochrona przed pętlą', { bold: true, fill: C.no });
  ['Router odrzuca ogłoszenie, w którego AS_PATH', 'widzi własny numer AS:', 'AS 64500 dostaje „3356 64500 15169” → odrzuca.', 'Dlatego BGP nie potrzebuje TTL na trasach.'].forEach((t, i) => { b += text(80, 250 + i * 22, t, { size: 12, mono: i === 2 }); });
  b += box(460, 202, 380, 160, C.okFill, C.ok, 8) + text(480, 226, 'Prepending — sterowanie ruchem wejściowym', { bold: true, fill: C.ok });
  ['Łącze główne: ogłaszam 64500', 'Łącze zapasowe: 64500 64500 64500', 'Reszta Internetu widzi dłuższą ścieżkę', 'przez zapas → ruch wchodzi łączem głównym.', '(Nie działa wobec LOCAL_PREF sąsiadów.)'].forEach((t, i) => { b += text(480, 250 + i * 22, t, { size: 12, mono: i < 2 }); });
  files['ns03-16-aspath.svg'] = svg(W, H, 'Propagacja ogłoszenia prefiksu 142.250.0.0/15 z AS 15169 przez AS 3356 i AS 64510 do AS 64500; każdy AS dopisuje swój numer na początku AS_PATH. Ochrona przed pętlą: odrzucenie ogłoszenia z własnym numerem AS. Prepending: wydłużenie AS_PATH na łączu zapasowym, aby ruch przychodził łączem głównym.', b);
}

// 4. Anycast i hijack
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Anycast i przejęcie prefiksu: ta sama zasada najdłuższego prefiksu w skali Internetu', { size: 16, bold: true, anchor: 'middle' });
  b += box(40, 56, 400, 320, C.okFill, C.ok, 10) + text(240, 80, 'Anycast (celowo)', { anchor: 'middle', bold: true, fill: C.ok });
  ['Ten sam prefiks (np. 1.1.1.0/24, DNS)', 'ogłaszany z wielu lokalizacji (Warszawa,', 'Frankfurt, Londyn…). Każdy użytkownik', 'trafia do „najbliższej” (wg BGP) kopii.', '', 'Zalety: niskie opóźnienie, odporność', 'na awarie i rozpraszanie DDoS.', 'Uwaga: zmiana trasy w trakcie połączenia', 'TCP może przenieść je do innej lokalizacji.'].forEach((t, i) => { b += text(60, 110 + i * 24, t, { size: 12 }); });
  b += box(460, 56, 400, 320, C.noFill, C.no, 10) + text(660, 80, 'Hijack / route leak (błąd lub atak)', { anchor: 'middle', bold: true, fill: C.no });
  ['Właściciel ogłasza 203.0.113.0/24.', 'Ktoś inny ogłasza 203.0.113.0/25', 'i 203.0.113.128/25 (bardziej szczegółowe)', '→ cały ruch do tych adresów idzie do niego', '(longest prefix match wygrywa z AS_PATH).', '', 'Obrona: RPKI/ROA + walidacja (ROV),', 'filtrowanie prefiksów u operatorów,', 'monitoring ogłoszeń — lekcja 17.'].forEach((t, i) => { b += text(480, 110 + i * 24, t, { size: 12, mono: i === 0 || i === 1 || i === 2 }); });
  files['ns03-16-anycast.svg'] = svg(W, H, 'Porównanie: anycast — ten sam prefiks ogłaszany z wielu lokalizacji kieruje użytkowników do najbliższej kopii; hijack — ogłoszenie bardziej szczegółowych prefiksów /25 przejmuje ruch do /24 właściciela dzięki zasadzie najdłuższego prefiksu. Obrona: RPKI, filtrowanie, monitoring.', b);
}

writeSvgs(process.argv[2], files);
