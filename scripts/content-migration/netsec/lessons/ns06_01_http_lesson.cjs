const fs = require('node:fs');
const path = require('node:path');
const { quizBuilder, exerciseBuilder, writeLesson, C, svg, text, box, line, writeSvgs } = require('./lib.cjs');

const image = (name, imageAlt) => ({ image: 'netsec/' + name, imageAlt });
const block = (type, heading, body, extra = {}) => ({ type, heading, body, code: null, ...extra });
const request = 'GET /report?format=txt HTTP/1.1\r\nHost: api.example.test\r\nAccept: text/plain\r\n\r\n';
const response = 'HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: 10\r\n\r\nZażółć';
const theory = [
  block('INTRO', 'Odpowiedź 200, a klient nadal czeka', 'Fikcyjny klient eksportu widzi poprawny status, lecz nie rozpoznaje końca odpowiedzi. Przeczytasz wiadomość HTTP/1.1 jako bajty, policzysz długość UTF-8 i oddzielisz format wiadomości od granic odczytów TCP.\n\nLokalne laboratorium uruchamia pojedynczą wymianę na 127.0.0.1 i losowym wolnym porcie. Zmierzony wynik programu daje 6 znaków i 10 bajtów treści „Zażółć”. Odbiór buforem 7 B wymaga wielu odczytów. Zadania obejmują też obcięty komunikat, odpowiedź HEAD i jawne zakończenie połączenia.'),
  block('DEFINITION', 'Słownik pojedynczej wiadomości', '- **Request line** zawiera metodę, request-target i wersję.\n- **Status line** zawiera wersję, trzycyfrowy status i opcjonalną reason phrase.\n- **Field line** przekazuje nazwę pola i jego wartość. Nazwy pól są niewrażliwe na wielkość liter, reguły wartości zależą od pola.\n- **CRLF** to bajty 0D 0A. Pusta linia kończy sekcję pól.\n- **Message body** jest opcjonalne. Jego granicę wyznaczają reguły protokołu.\n- **Content-Length** określa liczbę oktetów, gdy jest właściwym mechanizmem ramkowania.\n- **Chunked** dzieli treść na kawałki o rozmiarach zapisanych szesnastkowo.'),
  block('ANALOGY', 'Karta przesyłki i zawartość', 'Pierwsza linia wskazuje czynność lub wynik. Pola opisują przesyłkę, a pusta linia oddziela kartę od zawartości. Liczba bajtów pozwala rozpoznać koniec także wtedy, gdy przewoźnik dowozi zawartość w kilku porcjach. Gniazdo TCP może przenosić kolejne wiadomości, dlatego odczyt z gniazda i pełna wiadomość HTTP mają własne granice.'),
  block('VISUAL_EXAMPLE', 'Gdzie kończy się sekcja pól?', 'Schemat pokazuje zapis z widocznymi CRLF. Przykład dotyczy bezpośredniego żądania do serwera z origin-form. Nagłówki i treść mogą przyjść w wielu odczytach.',
    image('ns06-01-message.svg', 'Linia żądania, dwa pola i pusta linia CRLF wyznaczają początek opcjonalnej treści. Fragment po znaku # nie jest częścią request-target.')),
  block('CODE_BASIC', 'Przeczytaj żądanie i odpowiedź', 'Zapis repr pokazuje delimitery, których terminal zwykle nie wyświetla. Request-target zawiera ścieżkę i query. Fragment z adresu URL służy klientowi. Dla wejściowego adresu https://api.example.test/report?format=txt#summary żądanie HTTP nie zawiera #summary.',
    { code: 'REQUEST repr\n' + JSON.stringify(request) + '\n\nRESPONSE repr\n' + JSON.stringify(response) }),
  block('CODE_PRACTICAL', 'Lokalny Wire Lab', 'Z katalogu repozytorium uruchom Python 3 poniższą komendą. Program tworzy serwer TCP na loopbacku, wysyła kontrolowane żądanie i czyta odpowiedź porcjami do 7 bajtów. Asercje sprawdzają status, Content-Length, bajty i tekst. Kod to celowy eksperyment z jedną odpowiedzią, nie implementacja ogólnego klienta HTTP.',
    { code: 'python scripts/content-migration/netsec/lessons/ns06_01_http_wire_lab.py\n\nREQUEST: GET /report?format=txt HTTP/1.1\nSTATUS: HTTP/1.1 200 OK\nCHARS: 6\nBODY_BYTES: 10\nCONTENT_LENGTH: 10\nREAD_CALLS: 16 (jeden zaobserwowany przebieg)\nRESULT: OK' }),
  block('STEP_BY_STEP', 'Odczytaj wynik pomiaru', '1. Serwer odbiera bajty do CRLF CRLF z limitem rozmiaru i czasu.\n2. Sprawdza pierwszą linię znanego żądania.\n3. Koduje „Zażółć” w UTF-8 i otrzymuje 10 bajtów.\n4. Wysyła nagłówki i treść dwoma sendall. TCP sam ustala porcje dostarczania.\n5. Klient czyta do EOF, bo ta kontrolowana odpowiedź jawnie zamyka połączenie.\n6. Dopiero złożony bufor dzieli na sekcję pól i treść.\n7. Asercja porównuje faktyczne bajty z Content-Length. W następnym kroku przyjrzyj się liczbie odczytów we własnym uruchomieniu.',
    image('ns06-01-stream.svg', 'Jedna odpowiedź z dziesięcioma bajtami treści zostaje odebrana w porcjach do siedmiu bajtów. Odczyty TCP mogą przeciąć także pola i delimitery.')),
  block('DEFINITION', 'Wybór końca treści', 'Najpierw uwzględnij metodę i status. Odpowiedź na HEAD oraz statusy 1xx, 204 i 304 nie mają message body. Po udanym CONNECT zaczyna się tunel.\n\nDla zwykłej odpowiedzi z treścią rozpatruj właściwe ramkowanie. Przy końcowym kodowaniu chunked kończy ją zerowy chunk i koniec sekcji trailerów. Content-Length wyznacza dokładną liczbę bajtów. Gdy odpowiedź jest domykana połączeniem, koniec następuje przy zamknięciu. Żądanie bez Transfer-Encoding i Content-Length ma w modelu HTTP/1.1 długość treści zero.',
    image('ns06-01-framing.svg', 'Przed odczytem treści sprawdź metodę i status, a potem regułę Transfer-Encoding, Content-Length albo końca połączenia. Dwa sprzeczne mechanizmy wymagają reakcji na błąd.')),
  block('CODE_BASIC', 'Ręcznie zdekoduj chunked', 'Rozmiar chunku jest szesnastkowy i liczy wyłącznie bajty danych danego chunku. Poniższy komunikat daje tekst Atlas. Pusta sekcja trailerów kończy się CRLF po linii zerowego chunku.',
    { code: 'HTTP/1.1 200 OK\\r\\n\nTransfer-Encoding: chunked\\r\\n\n\\r\\n\n3\\r\\n\nAtl\\r\\n\n2\\r\\n\nas\\r\\n\n0\\r\\n\n\\r\\n\n\nTREŚĆ PO DEKODOWANIU: Atlas\nDŁUGOŚĆ TREŚCI: 5 B' }),
  block('USAGE', 'Diagnoza pomiędzy klientem i reverse proxy', 'Zapisz, który odcinek obserwujesz. Proxy może zakończyć TLS, zdekodować chunked i wybrać inne ramkowanie w następnej wiadomości. Porównuj tę samą treść po właściwym dekodowaniu oraz identyfikator operacji. W HTTP/2 i HTTP/3 obowiązują inne formaty ramek, więc ta lekcja dotyczy tekstowego HTTP/1.1.'),
  block('PITFALL', 'Trzy błędy przy odczycie', 'Content-Length policzony z liczby znaków uszkadza wiadomości wielobajtowe. Jeden read może zwrócić tylko fragment, nawet gdy gniazdo nadal działa. Oczekiwanie na EOF przy odpowiedzi z długością i trwałym połączeniu może zablokować klienta mimo pełnej treści.',
    image('ns06-01-utf8.svg', 'Tekst Zażółć zawiera sześć znaków. Z i a zajmują po jednym bajcie, a ż, ó, ł i ć po dwa. Content-Length wynosi dziesięć.')),
  block('CODE_WRONG', 'Błąd liczenia znaków', 'Ta wersja deklaruje 6, chociaż wysyła 10 bajtów. Kolejne bajty mogą być odczytane jako początek następnej wiadomości. Eksperyment wykonuj wyłącznie na własnym lokalnym odbiorniku.',
    { code: 'text = "Zażółć"\nbody = text.encode("utf-8")\n# BŁĄD: rozmiar tekstu zamiast rozmiaru kodowania\nheader = f"Content-Length: {len(text)}\\r\\n\\r\\n"\nassert len(text) == 6\nassert len(body) == 10' }),
  block('CODE_RIGHT', 'Policz zakodowane bajty', 'Najpierw ustal dokładnie wysyłaną treść, potem wyznacz długość. Przy kompresji Content-Length opisuje przesyłaną reprezentację zakodowaną, przed dekodowaniem Content-Encoding przez odbiorcę. Do normalnego ruchu korzystaj z biblioteki HTTP i jej sprawdzonego ramkowania.',
    { code: 'body = "Zażółć".encode("utf-8")\nheader = (\n    "HTTP/1.1 200 OK\\r\\n"\n    "Content-Type: text/plain; charset=utf-8\\r\\n"\n    f"Content-Length: {len(body)}\\r\\n"\n    "Connection: close\\r\\n\\r\\n"\n).encode("ascii")\nassert len(body) == 10' }),
  block('SUMMARY', 'Karta odbioru HTTP/1.1', 'Potrafisz wskazać linię startową, sekcję pól, separator i właściwy koniec treści. Odróżniasz rozmiar znaków od bajtów oraz wiadomość od odczytu TCP. Przy sprzecznym ramkowaniu zapisz błąd i zakończ obsługę zgodnie z biblioteką oraz polityką bramy.\n\nŹródła do dalszego czytania\n- RFC 9112, sekcje 2, 3 i 6–7 — https://www.rfc-editor.org/rfc/rfc9112.html\n- RFC 9110, sekcje 6 i 8 — https://www.rfc-editor.org/rfc/rfc9110.html\n\nWyniki liczbowe i ślady w ćwiczeniach są lokalne albo syntetyczne.')
];
const { quiz, add } = quizBuilder(60601);
const { exercises, ex } = exerciseBuilder();

