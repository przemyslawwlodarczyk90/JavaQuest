const fs = require('node:fs');
const { quizBuilder, exerciseBuilder } = require('./lib.cjs');
const { flow, writeDiagrams } = require('./netsec_flow_svg.cjs');
const root = 'src/main/resources/content/';
const assets = 'frontend/public/lesson-assets/netsec';

function lesson(file, seed, sections, facts, labs) {
  const theory = sections.map(([type, heading, body, diagram]) => ({
    type, heading, body, code: null, ...(diagram ? flow(...diagram) : {})
  }));
  const { quiz, add } = quizBuilder(seed);
  const { exercises, ex } = exerciseBuilder();
  for (const [name, observation, diagnosis, action, evidence] of facts) {
    const alternatives = index => facts.filter(row => row[0] !== name).map(row => row[index]);
    add(name + ' — który mechanizm najlepiej tłumaczy opis?', diagnosis, alternatives(2),
      'W opisanym przypadku rozstrzyga: ' + observation, observation);
    add(name + ' — jaki jest najlepszy następny krok?', action, alternatives(3),
      'Właściwy krok powinien sprawdzić albo ograniczyć konkretny mechanizm: ' + diagnosis + '.', observation);
    add(name + ' — który wynik najlepiej zweryfikuje hipotezę?', evidence, alternatives(4),
      'Dobierz dowód tak, żeby można było odtworzyć wniosek: ' + evidence + '.', observation);
    add(name + ' — co wprost zaobserwowano?', observation, alternatives(1),
      'Zapisz obserwację przed sformułowaniem diagnozy.');
    add(name + ' — który wpis najlepiej łączy obserwację z weryfikacją?', diagnosis + ' → ' + evidence,
      facts.filter(row => row[0] !== name).map(row => row[2] + ' → ' + row[4]),
      'Połącz wniosek z pomiarem, który odnosi się do tego samego zjawiska.', observation);
    ex(name + ' — przygotuj krótką notatkę i plan weryfikacji.\n' + observation,
      'Wskaż mechanizm, czynność oraz kryterium sprawdzenia.',
      'Mechanizm: ' + diagnosis + '. Następny krok: ' + action + '. Sprawdzenie: ' + evidence + '.');
  }
  labs.forEach(row => ex(...row));
  if (theory.length !== 7 || exercises.length !== 20 || quiz.length !== 60) throw new Error(file + ': liczniki');
  const dest = root + file;
  const previous = fs.readFileSync(dest, 'utf8');
  const next = JSON.stringify({ theory, exercises, quiz }, null, 2) + '\n';
  if (previous !== next && !Object.values(JSON.parse(previous)).every(items => Array.isArray(items) && !items.length)) {
    throw new Error(file + ': zawiera już materiał');
  }
  if (previous !== next) fs.writeFileSync(dest, next);
  console.log(file, theory.length, exercises.length, quiz.length);
}

