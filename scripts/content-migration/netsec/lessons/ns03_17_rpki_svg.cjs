// Ilustracje do lekcji _ns_03/17_RoutingSecurityRpkiAndBgpIncidents.
// Uzycie: node scripts/content-migration/netsec/lessons/ns03_17_rpki_svg.cjs frontend/public/lesson-assets/netsec
const { C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const files = {};

// 1. Lancuch RPKI: od kotwicy zaufania do routera
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'RPKI: od kotwicy zaufania RIR do decyzji routera', { size: 17, bold: true, anchor: 'middle' });
  const top = [
    [110, 'Trust Anchor', 'RIPE NCC, ARIN, APNIC,', 'LACNIC, AFRINIC', C.vioFill, C.vio],
    [330, 'Certyfikat zasobów', 'LIR / firma: „mam', '192.0.2.0/24, AS64496”', C.netFill, C.net],
    [550, 'ROA (podpisany)', '192.0.2.0/24', 'maxLength 24, AS64496', C.okFill, C.ok],
    [770, 'Repozytorium', 'publikacja (rsync / RRDP)', 'manifesty, CRL', C.card, C.line],
  ];
  top.forEach(([x, h, a, c, f, s], i) => {
    b += box(x - 95, 60, 190, 80, f, s, 10) + text(x, 86, h, { anchor: 'middle', bold: true }) + text(x, 106, a, { anchor: 'middle', size: 11 }) + text(x, 124, c, { anchor: 'middle', size: 11, mono: i === 2 });
    if (i < 3) b += line(x + 97, 100, x + 123, 100, { arrow: true });
  });
  b += text(330, 160, 'podpisuje', { anchor: 'middle', size: 11, fill: C.muted }) + text(550, 160, 'podpisuje', { anchor: 'middle', size: 11, fill: C.muted });
  const bottom = [
    [770, 'Walidator (RP)', 'Routinator, rpki-client,', 'FORT — sprawdza podpisy', C.hostFill, C.host],
    [520, 'VRP', 'prefiks, maxLength, ASN', '(zweryfikowane krotki)', C.okFill, C.ok],
    [270, 'Router brzegowy', 'RTR (RFC 8210)', 'ROV dla każdej trasy', C.netFill, C.net],
  ];
  b += line(770, 142, 770, 218, { arrow: true }) + text(780, 185, 'pobiera co ~10 min', { size: 11 });
  bottom.forEach(([x, h, a, c, f, s], i) => {
    b += box(x - 105, 220, 210, 80, f, s, 10) + text(x, 246, h, { anchor: 'middle', bold: true }) + text(x, 266, a, { anchor: 'middle', size: 11 }) + text(x, 284, c, { anchor: 'middle', size: 11 });
    if (i < 2) b += line(x - 107, 260, x - 143, 260, { arrow: true });
  });
  b += box(40, 320, 820, 60, C.card, C.line, 8);
  b += text(56, 344, 'Router NIE sprawdza kryptografii — dostaje gotową listę VRP od walidatora. Jej świeżość i dostępność to element bezpieczeństwa:', { size: 12 });
  b += text(56, 364, 'dwa niezależne walidatory, monitoring „ostatniej aktualizacji”, alarm, gdy router traci sesję RTR.', { size: 12 });
  files['ns03-17-authorization.svg'] = svg(W, H, 'Łańcuch RPKI: kotwica zaufania RIR podpisuje certyfikat zasobów firmy, ten podpisuje ROA z prefiksem, maxLength i ASN; obiekty są w repozytorium, walidator pobiera je, sprawdza podpisy i tworzy VRP, które router otrzymuje protokołem RTR i używa do walidacji pochodzenia tras.', b);
}

