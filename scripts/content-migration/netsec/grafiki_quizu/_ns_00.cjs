module.exports = {
  '01': [
    { plik: 'czesci-toru', pytania: [13, 14, 15, 77, 87], svg: ['skala', {
      title: '41 rozdziałów w trzech częściach',
      alt: 'Część I to sieci (rozdziały 00–12), część II to infrastruktura i operacje (13–14), a część III to cyberbezpieczeństwo (15–40), które korzysta z obu poprzednich.',
      parts: [{ label: 'I: 00–12', sub: 'sieci dla Java developera', tone: 'net' }, { label: 'II: 13–14', sub: 'infrastruktura i operacje', tone: 'host' }, { label: 'III: 15–40', sub: 'cyberbezpieczeństwo', tone: 'vio' }],
      marks: [{ part: 0, at: 0.5, label: 'kto z kim rozmawia', tone: 'net' }, { part: 1, at: 0.5, label: 'automatyzacja: 14', tone: 'host' }, { part: 2, at: 0.5, label: 'kto atakuje i jak to widać', tone: 'vio' }],
      note: 'Szerokość pola nie oznacza liczby rozdziałów: część III ma ich 26, część II tylko 2.' }] },
    { plik: 'warstwa-rozdzial', pytania: [2, 3, 4, 5, 6, 7, 90, 91, 92], svg: ['warstwy', {
      title: 'Objaw wskazuje warstwę, a warstwa rozdział',
      alt: 'Każda warstwa żądania ma swój rozdział i swój typowy objaw: brak adresu dla nazwy to DNS, brak zaufania do certyfikatu to TLS, a pakiet ginący po drodze to IP i routing.',
      rows: [
        { name: 'DNS', desc: 'UnknownHostException: nazwa bez adresu', tag: 'rozdział 05', tone: 'vio' },
        { name: 'HTTP', desc: 'odpowiedź przyszła, ale ma zły status lub nagłówek', tag: 'rozdział 06', tone: 'ok' },
        { name: 'TLS', desc: 'SSLHandshakeException: brak zaufania do certyfikatu', tag: 'rozdział 07', tone: 'no' },
        { name: 'TCP, UDP, QUIC', desc: 'odmowa połączenia, zajęty port, timeout', tag: 'rozdział 04', tone: 'host' },
        { name: 'IP i routing', desc: 'pakiet nie dociera do innej sieci', tag: 'rozdział 03', tone: 'net' },
        { name: 'Ethernet', desc: 'problem w sieci lokalnej: ramka, MTU, przełącznik', tag: 'rozdział 02' }],
      note: 'DNS działa przed połączeniem; pozostałe wiersze to kolejne warstwy tego samego żądania.' }] },
    { plik: 'poziomy', pytania: [41, 42, 43, 44, 45], svg: ['przeplyw', {
      title: 'Poziomy L1–L5: coraz mniej prowadzenia',
      alt: 'Od L1 do L5 rośnie samodzielność: najpierw instrukcja, potem typowe zadania, mechanizmy wewnętrzne, atak z obroną w labie i na końcu problem bez prowadzenia.',
      steps: [
        { code: 'L1', lines: ['Foundation', 'pojęcia, narzędzia', 'z instrukcją'], tone: 'net' },
        { code: 'L2', lines: ['Professional', 'typowe zadania', 'samodzielnie'], tone: 'net' },
        { code: 'L3', lines: ['Advanced', 'co jest w środku,', 'przypadki brzegowe'], tone: 'host' },
        { code: 'L4', lines: ['Attack & Defense', 'atak w labie, jego', 'wykrycie i obrona'], tone: 'no' },
        { code: 'L5', lines: ['Expert', 'cały problem', 'bez prowadzenia'], tone: 'vio' }],
      note: 'Poziom mówi, jak trudno. Priorytet (K, W, Z, U) mówi, jak ważne.' }] },
    { plik: 'cykl', pytania: [59, 60, 61, 62, 63, 64, 65, 86], svg: ['przeplyw', {
      title: 'Cykl nauki: każdy krok potrzebuje wyniku poprzedniego',
      alt: 'Najpierw poznajesz normalne działanie, potem psujesz i atakujesz własny lab, naprawiasz go i dopiero na końcu dowodzisz, że obrona działa.',
      steps: [
        { code: 'UNDERSTAND', lines: ['masz model', 'w głowie'], tone: 'net' }, { code: 'BUILD', lines: ['działa', 'środowisko'], tone: 'net' },
        { code: 'OBSERVE', lines: ['wiesz, co', 'normalne'], tone: 'ok' }, { code: 'BREAK', lines: ['znasz objawy', 'awarii'], tone: 'host' },
        { code: 'ATTACK', lines: ['znasz ślady', 'ataku'], tone: 'no' }, { code: 'FIX', lines: ['poprawka', 'lub reguła'], tone: 'vio' },
        { code: 'PROVE', lines: ['masz dowód,', 'że działa'], tone: 'ok' }],
      note: 'Bez OBSERVE nie odróżnisz anomalii od zwykłego ruchu. Bez PROVE nie wiesz, czy FIX coś dał.' }] },
    { plik: 'role-przy-alercie', pytania: [66, 68, 69, 70], svg: ['przeplyw', {
      title: 'Jeden alert, cztery role',
      alt: 'Detection engineer pisze regułę, analityk SOC ocenia alert, incident responder zatrzymuje atak, a threat hunter szuka tego, czego żadna reguła nie wykryła; wnioski wracają jako nowe reguły.',
      steps: [
        { code: 'Detection Engineer', lines: ['pisze i testuje regułę', 'zanim coś się stanie'], tone: 'vio' }, { code: 'Analityk SOC', lines: ['ocenia alert:', 'prawdziwy czy fałszywy?'], tone: 'net' },
        { code: 'Incident Responder', lines: ['ogranicza, usuwa,', 'odtwarza systemy'], tone: 'no' }, { code: 'Threat Hunter', lines: ['szuka tam, gdzie', 'alertu nie było'], tone: 'host' }],
      back: 'wnioski wracają jako nowe reguły', note: 'Pytaj: czy alert już jest? Kto działa przed nim, kto po nim, a kto bez niego?' }] },
  ],
};