lesson('_ns_04_tcp_udp_quic/08_KeepaliveNagleDelayedAck.json', 408, [
 ['INTRO','Trzy mechanizmy za jednym opóźnieniem','Klient wysyła małe porcje danych. W innym śladzie po okresie bezczynności pojawia się sonda. Aby rozpoznać oba przypadki, oddziel zasady wysyłania danych, potwierdzeń oraz sprawdzania połączenia.'],
 ['DEFINITION','Nagle i małe porcje','Nagle ogranicza wysyłanie krótkich fragmentów. Gdy dane nadal czekają na ACK, stos może chwilowo zebrać małą porcję, aż potwierdzenie zwolni blokadę lub zbierze się pełny segment.', ['ns04-08-nagle.svg','Mała porcja przy danych już w locie',[['Aplikacja','Dopisuje małą porcję'],['Nadawca','Ma niepotwierdzone dane','Czeka lub zbiera pełny MSS'],['Dalsza wysyłka','Po ACK lub pełnym MSS']]]],
 ['DEFINITION','Delayed ACK po stronie odbiorcy','Odbiorca może krótko odroczyć ACK, żeby potwierdzić więcej danych lub dołączyć ACK do odpowiedzi. Reguły i praktyczne wartości czasu zależą od stosu. Sam brak natychmiastowego ACK nie oznacza utraty segmentu.'],
 ['EXAMPLE','Interakcja widoczna w pomiarze','Mały fragment czeka na nadawcę, a ACK czeka chwilę u odbiorcy. Najpierw sprawdź odstęp write → pakiet → ACK, potem porównaj porcjowanie zapisu lub TCP_NODELAY zmieniając tylko jeden czynnik.', ['ns04-08-timeline.svg','Kolejność przy dwóch małych zapisach',[['Pierwszy zapis','Pierwsza porcja w sieci'],['Drugi zapis','Dane czekają na ACK'],['ACK przychodzi','Następna porcja wychodzi']]]],
 ['EXAMPLE','TCP_NODELAY i bufory aplikacji','TCP_NODELAY wyłącza algorytm Nagle. Dane nadal mogą czekać w buforze biblioteki, szyfrowaniu lub harmonogramie zapisu. Oddziel czas oddania danych przez aplikację od czasu pojawienia się pakietu.'],
 ['DEFINITION','Keepalive, heartbeat i timeout','Keepalive bada bezczynne połączenie transportowe. Heartbeat aplikacyjny może sprawdzać gotowość protokołu aplikacji, a timeout żądania ogranicza oczekiwanie na jego wynik. Dobierz osobne metryki dla każdego celu.', ['ns04-08-liveness.svg','Trzy granice pomiaru',[['Transport','TCP keepalive'],['Aplikacja','Heartbeat protokołu'],['Żądanie','Deadline operacji']]]],
 ['SUMMARY','Eksperyment z jedną zmienną','Zapisz kierunek, rozmiary i czasy operacji aplikacji, pakietów oraz ACK. Porównaj warianty na własnym środowisku. Źródła: RFC 9293 i RFC 1122.']
], [
 ['Dwa krótkie zapisy','Druga porcja wychodzi dopiero po ACK pierwszej, mimo że aplikacja oddała ją wcześniej.','Oczekiwanie nadawcy związane z Nagle','Porównać próbę po wyłączeniu Nagle','Znika zwłoka drugiej porcji przy tych samych wejściach'],
 ['ACK po przerwie','Pierwszy krótki segment dotarł, a odbiorca potwierdził go chwilę później bez retransmisji.','Możliwe odroczenie ACK przez odbiorcę','Porównać odbiór i moment wyjścia ACK na odbiorcy','Odstęp występuje u odbiorcy przed wysłaniem ACK'],
 ['Strumień z buforem','Flaga TCP_NODELAY nie zmienia śladu, lecz flush natychmiast ujawnia dane na łączu.','Buforowanie przed przekazaniem do TCP','Zarejestrować czasy zapisu i opróżnienia bufora','Segment pojawia się bezpośrednio po flush'],
 ['Sonda bez payloadu aplikacji','Po bezczynności stos wysyła sondę i dostaje odpowiedź TCP.','Sprawdzenie transportowe','Zestawić próbę z ustawieniami keepalive','Czas sond odpowiada ustawieniom na gnieździe'],
 ['Odpowiedź protokołu','Proces raportowy nie odpowiada na PING swego protokołu, choć segmenty dostają ACK.','Gotowość aplikacji różna od żywotności transportu','Sprawdzić wykonanie PING po stronie aplikacji','Log transportu pokazuje ACK, log aplikacji nie pokazuje PONG'],
 ['Przekroczony deadline','Klient kończy oczekiwanie po 400 ms, a połączenie pozostaje aktywne.','Termin wykonania konkretnego żądania','Porównać z limitem zadania i logiem wyniku','Widać czas anulowania i późniejszy stan operacji'],
 ['ACK razem z wynikiem','Pakiet z odpowiedzią aplikacji jest również pierwszym potwierdzeniem danych żądania.','Potwierdzenie przeniesione z danymi odpowiedzi','Odczytać flagę ACK i zakres w segmencie danych','Jeden pakiet potwierdza dane i niesie własny payload'],
 ['Duże segmenty mimo ciszy','Druga porcja urosła do pełnego MSS i wyszła przed potwierdzeniem pierwszej.','Możliwość wysyłki pełnego segmentu','Porównać rozmiar porcji z MSS nadawcy','Moment wysłania drugiej porcji odpowiada osiągnięciu MSS'],
 ['Przerwa tylko w jednym kierunku','A czeka przed wysłaniem drugiej porcji, ale kierunek B → A nie ma takiej kolejki.','Niezależne zachowanie obu kierunków','Rozdzielić czasy danych i ACK według stron','Oczekiwanie występuje wyłącznie w analizowanym kierunku A → B'],
 ['Porcjowanie wiadomości','Po jednym scalonym zapisie znika odstęp obserwowany po dwóch małych porcjach.','Zmiana rozmiaru i rytmu zapisu aplikacji','Porównać porcjowanie przy niezmienionych opcjach TCP','Ta sama treść dociera bez wewnętrznego odstępu'],
 ['Powrót z bezczynności','Pierwsza operacja po długiej ciszy zawodzi, a limit keepalive jest wyższy od tej przerwy.','Połączenie może zestarzeć się w urządzeniu pośrednim','Sprawdzić politykę bezczynności i ślad z obu końców','Po krótszej przerwie działa, po ustalonym progu zawodzi'],
 ['Opóźnione wykonanie write','W śladzie nie ma opóźnienia między write i segmentem, lecz write następuje po długiej kolejce zadań.','Kolejkowanie przed zapisem w aplikacji','Zmierz czas od przyjęcia zadania do write','Przerwa jest widoczna przed operacją gniazda']
], [
 ['Rozpisz role Nagle i delayed ACK.','Wskaż stronę TCP.','Nagle dotyczy nowej wysyłki danych. Delayed ACK dotyczy czasu potwierdzenia odbioru.'],
 ['Porównaj keepalive z heartbeat protokołu.','Sprawdź warstwę.','Pierwszy bada połączenie TCP, drugi może potwierdzić pracę logiki aplikacji.'],
 ['Zaprojektuj eksperyment z TCP_NODELAY.','Trzymaj stałe dane wejściowe.','Powtórz dwa krótkie zapisy przed i po zmianie opcji. Porównaj write, segmenty oraz ACK.'],
 ['Zaprojektuj próbę z buforem zapisu.','Obserwuj flush.','Zapisz krótką porcję, zmierz czas przed i po flush, porównaj z czasem wysyłki.'],
 ['Wyjaśnij, czemu rozmiar write nie musi odpowiadać segmentowi.','TCP przenosi strumień.','Stos i aplikacja mogą łączyć lub dzielić porcje. Protokół musi rozpoznawać granice wiadomości sam.'],
 ['Wskaż pomiar przy limicie odpowiedzi 200 ms.','Mierz operację, nie sondę.','Odnotuj początek żądania, moment odpowiedzi lub przekroczenia terminu.'],
 ['Czy ACK po 40 ms zawsze oznacza delayed ACK?','Wymagaj pomiaru przy odbiorcy.','Sprawdź przyjście segmentu i wyjście ACK po tej samej stronie. Sieć mogła opóźnić każdy kierunek.'],
 ['Ustal, co sprawdzić po zamknięciu długo nieużywanej sesji.','Stan końców i urządzeń pośrednich.','Zbierz czasy bezczynności, ustawienia gniazda oraz limity pośredników.']
]);