// 2. Algorytm ROV
{
  const W = 900, H = 400;
  let b = text(W / 2, 30, 'Route Origin Validation (RFC 6811): trzy stany, dwa pytania', { size: 17, bold: true, anchor: 'middle' });
  b += box(300, 52, 300, 50, C.card, C.net, 10) + text(450, 76, 'Trasa: prefiks + origin AS', { anchor: 'middle', bold: true }) + text(450, 94, '(ostatni AS w AS_PATH)', { anchor: 'middle', size: 11 });
  b += line(450, 104, 450, 128, { arrow: true });
  b += box(260, 130, 380, 54, C.netFill, C.net, 10) + text(450, 154, '1. Czy jakikolwiek VRP OBEJMUJE prefiks?', { anchor: 'middle', bold: true }) + text(450, 172, '(prefiks VRP równy lub krótszy, zawierający trasę)', { anchor: 'middle', size: 11 });
  b += line(260, 157, 160, 157, { arrow: true }) + text(210, 150, 'nie', { anchor: 'middle', size: 12 });
  b += box(30, 132, 130, 50, C.card, C.muted, 10) + text(95, 162, 'NotFound', { anchor: 'middle', bold: true, fill: C.muted });
  b += line(450, 186, 450, 212, { arrow: true }) + text(462, 204, 'tak', { size: 12 });
  b += box(220, 214, 460, 64, C.netFill, C.net, 10) + text(450, 238, '2. Czy któryś obejmujący VRP PASUJE?', { anchor: 'middle', bold: true }) + text(450, 258, 'ten sam ASN (≠ 0) i długość trasy ≤ maxLength', { anchor: 'middle', size: 12 });
  b += line(680, 246, 740, 246, { arrow: true }) + text(710, 238, 'tak', { anchor: 'middle', size: 12 });
  b += box(742, 220, 130, 50, C.okFill, C.ok, 10) + text(807, 250, 'Valid', { anchor: 'middle', bold: true, fill: C.ok });
  b += line(450, 280, 450, 304, { arrow: true }) + text(462, 298, 'nie', { size: 12 });
  b += box(385, 306, 130, 44, C.noFill, C.no, 10) + text(450, 333, 'Invalid', { anchor: 'middle', bold: true, fill: C.no });
  b += text(30, 380, 'Wystarczy JEDEN pasujący VRP, by trasa była Valid. Stan to klasyfikacja — co z nim zrobić (odrzucić, obniżyć preferencję) decyduje polityka.', { size: 12 });
  files['ns03-17-results.svg'] = svg(W, H, 'Schemat walidacji pochodzenia trasy: jeśli żaden VRP nie obejmuje prefiksu — NotFound; jeśli obejmuje i któryś ma ten sam ASN różny od zera oraz maxLength nie mniejszy niż długość trasy — Valid; w przeciwnym razie Invalid.', b);
}

// 3. Co ROV lapie, a czego nie
{
  const W = 900, H = 420;
  let b = text(W / 2, 30, 'Co zatrzyma ROV, a co przejdzie — prefiks 192.0.2.0/24, ROA dla AS64496', { size: 16, bold: true, anchor: 'middle' });
  const rows = [
    ['Hijack: obcy origin', '192.0.2.0/24  AS_PATH … 64666', 'Invalid → odrzucona', C.ok, 'ROV'],
    ['Sub-prefix hijack', '192.0.2.0/25  AS_PATH … 64666', 'Invalid → odrzucona', C.ok, 'ROV'],
    ['Zbyt szczegółowy (ten sam AS)', '192.0.2.0/25  AS_PATH … 64496', 'Invalid (maxLength 24)', C.ok, 'ROV'],
    ['Forged origin', '192.0.2.0/24  AS_PATH 64666 64496', 'Valid — przechodzi!', C.no, 'ASPA, monitoring ścieżki'],
    ['Route leak', '192.0.2.0/24  AS_PATH 3356 64999 1299 64496', 'Valid — przechodzi!', C.no, 'ASPA, role BGP RFC 9234, peerlock'],
    ['Błąd właściciela (zła ROA)', '192.0.2.0/24  AS_PATH … 64496, ROA dla 64497', 'Invalid — własny ruch ginie', C.no, 'testy przed zmianą ROA'],
  ];
  b += text(40, 66, 'Scenariusz', { bold: true, size: 12 }) + text(250, 66, 'Ogłoszenie', { bold: true, size: 12 }) + text(560, 66, 'Wynik ROV', { bold: true, size: 12 }) + text(730, 66, 'Co pomaga', { bold: true, size: 12 });
  rows.forEach(([s, a, r, col, h], i) => {
    const y = 78 + i * 52;
    b += box(30, y, 840, 44, i % 2 ? C.card : C.bg, C.line, 6);
    b += text(40, y + 27, s, { size: 12, bold: true }) + text(250, y + 27, a, { size: 10.5, mono: true }) + text(560, y + 27, r, { size: 12, bold: true, fill: col }) + (h.includes(', ') ? h.split(', ').map((t, k, arr) => text(730, y + 22 + (k - (arr.length - 1) / 2) * 14 + 5, t, { size: 11 })).join('') : text(730, y + 27, h, { size: 11 }));
  });
  b += text(40, 405, 'ROV sprawdza tylko PARĘ prefiks + origin AS. Nie wie nic o tym, którędy trasa szła po drodze.', { size: 12, bold: true });
  files['ns03-17-limits.svg'] = svg(W, H, 'Tabela scenariuszy dla prefiksu 192.0.2.0/24 z ROA dla AS64496: hijack obcym origin AS i sub-prefix hijack są Invalid i zostaną odrzucone; zbyt szczegółowy prefiks tego samego AS też Invalid; forged origin z doklejonym prawdziwym AS i route leak są Valid i przechodzą — pomagają ASPA, role BGP i monitoring; błędna ROA właściciela unieważnia własne trasy.', b);
}

