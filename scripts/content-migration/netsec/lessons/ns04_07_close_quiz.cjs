// Quiz (100 pytan) do lekcji _ns_04/07_ConnectionTeardownTimeWaitCloseWait.
const { quizBuilder } = require('./lib.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111547);
  const s = (x) => String(x);

  // 1) Little: TIME_WAIT (8)
  for (const [rate, sec] of [[500, 60], [100, 60], [2000, 60], [50, 120], [1000, 60], [20, 60], [300, 60], [10, 60]]) {
    const v = s(rate * sec);
    add(`Strona zamyka ${rate} połączeń/s jako pierwsza, TIME_WAIT trwa ${sec} s. Ile gniazd w TIME_WAIT w stanie ustalonym?`, v, [s(rate), s(sec), s(rate * sec * 2), s(Math.round(rate / sec))].filter((x) => x !== v), 'tempo × czas.');
  }
  // 2) Czas do wyczerpania deskryptorow (6)
  for (const [leak, lim] of [[10, 1024], [3, 65536], [50, 4096], [100, 65536], [1, 1024], [20, 8192]]) {
    const v = `ok. ${Math.round(lim / leak)} min`;
    add(`Wyciek ${leak} gniazd CLOSE_WAIT na minutę, limit deskryptorów ${lim}. Po ilu minutach zabraknie deskryptorów?`, v, [`ok. ${Math.round(lim / leak / 60)} min`, `ok. ${lim * leak} min`, 'Nigdy — CLOSE_WAIT wygasa po 60 s', `ok. ${Math.round(lim / leak) * 2} min`], 'CLOSE_WAIT nie wygasa.');
  }
  // 3) Stany (20)
  const ST = [
    ['Strona, która pierwsza wywołała close() i dostała ACK na swój FIN, czeka na FIN drugiej strony', 'FIN_WAIT_2'],
    ['Strona zamykająca pierwsza po wymianie obu FIN', 'TIME_WAIT'],
    ['Strona, która dostała FIN, a aplikacja nie wywołała close()', 'CLOSE_WAIT'],
    ['Strona pasywna po wysłaniu własnego FIN', 'LAST_ACK'],
    ['Strona aktywna tuż po wysłaniu FIN', 'FIN_WAIT_1'],
    ['Obie strony wysłały FIN jednocześnie i każda dostała FIN przed ACK', 'CLOSING'],
    ['Stan po otrzymaniu RST', 'CLOSED'],
    ['Stan u klienta w labie (wariant leak)', 'CLOSE_WAIT'],
    ['Stan na serwerze w labie (wariant leak)', 'FIN_WAIT_2'],
    ['Stan na serwerze w labie (wariant fixed)', 'TIME_WAIT'],
  ];
  const ALL = ['FIN_WAIT_1', 'FIN_WAIT_2', 'TIME_WAIT', 'CLOSE_WAIT', 'LAST_ACK', 'CLOSING', 'CLOSED', 'ESTABLISHED'];
  for (const [q, a] of ST) add(`${q} — jaki to stan?`, a, ALL.filter((x) => x !== a).slice(0, 5), 'Maszyna stanów TCP.');
  const WHO = [
    ['Kto ma TIME_WAIT?', 'Strona, która zamknęła połączenie pierwsza', ['Zawsze serwer', 'Zawsze klient', 'Load balancer']],
    ['Kto jest „winny” CLOSE_WAIT?', 'Aplikacja po stronie, na której występuje — nie wywołała close()', ['Druga strona', 'Sieć', 'Jądro']],
    ['Kto ma TIME_WAIT przy serwerze HTTP/1.0 zamykającym po odpowiedzi?', 'Serwer', ['Klient', 'Obie strony', 'Nikt']],
    ['Kto ma TIME_WAIT, gdy klient zamyka bezczynne połączenie z puli?', 'Klient', ['Serwer', 'DNS', 'Nikt']],
    ['Po której stronie zostaje stan po RST?', 'Po żadnej — obie usuwają połączenie', ['Po stronie wysyłającej RST w TIME_WAIT', 'Po stronie odbiorcy w CLOSE_WAIT', 'Po obu w TIME_WAIT']],
    ['Kto sprząta osierocone gniazda w FIN_WAIT_2?', 'Jądro po tcp_fin_timeout (60 s)', ['Aplikacja', 'Load balancer', 'Nikt — trwają wiecznie']],
    ['Kto sprząta CLOSE_WAIT?', 'Tylko aplikacja (close()) lub zakończenie procesu', ['Jądro po 60 s', 'Druga strona', 'Router']],
    ['Kto może wysłać RST w imieniu serwera?', 'Urządzenie pośrednie (LB, firewall, IPS)', ['Tylko serwer', 'Tylko DNS', 'Nikt']],
    ['Kto ma CLOSE_WAIT podczas half-close, gdy klient wywołał shutdownOutput()?', 'Serwer — normalnie, dopóki nie odeśle odpowiedzi i nie zamknie', ['Klient', 'Nikt', 'Obie strony']],
    ['Kto ma FIN_WAIT_2 podczas half-close klienta?', 'Klient', ['Serwer', 'Nikt', 'Router']],
  ];
  for (const [q, a, w] of WHO) add(q, a, w, 'Kto zamyka, ten…');
  // 4) Flagi z labu (6)
  const FL = [
    ['leak', 'S S. . P. . P. . P. . F.', ['S S. . P. . F. F. .', 'S S. . P. . F. R.', 'S R.']],
    ['fixed', 'S S. . P. . P. . P. . F. F. .', ['S S. . P. . F.', 'S S. . P. . F. R.', 'S S. R.']],
    ['linger', 'S S. . P. . P. . P. . F. R.', ['S S. . P. . F. F. .', 'S S. . P. . F.', 'S R.']],
  ];
  for (const [m, a, w] of FL) add(`Jak wyglądały flagi pierwszego połączenia w wariancie „${m}” labu?`, a, w, 'Przechwyt z labu.');
  add('Ile gniazd CLOSE-WAIT miał klient po 200 żądaniach w wariancie leak?', '200', ['0', '100', '1'], 'Każde żądanie = wyciek.');
  add('Ile gniazd TIME-WAIT miał serwer w wariancie fixed?', '200', ['0', '1', '400'], 'Serwer zamykał pierwszy.');
  add('Ile stanów zostało po obu stronach w wariancie linger?', '0', ['200', '400', '1'], 'RST kasuje połączenie.');

  // 5) Fakty (50)
  const facts = [
    ['Ile segmentów liczy typowe zamknięcie połączenia TCP?', 'Cztery (FIN, ACK, FIN, ACK)', ['Trzy zawsze', 'Jeden RST', 'Dwa'], 'Bywa 3, gdy ACK i FIN połączone.'],
    ['Co oznacza FIN?', 'Nadawca zakończył wysyłanie danych', ['Natychmiastowe przerwanie', 'Prośbę o retransmisję', 'Zmianę okna'], 'Kierunek zamknięty.'],
    ['Co zwraca read() w Javie po otrzymaniu FIN?', '-1 (EOF)', ['0', 'Wyjątek Connection reset', 'Ostatni bajt ponownie'], 'Koniec strumienia.'],
    ['Ile trwa TIME_WAIT w Linuksie?', '60 s', ['2 s', '240 s', 'tcp_fin_timeout, konfigurowalne'], 'TCP_TIMEWAIT_LEN.'],
    ['Do czego służy TIME_WAIT? (dwa cele)', 'Powtórzenie ostatniego ACK i wygaszenie starych segmentów przed ponownym użyciem krotki', ['Szyfrowanie i kompresja', 'Retransmisja SYN i DNS', 'Brak celu'], '2×MSL.'],
    ['Czy CLOSE_WAIT wygasa samoczynnie?', 'Nie — trwa, dopóki aplikacja nie zamknie gniazda', ['Tak, po 60 s', 'Tak, po 2 h', 'Tak, po tcp_fin_timeout'], 'Wyciek.'],
    ['Co oznacza tcp_fin_timeout?', 'Limit czasu osieroconych gniazd w FIN_WAIT_2', ['Czas TIME_WAIT', 'Czas CLOSE_WAIT', 'Czas handshake'], 'Częsta pomyłka.'],
    ['Najczęstsza przyczyna tysięcy CLOSE_WAIT w serwisie Java:', 'Niezamknięte odpowiedzi HTTP / strumienie / połączenia', ['Wolna sieć', 'Zbyt małe MTU', 'Brak DNS'], 'try-with-resources.'],
    ['Objaw długotrwałego wycieku CLOSE_WAIT:', '„Too many open files”', ['„Connection refused”', '„UnknownHostException”', '„SSLHandshakeException”'], 'Deskryptory.'],
    ['Polecenie pokazujące proces z CLOSE_WAIT:', 'ss -tanp state close-wait', ['ip route', 'dig +trace', 'arp -a'], 'Kolumna users.'],
    ['Co robi socket.shutdownOutput()?', 'Wysyła FIN, ale pozwala dalej czytać (half-close)', ['Zamyka oba kierunki', 'Wysyła RST', 'Wyłącza Nagle'], 'Półzamknięcie.'],
    ['Co robi setSoLinger(true, 0) przy close()?', 'Wysyła RST i porzuca niewysłane dane', ['Czeka do skutku na wysłanie', 'Wyłącza TIME_WAIT bez skutków ubocznych', 'Nic'], 'Twarde zamknięcie.'],
    ['Dlaczego SO_LINGER(0) nie jest dobrym „lekarstwem” na TIME_WAIT?', 'Bo zamienia zamknięcie w RST z możliwą utratą danych i błędami po drugiej stronie', ['Bo nie działa w Javie', 'Bo zwiększa TIME_WAIT', 'Jest dobrym lekarstwem'], 'Keep-alive i pule.'],
    ['Kiedy Linux wysyła RST przy close()?', 'Gdy w buforze odbiorczym są nieprzeczytane dane', ['Zawsze', 'Nigdy', 'Tylko w IPv6'], 'RFC 2525.'],
    ['Dlaczego klient HTTP powinien dociągać treść odpowiedzi przed zamknięciem?', 'By połączenie wróciło do puli i nie skończyło się RST', ['Bo inaczej nie ma statusu', 'Bo TLS tego wymaga', 'Nie powinien'], 'EntityUtils.consume.'],
    ['Co zrobić z odpowiedzią OkHttp?', 'Zamknąć (try-with-resources na Response)', ['Nic', 'Wywołać System.gc()', 'Ustawić SO_LINGER'], 'Inaczej „connection leaked”.'],
    ['Co zrobić z CloseableHttpResponse (Apache)?', 'Zamknąć w try-with-resources po skonsumowaniu encji', ['Zostawić GC', 'Zamknąć klienta za każdym razem', 'Nic'], 'Wyciek połączeń.'],
    ['Co zrobić z HttpResponse<InputStream> z java.net.http?', 'Zamknąć strumień body()', ['Nic', 'Zamknąć HttpClient', 'Ustawić timeout'], 'Inaczej połączenie wisi.'],
    ['Co wykrywa Hikari leakDetectionThreshold?', 'Połączenia JDBC wyjęte z puli i niezwrócone w zadanym czasie', ['Wolne zapytania', 'Błędy DNS', 'Brak indeksów'], 'Wycieki połączeń.'],
    ['Pętla while(true) in.read(buf) bez sprawdzania -1 po FIN drugiej strony powoduje:', '100% CPU i CLOSE_WAIT', ['Connection refused', 'Brak efektu', 'Zero window'], 'Sprawdzaj EOF.'],
    ['RST od AWS NLB po 350 s bezczynności klient widzi jako:', 'Connection reset przy kolejnym żądaniu', ['Connect timed out', 'UnknownHostException', 'Brak błędu'], 'Idle timeout.'],
    ['Domyślny idle timeout AWS ALB:', '60 s', ['350 s', '5 s', '2 h'], 'Konfigurowalny.'],
    ['Jak ustawić idle timeout puli klienta względem keep-alive serwera?', 'Krócej niż timeout serwera/LB', ['Dłużej', 'Tak samo', 'Bez znaczenia'], 'Unikaj wyścigu.'],
    ['Co robi graceful shutdown w Spring Boot?', 'Kończy trwające żądania i dopiero potem zamyka połączenia', ['Wysyła RST wszystkim', 'Restartuje JVM', 'Zmienia port'], 'server.shutdown=graceful.'],
    ['Co się dzieje z otwartymi połączeniami, gdy proces Javy zostanie zabity (kill -9)?', 'Jądro zamyka gniazda: FIN, a przy nieprzeczytanych danych RST', ['Pozostają w CLOSE_WAIT na zawsze', 'Nic', 'Przechodzą do innego procesu'], 'Klienci widzą reset.'],
    ['Jak odróżnić RST od urządzenia pośredniego?', 'Inny TTL, nietypowe seq, czas po bezczynności, logi LB/firewalla', ['Po porcie 80', 'Po rozmiarze 1500', 'Nie da się'], 'Analiza przechwytu.'],
    ['Czy duża liczba TIME_WAIT na serwerze HTTP jest zwykle groźna?', 'Zwykle nie — mały koszt; problemem jest wyczerpanie portów u klienta', ['Tak, zawsze', 'Tak, blokuje port 443', 'Tak, spowalnia DNS'], 'Kontekst.'],
    ['Dlaczego TIME_WAIT u klienta bywa problemem?', 'Blokuje krotki z portami efemerycznymi — możliwe wyczerpanie portów', ['Bo zużywa CPU', 'Bo blokuje DNS', 'Nie bywa'], 'Lekcja 01.'],
    ['Lekarstwo nr 1 na nadmiar TIME_WAIT u klienta:', 'Keep-alive i pula połączeń', ['SO_LINGER(0)', 'tcp_tw_recycle', 'Wyłączenie TCP'], 'Mniej zamknięć.'],
    ['Co daje tcp_tw_reuse=1?', 'Pozwala bezpiecznie ponownie użyć krotki w TIME_WAIT dla nowych połączeń wychodzących', ['Skraca TIME_WAIT do 1 s wszędzie', 'Wyłącza FIN', 'Nic'], 'Wymaga znaczników czasu.'],
    ['Co stało się z tcp_tw_recycle?', 'Usunięty z Linuksa w 4.12 (psuł klientów za NAT)', ['Jest domyślnie włączony', 'Zastąpił tcp_tw_reuse', 'Działa tylko w IPv6'], 'Nie używaj.'],
    ['Stan FIN_WAIT_2 na serwerze w dużej liczbie oznacza zwykle:', 'Wyciek (CLOSE_WAIT) po stronie klientów', ['Atak SYN flood', 'Zero window', 'Błędny DNS'], 'Druga strona nie zamyka.'],
    ['Stan LAST_ACK w dużej liczbie może oznaczać:', 'Utratę ostatnich ACK lub zniknięcie drugiej strony', ['Wyciek po naszej stronie', 'Prawidłową pracę', 'Brak portów'], 'Rzadki.'],
    ['Czym jest gniazdo osierocone (orphan)?', 'Zamknięte przez aplikację, ale wciąż obsługiwane przez jądro', ['Gniazdo bez portu', 'Gniazdo UDP', 'Gniazdo w LISTEN'], 'FIN_WAIT, TIME_WAIT.'],
    ['Czy IPS może zerwać połączenie RST-em?', 'Tak — to typowa akcja blokująca', ['Nie', 'Tylko UDP', 'Tylko w IPv6'], 'Wstrzyknięty RST.'],
    ['Jak przechwycić zamknięcia połączeń w Wiresharku?', 'tcp.flags.fin == 1 || tcp.flags.reset == 1', ['tcp.flags.syn == 1', 'dns', 'icmp'], 'Filtr.'],
    ['Metryka Micrometer pokazująca otwarte deskryptory procesu:', 'process.files.open', ['jvm.threads.live', 'http.server.requests', 'system.cpu.usage'], 'Plus process.files.max.'],
    ['Liczba gniazd TIME_WAIT w node_exporter:', 'node_sockstat_TCP_tw', ['node_cpu_seconds_total', 'node_load1', 'node_memory_MemFree_bytes'], 'sockstat.'],
    ['Co to jest MSL?', 'Maximum Segment Lifetime — maks. czas życia segmentu w sieci', ['Minimum Send Length', 'MSS w Linuksie', 'Maks. liczba sesji'], 'TIME_WAIT = 2×MSL.'],
    ['Jednoczesne zamknięcie przez obie strony prowadzi przez stan:', 'CLOSING', ['LISTEN', 'SYN_RECEIVED', 'CLOSE_WAIT po obu stronach'], 'Rzadkie.'],
    ['Czy po FIN druga strona może jeszcze wysyłać dane?', 'Tak — jej kierunek pozostaje otwarty do jej FIN', ['Nie', 'Tylko ACK', 'Tylko RST'], 'Half-close.'],
    ['W którym stanie jest serwer, gdy klient zrobił half-close, a serwer jeszcze przetwarza?', 'CLOSE_WAIT (normalnie)', ['TIME_WAIT', 'LISTEN', 'SYN_SENT'], 'Nie zawsze wyciek.'],
    ['„Connection reset” w Javie oznacza zwykle:', 'Odebrano RST — druga strona lub urządzenie przerwało połączenie', ['Brak trasy', 'Timeout połączenia', 'Zły certyfikat'], 'Lekcja 09.'],
    ['„Broken pipe” w Javie oznacza zwykle:', 'Zapis do połączenia, które druga strona już zamknęła/zresetowała', ['Brak DNS', 'Zero window', 'Pełny dysk'], 'EPIPE.'],
    ['Dlaczego warto alertować na trend CLOSE_WAIT, a nie tylko na awarię?', 'Wyciek narasta powoli — można naprawić przed wyczerpaniem deskryptorów', ['Bo CLOSE_WAIT znika sam', 'Bo to wymóg RFC', 'Nie warto'], 'Wczesne wykrycie.'],
    ['Narzędzie do znalezienia w JVM, kto trzyma wyciekłe gniazda:', 'Zrzut sterty (jcmd GC.heap_dump) i analiza referencji', ['ping', 'nslookup', 'traceroute'], 'Eclipse MAT, VisualVM.'],
    ['Reguła analizy statycznej wykrywająca niezamknięte zasoby:', 'SpotBugs OBL_UNSATISFIED_OBLIGATION / Sonar „Resources should be closed”', ['PMD UnusedImports', 'Checkstyle LineLength', 'Brak takich reguł'], 'Zapobieganie.'],
    ['Dlaczego wyciek widać tylko, gdy proces żyje?', 'Po zakończeniu procesu system zamyka wszystkie jego deskryptory', ['Bo ss nie działa', 'Bo jądro ukrywa stany', 'Widać zawsze'], 'W labie -Dhold.'],
    ['W którym miejscu zamknięcia uczestniczy aplikacja strony pasywnej?', 'Musi wywołać close(), by wysłać własny FIN', ['Nigdzie — robi to jądro', 'Tylko przy RST', 'Tylko w TIME_WAIT'], 'Stąd CLOSE_WAIT.'],
    ['Czy klient z pulą HTTP/1.1 keep-alive i serwer z krótszym timeoutem keep-alive mogą mieć problem?', 'Tak — wyścig: żądanie na połączeniu, które serwer zamyka', ['Nie', 'Tylko w HTTP/2', 'Tylko w UDP'], 'NoHttpResponseException.'],
    ['Czy FIN zużywa numer sekwencyjny?', 'Tak — jeden', ['Nie', 'Tak — tyle co MSS', 'Tylko w IPv6'], 'Jak SYN.'],
    ['O ile wzrośnie ack po otrzymaniu samego FIN (bez danych)?', 'O 1', ['O 0', 'O MSS', 'O 2'], 'FIN zajmuje numer.'],
    ['Czy RST jest potwierdzany ACK-iem?', 'Nie — odbiorca po prostu usuwa połączenie', ['Tak, zawsze', 'Tak, trzema ACK', 'Tylko w IPv6'], 'Brak uzgadniania.'],
    ['Co odpowie host na segment do połączenia, którego nie zna (np. po restarcie)?', 'RST', ['SYN-ACK', 'FIN', 'Nic, zawsze milczy'], 'Brak stanu.'],
    ['Restart serwera bez graceful shutdown — co zobaczą klienci z otwartymi połączeniami?', 'Connection reset lub urwane odpowiedzi', ['Nic', 'Connect timed out', 'UnknownHostException'], 'RST.'],
    ['Co oznacza stan CLOSE_WAIT po stronie serwera przy kliencie, który zniknął?', 'Klient wysłał FIN, a serwer jeszcze nie zamknął gniazda', ['Klient jest w TIME_WAIT na serwerze', 'Atak SYN flood', 'Prawidłowy LISTEN'], 'Sprawdź kod serwera.'],
    ['Który stan może trwać wiele godzin bez działania aplikacji?', 'CLOSE_WAIT', ['TIME_WAIT', 'FIN_WAIT_2 osierocony', 'SYN_SENT'], 'Brak timeoutu.'],
    ['Jak ss pokazuje wszystkie stany z liczbami?', 'ss -tan | awk … | sort | uniq -c (lub ss -s dla podsumowania)', ['ip -s link', 'netstat -r', 'arp -n'], 'Szybka diagnoza.'],
    ['Dlaczego w Kubernetes stosuje się preStop przed zamknięciem poda?', 'By endpoint zniknął z Service, zanim aplikacja zacznie zamykać połączenia', ['By przyspieszyć start', 'By wyłączyć TLS', 'By zwiększyć TIME_WAIT'], 'Unikanie RST i refused.'],
    ['Co zrobi klient Javy, który dostał FIN, przeczytał -1 i wywołał close()?', 'Wyśle własny FIN i przejdzie do LAST_ACK', ['Wyśle RST', 'Przejdzie do TIME_WAIT', 'Nic'], 'Strona pasywna.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