const conceptual = [
 ['Z których trzech składników składa się request line HTTP/1.1?', 'Metoda, request-target, wersja', 'Host, status, treść', 'Adres IP, port, TLS', 'Typ MIME, długość, data', 'Linia otwierająca opisuje żądanie i jego wersję.'],
 ['Co kończy sekcję pól w poprawnie wygenerowanym HTTP/1.1?', 'Pusta linia CRLF', 'Pierwszy bajt JSON', 'Pakiet TCP z flagą PSH', 'Nazwa ostatniego pola', 'Sekcja kończy się pustą linią po ostatniej field line.'],
 ['Ile bajtów ma CRLF CRLF?', '4', '1', '2', '8', 'CR i LF są pojedynczymi bajtami.'],
 ['Które pole jest wymagane w żądaniu HTTP/1.1 do serwera?', 'Host', 'User-Agent', 'Content-Type', 'Cookie', 'Host pozwala ustalić docelową authority także przy współdzielonym adresie.'],
 ['Jak serwer powinien potraktować żądanie HTTP/1.1 bez Host?', 'Odrzucić jako błędne żądanie', 'Zawsze użyć pierwszego wirtualnego hosta', 'Założyć nazwę z User-Agent', 'Czekać bez limitu na TLS', 'RFC 9112 wymaga reakcji 400 na brak wymaganego Host.'],
 ['Czy nazwy Content-Length i content-length oznaczają różne pola?', 'Nie, nazwy pól są niewrażliwe na wielkość liter', 'Tak, tylko pierwsze jest standardowe', 'Tak, drugie służy HTTP/2', 'Zależy wyłącznie od systemu operacyjnego', 'Reguły wielkości liter wartości trzeba analizować osobno.'],
 ['Jaki request-target pasuje do bezpośredniego GET https://api.example.test/a?x=1#part?', '/a?x=1', '/a?x=1#part', 'api.example.test#part', '#part', 'Origin-form zawiera ścieżkę i query. Fragment pozostaje po stronie klienta.'],
 ['Jak nazywa się forma celu /report?x=1?', 'origin-form', 'authority-form', 'asterisk-form', 'header-form', 'To typowy request-target bezpośredniego żądania do serwera.'],
 ['Jaka forma request-target jest używana przy klasycznym CONNECT?', 'authority-form, np. host:443', 'Zawsze /', 'Tylko znak #', 'JSON z adresem', 'CONNECT wskazuje authority celu tunelu.'],
 ['Jaki zapis pasuje do OPTIONS dotyczącego całego serwera?', 'OPTIONS * HTTP/1.1', 'OPTIONS # HTTP/1.1', 'OPTIONS HTTP/1.1', 'OPTIONS {} HTTP/1.1', 'Gwiazdka jest osobną dopuszczalną formą celu.'],
 ['Co w status line ma znaczenie liczbowe dla klienta?', 'Trzycyfrowy status', 'Tekst OK jako obowiązkowy kod', 'Numer portu', 'Długość reason phrase', 'Klient interpretuje status, nie powinien uzależniać logiki od angielskiego opisu.'],
 ['Czy pusta reason phrase może wystąpić w status line HTTP/1.1?', 'Tak', 'Nie, wymaga co najmniej OK', 'Tylko w żądaniu', 'Tylko przy statusie 500', 'Wersja i status są istotne. Składnia dopuszcza pusty opis.'],
 ['Co mówi Accept: application/json?', 'Jaką reprezentację klient preferuje w odpowiedzi', 'Że treść żądania jest na pewno JSON', 'Że TCP używa kompresji', 'Że odpowiedź musi mieć status 201', 'Accept dotyczy negocjacji reprezentacji odpowiedzi.'],
 ['Co opisuje Content-Type w żądaniu z treścią?', 'Typ dołączonej reprezentacji', 'Długość TCP', 'Wyłącznie typ odpowiedzi', 'Nadawcę certyfikatu', 'To metadane treści tego komunikatu.'],
 ['Czy HTTP/1.1 zachowuje granice wywołań write po stronie aplikacji?', 'Nie, wiadomość trzeba wydzielić ze strumienia', 'Tak, jedno write daje jeden read', 'Tak, jeśli działa IPv4', 'Tylko przy Content-Type JSON', 'TCP może połączyć albo rozdzielić porcje.'],
 ['Read zwraca 7 bajtów z oczekiwanych 10. Co robisz?', 'Kontynuujesz odczyt brakującego zakresu w ramach limitów', 'Uznajesz odpowiedź za zakończoną', 'Automatycznie zmieniasz Content-Length na 7', 'Traktujesz to jako NXDOMAIN', 'Krótki odczyt może być normalny. Trzeba uwzględnić limit i EOF.'],
 ['Czy Content-Length liczy nagłówki?', 'Nie, określa długość właściwej treści według reguł komunikatu', 'Tak, od pierwszego H', 'Tak, ale tylko pola Content-', 'Wyłącznie pustą linię', 'Jego wartość nie jest całkowitym rozmiarem wiadomości.'],
 ['Jaką długość UTF-8 ma tekst Zażółć z laboratorium?', '10 B', '6 B', '12 B', '8 B', 'Dwa znaki ASCII dają 2 B, cztery pozostałe po 2 B dają 8 B.'],
 ['Jakie dane wyznaczają Content-Length dla treści skompresowanej?', 'Długość przesyłanych skompresowanych bajtów', 'Liczba znaków po dekompresji', 'Długość nazwy algorytmu', 'Liczba pakietów TCP', 'Content-Encoding jest dekodowane po wydzieleniu treści.'],
 ['Co zrobić, gdy odpowiedź kończy się po 8 B, a wymagała 10 B?', 'Oznaczyć ją jako niekompletną', 'Dopisać dwa zera i zaakceptować', 'Uznać EOF za dowód pełnych 10 B', 'Ignorować pole długości', 'Wczesny koniec nie spełnia zadeklarowanej długości.'],
 ['Jakie jest ryzyko czekania na EOF po pełnej odpowiedzi z Content-Length na trwałym TCP?', 'Klient może czekać mimo już kompletnej wiadomości', 'Serwer od razu wysyła nowy certyfikat', 'Znika obowiązek Host', 'Każdy read staje się osobną odpowiedzią', 'Prawidłowa długość wyznacza koniec bez zamykania gniazda.'],
 ['Ile message body zawiera odpowiedź na HEAD?', 'Zero bajtów', 'Zawsze tyle, co Content-Length', 'Jeden chunk', 'Jeden pakiet', 'HEAD może przekazać metadane odpowiadające GET bez przesłania treści.'],
 ['HEAD zwraca Content-Length: 1200. Jak interpretować tę liczbę?', 'Może opisywać rozmiar odpowiedniej reprezentacji GET', 'Trzeba odczytać 1200 B po HEAD', 'To zawsze długość nagłówków', 'Nagłówek jest zawsze zakazany przy HEAD', 'Metadane HEAD nie uruchamiają odczytu body.'],
 ['Czy status 204 ma message body?', 'Nie', 'Tak, zawsze pusty JSON', 'Tak, jeśli JSON ma 2 B', 'Tak, po polu Cookie', 'Reguły statusu wykluczają treść wiadomości.'],
 ['Czy status 304 oznacza, że trzeba odczytać nową treść odpowiedzi?', 'Nie, ta odpowiedź nie ma message body', 'Tak, zawsze cały zasób', 'Tak, dokładnie jeden bajt', 'Tylko przy TCP port 443', 'Semantyka warunkowej odpowiedzi jest omawiana przy cache.'],
 ['Co następuje po udanym CONNECT w tym połączeniu?', 'Dane tunelu według jego protokołu', 'Zwykłe body liczone bezwarunkowo przez Content-Length', 'Następny obowiązkowy GET', 'Nowy handshake TCP na tym samym strumieniu', 'To szczególny przypadek granicy HTTP.'],
 ['Jakie znaczenie ma końcowe chunked w Transfer-Encoding?', 'Treść można wydzielić po chunkach i zakończeniu trailerów', 'Długość w każdym chunku jest dziesiętna', 'Każdy chunk musi mieć nowy TCP', 'Zabrania używania nagłówków', 'Kodowanie transferu wyznacza granice w HTTP/1.1.'],
 ['Jaka jest podstawa zapisu rozmiaru chunku?', 'Szesnastkowa', 'Dziesiętna', 'Ósemkowa', 'Dowolna zależnie od języka', 'A oznacza rozmiar dziesięciu bajtów.'],
 ['Co oznacza linia rozmiaru A w chunked?', '10 bajtów danych chunku', 'Litera A jako jedyne dane', '10 nagłówków', 'Nowy status 10', 'Rozmiar poprzedza dokładną liczbę bajtów danych.'],
 ['Jaki chunk oznacza koniec przesyłanych chunków?', 'Zerowy', 'Pierwszy krótszy niż MSS', 'Ostatni pakiet z PSH', 'Chunk o rozmiarze F', 'Po zerowym chunku następuje sekcja trailerów zakończona pustą linią.'],
 ['Czy CRLF po danych chunku wlicza się w jego rozmiar?', 'Nie', 'Tak, zawsze dodaj 2', 'Tylko przy ASCII', 'Tylko w odpowiedzi', 'Rozmiar liczy dane chunku, a CRLF jest elementem składni.'],
 ['Czy trailer jest częścią początkowej sekcji pól?', 'Nie, występuje na końcu wiadomości chunked', 'Tak, zawsze przed Host', 'Tak, w request line', 'Jest numerem pakietu', 'Odróżnij pola początkowe od późniejszej sekcji trailerów.'],
 ['Co oznacza żądanie bez Transfer-Encoding i Content-Length w HTTP/1.1?', 'Długość jego message body wynosi zero', 'Treść trwa do EOF dowolnej strony', 'Zawsze ma 8 B treści', 'Serwer czeka na domyślny JSON', 'Reguła żądań różni się od odpowiedzi domykanej połączeniem.'],
 ['Który przypadek może mieć treść domykaną zamknięciem połączenia?', 'Zwykła odpowiedź bez innego mechanizmu długości', 'Każde żądanie bez Host', 'Każdy HEAD', 'Każda odpowiedź 204', 'Taka odpowiedź nie umożliwia prostego rozróżnienia pełnego końca i przerwania.'],
 ['Wiadomość ma Transfer-Encoding i Content-Length. Jak ocenić ten stan?', 'Sprzeczne ramkowanie wymaga obsługi jako błąd lub specjalnej polityki zgodnej z RFC', 'Obie wartości należy zsumować', 'Należy użyć krótszej, aby zawsze było bezpiecznie', 'Należy zignorować oba pola i liczyć znaki', 'Różna interpretacja na pośrednikach stwarza ryzyko desynchronizacji.'],
 ['Czy dowolne powtórzone pole wolno scalić przecinkiem?', 'Nie, reguła zależy od definicji pola', 'Tak, również każde Set-Cookie', 'Tak, jeśli nazwa ma małe litery', 'Tylko po TCP z keepalive', 'Nie wszystkie pola mają składnię listy.'],
 ['Co jest błędem w polu Host : api.example.test?', 'Biała przestrzeń przed dwukropkiem', 'Małe litery domeny', 'Kropka w domenie', 'Sama nazwa Host', 'RFC 9112 wymaga rygorystycznej obsługi składni między nazwą a dwukropkiem.'],
 ['Co zrobić z własnymi danymi użytkownika w wartości pola?', 'Walidować i nie dopuszczać do wstrzyknięcia CR lub LF', 'Wklejać surowy tekst do całego nagłówka', 'Zastąpić Host hasłem', 'Wyłączyć biblioteczne sprawdzanie', 'Konstrukcja komunikatu musi zachować granice pól.'],
 ['Czy pierwsze 200 w logu dowodzi odebrania pełnego pliku?', 'Nie, sprawdź kompletność treści', 'Tak, nawet przy wczesnym EOF', 'Tak, jeśli serwer używa Javy', 'Tylko gdy jest User-Agent', 'Status i zakończenie transferu to dwa odrębne fakty.'],
 ['Czy HTTP/1.1 samo szyfruje pola Authorization?', 'Nie, poufność zapewnia odpowiedni zabezpieczony transport', 'Tak, wszystkie nagłówki są zaszyfrowane przez składnię', 'Tak, przez Content-Length', 'Tylko wartość Bearer', 'HTTPS używa TLS na określonym odcinku.'],
 ['Proxy zakończyło TLS. Gdzie może widzieć jawne pola?', 'Na odcinku po odszyfrowaniu w proxy', 'Nigdy, nawet we własnym procesie', 'Wyłącznie w DNS', 'Tylko w numerach sekwencyjnych', 'Granica zaufania obejmuje podmiot kończący TLS.'],
 ['Czy rozmiar MSS jest długością wiadomości HTTP?', 'Nie, dotyczy segmentacji TCP', 'Tak, każde HTTP ma jeden MSS', 'Tak, ale tylko przy POST', 'To nazwa typu MIME', 'HTTP ma własne ramkowanie w strumieniu.'],
 ['Dlaczego laboratorium wiąże serwer na 127.0.0.1 i porcie 0?', 'Ogranicza dostęp do loopbacku i otrzymuje wolny port', 'Wysyła pakiety do Internetu', 'Wybiera publiczny resolver', 'Uruchamia serwer na wszystkich interfejsach', 'Port 0 przy bind pozwala systemowi wybrać port lokalny.'],
 ['Po co laboratorium ustawia timeout i limit nagłówków?', 'Ogranicza oczekiwanie i rozrost bufora w kontrolowanej próbie', 'Włącza automatyczne TLS', 'Przyznaje dostęp administracyjny', 'Gwarantuje zawsze jeden recv', 'Nawet przykładowy odbiornik powinien kończyć nieudaną próbę.'],
 ['Czy dwa sendall serwera gwarantują dwa odczyty klienta?', 'Nie', 'Tak, to granice rekordów TCP', 'Tak, gdy payload ma polskie litery', 'Tak, tylko w Pythonie', 'Dostarczenie zależy od strumienia i bufora odbiorcy.'],
 ['Który zapis ustala charset tekstu w przykładzie?', 'Content-Type: text/plain; charset=utf-8', 'Content-Length: utf-8', 'Host: utf-8', 'HTTP/1.1 UTF8 OK', 'Charset jest parametrem typu treści.'],
 ['Czy JSON musi mieć tyle bajtów co znaków?', 'Nie, zależy od kodowania i treści', 'Tak, zawsze jest ASCII', 'Tak, jeśli jest status 200', 'Tylko gdy jest GET', 'Polskie litery i inne znaki mogą być wielobajtowe.'],
 ['Kiedy dekodować tekst po częściowych odczytach?', 'Z użyciem dekodera strumieniowego lub po złożeniu pełnych bajtów', 'Każdy fragment dekodować niezależnie bez stanu', 'Przed ustaleniem charsetu i granic', 'Zawsze usuwać niepełne znaki', 'Odczyt może przeciąć wielobajtowy znak.'],
 ['Jaka część status line zwykle zawiera HTTP/1.1?', 'Pierwszy składnik', 'Ostatnie pole po body', 'Treść Cookie', 'Nazwa zasobu', 'Wersja poprzedza kod statusu.'],
 ['Dla czego relative path z # wymaga ostrożności w analizie żądania?', 'Fragment adresu nie jest przesyłany w request-target', 'Fragment zawsze staje się Host', 'Fragment jest numerem portu', 'Znak # zawsze kończy TCP', 'Porównuj adres przeglądarki z rzeczywistą linią żądania.'],
 ['Pośrednik zmienił chunked na Content-Length. Czy treść mogła pozostać taka sama?', 'Tak, po dekodowaniu może być identyczna', 'Nie, każda zmiana ramkowania zmienia tekst', 'Tylko jeżeli zmienił status', 'Tylko przy IPv6', 'Porównuj treść na właściwej warstwie.'],
 ['Dlaczego nie należy pisać klienta produkcyjnego na podstawie samego split CRLF CRLF?', 'Pełne HTTP obejmuje więcej reguł i przypadków ramkowania', 'Ponieważ TCP nigdy nie używa CRLF', 'Bo Content-Length nie istnieje', 'Bo każda odpowiedź jest zaszyfrowanym JSON', 'Laboratorium ma celowo zawężony kontrakt i jedną odpowiedź z zamknięciem.'],
 ['Co jest właściwym wynikiem eksperymentu z recv(7)?', 'Kompletna odpowiedź z wielu odczytów', 'Dokładnie siedem znaków w całej odpowiedzi', 'Zawsze siedem odczytów', 'Wiadomość bez pól', 'Bufor ogranicza pojedynczy odczyt, nie cały transfer.'],
 ['Czy żądanie HTTP/1.1 może mieć puste body?', 'Tak', 'Nie, zawsze ma JSON', 'Tylko przy statusie 204', 'Tylko po wyłączeniu TCP', 'GET z laboratorium nie zawiera treści.'],
 ['Co sprawdzić przed odczytem body przy statusie 100?', 'Obsłużyć odpowiedź informacyjną i oczekiwać dalszej odpowiedzi zgodnie z protokołem', 'Odczytać 100 B treści', 'Zakończyć cały eksport jako sukces', 'Przejść od razu do DNS', 'Odpowiedź informacyjna nie jest końcową odpowiedzią z treścią.'],
 ['Jakie logi pomogą powiązać dwie wiadomości po proxy?', 'Identyfikator operacji, czas i odcinek ruchu', 'Hasło klienta i cały Cookie', 'Tylko kolor przycisku', 'Numer losowego wątku bez czasu', 'Minimalny kontekst pomaga bez niepotrzebnego ujawniania sekretów.'],
 ['Czy Content-Encoding: gzip jest tym samym co Transfer-Encoding: chunked?', 'Nie, opisują inne etapy przetwarzania', 'Tak, oba zawsze oznaczają 0 B', 'Tak, oba wybierają charset', 'Tylko dla tekstu', 'Jedno opisuje kodowanie reprezentacji, drugie kodowanie transferu w HTTP/1.1.'],
 ['Jakie dane odczytasz z Host: api.example.test:8082?', 'Nazwę authority i port', 'Status 8082', 'Długość 8082 B', 'Skrót certyfikatu', 'Host może zawierać port.'],
 ['Co zgłosić po pełnym statusie i urwanej treści?', 'Status, deklarowany rozmiar, odebrane bajty i powód końca', 'Wyłącznie sukces 200', 'Wyłącznie nazwę metody', 'Zmienić długość w logu na odebraną', 'Takie dane pozwalają rozpoznać niekompletność.'],
 ['Dlaczego metoda jest potrzebna do interpretacji odpowiedzi?', 'HEAD i CONNECT wpływają na reguły body', 'Każda metoda ma oddzielny protokół IP', 'Metoda ustala wielkość liter Host', 'Metoda zastępuje status', 'Framing odczytuje się w kontekście wymiany.']
];
for (const [question, correct, a, b, c, explanation] of conceptual) add(question, correct, [a,b,c], explanation);
if (conceptual.length !== 60) throw new Error('Pytania pojęciowe HTTP: ' + conceptual.length);
const payloads = ['Atlas', 'Zażółć', 'żółw', 'API 200', 'Łódź', '🙂', 'abc\n', '{"ok":true}', '漢字', ''];
payloads.forEach((value,i) => {
  const size = Buffer.byteLength(value, 'utf8');
  const tag = 'Próba bajtowa ' + (i+1);
  const context = 'GET, status 200, bez Transfer-Encoding.\nTreść przed kodowaniem: ' + JSON.stringify(value) + '\nKodowanie UTF-8.';
  add(tag+' — jaki Content-Length odpowiada treści?',size,[size+1,size+2,size+5],'Policz bajty UTF-8. Dla tej wartości jest ich '+size+'.',context);
  const bufferSize = 3;
  const reads = Math.ceil(size / bufferSize);
  add(tag+' — jaka minimalna liczba dodatnich odczytów odbierze samo body przy buforze 3 B?',reads,[reads+1,reads+2,reads+4],'To minimum ceil('+size+'/3). Rzeczywiste odczyty mogą być krótsze. Puste body wymaga zera dodatnich odczytów.',context);
  add(tag+' — ile bajtów body odebrać po HEAD z takimi samymi metadanymi?',0,[1,size+2,size+4],'Odpowiedź HEAD nie ma message body, niezależnie od metadanych długości.',context);
  const hex = size.toString(16).toUpperCase();
  add(tag+' — jak zapisać rozmiar tej porcji w linii chunku?',hex,[size?size.toString(16)+'0':'0A',(size+1).toString(16).toUpperCase(),(size+3).toString(16).toUpperCase()],'Wartość rozmiaru zapisujemy hex. Przy pustej treści 0 oznacza chunk końcowy.',context);
  ex(tag+' — wylicz Content-Length, minimalne odczyty do bufora 3 B i rozmiar hex.\\n'+context,
    'Użyj długości zakodowanych bajtów, zaokrąglenia w górę oraz zapisu szesnastkowego.',
    'Długość '+size+' B. Minimum '+reads+' dodatnich odczytów samego body. Rozmiar hex '+hex+'. Po HEAD odebrać 0 B body.');
});
[
 ['Uruchom lokalny Wire Lab i zapisz wynik.', 'Python 3, bez instalowania pakietów.', 'Uruchom ns06_01_http_wire_lab.py. Oczekuj CHARS 6, BODY_BYTES 10, CONTENT_LENGTH 10 i RESULT OK. Liczba odczytów zależy od systemu.'],
 ['Wykaż błąd liczenia długości znakami dla tekstu Zażółć.', 'Porównaj len(text) i len(text.encode("utf-8")).', 'Wyniki 6 i 10. Nagłówek powinien deklarować 10 bajtów.'],
 ['Wypisz request-target dla https://api.example.test/report?id=4#totals.', 'Użyj origin-form.', '/report?id=4. Fragment #totals nie trafia do żądania.'],
 ['Oznacz cztery części żądania z teorii.', 'Linia startowa, pola, pusta linia, treść.', 'GET /report?format=txt HTTP/1.1; Host i Accept; pusta CRLF; treść ma długość 0.'],
 ['Wskaż pola odpowiedzi opisujące typ i długość.', 'Rozdziel typ od rozmiaru.', 'Content-Type: text/plain; charset=utf-8 oraz Content-Length: 10.'],
 ['Zdekoduj ręcznie chunked z chunkami 3/Atl, 2/as i 0.', 'Zapisz tylko dane chunków.', 'Powstaje Atlas, 5 B. Rozmiary i CRLF nie wchodzą w te 5 B.'],
 ['Odpowiedź deklaruje 20 B, po czym gniazdo kończy się po 12 B. Przygotuj wynik parsera.', 'Porównaj długość z odebranymi bajtami.', 'Odpowiedź niekompletna. Zapisz 20 wymaganych, 12 odebranych, EOF i ID operacji.'],
 ['Zaprojektuj kontrolowany test HTTP/1.1 z Host pominiętym.', 'Wyłącznie własny odbiornik laboratoryjny.', 'Parser zgodny z RFC powinien zwrócić 400 i obsłużyć błędne żądanie według reguł zamknięcia. Nie przypisuj tej funkcji minimalnemu Wire Labowi.'],
 ['Porównaj HEAD i GET dla reprezentacji 120 B.', 'Metadane i faktyczne body osobno.', 'GET może wysłać 120 B body. HEAD ma 0 B body i może przekazać Content-Length 120.'],
 ['Oceń dwie deklaracje ramkowania w jednej wiadomości.', 'Wskaż ryzyko różnych interpretacji.', 'Nie sumuj Transfer-Encoding i Content-Length. Potraktuj sprzeczność jako błąd zgodnie z biblioteką oraz polityką bramy.'],
 ['Sprawdź wielkość nazw pól i wartości.', 'Nie rozszerzaj jednej reguły na wszystkie dane.', 'Host i host to ta sama nazwa pola. Wartości mają własne reguły, np. ścieżki URI mogą rozróżniać wielkość liter.'],
 ['Zaproponuj odczyt tekstu, gdy recv przeciął literę ż.', 'Nie porzucaj drugiego bajtu znaku.', 'Zbieraj bajty do kompletnej treści albo użyj dekodera inkrementalnego UTF-8 ze stanem.'],
 ['Odróżnij stan transportu od sukcesu pobrania.', 'Połącz status z końcem treści.', 'TCP ESTABLISHED i status 200 nie dowodzą pełnego pliku. Potwierdź ramkowanie oraz wynik kontraktu aplikacji.'],
 ['Zaplanuj limit nieukończonej sekcji nagłówków.', 'Wielkość i czas muszą mieć granice.', 'Własny odbiornik odrzuca przekroczenie rozmiaru i kończy oczekiwanie po limicie. Laboratorium ma 8192 B i timeouty.'],
 ['Porównaj zapis proxy i klienta, gdy zmieniło się ramkowanie.', 'Treść po dekodowaniu, ID i czas.', 'Porównaj payload po usunięciu chunked na obu odcinkach. Same nagłówki mogą różnić się bez zmiany reprezentacji.'],
 ['Wyjaśnij, dlaczego nie czytać do EOF przy każdym GET.', 'Weź pod uwagę ponowne użycie połączenia.', 'Pełne body z Content-Length kończy wiadomość, choć gniazdo może nadal pozostawać otwarte.'],
 ['Zbuduj poprawne bajty POST z treścią {}.', 'JSON ASCII ma dwa bajty.', 'POST /report HTTP/1.1\\r\\nHost: api.example.test\\r\\nContent-Type: application/json\\r\\nContent-Length: 2\\r\\n\\r\\n{}.'],
 ['Wskaż różnicę Content-Encoding i Transfer-Encoding.', 'Reprezentacja i sposób przeniesienia.', 'gzip opisuje zakodowaną reprezentację, chunked ramkuje transfer HTTP/1.1. Mogą współwystąpić.'],
 ['Zapisz minimalne dane do zgłoszenia uciętego raportu.', 'Pomiń sekrety i pełne body.', 'Czas, ID, metoda, status, reguła ramkowania, zadeklarowane i odebrane bajty oraz przyczyna zakończenia.'],
 ['Przygotuj odbiór poprawki liczenia UTF-8.', 'Test ASCII, polskie litery i puste body.', 'Dla Atlas oczekuj 5 B, Zażółć 10 B, pustego tekstu 0 B. Odbiorca wydziela pełną treść i nie czeka na kolejną wiadomość.']
].forEach(row => ex(...row));
const output = process.argv[2] || 'src/main/resources/content/_ns_06_http/01_Http11MessageAnatomy.json';
const existing = JSON.parse(fs.readFileSync(output, 'utf8'));
if (Object.values(existing).some(items => items.length)
    && JSON.stringify(existing) !== JSON.stringify({theory,exercises,quiz})) {
  throw new Error('Lekcja ma inną treść: ' + output);
}
writeLesson(output, theory, exercises, quiz);

