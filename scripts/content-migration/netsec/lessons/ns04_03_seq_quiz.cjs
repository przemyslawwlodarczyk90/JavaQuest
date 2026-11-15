// Quiz (100 pytan) do lekcji _ns_04/03_SequenceNumbersAndAcks.
const { quizBuilder } = require('./lib.cjs');
const { receiver, fmt } = require('./ns04_03_seq_model.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111543);
  const W32 = 2 ** 32;
  const n = (x) => String(x);

  // 1) ACK po sekwencji segmentow (14)
  const seqs = [
    [1, [[1, 1001]]], [1, [[1, 1001], [1001, 2001]]], [1, [[1, 1001], [2001, 3001]]], [1, [[2001, 3001]]],
    [1, [[1, 1001], [2001, 3001], [1001, 2001]]], [1, [[1, 1001], [3001, 4001], [2001, 3001]]], [500, [[500, 1000], [1000, 1500], [500, 1000]]],
    [1, [[1, 1449], [1449, 2897], [4345, 5793]]], [100, [[200, 300], [100, 200]]], [1, [[1001, 2001], [2001, 3001]]],
    [1, [[1, 501], [1001, 1501], [501, 1001]]], [7000, [[7000, 8448], [9896, 11344], [8448, 9896]]], [1, [[1, 1001], [1, 1001]]], [1, [[3001, 4001], [1, 1001], [1001, 2001]]],
  ];
  for (const [init, list] of seqs) {
    const r = receiver(init); let last;
    for (const sg of list) last = r.receive(sg);
    const a = n(last.ack);
    const wr = [n(list[list.length - 1][1]), n(init), n(last.ack + 1000), n(list[list.length - 1][0]), n(last.ack - 1)];
    add(`Odbiorca czekał na bajt ${init}. Przyszły kolejno: ${list.map(([s, e]) => `[${s}:${e})`).join(', ')}. Jaki ACK wyśle po ostatnim?`, a, wr, fmt(last) + '.');
  }
  // 2) SACK (8)
  const sk = [
    [1, [[1, 1001], [2001, 3001]], '{2001:3001}'], [1, [[1, 1001], [2001, 3001], [3001, 4001]], '{2001:4001}'],
    [1, [[1, 1001], [2001, 3001], [4001, 5001]], '{4001:5001}{2001:3001}'], [1, [[1, 1001], [4001, 5001], [2001, 3001]], '{2001:3001}{4001:5001}'],
    [392614, [[392614, 394062], [443294, 444742]], '{443294:444742}'], [392614, [[392614, 394062], [443294, 444742], [444742, 446190]], '{443294:446190}'],
    [1, [[2001, 3001], [5001, 6001], [8001, 9001], [11001, 12001]], '{11001:12001}{8001:9001}{5001:6001}'], [1, [[1001, 2001]], '{1001:2001}'],
  ];
  for (const [init, list, exp] of sk) {
    const r = receiver(init); let last;
    for (const sg of list) last = r.receive(sg);
    const got = last.sack.map(([a, b]) => `{${a}:${b}}`).join('');
    if (got !== exp) throw new Error('SACK model ' + got + ' vs ' + exp);
    const wr = [last.sack.slice().reverse().map(([a, b]) => `{${a}:${b}}`).join('') || 'brak', `{${init}:${list[list.length - 1][1]}}`, 'brak SACK', `{${last.ack}:${list[list.length - 1][1]}}`];
    add(`Odbiorca czekał na ${init}; przyszły ${list.map(([s, e]) => `[${s}:${e})`).join(', ')}. Jakie bloki SACK (w kolejności) dołączy do ostatniego ACK?`, got, wr.filter((x) => x !== got).concat(['{0:1}']), 'Najnowszy blok pierwszy, maks. 3 (z TS).');
  }
  // 3) Nastepny seq / len (10)
  for (const [seq, len] of [[1, 1448], [1001, 500], [5001, 536], [4294966796, 1000], [4294967295, 1], [100, 0], [3034112112, 85], [1756662190, 205], [2147483647, 2], [1, 65535]]) {
    const v = n((seq + len) % W32);
    add(`Segment: seq ${seq}, ${len} B danych. Jaki seq ma następny segment z danymi?`, v, [n(seq + len + 1), n(seq + 1), n(seq + len - 1), n(seq + 2 * len + 7)].filter((x) => x !== v), len === 0 ? 'Czysty ACK nie zużywa numerów.' : 'seq + len (mod 2^32).');
  }
  // 4) Wzgledne/bezwzgledne (6)
  for (const [isn, abs] of [[1756662189, 1756662395], [3034112111, 3034112197], [1000, 2449], [4294967000, 704], [500, 501], [123456789, 123466789]]) {
    const v = n((abs - isn + W32) % W32);
    add(`ISN kierunku = ${isn}. Jaki numer względny odpowiada bezwzględnemu ${abs}?`, v, [n((abs - isn + W32) % W32 + 1), n(abs), n(Math.abs(abs - isn) - 1), n(isn)].filter((x) => x !== v), 'bezwzględny − ISN (mod 2^32).');
  }
  // 5) Dlugosc z zakresu (6)
  for (const [a, b] of [[1, 1449], [399854, 443294], [450534, 465014], [443294, 444742], [1, 86], [465014, 660494]]) {
    const v = n(b - a);
    add(`Ile bajtów obejmuje zakres seq ${a}:${b} (tcpdump)?`, v, [n(b - a + 1), n(b - a - 1), n(b), n(Math.round((b - a) / 1448))].filter((x) => x !== v), 'Zakres półotwarty: b − a.');
  }

  // 6) Fakty (56)
  const facts = [
    ['Co numeruje TCP?', 'Bajty danych', ['Segmenty', 'Pakiety IP', 'Ramki Ethernet'], 'Kluczowa zasada.'],
    ['Co oznacza ack = 5001?', 'Odebrano wszystko do bajtu 5000, oczekiwany jest 5001', ['Odebrano segment nr 5001', 'Odebrano bajt 5001', 'Brakuje 5001 segmentów'], 'Następny oczekiwany.'],
    ['Potwierdzenie TCP jest:', 'Kumulatywne — potwierdza ciągłą część strumienia', ['Indywidualne dla każdego segmentu', 'Losowe', 'Tylko dla SYN'], 'SACK uzupełnia.'],
    ['Czy jeden ACK może potwierdzić kilka segmentów?', 'Tak', ['Nie', 'Tylko z SACK', 'Tylko w UDP'], 'Kumulatywność.'],
    ['Czym jest duplikat ACK?', 'ACK z tym samym numerem co poprzedni, wysłany po segmencie poza kolejnością', ['Retransmisja danych', 'Drugi SYN', 'ACK z flagą RST'], 'Sygnał dziury.'],
    ['Ile duplikatów ACK to klasyczny próg fast retransmit?', 'Trzy', ['Jeden', 'Dziesięć', 'Zero'], 'Lekcja 04.'],
    ['Co zawiera blok SACK?', 'Zakres bajtów odebranych za dziurą', ['Brakujące bajty', 'Numer portu', 'Rozmiar okna'], 'Lewa i prawa krawędź.'],
    ['Który blok SACK jest pierwszy na liście?', 'Ten z najnowszym odebranym segmentem', ['Najstarszy', 'Największy', 'Najmniejszy'], 'RFC 2018.'],
    ['Ile bloków SACK zmieści się przy opcji znaczników czasu?', '3', ['1', '4', '8'], 'Bez TS: 4.'],
    ['Gdzie uzgadnia się użycie SACK?', 'W SYN/SYN-ACK (SACK permitted)', ['W każdym ACK', 'W FIN', 'W ICMP'], 'Opcja sackOK.'],
    ['Do czego służy D-SACK?', 'Do zgłaszania danych odebranych dwukrotnie', ['Do szyfrowania', 'Do zamykania', 'Do skalowania okna'], 'RFC 2883, wykrywa zbędne retransmisje.'],
    ['Co oznacza zapis seq 1001:2001 w tcpdump?', 'Bajty 1001…2000 (1000 B)', ['Bajty 1001…2001', 'Segmenty 1001 i 2001', '2001 bajtów'], 'Zakres półotwarty.'],
    ['Czy czysty ACK (bez danych) zmienia numer sekwencyjny nadawcy?', 'Nie', ['Tak, o 1', 'Tak, o MSS', 'Tylko z SACK'], 'len = 0.'],
    ['Które flagi zużywają numer sekwencyjny?', 'SYN i FIN', ['ACK i PSH', 'RST i URG', 'Żadne'], 'Po 1.'],
    ['Czy seq klienta i seq serwera są powiązane?', 'Nie — każdy kierunek ma własną numerację', ['Tak, są równe', 'Tak, różnią się o 1', 'Tak, sumują się do 2^32'], 'Dwa liczniki.'],
    ['Ile bitów ma numer sekwencyjny?', '32', ['16', '64', '48'], 'Zawija się po 2^32.'],
    ['Po ilu bajtach zawija się numer sekwencyjny?', '2^32 (4 GiB)', ['2^16 (64 KiB)', '2^64', 'Nigdy'], 'Modulo.'],
    ['Co chroni przed pomyleniem starych segmentów po zawinięciu na szybkich łączach?', 'PAWS — znaczniki czasu (RFC 7323)', ['SACK', 'Nagle', 'ECN'], 'Protection Against Wrapped Sequences.'],
    ['Numer względny w Wiresharku to:', 'Numer bezwzględny minus ISN danego kierunku', ['Numer pakietu w pliku', 'Losowa wartość', 'Numer bajtu w pliku pcap'], 'Domyślne wyświetlanie.'],
    ['Jak zobaczyć numery bezwzględne w Wiresharku?', 'Pole tcp.seq_raw lub wyłączenie „Relative sequence numbers”', ['Nie da się', 'Filtr tcp.abs', 'Tylko w tshark'], 'tcpdump: -S.'],
    ['Jakiej opcji tcpdump użyć, by pokazać bezwzględne seq?', '-S', ['-n', '-v', '-A'], 'Absolute.'],
    ['Dlaczego MSS w labie wynosił 1448, a nie 1460?', 'Opcja znaczników czasu zajmuje 12 B w każdym segmencie', ['Bo MTU było 1488', 'Bo SACK zajmuje 12 B', 'Bo tak każe IPv6'], '1460 − 12.'],
    ['Co oznacza [TCP Previous segment not captured]?', 'W przechwycie brakuje wcześniejszych danych — utrata w sieci lub w przechwycie', ['Retransmisję', 'Koniec połączenia', 'Zero window'], 'Sprawdź, czy był ACK.'],
    ['Co oznacza [TCP ACKed unseen segment]?', 'ACK potwierdza dane, których nie ma w przechwycie — zgubił je przechwyt', ['Utratę w sieci', 'Atak', 'Błąd checksum'], 'Dane dotarły.'],
    ['Który filtr pokaże duplikaty ACK?', 'tcp.analysis.duplicate_ack', ['tcp.flags.ack == 2', 'tcp.dup', 'tcp.analysis.window_full'], 'Wireshark.'],
    ['Który filtr pokaże retransmisje?', 'tcp.analysis.retransmission', ['tcp.flags.reset == 1', 'tcp.analysis.zero_window', 'tcp.len == 0'], 'Także fast.'],
    ['Co pokazuje [TCP Out-Of-Order]?', 'Segment o niższym seq niż już widziane, ale nie retransmisję wg heurystyki', ['Zamknięcie połączenia', 'Zero window', 'Utratę ACK'], 'Zmiana kolejności.'],
    ['Gdzie przechwytywać, by zobaczyć retransmisje nadawcy?', 'Po stronie nadawcy (lub na obu końcach)', ['Tylko u odbiorcy', 'Na serwerze DNS', 'Nigdzie'], 'Odbiorca widzi skutki.'],
    ['Dlaczego tcpdump na hoście pokazuje segmenty większe niż MTU?', 'Offloady TSO/GSO/GRO dzielą lub sklejają dane poza tcpdumpem', ['Bo MTU jest ignorowane', 'Bo to jumbo frames zawsze', 'Bo to błąd jądra'], 'ethtool -K.'],
    ['Czym jest TCP z punktu widzenia aplikacji?', 'Uporządkowanym strumieniem bajtów bez granic wiadomości', ['Ciągiem wiadomości', 'Zbiorem datagramów', 'Plikiem'], 'Ramkowanie po stronie aplikacji.'],
    ['Co zwraca InputStream.read(byte[]) na gnieździe?', 'Tyle bajtów, ile jest dostępnych (od 1 do rozmiaru bufora) albo −1 przy EOF', ['Zawsze pełny bufor', 'Jedną wiadomość', 'Jeden segment TCP'], 'Częsty błąd.'],
    ['Która metoda czyta dokładnie N bajtów?', 'readNBytes(n) / DataInputStream.readFully', ['read()', 'available()', 'skip()'], 'Albo EOF.'],
    ['Najprostszy sposób ramkowania binarnego:', 'Prefiks długości (np. 4 bajty) przed treścią', ['Losowe opóźnienie', 'Osobne połączenie na wiadomość zawsze', 'Wyłączenie Nagle'], 'Kafka, gRPC.'],
    ['Po co limit długości ramki po stronie odbiorcy?', 'Żeby złośliwy lub błędny nadawca nie wymusił alokacji ogromnego bufora', ['Żeby przyspieszyć TCP', 'Bo wymaga tego TLS', 'Nie jest potrzebny'], 'Ochrona pamięci.'],
    ['Który dekoder Netty realizuje ramkowanie z prefiksem długości?', 'LengthFieldBasedFrameDecoder', ['StringDecoder', 'HttpObjectAggregator', 'IdleStateHandler'], 'Netty.'],
    ['Co oznacza ACK TCP z perspektywy aplikacji odbiorcy?', 'Dane są w buforze jądra — niekoniecznie przetworzone przez aplikację', ['Aplikacja zapisała dane', 'Dane są na dysku', 'Transakcja zatwierdzona'], 'Potrzebne potwierdzenia aplikacyjne.'],
    ['Przykład potwierdzenia aplikacyjnego:', 'acks=all w producencie Kafki', ['Flaga PSH', 'Opcja SACK', 'TCP keepalive'], 'Trwałość.'],
    ['Co to jest head-of-line blocking w TCP?', 'Utrata segmentu wstrzymuje dostarczenie aplikacji wszystkich dalszych danych', ['Blokada portu', 'Pełna kolejka accept', 'Brak DNS'], 'QUIC to rozwiązuje.'],
    ['Czy odbiorca przekaże aplikacji dane za dziurą przed jej wypełnieniem?', 'Nie — czekają w buforze', ['Tak, od razu', 'Tak, jeśli SACK', 'Tylko w HTTP/2'], 'Uporządkowany strumień.'],
    ['Co robi nadawca z informacją SACK?', 'Retransmituje tylko brakujące zakresy', ['Zamyka połączenie', 'Zwiększa MSS', 'Ignoruje ją'], 'Wydajne odzyskiwanie.'],
    ['Jak SACK wpływa na odzyskiwanie po wielu stratach w jednym oknie?', 'Znacząco je przyspiesza — nadawca zna wszystkie dziury', ['Spowalnia', 'Nie ma wpływu', 'Wyłącza retransmisje'], 'Bez SACK: jedna dziura na RTT.'],
    ['Czym była podatność SACK Panic (2019)?', 'Błędem w obsłudze SACK w jądrze Linuksa umożliwiającym DoS — dawno załatanym', ['Wadą protokołu wymagającą wyłączenia SACK na zawsze', 'Atakiem na DNS', 'Błędem w Javie'], 'CVE-2019-11477.'],
    ['RFC 5961 utrudnia ślepe RST, bo:', 'Wymaga dokładnego seq; RST w oknie wywołuje challenge ACK', ['Szyfruje RST', 'Wyłącza RST', 'Wymaga TLS'], 'Ochrona sesji.'],
    ['Nakładające się segmenty z różną treścią w ruchu to:', 'Możliwa próba ominięcia IDS — sygnał alarmowy', ['Normalne retransmisje', 'Objaw zero window', 'Keepalive'], 'Suricata/Zeek.'],
    ['Jak policzyć bajty wysłane przez serwer w sesji (numery względne)?', 'Ostatni ack klienta − 1', ['Liczba pakietów × 1500', 'Ostatni seq klienta', 'Suma okien'], 'SYN zajmuje numer 0→1.'],
    ['Ile segmentów po 1448 B mieści dziura 43 440 B?', '30', ['29', '31', '43'], 'Z labu.'],
    ['W przechwycie z labu ACK stał na 399854, a SACK rósł o 1448 z każdym ACK. Dlaczego?', 'Kolejne segmenty za dziurą rozszerzały odebrany blok', ['Odbiorca zmniejszał okno', 'Nadawca retransmitował', 'To błąd przechwytu'], 'Prawa krawędź rośnie.'],
    ['Po retransmisji 399854:401302 ACK wyniósł 401302, a nie 443294. Dlaczego?', 'Wypełniono tylko początek dziury — reszta 401302–443294 dalej brakowała', ['Bo SACK był wyłączony', 'Bo ACK jest losowy', 'Bo serwer zmienił ISN'], 'Dziura miała 30 segmentów.'],
    ['Dane z bloku SACK mogą zostać przez odbiorcę porzucone (reneging). Co z tego wynika dla nadawcy?', 'Nadawca nie może usunąć tych danych z bufora, dopóki nie potwierdzi ich kumulatywny ACK', ['Może je od razu usunąć', 'Musi zamknąć połączenie', 'Nic'], 'SACK jest podpowiedzią.'],
    ['Co pokazuje Follow TCP Stream w Wiresharku?', 'Złożony strumień danych aplikacji w obu kierunkach', ['Listę pakietów ICMP', 'Statystyki DNS', 'Tylko nagłówki'], 'Rekonstrukcja.'],
    ['Pole „Bytes in flight” w analizie Wiresharka oznacza:', 'Dane wysłane, a jeszcze niepotwierdzone', ['Dane w buforze aplikacji', 'Rozmiar pliku', 'Rozmiar okna odbiorcy'], 'Lekcja 05/06.'],
    ['Jak w Javie bezpiecznie porównać numery sekwencyjne z zawinięciem?', '(a − b) < 0 na typie int', ['a < b na long bez maski', 'Math.max(a, b)', 'Nie da się'], 'Arytmetyka ze znakiem.'],
    ['Wszystkie dane potwierdzone szybko, odpowiedź przyszła po 2 s. Gdzie szukać przyczyny?', 'W aplikacji serwera', ['W sieci', 'W DNS', 'W MTU'], 'Sieć zrobiła swoje.'],
    ['Który wiersz przechwytu świadczy o utracie danych w sieci (a nie w przechwycie)?', 'Duplikaty ACK z SACK i późniejsza retransmisja tego zakresu', ['ACKed unseen segment', 'Pojedynczy SYN', 'FIN od klienta'], 'Odbiorca naprawdę nie miał danych.'],
    ['Czym jest „spurious retransmission”?', 'Zbędna retransmisja danych, które już dotarły', ['Utrata SYN', 'RST od firewalla', 'Zmiana okna'], 'Opóźniony ACK.'],
    ['Co zrobi odbiorca, gdy dostanie segment w całości już potwierdzony?', 'Odrzuci dane i wyśle ACK (ew. z D-SACK)', ['Przekaże aplikacji drugi raz', 'Zamknie połączenie', 'Wyśle RST'], 'Duplikat.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
