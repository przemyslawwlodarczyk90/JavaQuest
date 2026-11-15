// Quiz (100 pytan) do lekcji _ns_04/05_FlowControlAndWindows.
const { quizBuilder } = require('./lib.cjs');
const { bdpBytes, maxMbps, minWscale, scaled, fmtB } = require('./ns04_05_flow_model.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111545);
  const f1 = (x) => `${String(Math.round(x * 10) / 10).replace('.', ',')} Mb/s`;
  const lab = (m) => (m >= 1000 ? `${m / 1000} Gb/s` : `${m} Mb/s`);

  // 1) BDP (10)
  for (const [mb, rtt] of [[100, 10], [1000, 10], [1000, 80], [10000, 1], [50, 300], [100, 50], [1000, 1], [10000, 50], [20, 20], [1000, 200]]) {
    const v = fmtB(bdpBytes(mb, rtt));
    add(`Jaki jest BDP łącza ${lab(mb)} przy RTT ${rtt} ms?`, v, [fmtB(bdpBytes(mb, rtt) * 8), fmtB(bdpBytes(mb, rtt) / 2), fmtB(bdpBytes(mb, rtt) * 2), fmtB(bdpBytes(mb, rtt) / 8)].filter((x) => x !== v), 'BDP = (b/s ÷ 8) × RTT.');
  }
  // 2) Maks. przepustowosc przy oknie (10)
  for (const [w, rtt] of [[65535, 10], [65535, 80], [65535, 1], [4194304, 80], [32768, 10], [1048576, 20], [65535, 200], [262144, 50], [16384, 10], [6291456, 100]]) {
    const v = f1(maxMbps(w, rtt));
    add(`Okno ${fmtB(w)}, RTT ${rtt} ms (łącze szybsze). Maks. przepustowość jednego połączenia?`, v, [f1(maxMbps(w, rtt) * 8), f1(maxMbps(w, rtt) / 8), f1(maxMbps(w, rtt) * 2), f1(maxMbps(w, rtt) / 2)].filter((x) => x !== v), 'okno / RTT.');
  }
  // 3) Okno ze skalowaniem (8)
  for (const [field, ws] of [[502, 7], [1161, 7], [65535, 0], [2048, 10], [1, 14], [510, 7], [3001, 7], [100, 3]]) {
    const v = String(scaled(field, ws));
    add(`Pole Window = ${field}, wscale = ${ws}. Ile bajtów wynosi okno?`, v, [String(field), String(field * ws), String(scaled(field, ws) * 2), String(field + 2 ** ws)].filter((x) => x !== v), 'Window × 2^wscale.');
  }
  // 4) Minimalne wscale (6)
  for (const [mb, rtt] of [[1000, 80], [100, 10], [1000, 10], [10000, 50], [50, 10], [1000, 300]]) {
    const v = String(minWscale(bdpBytes(mb, rtt)));
    add(`Jakie najmniejsze wscale pozwoli ogłosić okno równe BDP łącza ${lab(mb)} przy RTT ${rtt} ms?`, v, ['0', '1', '7', '14', '3', '9', '11'].filter((x) => x !== v), '65 535 × 2^wscale ≥ BDP.');
  }
  // 5) Wyniki labu (8)
  const L = [
    ['Ile czasu w najgorszym przypadku czekał write() serwera przy wolnym kliencie?', '4692 ms', ['46 ms', '200 ms', '120 s']],
    ['Ile danych odebrał wolny klient (1 KiB co 50 ms) w 8 s?', '158 KB', ['13 MB', '2 GB', '384 KB']],
    ['Ile segmentów z win 0 zawierał przechwyt wolnego klienta?', '26', ['0', '170', '3']],
    ['Jaki odsetek czasu serwer był ograniczony oknem odbiorcy (rwnd_limited)?', '99,4%', ['50%', '10%', '0%']],
    ['Ile danych pobrał w 6 s klient z buforem 16 KiB (RTT 10 ms)?', 'ok. 13 MB', ['ok. 2 GB', 'ok. 158 KB', 'ok. 500 MB']],
    ['Ile danych pobrał w 6 s klient z domyślnym buforem (autotuning)?', 'ok. 2 GB', ['ok. 13 MB', 'ok. 158 KB', 'ok. 64 KB']],
    ['Jaki rozmiar bufora pokazał ss -m po setReceiveBufferSize(16384)?', 'rb32768', ['rb16384', 'rb6291456', 'rb65535']],
    ['Jakie wscale ogłosił klient z buforem 16 KiB?', '0', ['7', '14', '3']],
  ];
  for (const [q, a, w] of L) add(`Failure Lab: ${q}`, a, w, 'Pomiar z labu w Dockerze.');

  // 6) Fakty (58)
  const facts = [
    ['Co ogłasza odbiorca w polu Window?', 'Ile bajtów jeszcze przyjmie ponad ostatni ACK', ['Ile bajtów wysłał', 'Rozmiar MTU', 'Liczbę segmentów w locie'], 'rwnd.'],
    ['Ile bitów ma pole Window w nagłówku TCP?', '16', ['32', '8', '24'], 'Maks. 65 535.'],
    ['Jaki jest maksymalny mnożnik skalowania okna?', '2^14 (wscale 14)', ['2^7', '2^16', '2^32'], 'Okno do ok. 1 GiB.'],
    ['Gdzie negocjuje się skalowanie okna?', 'W SYN i SYN-ACK', ['W każdym ACK', 'W FIN', 'W ICMP'], 'Nie można zmienić później.'],
    ['Który dokument opisuje Window Scale?', 'RFC 7323', ['RFC 2018', 'RFC 6298', 'RFC 9293 jako jedyny'], 'Też znaczniki czasu.'],
    ['Okno efektywne nadawcy to:', 'min(rwnd, cwnd)', ['rwnd + cwnd', 'max(rwnd, cwnd)', 'zawsze rwnd'], 'Odbiorca i sieć.'],
    ['Co oznacza zero window?', 'Bufor odbiorcy jest pełny — nadawca musi wstrzymać dane', ['Utratę pakietów', 'Zamknięcie połączenia', 'Błąd checksum'], 'Wolny konsument.'],
    ['Co robi nadawca przy zerowym oknie?', 'Wstrzymuje dane i wysyła sondy okna (persist timer)', ['Wysyła RST', 'Zwiększa cwnd', 'Retransmituje wszystko'], 'Window probe.'],
    ['Czym jest window update?', 'ACK, który tylko zwiększa ogłaszane okno', ['Retransmisją', 'SYN', 'Zmianą MSS'], 'Po odczycie aplikacji.'],
    ['Zero window wskazuje zwykle na problem:', 'Aplikacji odbiorcy, która nie nadąża czytać', ['Sieci', 'DNS', 'Routingu'], 'Szukaj w konsumencie.'],
    ['Co dzieje się z write() w blokującej Javie, gdy bufor nadawczy jest pełny?', 'Blokuje wątek do zwolnienia miejsca', ['Rzuca wyjątek natychmiast', 'Gubi dane', 'Zwraca 0'], 'Backpressure.'],
    ['Co zwraca nieblokujący SocketChannel.write() przy pełnym buforze?', '0 zapisanych bajtów', ['−1', 'Wyjątek', 'Rozmiar bufora'], 'Zarejestruj OP_WRITE.'],
    ['BDP to:', 'Przepustowość × RTT — bajty potrzebne w locie, by wykorzystać łącze', ['Rozmiar pakietu', 'MTU × MSS', 'Liczba połączeń'], 'Bandwidth-Delay Product.'],
    ['Maks. przepustowość pojedynczego połączenia TCP ≈', 'okno / RTT', ['okno × RTT', 'MTU / RTT', 'RTT / okno'], 'Bez strat.'],
    ['Dlaczego transfer między kontynentami bywa wolny mimo łącza 1 Gb/s?', 'Duży RTT wymaga dużego okna; za małe bufory ograniczają przepustowość', ['Bo światłowody są wolniejsze', 'Bo TCP nie działa na długich trasach', 'Bo DNS jest wolny'], 'BDP.'],
    ['Który parametr Linuksa określa zakres autotuningu bufora odbiorczego?', 'net.ipv4.tcp_rmem', ['net.core.somaxconn', 'net.ipv4.tcp_syn_retries', 'net.ipv4.ip_forward'], 'min / domyślny / max.'],
    ['Który parametr dotyczy bufora nadawczego?', 'net.ipv4.tcp_wmem', ['net.ipv4.tcp_rmem', 'net.ipv4.tcp_fin_timeout', 'net.core.netdev_max_backlog'], 'min / domyślny / max.'],
    ['Maksimum tcp_rmem w labie wynosiło:', '6 MiB (6291456)', ['64 KiB', '128 KiB', '1 GiB'], 'sysctl.'],
    ['Co się dzieje po ręcznym ustawieniu SO_RCVBUF na Linuksie?', 'Autotuning dla tego gniazda zostaje wyłączony, a wartość podwojona', ['Nic się nie zmienia', 'Okno rośnie automatycznie', 'Połączenie się zamyka'], 'rb32768.'],
    ['Kiedy ustawić setReceiveBufferSize, by wpływał na wscale?', 'Przed connect() (dla ServerSocket — przed bind())', ['Po connect()', 'Po pierwszym read()', 'Nigdy nie wpływa'], 'SYN.'],
    ['Co pokazuje Recv-Q dla połączenia ESTAB w ss?', 'Bajty w buforze odbiorczym, których aplikacja jeszcze nie przeczytała', ['Połączenia czekające na accept', 'Bajty wysłane', 'Okno nadawcy'], 'Wolny konsument.'],
    ['Co pokazuje Send-Q dla połączenia ESTAB w ss?', 'Bajty w buforze nadawczym, jeszcze niepotwierdzone lub niewysłane', ['Backlog', 'Odebrane bajty', 'Liczbę retransmisji'], 'Czekają na okno.'],
    ['Pole rwnd_limited w ss -ti oznacza:', 'Czas, w którym nadawcę ograniczało okno odbiorcy', ['Czas ograniczenia przez sieć', 'Liczbę strat', 'Czas handshake'], 'Lab: 99,4%.'],
    ['Pole sndbuf_limited w ss -ti oznacza:', 'Ograniczenie przez bufor nadawczy (lub brak danych od aplikacji)', ['Ograniczenie przez odbiorcę', 'Straty', 'Zero window'], 'Diagnoza.'],
    ['Filtr Wiresharka pokazujący zero window:', 'tcp.analysis.zero_window', ['tcp.flags.reset == 1', 'tcp.analysis.retransmission', 'tcp.len > 1460'], 'Expert Info.'],
    ['Filtr pokazujący, że nadawca wypełnił całe okno:', 'tcp.analysis.window_full', ['tcp.analysis.lost_segment', 'tcp.flags.fin == 1', 'tcp.analysis.keep_alive'], 'Czeka na otwarcie okna.'],
    ['Wykres Wiresharka pokazujący zmiany okna odbiorcy:', 'TCP Stream Graph → Window Scaling', ['I/O Graph DNS', 'Flow Graph ARP', 'Protocol Hierarchy'], 'Statistics.'],
    ['Czym jest Silly Window Syndrome?', 'Wysyłaniem bardzo małych segmentów przy prawie zamkniętym oknie', ['Zbyt dużym oknem', 'Brakiem SACK', 'Pętlą routingu'], 'Clark i Nagle.'],
    ['Jak odbiorca unika Silly Window Syndrome (Clark)?', 'Nie ogłasza małych okien, dopóki nie zwolni się min(MSS, połowa bufora)', ['Wysyła RST', 'Zwiększa MTU', 'Wyłącza ACK'], 'Większe porcje.'],
    ['Middlebox usuwający opcję Window Scale powoduje:', 'Ograniczenie okna do 64 KiB i wolne transfery na długich trasach', ['Utratę połączenia', 'Zero window', 'Brak DNS'], 'Sprawdź SYN po obu stronach.'],
    ['Dlaczego nie warto ustawiać małych buforów „dla oszczędności”?', 'Ograniczają okno i przepustowość, zwłaszcza przy dużym RTT', ['Bo zwiększają RTT', 'Bo wyłączają TLS', 'Warto zawsze'], 'Lab: 155×.'],
    ['Na czym polega atak slow read?', 'Na celowo wolnym odbieraniu odpowiedzi z małym oknem, by trzymać zasoby serwera', ['Na zalewaniu SYN', 'Na fałszowaniu DNS', 'Na skanowaniu portów'], 'DoS warstwy aplikacji.'],
    ['Obrona przed slow read na poziomie Nginx:', 'send_timeout i limity połączeń na IP', ['Wyłączenie TLS', 'Zwiększenie MTU', 'Wyłączenie keep-alive zawsze'], 'Plus minimalna szybkość.'],
    ['Co w Netty sygnalizuje, że nie należy dalej zapisywać?', 'Channel.isWritable() == false (przekroczony górny water mark)', ['channelActive', 'exceptionCaught zawsze', 'ByteBuf.release()'], 'Backpressure.'],
    ['Co się stanie, gdy w Netty zignorujesz isWritable przy wolnym kliencie?', 'Dane będą kolejkowane w pamięci aż do OOM', ['Netty je odrzuci', 'TCP przyspieszy', 'Nic'], 'Water mark.'],
    ['Jak reaktywny stos (Reactor Netty) przenosi backpressure na TCP?', 'Przestaje czytać z gniazda, gdy subskrybent nie żąda danych — bufor się zapełnia i okno spada do zera', ['Wysyła RST', 'Zmienia MSS', 'Nie przenosi'], 'request(n) ↔ okno.'],
    ['Dlaczego eksport w Spring MVC dla wolnych klientów może wyczerpać pulę wątków?', 'Każdy wątek blokuje się na write() przy zero window klienta', ['Bo CSV jest duży', 'Bo DNS jest wolny', 'Bo GC'], 'Thread dump: socketWrite.'],
    ['Domyślny receive.buffer.bytes konsumenta Kafki:', '64 KB (65536)', ['6 MiB', '1 KB', '-1 zawsze'], '-1 = system.'],
    ['Wartość -1 w receive.buffer.bytes Kafki oznacza:', 'Użyj ustawień systemu (autotuning)', ['Wyłącz bufor', 'Nieskończony bufor', 'Błąd'], 'Dla tras z dużym RTT.'],
    ['Co ogranicza globalnie pamięć buforów TCP w Linuksie?', 'net.ipv4.tcp_mem', ['net.core.somaxconn', 'ulimit -n', 'tcp_syn_retries'], 'Presja pamięci.'],
    ['Czy zero window zrywa połączenie po pewnym czasie, jeśli odbiorca odpowiada na sondy?', 'Nie — połączenie żyje, dopóki odbiorca odpowiada', ['Tak, po 60 s', 'Tak, po 3 sondach', 'Tak, natychmiast'], 'Potrzebne limity aplikacyjne.'],
    ['Wireshark przelicza okno ze skalowaniem, jeśli:', 'Widział handshake z opcją wscale', ['Zawsze', 'Nigdy', 'Tylko dla IPv6'], 'Inaczej pokazuje surowe pole.'],
    ['Rozmiar okna rośnie, gdy:', 'Aplikacja odbiorcy czyta dane z bufora', ['Nadawca wysyła szybciej', 'Rośnie RTT', 'Pojawia się strata'], 'Window update.'],
    ['Okno efektywne przy rwnd 64 KiB i cwnd 1 MiB wynosi:', '64 KiB', ['1 MiB', '1,06 MiB', '0'], 'Minimum.'],
    ['Okno efektywne przy rwnd 6 MiB i cwnd 100 KiB wynosi:', '100 KiB', ['6 MiB', '6,1 MiB', '0'], 'Ogranicza sieć.'],
    ['Co mówi „notsent” w ss -ti?', 'Bajty zapisane przez aplikację, jeszcze niewysłane przez jądro', ['Bajty utracone', 'Bajty potwierdzone', 'Rozmiar okna odbiorcy'], 'Czekają na okno.'],
    ['Dlaczego wiele równoległych połączeń przyspiesza transfer przy ograniczonych buforach?', 'Każde połączenie ma własne okno — suma okien bliżej BDP', ['Bo zmniejsza RTT', 'Bo omija TCP', 'Nie przyspiesza'], 'Np. narzędzia do kopiowania.'],
    ['Wirtualne wątki pomagają przy wolnych klientach, bo:', 'Zablokowany write() nie zajmuje wątku platformy', ['Przyspieszają klienta', 'Zwiększają okno', 'Wyłączają TCP'], 'Ale gniazda i pamięć nadal zajęte.'],
    ['Czym jest persist timer?', 'Timerem sond okna przy zerowym oknie odbiorcy', ['Timerem TIME_WAIT', 'Timerem keepalive', 'Timerem DNS'], 'Zapobiega zakleszczeniu.'],
    ['Jakie zakleszczenie zapobiega persist timer?', 'Zgubiony window update — obie strony czekałyby w nieskończoność', ['Pętlę routingu', 'SYN flood', 'Wyciek pamięci'], 'Sondy wymuszają odpowiedź.'],
    ['Kontrola przepływu chroni:', 'Odbiorcę przed zalaniem danymi', ['Sieć przed przeciążeniem', 'DNS', 'Routery przed pętlą'], 'Sieć chroni kontrola przeciążenia.'],
    ['Kontrola przeciążenia chroni:', 'Sieć przed przeciążeniem', ['Bufor odbiorcy', 'Pamięć JVM', 'Dysk'], 'Lekcja 06.'],
    ['Domyślne Send-Q gniazda LISTEN i ESTAB oznaczają to samo?', 'Nie — dla LISTEN to limit backlogu, dla ESTAB bajty w buforze nadawczym', ['Tak', 'Tylko w IPv6', 'Tylko na Windows'], 'Lekcja 01.'],
    ['Zero window po stronie SERWERA (serwer ogłasza win 0) oznacza:', 'Aplikacja serwera nie czyta danych od klienta (np. zablokowana)', ['Klient jest wolny', 'Sieć jest przeciążona', 'DNS nie działa'], 'Sprawdź serwer.'],
    ['Gdzie najczęściej warto podnieść maksimum tcp_rmem/tcp_wmem?', 'Na hostach przesyłających duże dane po trasach z dużym RTT', ['Na każdym laptopie', 'Na serwerach DNS', 'Nigdzie'], 'Replikacja, backup.'],
    ['Wartość win 0 w ACK oznacza, że ACK:', 'Potwierdza dane, ale zabrania wysyłania kolejnych', ['Jest błędny', 'Kończy połączenie', 'Jest retransmisją'], 'Dane dotarły.'],
    ['W labie po window update „win 2896” serwer wysłał:', 'Dokładnie 2896 B danych', ['64 KiB', 'Nic', '1 bajt'], 'Tyle, ile pozwolono.'],
    ['Przepustowość klienta czytającego 1 KiB co 50 ms wynosi ok.:', '20 KB/s', ['2 GB/s', '13 MB/s', '1 MB/s'], 'Ogranicza aplikacja.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
