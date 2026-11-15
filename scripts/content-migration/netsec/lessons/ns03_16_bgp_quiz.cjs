// Quiz (100 pytan) do lekcji _ns_03/16_DynamicRoutingAndBgp.
const { quizBuilder } = require('./lib.cjs');
const { STEPS, hasLoop, prepend } = require('./ns03_16_bgp_model.cjs');
const { SCENARIOS, describe, lpm } = require('./ns03_16_bgp_scenarios.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111516);
  const stepNames = STEPS.map(([n]) => n);

  // 1) Wybor sciezki (12) i kryterium (12)
  for (const s of SCENARIOS) {
    const names = s.paths.map((p) => p.name);
    add(`${s.label}. ${s.paths.map(describe).join('; ')}. Którą ścieżkę wybierze router?`, s.winner,
      [...names.filter((n) => n !== s.winner), 'żadną — trasa zostanie odrzucona', 'wszystkie naraz (ECMP domyślnie)', 'tę, która przyszła najpóźniej'],
      `Rozstrzyga: ${s.decidedBy}.`);
  }
  for (const s of SCENARIOS) {
    add(`Które kryterium rozstrzyga wybór w scenariuszu: ${s.label[0].toLowerCase() + s.label.slice(1)}?`, s.decidedBy,
      [...stepNames.filter((n) => n !== s.decidedBy).sort((a, b) => Math.abs(stepNames.indexOf(a) - stepNames.indexOf(s.decidedBy)) - Math.abs(stepNames.indexOf(b) - stepNames.indexOf(s.decidedBy)))],
      `Wygrywa: ${s.winner}.`);
  }

  // 2) Petla (8)
  for (const [p, me] of [[[3356, 64500, 15169], 64500], [[1299, 174, 16509], 64500], [[64510, 64500], 64500], [[64511, 3356, 13335], 64510],
    [[174, 64496, 64496, 64497], 64496], [[5617, 8075], 64512], [[65001, 65002, 65004], 65003], [[65001, 65002], 65002]]) {
    const a = hasLoop(p, me) ? 'Odrzuci — własny AS w AS_PATH (pętla)' : 'Przyjmie — brak własnego AS w AS_PATH';
    add(`Router w AS ${me} dostaje ogłoszenie z AS_PATH „${p.join(' ')}”. Co zrobi?`, a,
      ['Odrzuci — własny AS w AS_PATH (pętla)', 'Przyjmie — brak własnego AS w AS_PATH', 'Przyjmie i usunie swój numer z AS_PATH', 'Odrzuci, bo AS_PATH jest dłuższa niż 2'],
      'Ochrona przed pętlą w eBGP.');
  }

  // 3) Origin AS (6)
  for (const p of [[64510, 3356, 15169], [1299, 16509], [5617, 174, 13335], [6939, 8075], [64511, 64511, 64511, 64500], [3356, 2914, 714]]) {
    const o = p[p.length - 1];
    add(`AS_PATH „${p.join(' ')}”. Który AS jest właścicielem (origin) prefiksu?`, `AS ${o}`,
      [`AS ${p[0]}`, ...p.slice(1, -1).map((x) => `AS ${x}`), 'Nie da się tego odczytać z AS_PATH', 'AS routera, który pokazuje trasę'],
      'Origin AS to ostatni numer na liście.');
  }

  // 4) Prepending (6)
  for (const [as, extra, nbr] of [[64500, 1, 64510], [64500, 2, 64511], [64500, 3, 64510], [64497, 2, 3356], [65010, 1, 65020], [64499, 4, 1299]]) {
    const seen = prepend([], as, extra + 1).join(' ');
    add(`AS ${as} ogłasza swój prefiks do AS ${nbr} z route-map „set as-path prepend ${Array(extra).fill(as).join(' ')}”. Jaką AS_PATH zobaczy AS ${nbr}?`, seen,
      [prepend([], as, extra).join(' '), prepend([], as, extra + 2).join(' '), `${nbr} ${seen}`, `${as}`].filter((x) => x !== seen),
      'Przy eBGP router i tak dopisuje swój AS raz, a prepending dodaje kolejne kopie.');
  }

  // 5) LPM / hijack (8)
  const tables = [
    [[['203.0.113.0/24', 'AS 64500'], ['203.0.113.0/25', 'AS 64666']], '203.0.113.77'],
    [[['203.0.113.0/24', 'AS 64500'], ['203.0.113.0/25', 'AS 64666']], '203.0.113.130'],
    [[['198.51.100.0/22', 'AS 64501'], ['198.51.101.0/24', 'AS 64666']], '198.51.101.5'],
    [[['198.51.100.0/22', 'AS 64501'], ['198.51.101.0/24', 'AS 64666']], '198.51.102.5'],
    [[['0.0.0.0/0', 'trasa domyślna'], ['8.8.8.0/24', 'AS 15169']], '8.8.8.8'],
    [[['0.0.0.0/0', 'trasa domyślna'], ['8.8.8.0/24', 'AS 15169']], '8.8.4.4'],
    [[['192.0.2.0/24', 'AS 64500'], ['192.0.2.128/26', 'AS 64666'], ['192.0.2.0/25', 'AS 64500']], '192.0.2.150'],
    [[['192.0.2.0/24', 'AS 64500'], ['192.0.2.128/26', 'AS 64666'], ['192.0.2.0/25', 'AS 64500']], '192.0.2.100'],
  ];
  for (const [t, dst] of tables) {
    const w = lpm(t, dst);
    const a = `${w[1]} (${w[0]})`;
    add(`Tablica: ${t.map(([p, x]) => `${p} → ${x}`).join(', ')}. Dokąd trafi pakiet do ${dst}?`, a,
      [...t.map(([p, x]) => `${x} (${p})`), 'Zostanie odrzucony (brak trasy)', 'Do trasy z krótszą AS_PATH'],
      'Longest prefix match — najdłuższy pasujący prefiks wygrywa niezależnie od atrybutów BGP.');
  }

  // 6) Pelna siatka iBGP (4)
  for (const n of [4, 5, 10, 20]) {
    const v = n * (n - 1) / 2;
    add(`Ile sesji iBGP potrzeba w pełnej siatce dla ${n} routerów?`, String(v), [String(n * (n - 1)), String(n - 1), String(n), String(n * n)].filter((x) => x !== String(v)), 'n(n−1)/2.');
  }

  // 7) /24 w bloku (4)
  for (const len of [22, 20, 21, 16]) {
    const v = 2 ** (24 - len);
    add(`Ile prefiksów /24 mieści się w bloku /${len}?`, String(v), [String(v * 2), String(v / 2), String(24 - len), String(v + 1)].filter((x) => x !== String(v)), `2^(24−${len}).`);
  }

  // 8) Fakty (40)
  const facts = [
    ['Jakiego transportu i portu używa BGP?', 'TCP 179', ['UDP 179', 'TCP 89', 'Protokół IP 89'], 'Sesja BGP to zwykłe połączenie TCP.'],
    ['Jaki typ algorytmu reprezentuje BGP?', 'Path vector', ['Link state', 'Distance vector z licznikiem skoków', 'Hybrydowy EIGRP'], 'Ogłoszenie niesie listę AS.'],
    ['Do której grupy protokołów należy OSPF?', 'IGP, link state', ['EGP, path vector', 'IGP, distance vector', 'EGP, link state'], 'Wewnątrz AS, mapa topologii.'],
    ['Jaki jest dystans administracyjny eBGP na Cisco?', '20', ['110', '200', '1'], 'Wygrywa z OSPF.'],
    ['Jaki jest dystans administracyjny iBGP na Cisco?', '200', ['20', '110', '120'], 'Przegrywa z każdym IGP.'],
    ['Co to jest system autonomiczny (AS)?', 'Zbiór sieci pod jedną administracją z jedną polityką routingu', ['Pojedynczy router brzegowy', 'Strefa DNS', 'Podsieć /24'], 'Identyfikowany ASN.'],
    ['Który zakres to prywatne 2-bajtowe numery AS?', '64512–65534', ['1–1023', '64496–64511', '65535–65551'], '64496–64511 to dokumentacja (RFC 5398).'],
    ['Do czego służą numery AS 64496–64511?', 'Do dokumentacji i przykładów (RFC 5398)', ['Do sieci prywatnych w produkcji', 'Do operatorów Tier 1', 'Do IPv6'], 'Jak 192.0.2.0/24 dla adresów.'],
    ['Jaki jest najdłuższy prefiks IPv4 zwykle akceptowany w globalnej tablicy?', '/24', ['/32', '/16', '/28'], 'Dłuższe są filtrowane.'],
    ['Jaki jest najdłuższy prefiks IPv6 zwykle akceptowany w globalnej tablicy?', '/48', ['/64', '/128', '/32'], 'Odpowiednik /24.'],
    ['Czy BGP sam odkrywa sąsiadów?', 'Nie — sąsiadów konfiguruje się ręcznie po obu stronach', ['Tak, przez multicast 224.0.0.5', 'Tak, przez ARP', 'Tak, przez DNS'], 'neighbor … remote-as.'],
    ['Jaki stan sesji oznacza, że BGP wymienia trasy?', 'Established', ['Active', 'OpenSent', 'Connect'], 'Ostatni stan maszyny.'],
    ['Co zwykle oznacza sesja BGP długo w stanie Active?', 'Nie udaje się zestawić TCP 179 do sąsiada', ['Sesja działa poprawnie', 'Sąsiad wysłał za dużo tras', 'Trwa wymiana UPDATE'], 'Firewall, adres, brak konfiguracji po drugiej stronie.'],
    ['Którym komunikatem BGP ogłasza się i wycofuje prefiksy?', 'UPDATE', ['OPEN', 'KEEPALIVE', 'HELLO'], 'Withdraw też jest w UPDATE.'],
    ['Który komunikat BGP zgłasza błąd i zamyka sesję?', 'NOTIFICATION', ['UPDATE', 'ROUTE-REFRESH', 'KEEPALIVE'], 'Np. hold timer expired.'],
    ['Jakie są domyślne timery BGP na Cisco?', 'Keepalive 60 s, hold 180 s', ['Hello 10 s, dead 40 s', 'Keepalive 1 s, hold 3 s', 'Hello 3 s, hold 10 s'], 'Stąd potrzeba BFD.'],
    ['Co skraca czas wykrycia awarii sąsiada BGP do milisekund?', 'BFD', ['Prepending', 'MED', 'Route reflector'], 'Bidirectional Forwarding Detection.'],
    ['Który atrybut steruje ruchem WYCHODZĄCYM z Twojego AS?', 'LOCAL_PREF', ['MED', 'AS_PATH prepending', 'ORIGIN'], 'Decydują Twoje routery.'],
    ['Którą techniką najprościej zniechęcić Internet do wchodzenia łączem zapasowym?', 'AS_PATH prepending na łączu zapasowym', ['Wyższy LOCAL_PREF na zapasie', 'Niższy Router ID', 'Dłuższy hold time'], 'Ścieżka wygląda na dłuższą.'],
    ['Jaki LOCAL_PREF jest domyślny?', '100', ['0', '32768', '255'], 'Wyższy wygrywa.'],
    ['Jaki weight ma na Cisco trasa wygenerowana lokalnie?', '32768', ['0', '100', '65535'], 'Weight jest lokalny dla routera.'],
    ['Jaki MED jest lepszy?', 'Niższy', ['Wyższy', 'Parzysty', 'Równy 100'], 'Jak metryka.'],
    ['Kiedy domyślnie porównuje się MED?', 'Tylko między ścieżkami od tego samego sąsiedniego AS', ['Zawsze', 'Tylko dla iBGP', 'Nigdy'], 'always-compare-med to zmienia.'],
    ['Która kolejność ORIGIN jest preferowana?', 'IGP < EGP < INCOMPLETE', ['INCOMPLETE < EGP < IGP', 'EGP < IGP < INCOMPLETE', 'Wszystkie równe'], 'Niższy kod wygrywa.'],
    ['Dlaczego iBGP potrzebuje pełnej siatki lub route reflectorów?', 'Trasy z iBGP nie są przekazywane innym sąsiadom iBGP', ['Bo iBGP używa UDP', 'Bo iBGP nie ma AS_PATH', 'Bo OSPF tego wymaga'], 'AS_PATH nie zmienia się w AS.'],
    ['Do czego służy next-hop-self na routerze brzegowym?', 'Ustawia własny adres jako next hop tras przekazywanych przez iBGP', ['Szyfruje sesję', 'Wydłuża AS_PATH', 'Ukrywa Router ID'], 'Inaczej next hop operatora może być nieosiągalny.'],
    ['Czym jest route leak?', 'Przekazaniem tras dalej, niż pozwalają relacje (np. od dostawcy do dostawcy)', ['Wyciekiem hasła sesji', 'Utratą pakietów na łączu', 'Zbyt długim hold time'], 'Klient staje się tranzytem.'],
    ['Czym jest prefix hijack?', 'Ogłoszeniem prefiksu przez AS, który nie jest jego właścicielem', ['Zmianą MED', 'Awarią BFD', 'Przepełnieniem tablicy ARP'], 'Błąd lub atak.'],
    ['Dlaczego sub-prefix hijack (/25 przy /24) przejmuje ruch nawet przy dłuższej AS_PATH?', 'Bo w tablicy routingu wygrywa najdłuższy pasujący prefiks', ['Bo /25 ma wyższy LOCAL_PREF', 'Bo RPKI tak każe', 'Bo krótsze prefiksy są odrzucane'], 'LPM przed atrybutami.'],
    ['Co potwierdza ROA w RPKI?', 'Że dany AS może ogłaszać dany prefiks (z maksymalną długością)', ['Że sesja ma hasło', 'Że AS_PATH jest najkrótsza', 'Że prefiks ma rekord DNS'], 'Szczegóły w lekcji 17.'],
    ['Co to jest anycast?', 'Ogłaszanie tego samego prefiksu z wielu lokalizacji', ['Wysyłanie do wszystkich hostów w podsieci', 'Multicast w IPv6', 'Wiele adresów na jednym hoście'], '1.1.1.1, 8.8.8.8.'],
    ['Jaka pułapka anycastu dotyczy długich połączeń TCP?', 'Zmiana trasy może przenieść połączenie do innego węzła i zakończyć się RST', ['Anycast nie działa z TCP', 'TTL rośnie', 'Port zmienia się losowo'], 'Klient powinien umieć się połączyć ponownie.'],
    ['Co zapewnia GTSM (ttl-security)?', 'Przyjmowanie pakietów sesji tylko z TTL bliskim 255, czyli od bezpośredniego sąsiada', ['Szyfrowanie UPDATE', 'Krótszy hold time', 'Walidację RPKI'], 'RFC 5082.'],
    ['Przed czym chroni maximum-prefix?', 'Przed zalaniem routera nadmiarem tras od sąsiada', ['Przed spoofingiem DNS', 'Przed pętlą AS_PATH', 'Przed DDoS na HTTP'], 'Np. pełna tablica zamiast default.'],
    ['Co mówi RFC 8212 o sesjach eBGP?', 'Bez skonfigurowanej polityki nie przyjmuj ani nie ogłaszaj tras', ['Wszystkie trasy należy przyjmować', 'eBGP musi używać UDP', 'Hold time musi wynosić 3 s'], 'Domyślne odrzucanie, np. w FRR.'],
    ['Do czego służy community 65535:666 (BLACKHOLE)?', 'Prośba do operatora o porzucanie ruchu do prefiksu (obrona przed DDoS)', ['Do zwiększenia LOCAL_PREF', 'Do szyfrowania sesji', 'Do oznaczenia trasy domyślnej'], 'RFC 7999, RTBH.'],
    ['Gdzie w Kubernetes spotkasz BGP?', 'Calico i MetalLB w trybie BGP', ['ConfigMap', 'CoreDNS', 'kubectl logs'], 'Ogłaszanie podsieci podów i adresów Service.'],
    ['Jak awaria BGP z wycofaniem prefiksów DNS objawia się w aplikacji Java?', 'UnknownHostException i timeouty do całej usługi', ['OutOfMemoryError', 'ClassNotFoundException', 'NullPointerException'], 'Np. Facebook 2021.'],
    ['Które narzędzie pokazuje numery AS przy skokach traceroute?', 'mtr -z (lub traceroute -A)', ['ping -a', 'dig +trace', 'arp -a'], 'Porównaj z AS_PATH.'],
    ['Czym jest looking glass?', 'Publicznym podglądem tablicy BGP routera operatora', ['Narzędziem do szyfrowania BGP', 'Rejestrem domen', 'Monitorem logów aplikacji'], 'RouteViews, RIPE RIS, bgp.he.net.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