lesson('_ns_04_tcp_udp_quic/09_JavaNetworkExceptionsDecoded.json', 409, [
 ['INTRO','Kod błędu to początek analizy','Zapisz typ wyjątku, łańcuch przyczyn, etap operacji, limit i upływ czasu. Tekst błędu zależy od biblioteki, systemu i języka. Nie rozstrzygaj przyczyny jedynie na podstawie komunikatu.'],
 ['DEFINITION','Rozwiązywanie nazwy, łączenie i odczyt','UnknownHostException zwykle dotyczy rozwiązywania nazwy. ConnectException dotyczy próby połączenia. SocketTimeoutException może dotyczyć oczekiwania podczas IO, zależnie od wywołania, np. connect z limitem albo read z SO_TIMEOUT.',
 ['ns04-09-stages.svg','Etap pomaga odczytać wyjątek',[['Nazwa','Czy uzyskano adres?'],['Transport','Czy połączenie otwarto?'],['Protokół','TLS, odczyt i odpowiedź']]]],
 ['EXAMPLE','Connect i read mają osobne czasy','java.net.Socket.connect(endpoint, timeout) ogranicza czas próby połączenia. setSoTimeout ogranicza blokujący odczyt z gniazda, gdy jest dodatni. Limit pojedynczego odczytu nie jest automatycznie limitem całego żądania.'],
 ['EXAMPLE','Odmowa, reset i EOF','Odmowa dotyczy próby otwarcia, reset może przerwać istniejące połączenie, a normalny koniec strumienia jest zwracany jako -1 przez read. Ocenę skutku oprzyj na cząstce komunikatu już odebranej przez aplikację.',
 ['ns04-09-peer.svg','Trzy obserwacje gniazda',[['Odmowa','Połączenie nie zostało otwarte'],['Reset','Przerwanie transportu'],['EOF','Koniec strumienia wejściowego']]]],
 ['EXAMPLE','TLS po otwarciu TCP','Połączenie TCP może działać, a uzgodnienie TLS się nie powieść. Sprawdź fazę oraz łańcuch przyczyn dotyczący nazwy, zaufania lub czasu. Nie wyłączaj weryfikacji certyfikatu w celu obejścia błędu.'],
 ['EXAMPLE','Własność i niepewny wynik zapisu','Jeśli po wysłaniu żądania klient przekroczył limit odczytu, operacja mogła już zostać wykonana. Sprawdź status po identyfikatorze i stosuj ponowienia zgodnie z kontraktem.',
 ['ns04-09-retry.svg','Przerwane oczekiwanie na odpowiedź',[['Klient','Wysłał żądanie'],['Koniec oczekiwania','Wynik jest nieznany'],['Weryfikacja','Sprawdź status operacji']]]],
 ['SUMMARY','Co zapisać w logu awarii','W logu zapisz etap, typ wyjątku, czas, skonfigurowany limit i identyfikator operacji. Unikaj umieszczania haseł, pełnych URL z sekretami i wrażliwych danych.']
], [
 ['Nazwa raportów','Rozwiązywanie nazwy kończy się UnknownHostException przed próbą TCP.','Problem na etapie rozwiązywania nazwy','Sprawdzić dokładną nazwę i resolver z tego samego środowiska','Resolver zwraca oczekiwaną odpowiedź dla tej nazwy'],
 ['Odmowa połączenia','ConnectException pojawia się natychmiast, a w śladzie po SYN jest RST.','Odrzucenie próby otwarcia TCP','Porównać nasłuch i reguły z konfiguracją docelowego portu','Na właściwym adresie i porcie działa oczekiwany nasłuch'],
 ['Limit połączenia','Wywołanie connect z dodatnim limitem wygasa przed ustanowieniem TCP.','Limit otwarcia połączenia','Zestawić czasy connect z pomiarem obu końców','Oś czasu pokazuje, na którym etapie brakuje odpowiedzi'],
 ['Oczekiwanie na odpowiedź','Po udanym TCP blokujące read kończy się SocketTimeoutException.','Limit odczytu gniazda','Porównać czas wysłania żądania z wykonaniem po stronie serwera','Pomiar rozróżnia czas pracy serwera i chwilę przerwania odczytu'],
 ['Koniec poprawnego strumienia','read zwraca -1 po kompletnej odpowiedzi.','Uporządkowany koniec strumienia','Sprawdzić kompletność danych według protokołu','Parser wykazuje kompletną ramkę przed EOF'],
 ['Ucięty raport','read zwraca -1 przed osiągnięciem zadeklarowanej długości.','Niekompletna odpowiedź pomimo EOF','Oznaczyć odpowiedź jako niekompletną i sprawdzić kontrakt','Odczytana długość jest mniejsza niż deklarowana'],
 ['Błąd zaufania','TLS zgłasza błąd walidacji łańcucha po udanym TCP.','Nieudana weryfikacja certyfikatu','Sprawdzić łańcuch i magazyn zaufania','Konfiguracja klienta ufa poprawnemu zatwierdzonemu łańcuchowi'],
 ['Nazwa certyfikatu','Weryfikacja nazwy odrzuca certyfikat przedstawiony przez serwer.','Niezgodność nazwy punktu końcowego','Porównać oczekiwaną nazwę z tożsamością w certyfikacie','Klient łączy się z oczekiwaną nazwą i poprawnie ją weryfikuje'],
 ['Reset przy odczycie','Ślad pokazuje RST w środku trwającej sesji.','Przerwanie istniejącego połączenia','Porównać moment resetu z logami końców i pośrednika','Ślady wskazują, skąd pochodzi obserwowany reset'],
 ['Usługa nie może wystartować','BindException występuje przy wiązaniu adresu zajętego przez istniejący nasłuch.','Lokalny konflikt przy wiązaniu gniazda','Ustalić proces posiadający adres i port','Inwentaryzacja wskazuje właściciela kolidującego nasłuchu'],
 ['Anulowanie przez klienta','Zadanie klienta przerwano po przekroczeniu terminu aplikacji, choć TCP nadal działa.','Limit operacji aplikacyjnej','Sprawdzić anulowanie oraz status operacji po identyfikatorze','Rejestr zawiera czas anulowania i stan operacji'],
 ['Martwe połączenie w puli','Pierwsze użycie po długiej bezczynności zawodzi, świeże połączenie działa.','Nieaktualne połączenie wielokrotnego użytku','Porównać limity bezczynności klienta i pośredników','Test kontrolowany odtwarza błąd po ustalonym czasie']
], [
 ['Przygotuj kartę diagnostyczną dla nieudanego odczytu.','Zapisz fazę i czasy.','Identyfikator, faza read, typ i przyczyny, limit, czas, odebrane bajty oraz stan żądania.'],
 ['Porównaj EOF i odmowę połączenia.','Jeden następuje w trakcie czytania, drugi podczas otwarcia.','EOF kończy strumień wejściowy. Odmowa oznacza przerwanie nieudanej próby otwarcia.'],
 ['Jak diagnozować TLS po udanym TCP?','Sprawdź następny etap.','Odczytaj przyczynę wyjątku, nazwę, ważność i łańcuch. Zachowaj weryfikację certyfikatu.'],
 ['Czy SO_TIMEOUT jest deadline całego pobrania?','Dotyczy blokującego odczytu.','Wiele kolejnych odczytów może łącznie przekroczyć SO_TIMEOUT. Limit całej operacji licz osobno.'],
 ['Dlaczego nie warto parsować wyłącznie tekstu wyjątku?','Komunikat zależy od środowiska.','Użyj typu, przyczyny, etapu, czasów i pomiarów. Komunikat zachowaj jako dodatkowy kontekst.'],
 ['Jak odróżnić błąd nazwy od odrzucenia transportu?','Zapisz zdarzenia przed SYN.','Sprawdź wynik rozwiązywania nazwy i to, czy w ogóle rozpoczęto próbę TCP.'],
 ['Opracuj dwa scenariusze testowe dla nieskończonego raportu.','Sprawdź ciszę i przedwczesny koniec.','Próba odczytu kończy się limitem przy ciszy. Wczesne EOF prowadzi do odrzucenia niekompletnej odpowiedzi.'],
 ['Czy można bezpiecznie ponowić niepotwierdzony zapis?','Najpierw ustal kontrakt operacji.','Sprawdź wcześniejszy wynik i reguły idempotencji. Brak odpowiedzi nie dowodzi braku zapisu.']
]);
writeDiagrams(assets);