// 4. Reakcja na incydent BGP
{
  const W = 900, H = 380;
  let b = text(W / 2, 30, 'Alert BGP o Twoim prefiksie: od wykrycia do zamknięcia', { size: 17, bold: true, anchor: 'middle' });
  const steps = [
    ['1. Wykryj', 'BGPalerter / RIS Live /', 'bgp.tools: nowy origin,', 'sub-prefiks, spadek widoczności'],
    ['2. Potwierdź', 'kolektory z wielu miejsc,', 'looking glass, status RPKI,', 'sondy usługi (DNS, TCP, HTTP)'],
    ['3. Ogranicz', 'ogłoś bardziej szczegółowe', 'prefiksy (≤ /24), poproś', 'operatorów o filtr'],
    ['4. Eskaluj', 'NOC operatora źródła i', 'upstreamów, CERT; czas UTC,', 'prefiks, AS_PATH, dowody'],
    ['5. Zamknij', 'wycofaj doraźne /24,', 'popraw ROA/filtry,', 'raport i lekcje'],
  ];
  steps.forEach(([h, a, c, d], i) => {
    const x = 30 + i * 172;
    b += box(x, 60, 160, 150, i === 2 ? C.okFill : C.netFill, i === 2 ? C.ok : C.net, 10) + text(x + 80, 88, h, { anchor: 'middle', bold: true });
    [a, c, d].forEach((t, k) => { b += text(x + 80, 116 + k * 22, t, { anchor: 'middle', size: 11 }); });
    if (i < 4) b += line(x + 161, 135, x + 171, 135, { arrow: true });
  });
  b += box(30, 230, 840, 130, C.card, C.line, 8);
  ['Czego NIE robić: nie przypisuj intencji („atak”), dopóki nie wykluczysz błędu — większość incydentów to pomyłki konfiguracji.', 'Nie zmieniaj ROA w panice: unieważnisz własne trasy u wszystkich, którzy odrzucają Invalid.', 'Dla aplikacji Java: sondy syntetyczne z kilku regionów pokażą wpływ (timeouty, inne certyfikaty TLS!) szybciej niż logi.', 'Certyfikat TLS niepasujący do domeny lub nagły skok RTT do API to sygnał, by sprawdzić routing — TLS chroni treść, nie dostępność.'].forEach((t, i) => { b += text(46, 258 + i * 26, t, { size: 12 }); });
  files['ns03-17-response.svg'] = svg(W, H, 'Pięć kroków reakcji na alert BGP: wykryj (monitoring nowego origin, sub-prefiksu, widoczności), potwierdź z wielu kolektorów i sond usługi, ogranicz ogłaszając bardziej szczegółowe prefiksy, eskaluj do NOC operatorów z dowodami, zamknij poprawką ROA i raportem. Lista błędów do uniknięcia.', b);
}

writeSvgs(process.argv[2], files);