const files = {};
{
 let body = text(28,34,'HTTP/1.1 — granice wiadomości',{bold:true,size:22});
 const rows = [
 ['Linia startowa','GET /report?format=txt HTTP/1.1',C.netFill,C.net],
 ['Pole','Host: api.example.test',C.card,C.line],
 ['Pole','Accept: text/plain',C.card,C.line],
 ['Pusta linia','CRLF',C.hostFill,C.host],
 ['Opcjonalna treść','Od tego miejsca obowiązują reguły body',C.okFill,C.ok]
 ];
 rows.forEach(([label,value,fill,stroke],i)=>{
  const y=62+i*57;
  body+=box(24,y,852,49,fill,stroke,6)+text(42,y+29,label,{bold:true,size:14})
   +text(230,y+29,value,{mono:i<4,size:15});
 });
 body+=text(28,380,'Każda linia pól kończy się CRLF. #fragment pozostaje po stronie klienta.',{size:15});
 files['ns06-01-message.svg']=svg(900,410,'Budowa wiadomości HTTP/1.1 od linii startowej do treści',body);
}
{
 let body=text(28,34,'TCP dostarcza strumień, odbiornik składa HTTP',{bold:true,size:21});
 body+=box(24,60,852,66,C.netFill,C.net)+text(44,88,'Jedna odpowiedź',{bold:true})
  +text(44,111,'nagłówki + CRLF CRLF + Zażółć (10 B UTF-8)',{mono:true,size:15});
 const chunks=['HTTP/1.','1 200 O','K …','… CR','LF CRLF','… body'];
 chunks.forEach((s,i)=>{
  const x=24+i*144;
  body+=line(x+66,133,x+66,175,{arrow:true});
  body+=box(x,184,132,56,C.card,C.line)+text(x+66,218,s,{anchor:'middle',mono:true,size:14});
 });
 body+=box(24,275,852,73,C.okFill,C.ok)+text(44,305,'Odbiornik rozpoznaje granice dopiero z bajtów i reguł HTTP',{bold:true,size:16})
  +text(44,331,'Granice recv(7) mogą przeciąć linię, delimiter lub znak UTF-8.',{size:15});
 files['ns06-01-stream.svg']=svg(900,374,'Odczyty TCP są porcjami strumienia, a nie osobnymi wiadomościami HTTP',body);
}
{
 let body=text(28,34,'Jak ustalić koniec treści?',{bold:true,size:22});
 const rows=[
 ['1','Metoda i status','HEAD, 1xx, 204, 304 → bez body; udany CONNECT → tunel'],
 ['2','Transfer-Encoding','Gdy właściwe, końcowe chunked wyznacza treść i trailery'],
 ['3','Content-Length','Dla zwykłej treści odczytaj dokładnie zadeklarowane bajty'],
 ['4','Pozostałe przypadki','Żądanie: 0 B; odpowiedź może kończyć się przy zamknięciu']
 ];
 rows.forEach(([n,h,t],i)=>{
  const y=61+i*76;
  body+=box(24,y,852,66,i%2?C.card:C.netFill,C.line)
   +text(42,y+38,n,{bold:true,size:23,fill:C.net})
   +text(84,y+26,h,{bold:true,size:16})+text(84,y+51,t,{size:14});
 });
 body+=text(28,394,'Transfer-Encoding + Content-Length → sprzeczność do obsługi zgodnie z RFC.',{fill:C.no,bold:true,size:15});
 files['ns06-01-framing.svg']=svg(900,420,'Kolejność ustalania ramkowania i przypadki bez treści',body);
}
{
 let body=text(28,34,'UTF-8 — licz wysyłane bajty',{bold:true,size:22});
 const chars=[['Z',1],['a',1],['ż',2],['ó',2],['ł',2],['ć',2]];
 chars.forEach(([char,size],i)=>{
  const x=24+i*144;
  body+=box(x,68,132,112,i<2?C.netFill:C.hostFill,i<2?C.net:C.host)
   +text(x+66,113,char,{size:30,bold:true,anchor:'middle'})
   +text(x+66,154,size+' B',{size:20,anchor:'middle'});
 });
 body+=box(24,214,852,68,C.okFill,C.ok)
  +text(44,241,'6 znaków → 1 + 1 + 2 + 2 + 2 + 2 = 10 B',{bold:true,size:20})
  +text(44,268,'Content-Length: 10',{mono:true,size:17});
 files['ns06-01-utf8.svg']=svg(900,312,'Sześć znaków tekstu Zażółć daje dziesięć bajtów UTF-8',body);
}
writeSvgs('frontend/public/lesson-assets/netsec', files);
