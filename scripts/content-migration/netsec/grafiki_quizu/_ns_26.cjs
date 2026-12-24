module.exports = {
  '01': [
    { plik: 'kto', pytania: [1, 2, 3], svg: ['warstwy', {
      title: 'Kto zmienił limit?',
      alt: 'Zdarzenie zmiany konfiguracji.',
      rows: [{ name: 'brak wpisu', desc: 'limit jest 5 i tyle wiadomo', tag: 'kto?', tone: 'no' }, { name: '„zmieniono limit”', desc: 'nie wiadomo, co było przedtem', tag: 'z czego?', tone: 'host' }, { name: 'admin: 3 → 5', desc: 'kto, z jakiej i na jaką', tag: 'cofniesz', tone: 'ok' }],
      note: 'Czego nie ma w logu, tego przez czytanie nie zauważysz.' }] },
    { plik: 'pola', pytania: [4, 5, 58, 59, 60, 80, 94], svg: ['warstwy', {
      title: 'Czego brakuje we wpisie?',
      alt: 'Pola zdarzenia.',
      rows: [{ name: 'kto', desc: 'user.name', tag: '85%', tone: 'ok' }, { name: 'skąd', desc: 'source.ip', tag: '69%', tone: 'host' }, { name: 'na czym', desc: 'url.path i numer zasobu', tag: 'bez tego: czego?', tone: 'no' }, { name: 'z jakim skutkiem', desc: 'event.outcome', tag: '100%', tone: 'ok' }],
      note: 'Start aplikacji adresu nie ma i to jest w porządku.' }] },
    { plik: 'proxy', pytania: [6, 34, 35, 36], svg: ['przeplyw', {
      title: 'Czyj to adres?',
      alt: 'source.ip za proxy.',
      steps: [{ code: 'klient', lines: ['203.0.', '113.50'], tone: 'net' }, { code: 'proxy', lines: ['dopisuje', 'adres klienta'], tone: 'ok' }, { code: 'aplikacja', lines: ['bez nagłówka', 'widzi proxy'], tone: 'no' }, { code: 'aplikacja', lines: ['z nagłówkiem', 'widzi klienta'], tone: 'ok' }],
      note: 'Nagłówkowi ufaj tylko od swojego proxy.' }] },
    { plik: 'wyjscia', pytania: [7, 8, 9, 10, 11, 12, 64, 65, 72, 82, 85, 86, 99, 100], svg: ['warstwy', {
      title: 'Dwa wyjścia, jedna maska',
      alt: 'Ten sam wpis w labie.',
      rows: [{ name: 'plik ECS', desc: 'przeszedł przez maskę', tag: '0 PESEL', tone: 'ok' }, { name: 'konsola, tekst', desc: 'obok maski, prosto do klastra', tag: '1 PESEL', tone: 'no' }, { name: 'konsola ECS', desc: 'ta sama maska', tag: '0 PESEL', tone: 'ok' }],
      note: 'Kontener wysyła konsolę, a nie plik.' }] },
    { plik: 'haslo', pytania: [13, 14, 15, 75, 93], svg: ['warstwy', {
      title: 'Co wolno zapisać?',
      alt: 'Nieudane logowanie.',
      rows: [{ name: 'anna, 203.0.113.50', desc: 'kto i skąd', tag: 'zapisz', tone: 'ok' }, { name: 'BadCredentials', desc: 'dlaczego', tag: 'zapisz', tone: 'ok' }, { name: 'podane hasło', desc: 'prawie prawdziwe, jedna literówka', tag: 'nigdy', tone: 'no' }],
      note: 'Log czyta więcej osób niż bazę.' }] },
    { plik: 'zegar', pytania: [16, 17, 18, 67, 91, 92], svg: ['przeplyw', {
      title: 'Odpowiedź przed pytaniem',
      alt: 'Zegar WAF +127 s.',
      steps: [{ code: '19:55:01', lines: ['aplikacja', 'odpowiada'], tone: 'ok' }, { code: '19:57:08', lines: ['WAF', '„przyszło”'], tone: 'no' }, { code: 'ta sama para', lines: ['różnica', '127 s'], tone: 'host' }, { code: 'po korekcie', lines: ['WAF,', 'potem aplikacja'], tone: 'ok' }],
      note: 'Poprawkę zapisz obok, oryginału nie ruszaj.' }] },
    { plik: 'lancuch', pytania: [19, 20, 21, 66, 76, 77, 87, 88], svg: ['przeplyw', {
      title: 'Wyrwana kartka',
      alt: 'Łańcuch skrótów.',
      steps: [{ code: 'wpis 4', lines: ['skrót', 'się zgadza'], tone: 'ok' }, { code: 'wpis 5', lines: ['ktoś', 'usunął'], tone: 'no' }, { code: 'wpis 6', lines: ['skrót', 'już inny'], tone: 'no' }, { code: 'kotwica', lines: ['poza', 'serwerem'], tone: 'ok' }],
      note: 'Kto ma cały plik i kotwicę, przeliczy wszystko od nowa.' }] },
    { plik: 'rachunek', pytania: [22, 23, 24, 68, 69, 89, 90], svg: ['warstwy', {
      title: 'Ile to zajmie?',
      alt: '440 zdarzeń na sekundę po 416 B.',
      rows: [{ name: 'dzień', desc: '440 × 86 400 × 416 B', tag: '15,8 GB', tone: 'host' }, { name: '90 dni', desc: 'pod ręką', tag: '1423 GB', tone: 'no' }, { name: 'rok, spakowane', desc: 'archiwum, 8 razy mniej', tag: '722 GB', tone: 'ok' }, { name: 'sam audyt, rok', desc: '40 na sekundę', tag: '525 GB', tone: 'ok' }],
      note: 'Audyt jest mały, więc trzymaj go dłużej.' }] },
    { plik: 'lista', pytania: [25, 26, 27, 61, 62, 63, 79, 83], svg: ['warstwy', {
      title: '7 z 11',
      alt: 'Lista kontrolna w labie.',
      rows: [{ name: 'logowanie, odmowy', desc: 'i jeszcze pięć innych', tag: 'są', tone: 'ok' }, { name: 'wylogowanie', desc: 'LogoutSuccessEvent', tag: 'brak', tone: 'no' }, { name: 'zmiana hasła', desc: 'albo uprawnień', tag: 'brak', tone: 'no' }, { name: 'eksport danych', desc: 'kto i ile rekordów', tag: 'brak', tone: 'no' }, { name: 'brak logowania', desc: 'ktoś szarpie za klamki', tag: 'brak', tone: 'no' }],
      note: 'Wysoki wynik w jednych nie zakrywa pustych miejsc.' }] },
    { plik: 'skaner', pytania: [28, 29, 30, 84], svg: ['warstwy', {
      title: 'Szarpanie za klamki',
      alt: 'Żądania bez logowania.',
      rows: [{ name: 'bez zapisu', desc: 'skan nie zostawia śladu', tag: 'ślepota', tone: 'no' }, { name: 'zapis każdego', desc: 'tysiące wpisów na minutę', tag: 'zalew', tone: 'no' }, { name: 'zapis z limitem', desc: 'widać kto i ile', tag: 'w sam raz', tone: 'ok' }],
      note: 'Pojedyncze 401 nic nie znaczy, tysiąc już tak.' }] },
    { plik: 'nazwa', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Pole zmieniło nazwę',
      alt: 'Reguła milczy.',
      steps: [{ code: 'reguła', lines: ['szuka', 'event.action'], tone: 'ok' }, { code: 'wdrożenie', lines: ['pole to', 'teraz „akcja”'], tone: 'no' }, { code: 'SIEM', lines: ['0', 'trafień'], tone: 'no' }, { code: 'test w CI', lines: ['sprawdza', 'nazwę pola'], tone: 'ok' }],
      note: 'Brak błędu wygląda jak brak ataków.' }] },
    { plik: 'godzina', pytania: [37, 38, 39, 73, 74], svg: ['warstwy', {
      title: '2:30, ale która?',
      alt: 'Czas w logu.',
      rows: [{ name: '2:30', desc: 'jesienią zdarza się dwa razy', tag: 'niepewne', tone: 'no' }, { name: '00:30Z', desc: 'UTC', tag: 'jeden raz', tone: 'ok' }, { name: '01:30Z', desc: 'UTC', tag: 'jeden raz', tone: 'ok' }, { name: 'event.ingested', desc: 'kiedy dotarło do SIEM', tag: 'inny czas', tone: 'net' }],
      note: 'Lokalny czas pokazuj na ekranie, a nie w logu.' }] },
    { plik: 'debug', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'DEBUG na godzinę',
      alt: 'Poziomy logowania.',
      rows: [{ name: 'INFO na co dzień', desc: 'to, co potrzebne', tag: 'mało', tone: 'ok' }, { name: 'DEBUG na stałe', desc: 'także treść żądań', tag: 'drogo', tone: 'no' }, { name: 'DEBUG na godzinę', desc: 'z datą końca', tag: 'w porządku', tone: 'ok' }],
      note: '„Wyłączę potem” zwykle trwa do rachunku.' }] },
    { plik: 'numer', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Jeden numer przez całą drogę',
      alt: 'trace.id.',
      steps: [{ code: 'bramka', lines: ['nadaje', 'numer a1b2'], tone: 'ok' }, { code: 'nagłówek', lines: ['niesie', 'a1b2'], tone: 'ok' }, { code: 'aplikacja', lines: ['loguje', 'a1b2'], tone: 'ok' }, { code: 'szukasz', lines: ['a1b2', 'cała historia'], tone: 'ok' }],
      note: 'Bez numeru zostaje zgadywanie po czasie.' }] },
    { plik: 'swiatlo', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Zgasił światło',
      alt: 'Actuator loggers.',
      steps: [{ code: 'żądanie', lines: ['poziom', 'OFF'], tone: 'no' }, { code: 'zapis', lines: ['kto zmienił', 'i na co'], tone: 'ok' }, { code: 'potem', lines: ['żadnych', 'wpisów'], tone: 'no' }, { code: 'alert', lines: ['cisza', 'ze źródła'], tone: 'ok' }],
      note: 'Ostatni wpis powinien mówić, kto wyłączył następne.' }] },
    { plik: 'retencja', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Dwa tygodnie to za krótko',
      alt: 'Czas życia logów.',
      rows: [{ name: 'diagnostyka', desc: 'potrzebna przez kilka dni', tag: '14 dni', tone: 'ok' }, { name: 'audyt, 14 dni', desc: 'włamanie wychodzi po miesiącach', tag: 'za mało', tone: 'no' }, { name: 'audyt, rok', desc: 'jest go niewiele', tag: 'w sam raz', tone: 'ok' }],
      note: 'Rotację dla audytu ustaw osobno.' }] },
    { plik: 'straznik', pytania: [52, 53, 54, 97, 98], svg: ['warstwy', {
      title: 'Kto pilnuje pilnujących?',
      alt: 'Dostęp do logów.',
      rows: [{ name: 'lista uprawnień', desc: 'kto może wejść', tag: 'to za mało', tone: 'host' }, { name: 'dziennik SIEM', desc: 'kto wszedł i o co pytał', tag: 'tego szukasz', tone: 'ok' }, { name: 'HMAC zamiast PESEL', desc: 'ten sam znak, bez numeru', tag: 'mniej do ukrycia', tone: 'ok' }],
      note: 'Base64 to nie ukrywanie, odczyta go każdy.' }] },
    { plik: 'cisza', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Cisza wygląda jak spokój',
      alt: 'Agent padł w piątek.',
      rows: [{ name: 'czwartek', desc: '40 000 wpisów', tag: 'jak zwykle', tone: 'ok' }, { name: 'piątek', desc: '0 wpisów', tag: 'nikt nie widzi', tone: 'no' }, { name: 'alert na ciszę', desc: 'po kwadransie', tag: 'ktoś patrzy', tone: 'ok' }],
      note: 'Zwykłe reguły szukają zdarzeń, a nie ich braku.' }] },
  ],
  '02': [
    { plik: 'trzy', pytania: [1, 2, 3, 31, 32, 33, 64, 65, 66, 81, 85, 86], svg: ['warstwy', {
      title: 'Jeden adres, trzy dzienniki',
      alt: '203.0.113.50 w labie.',
      rows: [{ name: 'nginx', desc: 'skan /wp-login.php i innych', tag: '30', tone: 'no' }, { name: 'sshd', desc: 'oracle, ubuntu, admin…', tag: '27', tone: 'no' }, { name: 'sklep', desc: 'nieudane logowania', tag: '8', tone: 'no' }, { name: 'source.ip', desc: 'jedno pytanie do wszystkich', tag: '65', tone: 'ok' }],
      note: 'Każdy dziennik z osobna wyglądał na drobiazg.' }] },
    { plik: 'awaria', pytania: [4, 5, 6, 61, 62, 63, 68, 69, 83, 84, 99], svg: ['przeplyw', {
      title: '50 wpisów czekało',
      alt: 'Awaria Elasticsearch.',
      steps: [{ code: 'przed', lines: ['224', 'wpisy w SIEM'], tone: 'ok' }, { code: 'SIEM leży', lines: ['50 czeka', 'na dysku'], tone: 'host' }, { code: 'SIEM wstał', lines: ['agent', 'wysyła'], tone: 'ok' }, { code: 'po', lines: ['274', 'nic nie zginęło'], tone: 'ok' }],
      note: 'Z buforem w pamięci restart agenta by je skasował.' }] },
    { plik: 'adres', pytania: [7, 8, 9, 58, 59, 60, 67, 87, 88], svg: ['warstwy', {
      title: 'Co nginx zapisał?',
      alt: 'Dane w adresie.',
      rows: [{ name: '/login?pesel=…', desc: 'parametr w adresie', tag: 'w logu', tone: 'no' }, { name: 'treść POST', desc: 'domyślnie nie trafia do logu', tag: 'poza logiem', tone: 'ok' }, { name: 'Authorization', desc: 'to hasło albo token', tag: 'nie zapisuj', tone: 'no' }, { name: 'maska w potoku', desc: '[PESEL]', tag: 'druga szansa', tone: 'ok' }],
      note: 'Aplikacja nie ma wpływu na log serwera WWW.' }] },
    { plik: 'klient', pytania: [10, 11, 12, 13, 14, 15, 82], svg: ['warstwy', {
      title: 'Kto dzwonił?',
      alt: 'Adres klienta w nginx.',
      rows: [{ name: 'bez nagłówka', desc: 'widać load balancer', tag: 'zły adres', tone: 'no' }, { name: 'z nagłówkiem', desc: 'X-Forwarded-For od swojego proxy', tag: 'klient', tone: 'ok' }, { name: 'kod 400', desc: 'odrzucone przed nagłówkami', tag: 'zły adres', tone: 'host' }],
      note: 'Przy kodzie 400 zajrzyj do logu load balancera.' }] },
    { plik: 'typ', pytania: [16, 17, 18, 71], svg: ['warstwy', {
      title: 'Napis czy adres?',
      alt: '203.0.113.0/24 w zapytaniu.',
      rows: [{ name: 'keyword', desc: 'porównuje cały napis', tag: '0 wyników', tone: 'no' }, { name: 'ip', desc: 'rozumie podsieć', tag: 'są wyniki', tone: 'ok' }],
      note: 'Po zmianie typu trzeba jeszcze przeładować dane.' }] },
    { plik: 'stos', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Jeden wyjątek, 40 wpisów',
      alt: 'Stos wywołań Javy.',
      rows: [{ name: 'tekst', desc: 'każda linia osobno', tag: '40 wpisów', tone: 'no' }, { name: 'JSON', desc: 'error.stack_trace', tag: '1 wpis', tone: 'ok' }],
      note: 'Trzydziesta linia nie wie, jaki był wyjątek.' }] },
    { plik: 'rok', pytania: [22, 23, 24, 78], svg: ['warstwy', {
      title: 'Który to rok?',
      alt: 'Dwa formaty syslog.',
      rows: [{ name: 'RFC 3164', desc: 'Dec 31 23:59:58', tag: 'zgadnij rok', tone: 'no' }, { name: 'RFC 5424', desc: '2026-12-31T23:59:58Z', tag: 'wiadomo', tone: 'ok' }],
      note: 'Zgadywanie myli się akurat w noc sylwestrową.' }] },
    { plik: 'zakladka', pytania: [25, 26, 27, 70], svg: ['warstwy', {
      title: 'Gdzie skończyłem czytać?',
      alt: 'Parametr db.',
      rows: [{ name: 'bez db', desc: 'po restarcie od początku', tag: 'dwa razy to samo', tone: 'no' }, { name: 'z db', desc: 'zakładka na dysku', tag: 'czyta dalej', tone: 'ok' }],
      note: 'Podwojone logowania wyglądają jak atak.' }] },
    { plik: 'spoznienie', pytania: [28, 29, 30, 72, 73, 100], svg: ['przeplyw', {
      title: 'Stare wiadomości',
      alt: 'Opóźnienie potoku.',
      steps: [{ code: '12:00', lines: ['włamanie', '@timestamp'], tone: 'no' }, { code: 'potok', lines: ['korek', '60 minut'], tone: 'host' }, { code: '13:00', lines: ['SIEM', 'ingested'], tone: 'host' }, { code: '13:01', lines: ['alert', 'za późno'], tone: 'no' }],
      note: 'Opóźnienie to ingested minus @timestamp.' }] },
    { plik: 'czyj', pytania: [34, 35, 36, 55, 56, 57], svg: ['warstwy', {
      title: 'Czego potok nie może zgubić?',
      alt: 'Kontekst i dziwne linie.',
      rows: [{ name: 'web-01', desc: 'właściciel z CMDB: zespol-sklep', tag: 'do kogo dzwonić', tone: 'ok' }, { name: 'dziwna linia', desc: 'wyrzucona po cichu', tag: 'stracona', tone: 'no' }, { name: 'dziwna linia', desc: 'osobny indeks i licznik', tag: 'do obejrzenia', tone: 'ok' }],
      note: 'Dziwne linie bywają akurat te od atakującego.' }] },
    { plik: 'rachunek', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Nie wszystko do sejfu',
      alt: 'Dokąd kierować logi?',
      rows: [{ name: 'bezpieczeństwo', desc: 'logowania, odmowy, zmiany', tag: 'SIEM', tone: 'ok' }, { name: 'diagnostyka', desc: 'INFO z aplikacji', tag: 'tani magazyn', tone: 'host' }, { name: 'szum', desc: 'sprawdzanie zdrowia co 5 s', tag: 'odrzuć', tone: 'net' }],
      note: 'Równe próbkowanie zgubi też to, co ważne.' }] },
    { plik: 'kompletnosc', pytania: [40, 41, 42, 43, 44, 45, 95, 96], svg: ['warstwy', {
      title: 'Dwie ciche awarie',
      alt: 'Kontrola źródeł.',
      rows: [{ name: 'zmieniony format', desc: 'wpisów tyle samo', tag: 'pola znikają', tone: 'no' }, { name: 'padł agent', desc: 'wpisów zero', tag: 'cisza', tone: 'no' }, { name: 'dwa alarmy', desc: 'kompletność pól i brak wpisów', tag: 'widać obie', tone: 'ok' }],
      note: 'Licz osobno dla każdego źródła, bo suma je ukryje.' }] },
    { plik: 'kolejka', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Sklep czeka na SIEM',
      alt: 'Kto wysyła logi?',
      steps: [{ code: 'aplikacja', lines: ['wysyła', 'sama'], tone: 'host' }, { code: 'SIEM stoi', lines: ['wątki', 'czekają'], tone: 'no' }, { code: 'sklep', lines: ['stoi', 'razem z nim'], tone: 'no' }, { code: 'agent', lines: ['aplikacja', 'pisze i idzie'], tone: 'ok' }],
      note: 'Wypisz na stdout, a wysyłanie zostaw agentowi.' }] },
    { plik: 'fala', pytania: [52, 53, 54, 77, 93, 94], svg: ['przeplyw', {
      title: 'Wszyscy naraz',
      alt: 'Kolejka przed SIEM.',
      steps: [{ code: 'incydent', lines: ['10 razy', 'więcej logów'], tone: 'no' }, { code: 'Kafka', lines: ['przyjmuje', 'falę'], tone: 'ok' }, { code: 'SIEM', lines: ['czyta', 'po swojemu'], tone: 'ok' }, { code: 'powtórka', lines: ['po naprawie', 'parsera'], tone: 'ok' }],
      note: 'Bufor na hoście liczy się w godzinach, kolejka w dniach.' }] },
    { plik: 'slad', pytania: [49, 50, 51, 75, 76], svg: ['warstwy', {
      title: 'Log i ślad pod jednym numerem',
      alt: 'trace_id.',
      rows: [{ name: 'log bez numeru', desc: '„błąd autoryzacji”', tag: 'przy czym?', tone: 'no' }, { name: 'log z numerem', desc: 'trace_id a1b2', tag: 'ten ślad', tone: 'ok' }, { name: 'OTLP', desc: 'logi, ślady i metryki', tag: 'jeden protokół', tone: 'net' }],
      note: 'Micrometer albo OTel dopisze numer sam.' }] },
    { plik: 'narzedzia', pytania: [79, 91, 92, 97, 98], svg: ['warstwy', {
      title: 'Czym to zebrać?',
      alt: 'Cztery narzędzia.',
      rows: [{ name: 'Fluent Bit', desc: 'C, lekki, filtr Lua i kubernetes', tag: 'na każdy węzeł', tone: 'ok' }, { name: 'OTel Collector', desc: 'Go, trzy rodzaje danych', tag: 'jeden potok', tone: 'ok' }, { name: 'Vector', desc: 'Rust, własny język zmian', tag: 'przekierowania', tone: 'ok' }, { name: 'Logstash', desc: 'JVM, dużo wtyczek', tag: 'centralnie', tone: 'host' }],
      note: 'DaemonSet stawia agenta na każdym węźle.' }] },
    { plik: 'ssh', pytania: [89, 90], svg: ['warstwy', {
      title: 'Co z tej linii zostaje?',
      alt: 'Accepted publickey for deploy.',
      rows: [{ name: 'Accepted', desc: 'event.outcome', tag: 'success', tone: 'ok' }, { name: 'for deploy', desc: 'user.name', tag: 'deploy', tone: 'ok' }, { name: 'sshd[…]', desc: 'process.name', tag: 'sshd', tone: 'ok' }],
      note: 'Failed dałoby w tym samym polu failure.' }] },
  ],
  '03': [
    { plik: 'ssh', pytania: [1, 2, 3, 64, 67, 68, 79], svg: ['warstwy', {
      title: 'Pomyłka czy automat?',
      alt: 'Reguły SSH w Wazuh.',
      rows: [{ name: '5710', desc: 'jedna próba, konta nie ma', tag: 'poziom 5', tone: 'host' }, { name: '5712', desc: '8 takich prób w 2 minuty', tag: 'poziom 10', tone: 'no' }, { name: 'bez haseł', desc: 'logowanie tylko kluczem', tag: 'koniec zabawy', tone: 'ok' }],
      note: 'Człowiek myli hasło, a nie wymyśla dziesięciu kont.' }] },
    { plik: 'skan', pytania: [4, 5, 6, 65, 69], svg: ['warstwy', {
      title: 'Obchodzi budynek i sprawdza okna',
      alt: 'Skan strony.',
      rows: [{ name: 'jeden błąd 404', desc: 'zepsuty link', tag: 'poziom 5', tone: 'host' }, { name: '14 błędów w 90 s', desc: '.env, .git, wp-login', tag: 'poziom 10', tone: 'no' }],
      note: 'Aplikacja może o tym nie wiedzieć, bo odpowiedział nginx.' }] },
    { plik: 'przejecie', pytania: [10, 11, 12, 13, 14, 15, 40, 63, 81, 83, 84, 97], svg: ['przeplyw', {
      title: 'Jeden włamywacz, sześć alertów',
      alt: '203.0.113.50 w labie.',
      steps: [{ code: '22:33:02', lines: ['skan', 'strony'], tone: 'host' }, { code: '22:33:04', lines: ['zgaduje', 'SSH'], tone: 'no' }, { code: '22:33:10', lines: ['zgaduje', 'w sklepie'], tone: 'no' }, { code: '22:33:12', lines: ['wszedł', 'jako test'], tone: 'no' }],
      note: 'Seria pomyłek i nagle sukces to najgorszy z tych sygnałów.' }] },
    { plik: 'nazwa', pytania: [16, 17, 18, 19, 20, 21, 66, 71, 75, 87, 91], svg: ['warstwy', {
      title: 'Reguła czeka na coś, co nie przyjdzie',
      alt: 'Nazwy pól i wartości.',
      rows: [{ name: 'same_source_ip', desc: 'szuka srcip, a jest source.ip', tag: 'cisza', tone: 'no' }, { name: 'failed', desc: 'szuka failed, a jest failure', tag: 'cisza', tone: 'no' }, { name: 'wazuh-logtest', desc: 'pokaże pola z jednej linii', tag: 'widać różnicę', tone: 'ok' }],
      note: 'Obie reguły wyglądają na działające, bo nikt nie słyszy ciszy.' }] },
    { plik: 'regresja', pytania: [22, 23, 24, 46, 47, 48, 88], svg: ['przeplyw', {
      title: 'Jedno słowo i reguła głuchnie',
      alt: 'Test reguł w CI.',
      steps: [{ code: 'v1', lines: ['action:', 'logowanie'], tone: 'ok' }, { code: 'v2', lines: ['action:', 'login'], tone: 'no' }, { code: 'reguła', lines: ['0', 'trafień'], tone: 'no' }, { code: 'test w CI', lines: ['zatrzyma', 'v2'], tone: 'ok' }],
      note: 'Zła składnia reguły zatrzyma za to całą centralę.' }] },
    { plik: 'poziomy', pytania: [28, 29, 30, 61, 62, 76, 89, 90], svg: ['warstwy', {
      title: 'Co ma dzwonić?',
      alt: '51 alertów w labie.',
      rows: [{ name: 'poziom 3 do 6', desc: 'materiał do korelacji', tag: '43', tone: 'net' }, { name: 'poziom 8', desc: 'zmiana konfiguracji', tag: '1', tone: 'host' }, { name: 'poziom 10 i 13', desc: 'do ludzi', tag: '7', tone: 'no' }],
      note: 'Gdy wszystko dzwoni tak samo, nic nie dzwoni.' }] },
    { plik: 'spraying', pytania: [7, 8, 9, 31, 32, 33, 70, 85, 86], svg: ['warstwy', {
      title: 'Dwa sposoby zgadywania',
      alt: 'Kogo liczy reguła?',
      rows: [{ name: 'wiele haseł, 1 konto', desc: '5 pomyłek w 2 minuty', tag: 'T1110.001', tone: 'no' }, { name: '1 hasło, wiele kont', desc: 'po jednej pomyłce na konto', tag: 'T1110.003', tone: 'no' }, { name: 'reguła na spraying', desc: 'ten sam adres, różne konta', tag: 'godzina', tone: 'ok' }],
      note: 'W drugim żadne konto nie przekroczy progu.' }] },
    { plik: 'partner', pytania: [34, 35, 36, 77, 95, 96], svg: ['warstwy', {
      title: 'Automat nie zna partnera',
      alt: 'Active response.',
      rows: [{ name: 'skaner', desc: 'blokada od razu', tag: 'dobrze', tone: 'ok' }, { name: 'partner', desc: 'dużo błędów po zmianie hasła', tag: 'źle', tone: 'no' }, { name: 'sieć CDN', desc: 'za adresem tysiące stron', tag: 'źle', tone: 'no' }, { name: 'lista wyjątków', desc: 'i data ważności wpisów', tag: 'potrzebna', tone: 'ok' }],
      note: 'Ważne adresy niech blokuje człowiek.' }] },
    { plik: 'trzyzgl', pytania: [37, 38, 39, 74, 92], svg: ['przeplyw', {
      title: 'Trzy zgłoszenia, jeden człowiek',
      alt: 'Korelacja źródeł.',
      steps: [{ code: 'nginx', lines: ['srcip', '203.0.113.50'], tone: 'no' }, { code: 'sshd', lines: ['srcip', '203.0.113.50'], tone: 'no' }, { code: 'sklep', lines: ['source.ip', '203.0.113.50'], tone: 'no' }, { code: 'po zmianie', lines: ['jedno pole', 'jeden incydent'], tone: 'ok' }],
      note: 'Nazwy pól ujednolić przed SIEM, raz dla wszystkich.' }] },
    { plik: 'lista', pytania: [41, 42, 72, 73], svg: ['warstwy', {
      title: 'Lista złych adresów',
      alt: 'CDB w Wazuh.',
      rows: [{ name: 'match_key', desc: 'dokładnie taki napis', tag: 'jeden adres', tone: 'host' }, { name: 'address_match_key', desc: 'rozumie też 203.0.113.0/24', tag: 'cała sieć', tone: 'ok' }, { name: 'stara lista', desc: 'adres zmienił właściciela', tag: 'fałszywy alarm', tone: 'no' }],
      note: 'Lista ma się odświeżać sama.' }] },
    { plik: 'attack', pytania: [43, 44, 45, 98], svg: ['warstwy', {
      title: 'Co umiemy wykryć?',
      alt: 'Pokrycie ATT&CK.',
      rows: [{ name: 'T1110', desc: '100202, 5712, 5763', tag: 'jest', tone: 'ok' }, { name: 'T1078', desc: '100203', tag: 'jest', tone: 'ok' }, { name: 'T1048', desc: 'nikt nie pilnuje', tag: 'puste', tone: 'no' }],
      note: 'Puste pola mówią, co robić dalej.' }] },
    { plik: 'zasoby', pytania: [25, 26, 27, 78, 99, 100], svg: ['warstwy', {
      title: 'Ile to potrzebuje?',
      alt: '2000 zdarzeń na sekundę po 600 B.',
      rows: [{ name: 'surowe', desc: 'jeden dzień', tag: '103,7 GB', tone: 'host' }, { name: 'indeks i kopia', desc: 'jeden dzień', tag: '249 GB', tone: 'no' }, { name: '90 dni', desc: 'wszystko pod ręką', tag: '22,4 TB', tone: 'no' }, { name: 'mniej szumu', desc: 'stare do archiwum', tag: 'dużo mniej', tone: 'ok' }],
      note: 'Indeks bez pamięci odrzuca dane po cichu.' }] },
    { plik: 'wszystko', pytania: [49, 50, 51], svg: ['warstwy', {
      title: '„Zbierzmy wszystko”',
      alt: 'Koszt SIEM.',
      rows: [{ name: 'pytanie na początku', desc: 'co chcemy wykryć?', tag: 'wiadomo, co brać', tone: 'ok' }, { name: 'zbieranie na zapas', desc: 'może się przyda', tag: 'rachunek', tone: 'no' }],
      note: 'Zwykle jedno gadatliwe źródło płaci za resztę.' }] },
    { plik: 'tekst', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Tekst czy JSON?',
      alt: 'Logi aplikacji.',
      rows: [{ name: 'Zalogowano: anna', desc: 'regex na ten układ słów', tag: 'działa dziś', tone: 'host' }, { name: 'Witaj, anna', desc: 'ten sam regex', tag: 'pola puste', tone: 'no' }, { name: 'JSON', desc: 'gotowy dekoder', tag: 'zawsze działa', tone: 'ok' }],
      note: 'JSON nie potrzebuje ani jednego wzorca.' }] },
    { plik: 'fim', pytania: [58, 59, 60, 80, 82], svg: ['warstwy', {
      title: 'Dopisana linijka w /etc',
      alt: 'FIM w agencie Wazuh.',
      rows: [{ name: 'logi', desc: 'o edycji pliku milczą', tag: 'nic', tone: 'no' }, { name: 'FIM (syscheck)', desc: 'plik się zmienił', tag: 'alarm', tone: 'ok' }, { name: 'SCA', desc: 'czy ustawienia są dobre', tag: 'inne pytanie', tone: 'net' }],
      note: 'Pilnuj /etc i katalogów aplikacji, a nie całego dysku.' }] },
    { plik: 'kiedy', pytania: [93, 94], svg: ['warstwy', {
      title: 'Od razu czy co minutę?',
      alt: 'Kiedy SIEM liczy.',
      rows: [{ name: 'Wazuh 4.x', desc: 'ocenia linię, gdy przychodzi', tag: 'od razu', tone: 'ok' }, { name: 'Elastic, Sentinel', desc: 'pyta co kilka minut', tag: 'z opóźnieniem', tone: 'host' }, { name: 'threshold', desc: 'ile razy w oknie', tag: 'jak frequency', tone: 'net' }],
      note: 'EQL sequence pilnuje kolejności, a nie liczby.' }] },
    { plik: 'wlasciciel', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Alert bez adresata',
      alt: 'Właściciel zasobu.',
      steps: [{ code: 'alert', lines: ['web-01,', 'poziom 10'], tone: 'no' }, { code: 'CMDB', lines: ['czyj?', 'zespol-sklep'], tone: 'ok' }, { code: 'SIEM', lines: ['dopisuje', 'właściciela'], tone: 'ok' }, { code: 'zespół', lines: ['dostaje', 'od razu'], tone: 'ok' }],
      note: 'Alert do wszystkich nie ma właściciela.' }] },
  ],
  '04': [
    { plik: 'tysiac', pytania: [1, 2, 3, 62], svg: ['warstwy', {
      title: 'Okrągły tysiąc',
      alt: 'ES|QL bez LIMIT.',
      rows: [{ name: 'na ekranie', desc: 'tyle podaje sam z siebie', tag: '1000', tone: 'no' }, { name: 'COUNT(*)', desc: 'tyle jest naprawdę', tag: '3315', tone: 'ok' }, { name: 'LIMIT 10000', desc: 'gdy naprawdę chcesz wiersze', tag: '3315', tone: 'ok' }],
      note: 'O tym, że coś obciął, nie wspomni.' }] },
    { plik: 'litery', pytania: [4, 5, 6, 80], svg: ['warstwy', {
      title: 'Jedna duża litera',
      alt: 'Pole keyword.',
      rows: [{ name: 'wynik:porazka', desc: 'tak jest w danych', tag: '56', tone: 'ok' }, { name: 'wynik:Porazka', desc: 'bez błędu i bez wyników', tag: '0', tone: 'no' }, { name: '=~ w KQL', desc: 'nie patrzy na wielkość liter', tag: '56', tone: 'ok' }],
      note: 'Najpierw zobacz, co naprawdę siedzi w polu.' }] },
    { plik: 'szukanie', pytania: [7, 8, 9, 10, 11, 12], svg: ['warstwy', {
      title: 'Szukaj na właściwym piętrze',
      alt: 'Koszt zapytania.',
      rows: [{ name: 'contains', desc: 'czyta każdy wiersz od deski do deski', tag: 'wolno', tone: 'no' }, { name: 'has', desc: 'całe słowo z indeksu', tag: 'szybko', tone: 'ok' }, { name: 'SPL bez index=', desc: 'wszystkie indeksy', tag: 'wolno', tone: 'no' }, { name: 'index= i sourcetype=', desc: 'na samym początku', tag: 'szybko', tone: 'ok' }],
      note: 'Czas skracaj w pierwszej kolejności.' }] },
    { plik: 'dwakql', pytania: [13, 14, 15, 63, 64, 65], svg: ['warstwy', {
      title: 'Dwa języki, jedno imię',
      alt: 'KQL i KQL.',
      rows: [{ name: 'Kusto', desc: 'Sentinel: filtr, liczenie, łączenie', tag: 'cały język', tone: 'ok' }, { name: 'Kibana', desc: 'pasek wyszukiwania', tag: 'sam filtr', tone: 'host' }, { name: 'SPL', desc: 'Splunk', tag: 'cały język', tone: 'net' }, { name: 'ES|QL', desc: 'Elastic', tag: 'cały język', tone: 'net' }],
      note: 'Zapytanie z Sentinela wklejone do Kibany nie zadziała.' }] },
    { plik: 'remis', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Kto jest piąty?',
      alt: 'Top 5 z remisem.',
      rows: [{ name: '5. ewa', desc: '7 porażek', tag: 'Elastic', tone: 'host' }, { name: '5. piotr', desc: 'też 7 porażek', tag: 'Splunk', tone: 'host' }, { name: 'n DESC, user ASC', desc: 'przy remisie alfabet', tag: 'wszędzie ewa', tone: 'ok' }],
      note: 'Oba raporty miały rację, tylko pokazały inną osobę.' }] },
    { plik: 'szacunek', pytania: [19, 20, 21, 22, 23, 24, 79, 87, 88], svg: ['warstwy', {
      title: 'Na oko, ale szybko',
      alt: 'Przybliżenia.',
      rows: [{ name: 'dcount', desc: 'HyperLogLog, ile jest różnych', tag: 'prawie', tone: 'host' }, { name: 'percentyl', desc: 'TDigest', tag: 'prawie', tone: 'host' }, { name: 'SQL w hurtowni', desc: 'liczy każdą wartość', tag: 'dokładnie', tone: 'ok' }, { name: 'test zapytania', desc: 'pozwól na małą różnicę', tag: 'tolerancja', tone: 'ok' }],
      note: 'W labie oba p95 wyszły 8606,4, bo danych było mało.' }] },
    { plik: 'noc', pytania: [25, 26, 27, 69, 83, 84], svg: ['warstwy', {
      title: '„Noc” o siódmej rano',
      alt: 'Reguła: godzina mniejsza niż 6, w UTC.',
      rows: [{ name: 'zima, 7:00', desc: '6:00 UTC', tag: 'cisza', tone: 'ok' }, { name: 'lato, 7:00', desc: '5:00 UTC', tag: 'alarm', tone: 'no' }, { name: 'po przeliczeniu', desc: 'strefa użytkownika', tag: 'dobrze cały rok', tone: 'ok' }],
      note: 'Stałe „minus jeden” zepsuje się przy zmianie czasu.' }] },
    { plik: 'kolejnosc', pytania: [28, 29, 30, 66, 67, 68], svg: ['przeplyw', {
      title: 'Nie pytaj o wynik przed liczeniem',
      alt: 'Próg n > 10.',
      steps: [{ code: 'FROM', lines: ['ip, user,', 'wynik'], tone: 'net' }, { code: 'WHERE n > 10', lines: ['n jeszcze', 'nie ma'], tone: 'no' }, { code: 'STATS', lines: ['powstaje', 'n'], tone: 'ok' }, { code: 'WHERE n > 10', lines: ['teraz', 'działa'], tone: 'ok' }],
      note: 'W SQL tę samą rolę ma HAVING.' }] },
    { plik: 'lookup', pytania: [31, 32, 33, 55, 56, 57, 70, 95, 96], svg: ['przeplyw', {
      title: 'Najpierw policz, potem doklej',
      alt: 'LOOKUP JOIN.',
      steps: [{ code: 'zdarzenia', lines: ['miliard', 'wierszy'], tone: 'no' }, { code: 'STATS', lines: ['zostaje', '10 wierszy'], tone: 'ok' }, { code: 'LOOKUP', lines: ['dokleja', 'właściciela'], tone: 'ok' }, { code: 'indeks zasoby', lines: ['index.mode:', 'lookup'], tone: 'host' }],
      note: 'Zwykły indeks LOOKUP JOIN odrzuci od razu.' }] },
    { plik: 'wstrzyk', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dane czy zapytanie?',
      alt: 'ES|QL z panelu aplikacji.',
      rows: [{ name: '„… == ” + login', desc: 'login może dopisać kolejny warunek', tag: 'wstrzyknięcie', tone: 'no' }, { name: '== ?login', desc: 'zawsze tylko wartość', tag: 'params', tone: 'ok' }],
      note: 'To samo co SQL injection, tylko w innym języku.' }] },
    { plik: 'ci', pytania: [37, 38, 39, 61, 73], svg: ['przeplyw', {
      title: 'Kolumna zmieniła nazwę',
      alt: 'Zapytanie w CI.',
      steps: [{ code: 'zapytanie', lines: ['pyta o', 'user'], tone: 'ok' }, { code: 'schemat', lines: ['teraz', 'user_name'], tone: 'no' }, { code: 'parser', lines: ['KS142:', 'nie zna user'], tone: 'ok' }, { code: 'build', lines: ['pada', 'przed SOC'], tone: 'ok' }],
      note: 'Parser zna składnię i kolumny, a wyników nie sprawdzi.' }] },
    { plik: 'dns', pytania: [40, 41, 42, 78], svg: ['warstwy', {
      title: 'Długa nazwa to za mało',
      alt: 'DNS: tunel czy CDN?',
      rows: [{ name: 'CDN', desc: 'długa, ale w kółko ta sama', tag: 'zwyczajne', tone: 'ok' }, { name: 'tunel', desc: 'losowa i za każdym razem inna', tag: 'podejrzane', tone: 'no' }],
      note: 'Połącz długość, losowość i liczbę różnych nazw.' }] },
    { plik: 'spraying', pytania: [43, 44, 45, 99, 100, 82, 93, 94], svg: ['warstwy', {
      title: 'Kogo liczysz?',
      alt: 'Dwa adresy z labu.',
      rows: [{ name: 'BY user', desc: 'każde konto ma 1 próbę', tag: 'nic nie widać', tone: 'no' }, { name: 'BY ip', desc: '198.51.100.23', tag: '10 kont', tone: 'ok' }, { name: 'BY ip, user', desc: '203.0.113.50 na koncie test', tag: '11 porażek', tone: 'ok' }],
      note: 'Próg „ponad 10 porażek” przepuszcza spraying.' }] },
    { plik: 'rzadkie', pytania: [46, 47, 48, 77, 89, 90], svg: ['warstwy', {
      title: 'Rzadkie i w złym towarzystwie',
      alt: 'Procesy z jednego hosta.',
      rows: [{ name: 'narzędzie admina', desc: 'raz na kwartał, uruchomił admin', tag: 'rzadkie', tone: 'ok' }, { name: 'sh', desc: 'uruchomił java na app-01', tag: 'rzadkie i dziwne', tone: 'no' }, { name: '30 dni historii', desc: 'czy to już było?', tag: 'sprawdź', tone: 'host' }],
      note: 'Rzadkość każe spojrzeć, a nie dzwonić.' }] },
    { plik: 'pole', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Szukasz wszędzie czy w polu?',
      alt: 'Lucene.',
      rows: [{ name: '"203.0.113.50"', desc: 'także w treści i adresach', tag: 'za dużo', tone: 'host' }, { name: 'ip:"203.0.113.50"', desc: 'tylko w polu ip', tag: 'to pytanie', tone: 'ok' }],
      note: 'W labie wyszło po 55, bo adres był w jednym polu.' }] },
    { plik: 'sigma', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Jedna reguła, dwa SIEM-y',
      alt: 'Tłumaczenie reguł.',
      steps: [{ code: 'Sigma', lines: ['jedno', 'źródło'], tone: 'ok' }, { code: 'Sentinel', lines: ['KQL', 'z automatu'], tone: 'net' }, { code: 'Splunk', lines: ['SPL', 'z automatu'], tone: 'net' }, { code: 'te same dane', lines: ['te same', 'wyniki?'], tone: 'ok' }],
      note: 'Ręcznie poprawiane kopie po miesiącu są już różne.' }] },
    { plik: 'plany', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Tanie trzymanie, płatne pytania',
      alt: 'Tabele w Sentinelu.',
      rows: [{ name: 'Analytics', desc: 'reguła pyta co 5 minut', tag: 'do wykrywania', tone: 'ok' }, { name: 'Auxiliary, data lake', desc: 'płacisz za każde pytanie', tag: 'do archiwum', tone: 'host' }],
      note: 'Dane dla reguł w archiwum szybko podniosą rachunek.' }] },
    { plik: 'atak', pytania: [74, 75, 76, 81, 91], svg: ['przeplyw', {
      title: 'Co było z tym adresem?',
      alt: '203.0.113.50 w labie.',
      steps: [{ code: '55', lines: ['zdarzeń', 'razem'], tone: 'host' }, { code: '18', lines: ['porażek', 'logowania'], tone: 'no' }, { code: '11', lines: ['porażek', 'na koncie test'], tone: 'no' }, { code: '1', lines: ['sukces', 'na koncie test'], tone: 'no' }],
      note: 'Seria porażek i sukces to pytanie nr 1 w SOC.' }] },
  ],
  '05': [
    { plik: 'log4shell', pytania: [1, 2, 3, 76, 83, 84], svg: ['przeplyw', {
      title: 'Serwer oddzwonił',
      alt: 'Log4Shell w 4 sekundy.',
      steps: [{ code: '01:05:30', lines: ['nagłówek', '${jndi:ldap…'], tone: 'no' }, { code: 'log4j', lines: ['posłuchał', 'polecenia'], tone: 'no' }, { code: '01:05:34', lines: ['łączy się', 'na port 1389'], tone: 'no' }, { code: 'zapora', lines: ['serwer nie ma', 'wyjścia w świat'], tone: 'ok' }],
      note: 'Sama próba w nagłówku jeszcze nic nie znaczy.' }] },
    { plik: 'beacon', pytania: [4, 5, 6, 70, 71, 85, 86, 92], svg: ['przeplyw', {
      title: 'Punktualny jak automat',
      alt: 'Beacon: 60 połączeń w godzinę.',
      steps: [{ code: '0:00', lines: ['puk', '175 B'], tone: 'host' }, { code: '1:00', lines: ['puk', '175 B'], tone: 'host' }, { code: '2:00', lines: ['puk', '175 B'], tone: 'host' }, { code: '59:00', lines: ['puk', '175 B'], tone: 'no' }],
      note: 'Odchyłka 1,26 s. Człowiek tak nie klika.' }] },
    { plik: 'dns', pytania: [7, 8, 9, 78, 87, 88], svg: ['warstwy', {
      title: 'Dane w nazwie',
      alt: 'DNS: 40 zapytań TXT.',
      rows: [{ name: 'apache.org', desc: 'entropia 2', tag: 'zwykła', tone: 'ok' }, { name: 'tunel, 76 znaków', desc: 'entropia 4,5, za każdym razem inna', tag: 'tunel', tone: 'no' }],
      note: 'Każde pytanie wynosi kawałek danych.' }] },
    { plik: 'koperta', pytania: [10, 11, 12, 49, 50, 51, 72, 73, 89, 90, 97], svg: ['warstwy', {
      title: 'Widać kopertę, nie list',
      alt: 'Wysyłka danych po HTTPS.',
      rows: [{ name: 'treść', desc: 'zaszyfrowana', tag: 'nie widać', tone: 'no' }, { name: 'do kogo', desc: 'cdn-aktualizacje.example', tag: 'widać', tone: 'ok' }, { name: 'ile', desc: '5,28 MB wysłane, 90 B wróciło', tag: 'widać', tone: 'ok' }, { name: 'kiedy i czym', desc: 'pora i odcisk klienta', tag: 'widać', tone: 'ok' }],
      note: 'Sklep, który nagle wysyła 5 MB, to pytanie.' }] },
    { plik: 'skan', pytania: [13, 14, 15, 74, 75], svg: ['warstwy', {
      title: 'Trzydzieści klamek',
      alt: 'Stany połączeń w Zeek.',
      rows: [{ name: 'REJ', desc: '28 portów: od razu odmowa', tag: 'zamknięte', tone: 'ok' }, { name: 'SF', desc: '2 porty odpowiedziały', tag: 'otwarte', tone: 'no' }, { name: 'S0', desc: 'cisza, zwykle zapora', tag: 'brak w labie', tone: 'net' }],
      note: 'Wiele odmów naraz od jednego adresu to skaner.' }] },
    { plik: 'pakiety', pytania: [16, 17, 18, 55, 56, 57, 94], svg: ['warstwy', {
      title: 'Kopia się nie zmieściła',
      alt: 'Gubienie pakietów.',
      rows: [{ name: 'SPAN', desc: 'ruch w obie strony na jeden port', tag: 'gubi po cichu', tone: 'no' }, { name: 'TAP', desc: 'sprzętowa kopia', tag: 'komplet', tone: 'ok' }, { name: 'liczniki strat', desc: 'capture_loss, stats', tag: 'patrz tu', tone: 'host' }],
      note: 'Dziurawe nagranie wygląda jak dziwny atak.' }] },
    { plik: 'cid', pytania: [19, 20, 21, 63, 65, 81], svg: ['przeplyw', {
      title: 'Wspólny numer rozmowy',
      alt: 'Community ID.',
      steps: [{ code: 'adresy, porty', lines: ['jedno', 'połączenie'], tone: 'net' }, { code: 'skrót', lines: ['ten sam', 'przepis'], tone: 'host' }, { code: 'Suricata', lines: ['alert z', 'numerem'], tone: 'ok' }, { code: 'Zeek', lines: ['conn.log z', 'tym numerem'], tone: 'ok' }],
      note: 'W labie dopasowano 157 ze 157 alertów.' }] },
    { plik: 'kamera', pytania: [22, 23, 24, 82], svg: ['warstwy', {
      title: 'Kamera przy bramie',
      alt: 'Co widzi sensor?',
      rows: [{ name: 'internet i serwer', desc: 'mija sensor na brzegu', tag: 'widać', tone: 'ok' }, { name: 'serwer i serwer', desc: 'rozmowa w środku sieci', tag: 'nie widać', tone: 'no' }, { name: 'sensor przy serwerach', desc: 'drugi punkt podsłuchu', tag: 'widać', tone: 'ok' }],
      note: 'Więcej reguł nie pomoże, gdy ruch nie mija kamery.' }] },
    { plik: 'halas', pytania: [28, 29, 30, 61, 62, 91], svg: ['warstwy', {
      title: 'Kto robi hałas?',
      alt: '157 alertów z labu.',
      rows: [{ name: 'ET Open', desc: 'gotowy zestaw', tag: '138', tone: 'host' }, { name: 'STREAM', desc: 'kłopoty z kolejnością pakietów', tag: '12', tone: 'net' }, { name: 'własne', desc: 'każda dokładnie raz', tag: '7', tone: 'ok' }],
      note: 'Zbędne wyłącz, głośne ogranicz, ważne podnieś.' }] },
    { plik: 'ioc', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Nazwa czy zachowanie?',
      alt: 'Reguła na tunel DNS.',
      rows: [{ name: 'zła-domena.example', desc: 'nowa kosztuje parę złotych', tag: 'znika jutro', tone: 'no' }, { name: 'długie, losowe nazwy', desc: 'bez nich tunel nie działa', tag: 'zostaje', tone: 'ok' }],
      note: 'Pisz regułę na to, co trudno zmienić.' }] },
    { plik: 'koparka', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Sklep pobiera program?',
      alt: 'Od pobrania do reakcji.',
      steps: [{ code: 'java', lines: ['pobiera', 'plik ELF'], tone: 'no' }, { code: 'http.log', lines: ['skąd?', 'adres'], tone: 'ok' }, { code: 'files.log', lines: ['co?', 'skrót pliku'], tone: 'ok' }, { code: 'inne hosty', lines: ['czy też?', 'sprawdź'], tone: 'host' }],
      note: 'Aplikacja nie dociąga sobie kodu z internetu.' }] },
    { plik: 'klucz', pytania: [40, 41, 42, 69, 96], svg: ['warstwy', {
      title: 'Pusto nie znaczy czysto',
      alt: 'Cortex z wygasłym kluczem.',
      rows: [{ name: 'przed', desc: 'brak wyników, wygląda na czysty', tag: 'fałszywy spokój', tone: 'no' }, { name: 'test co dzień', desc: 'pytaj o adres, który jest zły', tag: 'musi trafić', tone: 'ok' }],
      note: 'Brak odpowiedzi na znany zły adres to alarm.' }] },
    { plik: 'proba', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Sprawdź, czy zadzwoni',
      alt: 'Pokrycie wykrywania.',
      steps: [{ code: 'pcap', lines: ['nagrany', 'atak'], tone: 'host' }, { code: 'sensor', lines: ['te same', 'reguły'], tone: 'net' }, { code: 'wynik', lines: ['zadzwoniło?', 'porównaj'], tone: 'ok' }, { code: 'zmiana', lines: ['powtórz', 'test'], tone: 'ok' }],
      note: '„Mamy sensor” to nie to samo co „zobaczymy atak”.' }] },
    { plik: 'czas', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Skutek przed przyczyną',
      alt: 'Rozjazd zegarów.',
      rows: [{ name: 'sieć', desc: '12:00 żądanie', tag: 'dobry zegar', tone: 'ok' }, { name: 'aplikacja', desc: '12:04 to samo żądanie', tag: '4 min do przodu', tone: 'no' }, { name: 'NTP wszędzie', desc: 'jeden wzorzec czasu', tag: 'zgodne', tone: 'ok' }],
      note: 'Porównuj jedno i to samo połączenie.' }] },
    { plik: 'watki', pytania: [52, 53, 54, 64, 95, 68], svg: ['przeplyw', {
      title: '157 alertów, 1 sprawa',
      alt: 'Łączenie alertów.',
      steps: [{ code: '157', lines: ['alertów', 'z sensora'], tone: 'no' }, { code: '4', lines: ['wątki', 'pary hostów'], tone: 'host' }, { code: '1', lines: ['sprawa', 'w TheHive'], tone: 'ok' }, { code: 'dowody', lines: ['adresy, pliki', 'w jednym miejscu'], tone: 'ok' }],
      note: 'Trzy osobne sprawy to trzy razy po jednej trzeciej.' }] },
    { plik: 'reguly', pytania: [58, 59, 60, 77, 80], svg: ['warstwy', {
      title: 'Drugi plik leży obok',
      alt: 'suricata -S et.rules.',
      rows: [{ name: '-S', desc: 'tylko ten jeden plik', tag: 'bez Twoich 7', tone: 'no' }, { name: '-s', desc: 'dokłada do tych z konfiguracji', tag: 'razem', tone: 'ok' }, { name: 'złączony plik', desc: 'lab: cat obu do jednego', tag: 'razem', tone: 'ok' }],
      note: 'Suricata przy starcie pisze, ile reguł wczytała.' }] },
    { plik: 'rola', pytania: [66, 67, 79, 98], svg: ['warstwy', {
      title: 'Kto co robi?',
      alt: 'Skład Security Onion.',
      rows: [{ name: 'Suricata', desc: 'ocenia ruch regułami', tag: 'alert', tone: 'no' }, { name: 'Zeek', desc: 'zapisuje wszystko, nie ocenia', tag: 'dziennik', tone: 'net' }, { name: 'Strelka', desc: 'rozbiera pliki, YARA', tag: 'pliki', tone: 'host' }, { name: 'TheHive', desc: 'prowadzi sprawy', tag: 'ludzie', tone: 'ok' }],
      note: 'Alert mówi „coś jest nie tak”, a dziennik „co dokładnie”.' }] },
    { plik: 'dysk', pytania: [37, 38, 39, 99, 100], svg: ['warstwy', {
      title: 'Ile waży dzień?',
      alt: 'Łącze ze średnio 60 Mb/s.',
      rows: [{ name: 'pełne nagranie', desc: '60 Mb/s : 8 x 86 400 s', tag: '648 GB', tone: 'no' }, { name: 'logi Zeek', desc: 'same opisy połączeń', tag: 'ułamek', tone: 'ok' }],
      note: 'Nagranie zawiera też cudze hasła, więc trzymaj krótko.' }] },
  ],
  '06': [
    { plik: 'glos', pytania: [1, 2, 3, 83, 84, 98], svg: ['warstwy', {
      title: 'Wizytówka i głos',
      alt: 'User-Agent kontra JA4.',
      rows: [{ name: 'User-Agent', desc: 'wpisuje się ręcznie', tag: 'Chrome 143', tone: 'no' }, { name: 'JA4', desc: 'pochodzi z biblioteki TLS', tag: 'Python', tone: 'ok' }, { name: 'ALPN 00', desc: 'Chrome zawsze podaje h2', tag: 'nie pasuje', tone: 'ok' }],
      note: 'Sam User-Agent niczego nie dowodzi.' }] },
    { plik: 'wsrodku', pytania: [4, 5, 6, 80, 81, 97], svg: ['warstwy', {
      title: 'Jedna rozmowa, jedenaście prób',
      alt: 'Ten sam przepływ z dwóch stron.',
      rows: [{ name: 'sieć', desc: '1 połączenie TLS, 89 pakietów', tag: 'spokojnie', tone: 'host' }, { name: 'aplikacja', desc: '10 x 401, potem 200, konto ola', tag: 'włamanie', tone: 'no' }],
      note: 'Limit połączeń na zaporze tego nie zauważy.' }] },
    { plik: 'ilosc', pytania: [7, 8, 9, 65, 66, 89, 90], svg: ['warstwy', {
      title: 'Zwykle 3,5 KB',
      alt: 'Bajty wysłane do klienta.',
      rows: [{ name: 'mediana', desc: 'zwykła odpowiedź', tag: '3 579 B', tone: 'ok' }, { name: 'eksport', desc: 'ta sama usługa, 18:58:06', tag: '2 242 107 B', tone: 'no' }],
      note: '626,5 razy więcej, i to zaraz po serii złych haseł.' }] },
    { plik: 'suma', pytania: [10, 11, 12, 63, 64, 91, 92], svg: ['przeplyw', {
      title: 'Podsłuch przed pieczątką',
      alt: 'Checksum offload.',
      steps: [{ code: 'aplikacja', lines: ['wysyła', 'dane'], tone: 'net' }, { code: 'tcpdump', lines: ['suma jeszcze', 'niepoliczona'], tone: 'no' }, { code: 'karta', lines: ['dolicza', 'sumę'], tone: 'ok' }, { code: 'odbiorca', lines: ['suma', 'dobra'], tone: 'ok' }],
      note: 'Stąd 798 alertów, a sieć była zdrowa.' }] },
    { plik: 'bufor', pytania: [13, 14, 15, 77], svg: ['warstwy', {
      title: 'Nagrywarka nie nadążyła',
      alt: 'Ten sam eksport, dwa nagrania.',
      rows: [{ name: 'domyślny bufor', desc: 'brakuje kawałka', tag: '1,98 MB', tone: 'no' }, { name: '-B 32768', desc: '0 zgubionych pakietów', tag: '2,24 MB', tone: 'ok' }],
      note: 'tcpdump na końcu pisze, ile zgubił.' }] },
    { plik: 'klucz', pytania: [16, 17, 18, 61, 70, 71, 72, 82, 87, 88, 96, 100], svg: ['przeplyw', {
      title: 'Jeden numer dla obu stron',
      alt: 'Community ID.',
      steps: [{ code: 'log aplikacji', lines: ['adres i port', 'klienta'], tone: 'ok' }, { code: 'SHA-1', lines: ['mniejszy adres', 'idzie pierwszy'], tone: 'host' }, { code: '1:eoHq…', lines: ['wspólny', 'numer'], tone: 'ok' }, { code: 'Suricata', lines: ['ten sam', 'przepływ'], tone: 'ok' }],
      note: 'Bez portu klienta numeru nie policzysz.' }] },
    { plik: 'balancer', pytania: [19, 20, 21, 95], svg: ['przeplyw', {
      title: 'To dwie rozmowy',
      alt: 'Ruch przez load balancer.',
      steps: [{ code: 'klient', lines: ['203.0.113.9', 'port 40452'], tone: 'net' }, { code: 'balancer', lines: ['kończy', 'rozmowę 1'], tone: 'host' }, { code: 'balancer', lines: ['zaczyna', 'rozmowę 2'], tone: 'host' }, { code: 'aplikacja', lines: ['widzi', '10.0.0.5'], tone: 'no' }],
      note: 'Pierwszą rozmowę zna tylko balancer.' }] },
    { plik: 'bilet', pytania: [22, 23, 24, 67, 85, 86], svg: ['warstwy', {
      title: '„Już się znamy”',
      alt: 'Usługa Java, dwa połączenia.',
      rows: [{ name: 'pierwsze', desc: 't13d3112…', tag: '12 rozszerzeń', tone: 'ok' }, { name: 'wznowione', desc: 't13d3113…, dochodzi bilet', tag: '13 rozszerzeń', tone: 'host' }],
      note: 'Zapisz oba odciski, bo to ta sama usługa.' }] },
    { plik: 'karty', pytania: [25, 26, 27, 68, 69, 74, 75], svg: ['warstwy', {
      title: 'Kto tasuje karty',
      alt: 'Chrome i kolejność rozszerzeń.',
      rows: [{ name: 'JA3', desc: 'liczy w kolejności przyjścia', tag: 'co chwilę inny', tone: 'no' }, { name: 'JA4', desc: 'najpierw układa po kolei', tag: 'stały', tone: 'ok' }],
      note: 't13d = TCP, TLS 1.3, nazwa domeny.' }] },
    { plik: 'koperta', pytania: [28, 29, 30, 40, 41, 42, 76], svg: ['warstwy', {
      title: 'Co widać przez kopertę?',
      alt: 'Ruch HTTPS.',
      rows: [{ name: 'w sieci', desc: 'nazwa serwera, JA4, wielkość', tag: 'widać', tone: 'ok' }, { name: 'w sieci', desc: 'ścieżka, User-Agent, hasło', tag: 'nie widać', tone: 'no' }, { name: 'w aplikacji', desc: 'ścieżka, User-Agent, konto', tag: 'widać', tone: 'ok' }],
      note: 'Reguła IDS na treść HTTPS milczy i nie zgłasza błędu.' }] },
    { plik: 'godzina', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Równa godzina',
      alt: 'Jedno zdarzenie, dwa zapisy.',
      rows: [{ name: 'alert IDS', desc: '18:58:06 UTC', tag: '+0', tone: 'ok' }, { name: 'log aplikacji', desc: '19:58:06 czasu z zegara', tag: '+1 h', tone: 'no' }],
      note: 'Rozjechany zegar rzadko myli się o równą godzinę.' }] },
    { plik: 'retencja', pytania: [34, 35, 36, 73, 93, 94], svg: ['warstwy', {
      title: 'Małe długo, duże krótko',
      alt: 'Łącze 1 Gb/s zajęte w 15%.',
      rows: [{ name: 'pcap, 7 dni', desc: 'treść, jeśli bez szyfrowania', tag: '11,3 TB', tone: 'no' }, { name: 'przepływy, 90 dni', desc: 'kto, kiedy, ile', tag: '1,1 TB', tone: 'ok' }],
      note: 'Włamanie wykryte po 2 tygodniach zobaczysz tylko w przepływach.' }] },
    { plik: 'hasla', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Hasła w nagraniu',
      alt: 'Pcap z ruchu wewnętrznego.',
      rows: [{ name: 'HTTP', desc: 'hasło zapisane wprost', tag: 'wyciek', tone: 'no' }, { name: 'HTTPS', desc: 'same zaszyfrowane bajty', tag: 'bezpieczniej', tone: 'ok' }],
      note: 'Dostęp do nagrań to dostęp do haseł.' }] },
    { plik: 'paczka', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Paczka i kawałki',
      alt: 'GSO/TSO.',
      steps: [{ code: 'system', lines: ['1 paczka', '64 KB'], tone: 'net' }, { code: 'tcpdump', lines: ['liczy', '1'], tone: 'host' }, { code: 'karta', lines: ['tnie na', 'ok. 45'], tone: 'ok' }, { code: 'przełącznik', lines: ['liczy', '45'], tone: 'host' }],
      note: 'Bajty się zgadzają, więc nic nie zginęło.' }] },
    { plik: 'ech', pytania: [46, 47, 48, 79], svg: ['warstwy', {
      title: 'Zniknęła nazwa serwera',
      alt: 'Encrypted Client Hello.',
      rows: [{ name: 'nazwa serwera', desc: 'zaszyfrowana', tag: 'nie widać', tone: 'no' }, { name: 'adres IP', desc: 'musi zostać jawny', tag: 'widać', tone: 'ok' }, { name: 'komputer', desc: 'agent zna nazwę wcześniej', tag: 'widać', tone: 'ok' }],
      note: 'Gdy sieć milknie, pytaj komputer.' }] },
    { plik: 'nowy', pytania: [49, 50, 51, 52, 53, 54], svg: ['warstwy', {
      title: 'Nieznany głos na zapleczu',
      alt: 'JA4 na API wewnętrznym.',
      rows: [{ name: 'curl', desc: 'monitoring', tag: 'na liście', tone: 'ok' }, { name: 'Java, 2 odciski', desc: 'zamówienia', tag: 'na liście', tone: 'ok' }, { name: 't13d1711…', desc: 'nikt go nie zna', tag: 'sprawdź', tone: 'no' }],
      note: 'To odcisk biblioteki, a nie osoby.' }] },
    { plik: 'probka', pytania: [55, 56, 57, 78], svg: ['warstwy', {
      title: 'Co tysięczny pakiet',
      alt: 'NetFlow 1:1000.',
      rows: [{ name: 'pobieranie filmu', desc: 'milion pakietów', tag: 'widać', tone: 'ok' }, { name: 'beacon', desc: '12 pakietów', tag: 'prawie nigdy', tone: 'no' }],
      note: 'Próbki wystarczą do rachunków, a nie do śledztwa.' }] },
    { plik: 'pivot', pytania: [58, 59, 60, 62, 99], svg: ['przeplyw', {
      title: 'Od pukania do odpowiedzi',
      alt: 'Cztery kroki po alercie.',
      steps: [{ code: 'alert', lines: ['/etc/passwd', '18:57:58'], tone: 'no' }, { code: 'przepływ', lines: ['508 B, czyli', 'odmowa'], tone: 'ok' }, { code: 'adres', lines: ['co jeszcze', 'robił?'], tone: 'host' }, { code: 'aplikacja', lines: ['401 x 10,', 'eksport'], tone: 'no' }],
      note: 'Sam alert nie powie, czy drzwi się otworzyły.' }] },
  ],
  '07': [
    { plik: 'kucharz', pytania: [1, 2, 3, 63, 71, 83], svg: ['przeplyw', {
      title: 'Kucharz otwiera sejf',
      alt: 'Java uruchamia powłokę.',
      steps: [{ code: 'żądanie', lines: ['do', 'aplikacji'], tone: 'net' }, { code: 'java', lines: ['działa jak', 'zawsze'], tone: 'ok' }, { code: 'sh', lines: ['tego nigdy', 'nie robi'], tone: 'no' }, { code: 'alert', lines: ['w 10 ms', 'CRITICAL'], tone: 'ok' }],
      note: 'Sprawdź, kto kogo uruchomił i z jaką komendą.' }] },
    { plik: 'kroki', pytania: [4, 5, 6, 10, 11, 12, 61, 72, 73, 84], svg: ['przeplyw', {
      title: 'Co robi po wejściu?',
      alt: 'Kolejne kroki z labu.',
      steps: [{ code: 'shadow', lines: ['skróty', 'haseł'], tone: 'no' }, { code: 'passwd', lines: ['własne', 'konto'], tone: 'no' }, { code: 'id_rsa', lines: ['klucz do', 'następnych'], tone: 'no' }, { code: 'czyści log', lines: ['zaciera', 'ślady'], tone: 'no' }],
      note: '12 alertów i 8 technik MITRE w osiem sekund.' }] },
    { plik: 'zapis', pytania: [7, 8, 9, 93, 94], svg: ['warstwy', {
      title: 'Zauważyć czy uniemożliwić?',
      alt: 'Zapis w /etc/passwd.',
      rows: [{ name: 'reguła Falco', desc: 'konto powstało, jest alert', tag: 'wiesz o tym', tone: 'host' }, { name: 'nie-root, dysk ro', desc: 'odmowa zapisu', tag: 'nie powstało', tone: 'ok' }, { name: 'distroless', desc: 'nie ma sh, wget ani nc', tag: 'nie ma czym', tone: 'ok' }],
      note: 'Najlepszy alert to ten, który nie jest potrzebny.' }] },
    { plik: 'tmp', pytania: [13, 14, 15, 37, 38, 39, 70], svg: ['warstwy', {
      title: 'Zmieniona plakietka',
      alt: 'Koparka udaje javę.',
      rows: [{ name: 'nazwa procesu', desc: 'xmrig zmieniony na java', tag: 'oszukana', tone: 'no' }, { name: 'ścieżka', desc: 'start z /tmp', tag: 'zdradza', tone: 'ok' }, { name: 'skrót pliku', desc: 'ten sam co w bazach', tag: 'zdradza', tone: 'ok' }],
      note: 'Nazwę podmienia się w sekundę, zachowania nie.' }] },
    { plik: 'zwrotna', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Kto do kogo dzwoni?',
      alt: 'Reverse shell.',
      steps: [{ code: 'nc -e /bin/sh', lines: ['serwer', 'dzwoni sam'], tone: 'no' }, { code: 'zapora', lines: ['wejście', 'zamknięte'], tone: 'host' }, { code: 'wyjście', lines: ['otwarte', 'na świat'], tone: 'no' }, { code: '10.26.7.77', lines: ['dostaje', 'klawiaturę'], tone: 'no' }],
      note: 'Zamknij wyjście, a nie tylko wejście.' }] },
    { plik: 'falszywy', pytania: [19, 20, 21, 62, 85, 86, 99], svg: ['warstwy', {
      title: 'Java sprząta po sobie',
      alt: 'Clear Log Activities.',
      rows: [{ name: 'java, start', desc: 'czyści własny log', tag: 'wyjątek', tone: 'ok' }, { name: 'sh, krok 8', desc: 'czyści ten sam log', tag: 'nadal alarm', tone: 'no' }, { name: 'log na stdout', desc: 'nie ma czego czyścić', tag: 'brak alarmu', tone: 'ok' }],
      note: 'Wyjątek obejmuje jeden proces, kontener i plik.' }] },
    { plik: 'pierwsza', pytania: [22, 23, 24, 68, 80, 89, 90, 100], svg: ['warstwy', {
      title: 'Pierwsza bierze wszystko',
      alt: 'Start /tmp/xmrig.',
      rows: [{ name: 'first', desc: 'domyślna: Drop and execute', tag: '1 alert', tone: 'host' }, { name: 'first', desc: 'dwie Twoje reguły', tag: 'cisza', tone: 'no' }, { name: 'all', desc: 'domyślna i obie Twoje', tag: '3 alerty', tone: 'ok' }],
      note: 'Reguła była dobra, tylko druga w kolejce.' }] },
    { plik: 'kelner', pytania: [25, 26, 27, 66, 67, 91, 92], svg: ['warstwy', {
      title: 'Srebra na tacy',
      alt: 'Wyciek 640 KB na port bazy.',
      rows: [{ name: 'nowy proces?', desc: 'nie, ta sama java', tag: 'cisza', tone: 'no' }, { name: 'nowe połączenie?', desc: 'nie, ten sam adres i port', tag: 'cisza', tone: 'no' }, { name: 'ile bajtów?', desc: 'sieć i log aplikacji', tag: '640 KB', tone: 'ok' }],
      note: 'EDR pilnuje zachowań, a nie ilości danych.' }] },
    { plik: 'automat', pytania: [28, 29, 30, 64, 65, 87, 88], svg: ['przeplyw', {
      title: 'Pół sekundy na zamknięcie',
      alt: 'Automatyczna izolacja.',
      steps: [{ code: 'alert', lines: ['JVM', 'i powłoka'], tone: 'no' }, { code: '558 ms', lines: ['sieć', 'odcięta'], tone: 'ok' }, { code: 'pobranie', lines: ['nie', 'udało się'], tone: 'ok' }, { code: 'dowody', lines: ['zapisz przed', 'zabiciem'], tone: 'host' }],
      note: 'Tak samo szybko odetnie też zdrowy serwis.' }] },
    { plik: 'cisza', pytania: [31, 32, 33, 46, 47, 48, 78, 98], svg: ['warstwy', {
      title: 'Spokój czy głuchota?',
      alt: 'Agent bez wiadomości.',
      rows: [{ name: 'agent żyje, 0 alertów', desc: 'nic się nie dzieje', tag: 'spokój', tone: 'ok' }, { name: 'agent milczy', desc: 'ktoś go wyłączył', tag: 'alarm', tone: 'no' }],
      note: 'Na ekranie wyglądają tak samo, więc pilnuj ciszy.' }] },
    { plik: 'trzecia', pytania: [34, 35, 36, 74], svg: ['warstwy', {
      title: 'Kto wszedł o trzeciej?',
      alt: 'docker exec -t.',
      rows: [{ name: 'w kontenerze', desc: 'widać tylko powłokę', tag: 'nie wiadomo', tone: 'no' }, { name: 'dziennik API', desc: 'konto i adres', tag: 'wiadomo', tone: 'ok' }, { name: 'bastion i zgłoszenie', desc: 'jest też powód', tag: 'jasne', tone: 'ok' }],
      note: 'Ten sam alert może być pracą albo włamaniem.' }] },
    { plik: 'pokrycie', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Biurka strzeżone, sejf sam',
      alt: 'Gdzie jest agent?',
      rows: [{ name: '200 laptopów', desc: '200 agentów', tag: 'widać', tone: 'ok' }, { name: '40 serwerów Linux', desc: '0 agentów', tag: 'ciemno', tone: 'no' }],
      note: 'Porównaj listę maszyn z listą agentów.' }] },
    { plik: 'wpamieci', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Zły kod mieszka w Javie',
      alt: 'Webshell jako servlet.',
      rows: [{ name: 'EDR', desc: 'proces java, nic nowego', tag: 'cisza', tone: 'no' }, { name: 'RASP', desc: 'patrzy od środka', tag: 'widzi', tone: 'ok' }, { name: 'porównanie WAR', desc: 'plik inny niż wdrożony', tag: 'widzi', tone: 'ok' }],
      note: 'Brak nowych procesów nie znaczy brak ataku.' }] },
    { plik: 'droga', pytania: [49, 50, 51, 96], svg: ['przeplyw', {
      title: 'Czujka w pustym domu',
      alt: 'Droga alertu.',
      steps: [{ code: 'Falco', lines: ['wykrył', 'atak'], tone: 'ok' }, { code: 'Falcosidekick', lines: ['niesie', 'dalej'], tone: 'ok' }, { code: 'SIEM', lines: ['kolejka', 'SOC'], tone: 'ok' }, { code: 'człowiek', lines: ['czyta', 'i działa'], tone: 'ok' }],
      note: 'Bez drugiego kroku alert zostaje w logu kontenera.' }] },
    { plik: 'jadro', pytania: [52, 53, 54, 69, 79], svg: ['warstwy', {
      title: 'Mapa jądra',
      alt: 'Czym Falco patrzy?',
      rows: [{ name: 'modern_ebpf', desc: 'potrzebuje BTF w jądrze', tag: 'nowe jądra', tone: 'ok' }, { name: 'kmod', desc: 'moduł pod daną wersję', tag: 'starsze jądra', tone: 'host' }, { name: 'stara sonda ebpf', desc: 'usunięta w Falco 0.44', tag: 'już nie ma', tone: 'no' }],
      note: 'Sprawdź, czy istnieje /sys/kernel/btf/vmlinux.' }] },
    { plik: 'exec', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Sami zagłuszyliście sygnał',
      alt: 'Runtime.exec w aplikacji.',
      rows: [{ name: 'exec("sh", "-c", …)', desc: 'powłoka co dzień', tag: 'sygnał na nic', tone: 'no' }, { name: 'biblioteka Javy', desc: 'bez nowego procesu', tag: 'cisza', tone: 'ok' }, { name: 'exec(program)', desc: 'jeden, ze stałej listy', tag: 'łatwy wyjątek', tone: 'ok' }],
      note: 'Potem każda powłoka znów znaczy kłopot.' }] },
    { plik: 'historia', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Skasowany początek',
      alt: 'Wykrycie po 21 dniach.',
      rows: [{ name: 'historia 7 dni', desc: 'początek już skasowany', tag: 'nie wiadomo', tone: 'no' }, { name: 'historia 90 dni', desc: 'widać pierwsze wejście', tag: 'wiadomo', tone: 'ok' }],
      note: 'Trzymaj dłużej, niż zwykle zajmuje Wam wykrycie.' }] },
    { plik: 'ktoco', pytania: [75, 76, 77, 81, 82, 95, 97], svg: ['warstwy', {
      title: 'Kto co robi?',
      alt: 'Narzędzia.',
      rows: [{ name: 'Falco', desc: 'widzi i daje znać', tag: 'Linux', tone: 'ok' }, { name: 'Tetragon', desc: 'może zabić proces w jądrze', tag: 'Linux', tone: 'ok' }, { name: 'osquery', desc: 'odpowiada na SELECT', tag: 'stan hosta', tone: 'net' }, { name: 'AMSI', desc: 'pokazuje rozkodowany skrypt', tag: 'Windows', tone: 'net' }],
      note: 'XDR łączy to jeszcze z siecią, pocztą i kontami.' }] },
  ],
  '08': [
    { plik: 'walizka', pytania: [1, 2, 3, 78, 68], svg: ['warstwy', {
      title: 'Walizka przed odejściem',
      alt: 'Pobrania osoby spr03.',
      rows: [{ name: 'zwykły dzień', desc: 'ponad 40 dokumentów', tag: '48', tone: 'ok' }, { name: '24 listopada', desc: 'dwa dni przed odejściem', tag: '516', tone: 'no' }, { name: '25 listopada', desc: 'jeszcze raz', tag: '480', tone: 'no' }],
      note: 'Migracja IT miała 480, więc sama liczba nie rozstrzyga.' }] },
    { plik: 'sobota', pytania: [4, 5, 6, 88], svg: ['warstwy', {
      title: 'Prezes o trzeciej w nocy',
      alt: 'zar05: 90 pobrań, 120 punktów.',
      rows: [{ name: '90 pobrań', desc: 'dla kogoś innego to zwykły dzień', tag: '40 + 20', tone: 'host' }, { name: 'nowy kraj', desc: 'Holandia pierwszy raz', tag: '+30', tone: 'no' }, { name: 'noc i weekend', desc: 'sobota, 3:00', tag: '+15 +15', tone: 'no' }],
      note: 'Każdy znak osobno jest słaby, razem to alarm.' }] },
    { plik: 'lyzeczka', pytania: [7, 8, 9, 65, 66, 85, 86], svg: ['przeplyw', {
      title: 'Po łyżeczce',
      alt: 'ksi02 dzień po dniu.',
      steps: [{ code: '53', lines: ['bez', 'alarmu'], tone: 'ok' }, { code: '67', lines: ['trochę', 'więcej'], tone: 'host' }, { code: '85', lines: ['znowu', 'więcej'], tone: 'host' }, { code: '107, 136', lines: ['suma', '280 pkt'], tone: 'no' }],
      note: 'Patrz na kierunek, a nie na jeden dzień.' }] },
    { plik: 'czeka', pytania: [10, 11, 12, 67, 81, 87], svg: ['warstwy', {
      title: 'Jeden znak to za mało',
      alt: 'spr10: nowy kraj w nocy.',
      rows: [{ name: 'nowy kraj', desc: '30 punktów', tag: '30', tone: 'host' }, { name: 'noc', desc: '15 punktów', tag: '45', tone: 'host' }, { name: 'próg', desc: 'brakuje pięciu', tag: '50', tone: 'ok' }],
      note: 'Czekaj na drugi sygnał, na przykład z logowania.' }] },
    { plik: 'migracja', pytania: [13, 14, 15, 80], svg: ['warstwy', {
      title: 'Przeprowadzka, nie kradzież',
      alt: 'it04: 480 pobrań.',
      rows: [{ name: 'sam licznik', desc: 'dużo więcej niż zwykle', tag: 'alarm', tone: 'no' }, { name: 'kalendarz zmian', desc: 'zgłoszona migracja', tag: '-50', tone: 'ok' }],
      note: 'Nie wyłączaj konta z obserwacji, tylko odejmij punkty.' }] },
    { plik: 'sezon', pytania: [16, 17, 18, 89, 90], svg: ['warstwy', {
      title: 'Co miesiąc to samo',
      alt: 'Księgowość na koniec miesiąca.',
      rows: [{ name: 'koniec a środek', desc: 'trzy razy więcej', tag: 'alarm co miesiąc', tone: 'no' }, { name: 'koniec a koniec', desc: 'tyle co zwykle', tag: 'cisza', tone: 'ok' }],
      note: 'Jeden koniec miesiąca w historii to za mało na normę.' }] },
    { plik: 'wspolna', pytania: [19, 20, 21, 61, 79, 83], svg: ['warstwy', {
      title: 'Jedna średnia dla wszystkich',
      alt: 'z-score globalny.',
      rows: [{ name: 'informatyk', desc: 'z natury pobiera dużo', tag: 'fałszywy alarm', tone: 'no' }, { name: 'księgowa', desc: 'kradnie 60 przy normie 15', tag: 'nic nie widać', tone: 'no' }, { name: 'własna norma', desc: 'każdy porównany ze sobą', tag: 'działa', tone: 'ok' }],
      note: '13 z 16 alarmów było fałszywych.' }] },
    { plik: 'male', pytania: [22, 23, 24, 82], svg: ['warstwy', {
      title: 'Z dwóch na dziewięć',
      alt: 'Małe liczby, wielki wynik.',
      rows: [{ name: '2 na 9', desc: 'z = 5, a to 7 dokumentów', tag: 'za mała różnica', tone: 'ok' }, { name: '40 na 516', desc: '476 dokumentów więcej', tag: 'alarm', tone: 'no' }],
      note: 'Dodaj warunek: i co najmniej 10 więcej.' }] },
    { plik: 'zatruty', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'System nauczył się złodzieja',
      alt: 'Zatruta norma.',
      steps: [{ code: 'sierpień', lines: ['norma', '40'], tone: 'ok' }, { code: 'wrzesień', lines: ['kradnie', 'norma 60'], tone: 'no' }, { code: 'listopad', lines: ['kradnie', 'norma 100'], tone: 'no' }, { code: 'koledzy', lines: ['nadal', '40'], tone: 'ok' }],
      note: 'Porównaj z grupą i z czasem sprzed włamania.' }] },
    { plik: 'los', pytania: [28, 29, 30, 71], svg: ['warstwy', {
      title: 'Dziwne przez przypadek',
      alt: '40 osób x 14 dni.',
      rows: [{ name: '560 porównań', desc: '1% pomyłek', tag: '5-6 alarmów', tone: 'no' }, { name: 'prawdziwe włamania', desc: 'może nie być żadnego', tag: '0', tone: 'ok' }],
      note: 'Zbieraj punkty zamiast dzwonić przy każdym odchyleniu.' }] },
    { plik: 'grupa', pytania: [31, 32, 33, 74], svg: ['warstwy', {
      title: 'Kto z kim się równa?',
      alt: 'Grupa rówieśnicza.',
      rows: [{ name: 'wszyscy handlowcy', desc: 'biuro i teren razem', tag: 'nie pasuje', tone: 'no' }, { name: 'terenowi', desc: 'podobna praca', tag: 'pasuje', tone: 'ok' }],
      note: 'Dziel według tego, co ludzie robią.' }] },
    { plik: 'nowy', pytania: [34, 35, 36, 52, 53, 54], svg: ['warstwy', {
      title: 'Jest od poniedziałku',
      alt: 'Skąd wziąć normę?',
      rows: [{ name: '10 dni historii', desc: 'p99 to po prostu rekord', tag: 'za mało', tone: 'no' }, { name: 'norma zespołu', desc: 'pożyczona na start', tag: 'dobra', tone: 'ok' }, { name: 'własna norma', desc: 'po kilku tygodniach', tag: 'najlepsza', tone: 'ok' }],
      note: 'Najpierw sprawdź, ile masz dni.' }] },
    { plik: 'licznik', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Dwa takie same wpisy',
      alt: 'Eksport klientów.',
      rows: [{ name: '„eksport wykonany”', desc: '10 klientów', tag: 'taki sam', tone: 'no' }, { name: '„eksport wykonany”', desc: '10 000 klientów', tag: 'taki sam', tone: 'no' }, { name: 'record.count', desc: '10 albo 10 000', tag: 'widać', tone: 'ok' }],
      note: 'Żaden wzór nie znajdzie tego, czego nie zapisano.' }] },
    { plik: 'ocena', pytania: [40, 41, 42, 62, 64, 84, 97, 98], svg: ['warstwy', {
      title: 'Ile razy miał rację?',
      alt: 'Cztery metody z labu.',
      rows: [{ name: 'próg stały', desc: '3 alarmy, 1 z 4 włamań', tag: 'czułość 0,17', tone: 'no' }, { name: 'z-score globalny', desc: '16 alarmów, 3 trafne', tag: 'precyzja 0,19', tone: 'no' }, { name: 'sezonowy MAD', desc: '15 alarmów, 9 trafnych', tag: 'czułość 0,75', tone: 'ok' }, { name: 'scoring', desc: '6 alarmów, 5 trafnych', tag: 'precyzja 0,83', tone: 'ok' }],
      note: 'Patrz na obie liczby naraz.' }] },
    { plik: 'ludzie', pytania: [43, 44, 45, 93, 94], svg: ['warstwy', {
      title: 'Patrzenie ludziom na ręce',
      alt: 'Co trzeba, zanim włączysz?',
      rows: [{ name: 'powiedz pracownikom', desc: 'cel i zakres', tag: 'przed startem', tone: 'ok' }, { name: 'DPIA', desc: 'czy potrzebne i jak zmniejszyć szkodę', tag: 'przed startem', tone: 'ok' }, { name: 'zbieraj ilości', desc: 'a nie treść', tag: 'zawsze', tone: 'ok' }, { name: 'decyduje człowiek', desc: 'system się myli', tag: 'zawsze', tone: 'ok' }],
      note: 'Dobre intencje nie wystarczą.' }] },
    { plik: 'robot', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Robot usiadł przy biurku',
      alt: 'Konto serwisowe.',
      rows: [{ name: 'logon typu service', desc: 'z serwera aplikacji', tag: 'zwykłe', tone: 'ok' }, { name: 'interaktywne', desc: 'z czyjegoś laptopa', tag: 'alarm', tone: 'no' }],
      note: 'Tu wystarczy zwykła reguła, bez statystyki.' }] },
    { plik: 'kontekst', pytania: [49, 50, 51, 55, 56, 57, 58, 59, 60], svg: ['warstwy', {
      title: 'Dla kogo to dziwne?',
      alt: 'Ten sam znak, inna osoba.',
      rows: [{ name: 'noc, dyżurny', desc: 'jego zwykła zmiana', tag: 'mało punktów', tone: 'ok' }, { name: 'noc, księgowa', desc: 'nigdy tak nie robi', tag: 'dużo punktów', tone: 'no' }, { name: 'rzadki program, admin', desc: 'jego narzędzie', tag: 'zapytaj', tone: 'ok' }, { name: 'system BI', desc: 'pobiera dużo, bo po to jest', tag: 'wyjątek', tone: 'ok' }],
      note: 'Wyjątek musi mieć nazwisko i datę przeglądu.' }] },
    { plik: 'mad', pytania: [69, 70, 73, 77, 92], svg: ['warstwy', {
      title: 'Jeden szalony dzień',
      alt: 'Historia: 10, 11, 12, 13, 500.',
      rows: [{ name: 'średnia', desc: 'jeden dzień ją porwał', tag: '109', tone: 'no' }, { name: 'mediana', desc: 'stoi w środku', tag: '12', tone: 'ok' }],
      note: 'Dlatego norma liczy się z mediany i MAD.' }] },
    { plik: 'ponownie', pytania: [95, 96], svg: ['przeplyw', {
      title: 'Potwierdź, że to Ty',
      alt: 'Aplikacja sama hamuje.',
      steps: [{ code: '40 plików', lines: ['jak', 'co dzień'], tone: 'ok' }, { code: 'powyżej p99', lines: ['dużo', 'więcej'], tone: 'host' }, { code: 'MFA', lines: ['potwierdź', 'jeszcze raz'], tone: 'ok' }, { code: 'właściciel', lines: ['dostaje', 'wiadomość'], tone: 'ok' }],
      note: 'Uczciwy straci chwilę, a złodziej utknie.' }] },
  ],
  '09': [
    { plik: 'klucze', pytania: [1, 2, 3, 62, 81, 82], svg: ['przeplyw', {
      title: 'Złodziej ma klucze Ani',
      alt: 'Trzy alerty, jedna historia.',
      steps: [{ code: '08:06', lines: ['203.0.113.50', 'zgaduje hasła'], tone: 'host' }, { code: '08:21', lines: ['ten sam adres', 'wchodzi jako Ania'], tone: 'no' }, { code: '08:43', lines: ['konto Ani', 'eksport klientów'], tone: 'no' }, { code: 'sprawa', lines: ['A03 + A07', '+ A12'], tone: 'ok' }],
      note: 'Uprawnienia mówią, co wolno kontu, a nie kto przy nim siedzi.' }] },
    { plik: 'cztery', pytania: [4, 5, 6, 13, 14, 15, 67, 68], svg: ['warstwy', {
      title: 'Cztery wyniki, nie dwa',
      alt: 'Czym skończył się triage?',
      rows: [{ name: 'incydent', desc: 'atak i skutek', tag: 'reaguj', tone: 'no' }, { name: 'próba', desc: 'atak bez skutku', tag: 'sprawdź innych', tone: 'host' }, { name: 'legalne', desc: 'prawda, ale nasze', tag: 'wąski wyjątek', tone: 'ok' }, { name: 'fałszywy', desc: 'nic takiego nie było', tag: 'popraw regułę', tone: 'net' }],
      note: 'Od wyniku zależy, co zrobisz dalej.' }] },
    { plik: 'powloka', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Dwie minuty',
      alt: 'Host sklep-api-2.',
      steps: [{ code: '08:30', lines: ['dziwne', 'żądanie do API'], tone: 'host' }, { code: '08:32', lines: ['java', 'otwiera powłokę'], tone: 'no' }, { code: '08:52', lines: ['rzadka', 'domena'], tone: 'no' }, { code: 'izolacja', lines: ['bez', 'wyłączania'], tone: 'ok' }],
      note: 'Po restarcie pamięć zniknie razem z dowodami.' }] },
    { plik: 'wyjatek', pytania: [10, 11, 12, 52, 53, 54], svg: ['warstwy', {
      title: 'Jak szeroka jest dziura?',
      alt: 'Wyjątek od reguły.',
      rows: [{ name: 'cały segment sieci', desc: 'znikły też prawdziwe ataki', tag: 'za szeroko', tone: 'no' }, { name: 'jeden adres i godziny', desc: 'z właścicielem i datą końca', tag: 'w sam raz', tone: 'ok' }],
      note: 'Sprawdź, co wpadło w wyjątek przez ostatnie 30 dni.' }] },
    { plik: 'podroz', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Jan nie poleciał do Holandii',
      alt: 'Niemożliwa podróż.',
      rows: [{ name: 'biuro', desc: 'adres z Polski', tag: 'laptop Jana', tone: 'ok' }, { name: 'VPN', desc: 'adres serwera VPN', tag: 'ten sam laptop', tone: 'ok' }, { name: 'obcy', desc: 'inny kraj', tag: 'inne urządzenie', tone: 'no' }],
      note: 'Naucz regułę adresów VPN, zamiast ją wyłączać.' }] },
    { plik: 'poczta', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Hasło nowe, kopie dalej lecą',
      alt: 'Skrzynka Marka.',
      steps: [{ code: 'klik', lines: ['fałszywa', 'strona'], tone: 'no' }, { code: 'reguła', lines: ['kopia listów', 'na zewnątrz'], tone: 'no' }, { code: 'nowe hasło', lines: ['reguła', 'dalej działa'], tone: 'host' }, { code: 'usuń regułę', lines: ['i wyloguj', 'wszędzie'], tone: 'ok' }],
      note: 'Zapytaj też innych, którzy dostali ten list.' }] },
    { plik: 'portier', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Aplikacja widzi portiera',
      alt: 'Adres klienta za proxy.',
      rows: [{ name: 'bez nagłówka', desc: '10.20.0.5, czyli proxy', tag: 'zawsze to samo', tone: 'no' }, { name: 'X-Forwarded-For', desc: 'dopisało własne proxy', tag: 'adres klienta', tone: 'ok' }, { name: 'nagłówek od klienta', desc: 'wpisał, co chciał', tag: 'ignoruj', tone: 'no' }],
      note: 'Ufaj tylko temu, co dopisało Twoje proxy.' }] },
    { plik: 'winda', pytania: [25, 26, 27, 71, 72], svg: ['warstwy', {
      title: 'Jechali tą samą windą',
      alt: 'Co łączy alerty?',
      rows: [{ name: 'konto anna.k', desc: 'należy do jednej osoby', tag: 'łącz', tone: 'ok' }, { name: '203.0.113.50', desc: 'jeden napastnik', tag: 'łącz', tone: 'ok' }, { name: '10.20.0.5', desc: 'proxy całej firmy', tag: 'nie łącz', tone: 'no' }],
      note: 'Przez proxy sprawa urosła z 3 do 6 alertów.' }] },
    { plik: 'halas', pytania: [28, 29, 30, 73, 89, 90], svg: ['warstwy', {
      title: 'Połowa hałasu z trzech reguł',
      alt: '109 alertów dziennie.',
      rows: [{ name: 'trzy reguły', desc: 'przed strojeniem', tag: '58', tone: 'no' }, { name: 'pozostałe', desc: 'bez zmian', tag: '51', tone: 'net' }, { name: 'po strojeniu', desc: 'zostaje jedna czwarta z 58', tag: '66 razem', tone: 'ok' }],
      note: 'Po strojeniu puść próbny atak, żeby nie oślepnąć.' }] },
    { plik: 'wanna', pytania: [31, 32, 33, 74, 75, 76, 80, 85, 86], svg: ['warstwy', {
      title: 'Leje się więcej, niż spływa',
      alt: '1170 minut pracy dziennie.',
      rows: [{ name: '109 alertów x 12', desc: 'brakuje 138 min co dzień', tag: '112%', tone: 'no' }, { name: '66 alertów x 12', desc: 'zostaje zapas', tag: '68%', tone: 'ok' }],
      note: 'Powyżej 100% kolejka rośnie i sama nie zniknie.' }] },
    { plik: 'punkty', pytania: [34, 35, 36, 77, 83, 84], svg: ['warstwy', {
      title: 'Cichy wygrywa z głośnym',
      alt: 'Priorytet dwóch alertów.',
      rows: [{ name: 'A12, ważność 1', desc: '10 + baza 30 + powiązanie 20', tag: '60', tone: 'no' }, { name: 'A20, ważność 4', desc: '40 + zwykły laptop 10', tag: '50', tone: 'host' }],
      note: 'Reguła nie wie, gdzie zadzwoniła.' }] },
    { plik: 'kanal', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Zapytałeś złodzieja',
      alt: 'Kto potwierdza zmianę?',
      rows: [{ name: 'ta sama skrzynka', desc: '„tak, to ja”', tag: 'nic nie znaczy', tone: 'no' }, { name: 'telefon ze spisu', desc: 'numer spoza stopki maila', tag: 'potwierdzenie', tone: 'ok' }],
      note: 'Pytaj drogą, której napastnik nie ma w ręku.' }] },
    { plik: 'notatka', pytania: [37, 38, 39, 43, 44, 45, 95, 96], svg: ['warstwy', {
      title: '„Ok” to nie dowód',
      alt: 'Notatka dla następnej osoby.',
      rows: [{ name: '„FP, ok”', desc: 'na co patrzył?', tag: 'start od zera', tone: 'no' }, { name: 'fakty i dowody', desc: 'zapytania i godziny', tag: 'pracujesz dalej', tone: 'ok' }, { name: 'czego nie wiemy', desc: 'wprost', tag: 'wiesz, co robić', tone: 'ok' }],
      note: 'Sprawy otwarte przekazuj z nazwiskiem.' }] },
    { plik: 'kwadrans', pytania: [46, 47, 48, 78, 79], svg: ['przeplyw', {
      title: 'Kwadrans i decyzja',
      alt: 'Limit czasu na triage.',
      steps: [{ code: '0 min', lines: ['L1 bierze', 'alert'], tone: 'ok' }, { code: '15 min', lines: ['nadal', 'nie wiadomo'], tone: 'host' }, { code: 'L2', lines: ['dostaje listę', 'braków'], tone: 'ok' }, { code: 'kolejka', lines: ['rusza', 'dalej'], tone: 'ok' }],
      note: '„Nie wiem” to też wynik, a FP trzeba udowodnić.' }] },
    { plik: 'kolejnosc', pytania: [49, 50, 51, 64, 65, 66, 69, 70, 99, 100], svg: ['warstwy', {
      title: 'Kto pierwszy?',
      alt: 'Czekanie incydentów w minutach.',
      rows: [{ name: 'ważność z reguły', desc: 'najgorszy miał jedynkę', tag: '96,4', tone: 'no' }, { name: 'kolejność przyjścia', desc: 'zwykła kolejka', tag: '63,4', tone: 'host' }, { name: 'priorytet z kontekstem', desc: 'zasób i powiązania', tag: '29,6', tone: 'ok' }, { name: 'sprawy i dołączanie', desc: 'nowy alert do otwartej', tag: '14,6', tone: 'ok' }],
      note: 'Średnia wszystkich alertów tej różnicy nie pokaże.' }] },
    { plik: 'agent', pytania: [55, 56, 57, 97, 98], svg: ['warstwy', {
      title: 'Lekarz też kłuje igłą',
      alt: 'Agent dołącza się do JVM.',
      rows: [{ name: 'agent APM', desc: 'znany skrót, jest zgłoszenie', tag: 'przepuść', tone: 'ok' }, { name: 'ten sam ruch', desc: 'nieznany skrót', tag: 'alarm', tone: 'no' }, { name: 'grupa administratorów', desc: 'pomyłka zbyt kosztowna', tag: 'człowiek', tone: 'host' }],
      note: 'Automat zamyka tylko to, co zgadza się w kilku polach.' }] },
    { plik: 'zegar', pytania: [58, 59, 60, 93, 94], svg: ['przeplyw', {
      title: 'Zegar już tyka',
      alt: 'Od stwierdzenia naruszenia.',
      steps: [{ code: '0 h', lines: ['stwierdzone', 'naruszenie'], tone: 'no' }, { code: '24 h', lines: ['NIS2: wczesne', 'ostrzeżenie'], tone: 'host' }, { code: '72 h', lines: ['RODO:', 'zgłoszenie'], tone: 'host' }, { code: 'potem', lines: ['uzupełniasz', 'szczegóły'], tone: 'ok' }],
      note: 'Dzwoń do inspektora od razu, a nie po śledztwie.' }] },
    { plik: 'milion', pytania: [87, 88], svg: ['warstwy', {
      title: '99% skuteczności, 1% racji',
      alt: 'Na milion zdarzeń.',
      rows: [{ name: '100 ataków', desc: 'wykryte 99', tag: '99', tone: 'ok' }, { name: '999 900 zwykłych', desc: '1% pomyłek', tag: '9 999', tone: 'no' }, { name: 'wszystkie alerty', desc: 'prawdziwy co setny', tag: '10 098', tone: 'host' }],
      note: 'Ataków jest tak mało, że pomyłki je zasypują.' }] },
    { plik: 'enum', pytania: [91, 92, 61, 63], svg: ['warstwy', {
      title: '„Nie wiem” to też odpowiedź',
      alt: 'Czy był skutek?',
      rows: [{ name: 'boolean', desc: 'tak albo nie', tag: 'trzeba zgadywać', tone: 'no' }, { name: 'TAK', desc: 'jest dowód', tag: 'INCYDENT', tone: 'no' }, { name: 'NIE', desc: 'jest dowód', tag: 'PRÓBA', tone: 'host' }, { name: 'NIEZNANY', desc: 'dowodu brak', tag: 'badaj dalej', tone: 'ok' }],
      note: 'Switch bez default nie pozwoli pominąć nowej wartości.' }] },
  ],
  '10': [
    { plik: 'kolejka', pytania: [1, 2, 3, 61, 62, 87, 88], svg: ['warstwy', {
      title: 'Dopisano 351 łatwych spraw',
      alt: 'MTTA: październik i listopad.',
      rows: [{ name: 'wszystkie razem', desc: 'średnia z 37,4 na 19,6', tag: 'prawie 2x lepiej', tone: 'host' }, { name: 'same incydenty', desc: 'mediana z 17,4 na 25', tag: 'gorzej', tone: 'no' }],
      note: 'Zmieniło się, kogo liczymy, a nie jak szybko pracujemy.' }] },
    { plik: 'otwarte', pytania: [4, 5, 6, 64, 98], svg: ['warstwy', {
      title: 'Najdłuższych nie ma na liście',
      alt: 'MTTR w listopadzie, mediana.',
      rows: [{ name: 'tylko zamknięte', desc: '8 spraw', tag: '339,8 min', tone: 'host' }, { name: 'z otwartymi', desc: '10 spraw, dwie nadal trwają', tag: '822,2 min', tone: 'no' }],
      note: 'Im gorzej idzie, tym ładniejszy wynik bez otwartych.' }] },
    { plik: 'zegar', pytania: [7, 8, 9, 72, 73, 76, 89, 90], svg: ['przeplyw', {
      title: 'Minus 45 minut',
      alt: 'Noc 25 października 2026.',
      steps: [{ code: '02:50', lines: ['alert', '00:50 UTC'], tone: 'ok' }, { code: '03:00', lines: ['zegar cofa się', 'na 02:00'], tone: 'no' }, { code: '02:05', lines: ['podjęcie', '01:05 UTC'], tone: 'ok' }, { code: 'w UTC', lines: ['minęło', '15 min'], tone: 'ok' }],
      note: 'UTC nigdy się nie cofa.' }] },
    { plik: 'skos', pytania: [10, 11, 12, 70, 85, 86], svg: ['warstwy', {
      title: 'Jedna sprawa ciągnie wszystko',
      alt: 'Czasy: 30, 40, 50, 60, 1320 min.',
      rows: [{ name: 'średnia', desc: 'tyle nie trwała żadna sprawa', tag: '300', tone: 'no' }, { name: 'mediana', desc: 'ta w środku', tag: '50', tone: 'ok' }, { name: 'najdłuższa', desc: 'opisz osobno', tag: '1320', tone: 'host' }],
      note: 'Podaj medianę, p95 i liczbę spraw.' }] },
    { plik: 'moneta', pytania: [13, 14, 15, 81, 84, 97], svg: ['warstwy', {
      title: 'Osiem rzutów monetą',
      alt: 'Możliwa mediana MTTR.',
      rows: [{ name: 'październik', desc: '10 spraw', tag: '100-675 min', tone: 'host' }, { name: 'listopad', desc: '8 spraw', tag: '129-1554 min', tone: 'host' }],
      note: 'Przedziały się nakładają, więc to może być przypadek.' }] },
    { plik: 'premia', pytania: [16, 17, 18, 43, 44, 45, 75, 77, 80], svg: ['warstwy', {
      title: 'Płacisz za zamykanie',
      alt: 'Premia od liczby spraw.',
      rows: [{ name: 'zamknięte', desc: 'coraz więcej', tag: 'w górę', tone: 'ok' }, { name: 'wracają', desc: 'z 2,4%', tag: '5,6%', tone: 'no' }, { name: 'trudne', desc: 'każdy je omija', tag: 'czekają', tone: 'no' }],
      note: 'Obok „jak szybko” zawsze stawiaj „jak dobrze”.' }] },
    { plik: 'czujniki', pytania: [19, 20, 21, 71, 95, 96], svg: ['warstwy', {
      title: 'Kto sprawdził baterie?',
      alt: '12 ważnych technik ataku.',
      rows: [{ name: 'reguła po teście', desc: 'naprawdę zadzwoniła', tag: '4', tone: 'ok' }, { name: 'reguła bez testu', desc: 'nie wiadomo', tag: '3', tone: 'host' }, { name: 'brak reguły', desc: 'cisza', tag: '5', tone: 'no' }],
      note: 'Prawdziwe pokrycie to 4 z 12, czyli 33%.' }] },
    { plik: 'skaner', pytania: [22, 23, 24, 65, 66, 91, 92], svg: ['warstwy', {
      title: 'Kto zabiera czas?',
      alt: 'Zgłoszenia i trafienia.',
      rows: [{ name: 'Skan portów', desc: '270 zgłoszeń, własny skaner', tag: '0', tone: 'no' }, { name: 'Niemożliwa podróż', desc: '630 zgłoszeń', tag: '6', tone: 'no' }, { name: 'java i powłoka', desc: '18 zgłoszeń', tag: '3', tone: 'ok' }],
      note: 'Przepuść własny skaner, a obcy niech dalej alarmuje.' }] },
    { plik: 'tygodnie', pytania: [25, 26, 27, 74], svg: ['warstwy', {
      title: 'Percentyli się nie uśrednia',
      alt: 'p95 z czterech tygodni.',
      rows: [{ name: 'tydzień 1', desc: '10 spraw', tag: 'p95 = 300', tone: 'host' }, { name: 'tydzień 2', desc: '1000 spraw', tag: 'p95 = 40', tone: 'ok' }, { name: 'średnia obu', desc: 'tygodnie ważą tyle samo', tag: '170, czyli źle', tone: 'no' }],
      note: 'Zbierz wszystkie sprawy z miesiąca i policz raz.' }] },
    { plik: 'stoper', pytania: [28, 29, 30, 46, 47, 48, 67, 68], svg: ['przeplyw', {
      title: 'Kiedy staje stoper?',
      alt: 'MTTR trzech zespołów.',
      steps: [{ code: 'atak', lines: ['start', 'MTTD'], tone: 'no' }, { code: 'alert', lines: ['start', 'MTTR'], tone: 'host' }, { code: 'izolacja', lines: ['stop', 'zespołu A'], tone: 'ok' }, { code: 'przywrócenie', lines: ['stop', 'zespołu B'], tone: 'ok' }],
      note: 'Definicja ma stać przy każdym wykresie.' }] },
    { plik: 'puste', pytania: [31, 32, 33, 37, 38, 39], svg: ['warstwy', {
      title: 'Puste to nie zero',
      alt: 'Co wpisać, gdy nie wiadomo?',
      rows: [{ name: 'potok logów stał', desc: 'brak danych, a nie spokój', tag: 'puste pole', tone: 'host' }, { name: 'śledztwo trwa', desc: 'początek jeszcze nieznany', tag: 'uzupełnij potem', tone: 'host' }, { name: 'wpisane 0', desc: 'wygląda jak świetny wynik', tag: 'kłamie', tone: 'no' }],
      note: 'Brak nagrania to nie brak złodzieja.' }] },
    { plik: 'okulary', pytania: [34, 35, 36, 82], svg: ['przeplyw', {
      title: 'Nowe okulary',
      alt: 'Skok liczby alertów.',
      steps: [{ code: 'poniedziałek', lines: ['100', 'alertów'], tone: 'net' }, { code: 'wdrożenie', lines: ['nowa', 'reguła'], tone: 'host' }, { code: 'wtorek', lines: ['200', 'alertów'], tone: 'host' }, { code: 'ataków', lines: ['tyle', 'co wczoraj'], tone: 'ok' }],
      note: 'Dorysuj na wykresie kreskę z opisem zmiany.' }] },
    { plik: 'strona', pytania: [40, 41, 42, 79, 83], svg: ['warstwy', {
      title: '25 wykresów i żadnej decyzji',
      alt: 'Kto czego potrzebuje?',
      rows: [{ name: 'zespół SOC', desc: 'co robimy dziś', tag: 'kolejka', tone: 'ok' }, { name: 'CISO', desc: 'gdzie przesunąć ludzi', tag: 'trendy', tone: 'ok' }, { name: 'zarząd', desc: 'co grozi i co wybrać', tag: 'jedna strona', tone: 'ok' }],
      note: 'Zacznij od pytania, jaką decyzję mają podjąć.' }] },
    { plik: 'kri', pytania: [49, 50, 51, 69, 93, 94], svg: ['warstwy', {
      title: 'Dwa rodzaje liczb',
      alt: 'KPI i KRI.',
      rows: [{ name: 'KPI', desc: 'jak sprawnie pracujemy', tag: 'MTTA', tone: 'ok' }, { name: 'KRI', desc: 'co staje się groźne', tag: 'hosty bez logów', tone: 'no' }, { name: 'próg KRI', desc: 'kto i co robi po przekroczeniu', tag: 'nazwisko', tone: 'host' }],
      note: 'Czerwone pole bez nazwiska zostanie czerwone.' }] },
    { plik: 'dziennik', pytania: [52, 53, 54, 99, 100], svg: ['przeplyw', {
      title: 'Dziennik zamiast gumki',
      alt: 'Zdarzenia sprawy.',
      steps: [{ code: 'utworzone', lines: ['08:00', 'UTC'], tone: 'net' }, { code: 'podjęte', lines: ['08:20', 'UTC'], tone: 'ok' }, { code: 'zamknięte', lines: ['09:00', 'UTC'], tone: 'ok' }, { code: 'wznowione', lines: ['13:00', 'UTC'], tone: 'no' }],
      note: 'Sam status powie tylko „otwarte”.' }] },
    { plik: 'kurier', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Paczka szła trzy dni',
      alt: 'Dwa różne czasy.',
      rows: [{ name: 'minęło', desc: 'od zgłoszenia do końca', tag: '3 dni', tone: 'host' }, { name: 'praca', desc: 'ktoś naprawdę to robił', tag: '1 godzina', tone: 'ok' }],
      note: 'Klienta obchodzi pierwszy, a grafik drugi.' }] },
    { plik: 'przelom', pytania: [58, 59, 60, 63, 78], svg: ['warstwy', {
      title: 'Z 31 na 1',
      alt: 'Do którego miesiąca należy sprawa?',
      rows: [{ name: 'data utworzenia', desc: '31 października', tag: 'październik', tone: 'host' }, { name: 'data zamknięcia', desc: '1 listopada', tag: 'listopad', tone: 'host' }, { name: 'zapisana zasada', desc: 'zawsze tak samo', tag: 'jeden wynik', tone: 'ok' }],
      note: 'Oba dashboardy liczą dobrze, tylko inaczej.' }] },
  ],
  '11': [
    { plik: 'historia', pytania: [1, 2, 3, 62, 74, 81, 87, 88], svg: ['przeplyw', {
      title: 'Leżał tylko w historii',
      alt: 'Klucz c01.',
      steps: [{ code: 'repozytorium', lines: ['plik czysty,', 'historia nie'], tone: 'host' }, { code: 'złodziej', lines: ['przeczytał:', 'cisza'], tone: 'no' }, { code: 'złodziej', lines: ['użył:', 'alert c01'], tone: 'ok' }, { code: 'zespół', lines: ['wymień', 'prawdziwe'], tone: 'ok' }],
      note: 'Nitka milczy, dopóki ktoś jej nie zerwie.' }] },
    { plik: 'sprzataczka', pytania: [4, 5, 6, 61, 82], svg: ['warstwy', {
      title: 'Nitkę zrywa sprzątaczka',
      alt: 'Rekord-przynęta w nocy.',
      rows: [{ name: 'kopia o 2:00', desc: 'to konto, ten adres, ta godzina', tag: 'wyjątek', tone: 'ok' }, { name: 'ten sam adres o 12:00', desc: 'godzina się nie zgadza', tag: 'alarm', tone: 'no' }, { name: 'zwykły ruch', desc: '605 zdarzeń', tag: '0 alarmów', tone: 'ok' }],
      note: 'Nie usuwaj przynęty, tylko zawęź wyjątek.' }] },
    { plik: 'garsc', pytania: [7, 8, 9, 63, 64, 65, 91], svg: ['warstwy', {
      title: 'Po garści, żeby nie zauważyli',
      alt: 'Eksport po 20 rekordów.',
      rows: [{ name: 'próg 100 naraz', desc: 'każda odpowiedź ma 20', tag: 'cisza', tone: 'no' }, { name: 'przynęta nr 145', desc: 'w ósmym zapytaniu', tag: 'alarm', tone: 'ok' }, { name: 'wyszło do alarmu', desc: '8 x 20', tag: '160', tone: 'host' }],
      note: 'Przynęty rozstaw równo, także na początku tabeli.' }] },
    { plik: 'laptop', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Trzydzieści adresów na minutę',
      alt: 'Laptop w sieci firmy.',
      steps: [{ code: 'laptop', lines: ['puka do', '30 adresów'], tone: 'no' }, { code: 'honeypot', lines: ['jeden z nich', 'dzwoni'], tone: 'ok' }, { code: 'proces', lines: ['kto otwierał', 'połączenia?'], tone: 'host' }, { code: '30 celów', lines: ['sprawdź', 'każdy'], tone: 'ok' }],
      note: 'Honeypot był tylko jednym z pukanych.' }] },
    { plik: 'kontroler', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Zamówiony kontroler',
      alt: 'Skaner dotyka honeypota.',
      rows: [{ name: 'adres skanera', desc: 'w zgłoszonej godzinie', tag: 'przepuść', tone: 'ok' }, { name: 'ktokolwiek inny', desc: 'o każdej porze', tag: 'alarm', tone: 'no' }],
      note: 'Honeypota nie wyłączaj na czas skanu.' }] },
    { plik: 'przebranie', pytania: [16, 17, 18, 75, 85, 86], svg: ['warstwy', {
      title: 'Przebrany za sprzątaczkę',
      alt: 'Eksport z serwera kopii w południe.',
      rows: [{ name: 'wyjątek: adres', desc: 'adres się zgadza', tag: 'cisza', tone: 'no' }, { name: 'adres, konto, godzina', desc: 'godzina się nie zgadza', tag: 'alarm', tone: 'ok' }],
      note: 'Na przejętym serwerze adres zawsze będzie dobry.' }] },
    { plik: 'prezent', pytania: [19, 20, 21, 70], svg: ['warstwy', {
      title: 'Pułapka czy prezent?',
      alt: 'Co otwiera klucz-przynęta?',
      rows: [{ name: 'klucz bez uprawnień', desc: 'odmowa i cichy alert', tag: 'pułapka', tone: 'ok' }, { name: 'klucz z odczytem bazy', desc: 'otwiera prawdziwe drzwi', tag: 'prezent', tone: 'no' }],
      note: 'Sam spróbuj coś nim przeczytać. Ma się nie udać.' }] },
    { plik: 'nitki', pytania: [22, 23, 24, 72, 73, 97], svg: ['warstwy', {
      title: 'Każde drzwi mają swoją nitkę',
      alt: 'Skąd wyciekł klucz?',
      rows: [{ name: 'ten sam w 5 miejscach', desc: 'ktoś wszedł', tag: 'gdzie?', tone: 'no' }, { name: 'skl_c01…', desc: 'historia repozytorium', tag: 'wiadomo', tone: 'ok' }, { name: 'skl_c02…', desc: 'strona na wiki', tag: 'wiadomo', tone: 'ok' }],
      note: 'Podpis HMAC pilnuje, żeby nikt nie podrobił numeru.' }] },
    { plik: 'napis', pytania: [25, 26, 27, 43, 44, 45, 71, 95, 96, 98], svg: ['warstwy', {
      title: 'Na pułapce napisano „pułapka”',
      alt: 'Co zdradza przynętę?',
      rows: [{ name: 'nazwa CANARY_KEY', desc: 'złodziej umie czytać', tag: 'zdradza', tone: 'no' }, { name: '403 zamiast 401', desc: 'inna odpowiedź niż zwykle', tag: 'zdradza', tone: 'no' }, { name: 'dłuższy czas', desc: 'najpierw wysyła alert', tag: 'zdradza', tone: 'no' }, { name: 'takie samo 401', desc: 'alert idzie po cichu', tag: 'nie zdradza', tone: 'ok' }],
      note: 'Położona obok prawdziwego nie może się wyróżniać.' }] },
    { plik: 'faktura', pytania: [28, 29, 30, 89, 90], svg: ['przeplyw', {
      title: 'Fikcyjny klient z fakturą',
      alt: 'Przynęta w tabeli klientów.',
      steps: [{ code: 'tabela', lines: ['500 klientów,', '5 fikcyjnych'], tone: 'host' }, { code: 'widok', lines: ['odfiltruj', 'raz'], tone: 'ok' }, { code: 'faktury', lines: ['czytają', 'widok'], tone: 'ok' }, { code: 'raport', lines: ['czyta', 'widok'], tone: 'ok' }],
      note: 'Warunek w każdym raporcie ktoś kiedyś pominie.' }] },
    { plik: 'chodnik', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Nitka w poprzek chodnika',
      alt: 'Ścieżka-pułapka w internecie.',
      rows: [{ name: 'bot', desc: 'puka raz i znika', tag: 'zapisz', tone: 'net' }, { name: 'ten sam adres', desc: 'idzie dalej, próbuje logowania', tag: 'alarm', tone: 'no' }],
      note: 'Sam dotyk to za mało, czekaj na drugi znak.' }] },
    { plik: 'dzwonek', pytania: [34, 35, 36, 37, 38, 39, 79, 99], svg: ['przeplyw', {
      title: 'Dzwonek w pustym mieszkaniu',
      alt: 'Droga alertu.',
      steps: [{ code: 'przynęta', lines: ['ktoś', 'dotknął'], tone: 'ok' }, { code: 'log', lines: ['pole ma inną', 'nazwę?'], tone: 'no' }, { code: 'reguła', lines: ['znalazła?', 'sprawdź'], tone: 'host' }, { code: 'dyżurny', lines: ['odebrał?', 'dopiero sukces'], tone: 'ok' }],
      note: 'Niech robot co dzień przejdzie całą drogę.' }] },
    { plik: 'kielbasa', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Pies złapał własną kiełbasę',
      alt: 'Skaner sekretów w CI.',
      rows: [{ name: 'pomiń katalog', desc: 'przepuści też prawdziwy klucz', tag: 'za szeroko', tone: 'no' }, { name: 'pomiń jeden odcisk', desc: 'tylko ta przynęta', tag: 'w sam raz', tone: 'ok' }],
      note: 'Skaner ma rację: klucz wygląda jak prawdziwy.' }] },
    { plik: 'ulica', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Fałszywa ulica na mapie',
      alt: 'Reklama do fikcyjnego klienta.',
      rows: [{ name: 'adres', desc: 'zna go tylko Twoja baza', tag: 'wyciek', tone: 'no' }, { name: 'rekord dodano 3 maja', desc: 'wcześniej go nie było', tag: 'wyciek po 3 maja', tone: 'ok' }],
      note: 'Sprawdź wszystkie eksporty od tego dnia.' }] },
    { plik: 'miny', pytania: [49, 50, 51, 66, 67, 83, 84, 92], svg: ['warstwy', {
      title: 'Pięć min na 500 polach',
      alt: 'Szansa, że trafi na przynętę.',
      rows: [{ name: '10 rekordów', desc: 'prawie zawsze przejdzie', tag: '9,6%', tone: 'no' }, { name: '100 rekordów', desc: 'częściej wpadnie', tag: '67,4%', tone: 'host' }, { name: '300 rekordów', desc: 'prawie na pewno wpadnie', tag: '99%', tone: 'ok' }],
      note: 'Małą kradzież łap inną regułą.' }] },
    { plik: 'atrapa', pytania: [52, 53, 54, 93, 94, 100], svg: ['warstwy', {
      title: 'Atrapa z prawdziwym telefonem',
      alt: 'Izolacja honeypota.',
      rows: [{ name: 'wejście z firmy', desc: 'po to stoi', tag: 'otwarte', tone: 'ok' }, { name: 'wyjście do logów', desc: 'żeby dał znać', tag: 'otwarte', tone: 'ok' }, { name: 'wyjście w świat', desc: 'stąd szedł spam', tag: 'zamknięte', tone: 'no' }],
      note: 'Spróbuj wyjść z niego na świat. Ma się nie udać.' }] },
    { plik: 'wiki', pytania: [55, 56, 57, 76, 77], svg: ['warstwy', {
      title: 'Posprzątał nie swoje',
      alt: 'Kto wie o przynęcie?',
      rows: [{ name: 'podpis na stronie', desc: 'przeczyta go też złodziej', tag: 'nie', tone: 'no' }, { name: 'opiekun strony', desc: 'wie, kogo zapytać', tag: 'tak', tone: 'ok' }, { name: 'spis osobno', desc: 'miejsce, numer, właściciel', tag: 'tak', tone: 'ok' }],
      note: 'Spisu nie trzymaj w tym samym repozytorium.' }] },
    { plik: 'bilet', pytania: [58, 59, 60, 78], svg: ['przeplyw', {
      title: 'Bilet do usługi, której nie ma',
      alt: 'Konto-przynęta z SPN.',
      steps: [{ code: 'prośba', lines: ['o bilet', 'przynęty'], tone: 'no' }, { code: '4769', lines: ['kto i', 'skąd'], tone: 'ok' }, { code: 'w domu', lines: ['łamie', 'hasło'], tone: 'no' }, { code: 'Ty', lines: ['sprawdź inne', 'konta'], tone: 'ok' }],
      note: 'O prawdziwe bilety pewnie też poprosił.' }] },
    { plik: 'rodzaje', pytania: [68, 69, 80], svg: ['warstwy', {
      title: 'Rzecz czy miejsce?',
      alt: 'Rodzaje pułapek.',
      rows: [{ name: 'honeytoken', desc: 'klucz, rekord, dokument', tag: 'rzecz', tone: 'ok' }, { name: 'honeypot niski', desc: 'drzwi namalowane na ścianie', tag: 'miejsce', tone: 'ok' }, { name: 'honeypot wysoki', desc: 'cały działający system', tag: 'ryzyko', tone: 'host' }],
      note: 'Cisza znaczy tylko, że nikt ich nie dotknął.' }] },
  ],
  '12': [
    { plik: 'wejscie', pytania: [1, 2, 3, 62, 63, 99], svg: ['przeplyw', {
      title: 'Kim jestem, co wiem, pobierz',
      alt: 'Pierwsze dwie minuty.',
      steps: [{ code: '09:41:07', lines: ['POST', '/api/import'], tone: 'host' }, { code: '09:41:08', lines: ['java', 'uruchamia sh'], tone: 'no' }, { code: 'env', lines: ['czyta', 'zmienne'], tone: 'no' }, { code: '09:43:30', lines: ['rusza', 'pobrany plik'], tone: 'no' }],
      note: 'Sekunda przed powłoką zwykle leży żądanie, które otworzyło drzwi.' }] },
    { plik: 'rodzic', pytania: [4, 5, 6, 88, 91, 92], svg: ['warstwy', {
      title: 'Kto jest rodzicem?',
      alt: 'Ta sama powłoka sh.',
      rows: [{ name: 'ci-agent', desc: 'restart.sh na obu serwerach', tag: 'wdrożenie', tone: 'ok' }, { name: 'java', desc: 'id, env, curl na jednym', tag: 'włamanie', tone: 'no' }, { name: 'kod w samej JVM', desc: 'nie ma nowego procesu', tag: 'reguła milczy', tone: 'host' }],
      note: 'Pytaj o rodzica, a nie o każdą powłokę.' }] },
    { plik: 'klamki', pytania: [7, 8, 9, 10, 11, 12], svg: ['warstwy', {
      title: 'Kto szarpał za klamki?',
      alt: 'Odpowiedzi 404.',
      rows: [{ name: '10.20.9.9', desc: '400 razy, zgłoszony skaner', tag: 'swój', tone: 'ok' }, { name: '198.51.100.23', desc: '90 razy, potem POST i 500', tag: 'włamywacz', tone: 'no' }],
      note: 'Większa liczba nie znaczy większy kłopot.' }] },
    { plik: 'zegar', pytania: [13, 14, 15, 64, 65, 83, 84], svg: ['warstwy', {
      title: 'Zalogował się, zanim zadzwonił',
      alt: 'Jedno połączenie w dwóch logach.',
      rows: [{ name: 'log bazy', desc: 'zegar 7 minut z tyłu', tag: '10:13:05', tone: 'no' }, { name: 'przepływ', desc: 'dobry zegar', tag: '10:20:05', tone: 'ok' }, { name: 'po poprawce', desc: 'osobne pole, oryginał zostaje', tag: '10:20:05', tone: 'ok' }],
      note: 'Porównaj tysiące par, a nie jedną.' }] },
    { plik: 'klucz', pytania: [16, 17, 18, 43, 44, 45, 72, 78, 95], svg: ['przeplyw', {
      title: 'Klucz do archiwum w kuchni',
      alt: 'Hasło konta raport.',
      steps: [{ code: 'zmienne', lines: ['obce hasło', 'w sklepie'], tone: 'no' }, { code: 'env', lines: ['włamywacz', 'czyta'], tone: 'no' }, { code: 'baza', lines: ['logowanie', 'ze sklepu'], tone: 'no' }, { code: 'powinno', lines: ['tylko z', 'raporty-01'], tone: 'ok' }],
      note: 'Każda usługa niech zna tylko swoje hasła.' }] },
    { plik: 'rowny', pytania: [19, 20, 21, 22, 23, 24, 68, 69, 85, 86], svg: ['warstwy', {
      title: 'Równiejszy jest uczciwy',
      alt: 'Połączenia co 60 sekund.',
      rows: [{ name: '192.0.2.10', desc: 'oba serwery, od rana', tag: 'wahanie 0,4 s', tone: 'ok' }, { name: '203.0.113.80', desc: 'jeden serwer, od 09:43', tag: 'wahanie 4,4 s', tone: 'no' }],
      note: 'Patrz na cel, liczbę hostów i początek, a nie na równość.' }] },
    { plik: 'kopia', pytania: [25, 26, 27, 67, 73], svg: ['warstwy', {
      title: 'Sto razy więcej i nic złego',
      alt: 'Wysłane z serwerów.',
      rows: [{ name: '4,8 GB', desc: 'do magazynu kopii, jest zgłoszenie', tag: 'kopia', tone: 'ok' }, { name: '47,5 MB', desc: 'do nieznanego adresu', tag: 'kradzież', tone: 'no' }],
      note: 'Kto szuka największej liczby, ten ją znajdzie i się pomyli.' }] },
    { plik: 'wysylka', pytania: [28, 29, 30, 79, 100], svg: ['przeplyw', {
      title: 'Przeczytał, spakował, wysłał',
      alt: 'Dane klientów.',
      steps: [{ code: '10:23', lines: ['duże', 'odczyty'], tone: 'no' }, { code: 'eksport.gz', lines: ['plik', 'w /tmp'], tone: 'no' }, { code: '10:45', lines: ['47,5 MB', 'na zewnątrz'], tone: 'no' }, { code: 'treść', lines: ['szyfrowana,', 'to wniosek'], tone: 'host' }],
      note: 'Ilość jest faktem, zawartość wnioskiem.' }] },
    { plik: 'domena', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Przebrana za CDN',
      alt: 'cdn-static-sync.example.',
      rows: [{ name: 'prawdziwy CDN', desc: 'pytają o niego wszyscy', tag: 'zwykłe', tone: 'ok' }, { name: 'ta domena', desc: 'pyta jeden serwer, od dziś', tag: 'podejrzane', tone: 'no' }],
      note: 'Zablokuj i dzwoń, gdy ktoś jeszcze o nią zapyta.' }] },
    { plik: 'osoby', pytania: [34, 35, 36, 66, 77, 93, 94], svg: ['warstwy', {
      title: 'Strony to nie ludzie',
      alt: 'Ile osób dotyczy wyciek?',
      rows: [{ name: 'trzy odczyty', desc: '48 000 + 48 000 + 46 210', tag: '142 210', tone: 'host' }, { name: 'różne osoby', desc: 'ktoś mógł być dwa razy', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Napisz, że liczba osób jest jeszcze nieznana.' }] },
    { plik: 'gumka', pytania: [37, 38, 39, 76, 90], svg: ['przeplyw', {
      title: 'Nie wyłączaj prądu',
      alt: 'Przejęty serwer.',
      steps: [{ code: 'odetnij sieć', lines: ['ale zostaw', 'włączony'], tone: 'ok' }, { code: 'pamięć', lines: ['zrób', 'kopię'], tone: 'ok' }, { code: 'poprawka', lines: ['załataj', 'import'], tone: 'ok' }, { code: 'nowy host', lines: ['czysty', 'obraz'], tone: 'ok' }],
      note: 'Restart na początku działa jak gumka do śladów.' }] },
    { plik: 'przedpokoj', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Zmieniasz zamek, a on stoi w środku',
      alt: 'Kolejność ma znaczenie.',
      rows: [{ name: 'hasło, potem izolacja', desc: 'przeczyta też nowe', tag: 'na nic', tone: 'no' }, { name: 'izolacja, potem hasło', desc: 'już nie ma go w środku', tag: 'działa', tone: 'ok' }],
      note: 'Beacon po wymianie hasła znaczy, że nadal słucha.' }] },
    { plik: 'niewidze', pytania: [46, 47, 48, 89], svg: ['warstwy', {
      title: '„Nie widzę” to nie „nie ma”',
      alt: 'Serwer sklep-api-2.',
      rows: [{ name: 'sprawdzono', desc: 'powłoki, domena, adres, konto', tag: 'brak śladów', tone: 'ok' }, { name: 'kod w pamięci JVM', desc: 'logi tego nie pokażą', tag: 'nie wiadomo', tone: 'host' }, { name: 'ten sam import', desc: 'ta sama dziura', tag: 'wyłącz też tu', tone: 'no' }],
      note: 'Pusty wynik z pustego logu nic nie znaczy.' }] },
    { plik: 'cisza', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Zamilkł, choć nikt go nie ruszał',
      alt: 'Beacon po 12:19.',
      rows: [{ name: 'śpi', desc: 'obudzi się o innej porze', tag: 'możliwe', tone: 'host' }, { name: 'inny numer', desc: 'dzwoni pod drugi adres', tag: 'możliwe', tone: 'host' }, { name: 'odszedł', desc: 'nikt tego nie sprawdził', tag: 'nie zakładaj', tone: 'no' }],
      note: 'Zamknij sprawę dopiero, gdy zabierzesz dostęp.' }] },
    { plik: 'telefon', pytania: [52, 53, 54, 70, 71, 87], svg: ['przeplyw', {
      title: 'Zadzwoń, zanim napiszesz raport',
      alt: 'Ile było czasu?',
      steps: [{ code: '09:41', lines: ['powłoka', 'z javy'], tone: 'no' }, { code: '10:06', lines: ['można było', 'odciąć'], tone: 'ok' }, { code: '10:23', lines: ['pierwszy', 'duży odczyt'], tone: 'no' }, { code: '10:45', lines: ['dane', 'wychodzą'], tone: 'no' }],
      note: '42 minuty wystarczyły, żeby zdążyć.' }] },
    { plik: 'kraj', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Adres to nie narodowość',
      alt: 'Kto za tym stoi?',
      rows: [{ name: 'adres IP', desc: 'gdzie stoi wynajęty serwer', tag: 'wiadomo', tone: 'ok' }, { name: 'kto go wynajął', desc: 'adres tego nie mówi', tag: 'nie wiadomo', tone: 'no' }],
      note: 'W raporcie podaj adres i na tym skończ.' }] },
    { plik: 'numer', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Jeden numer sprawy',
      alt: 'trace.id.',
      steps: [{ code: 'proxy', lines: ['nadaje', 'abc123'], tone: 'ok' }, { code: 'log web', lines: ['POST', 'abc123'], tone: 'ok' }, { code: 'aplikacja', lines: ['wyjątek', 'abc123'], tone: 'ok' }, { code: 'SIEM', lines: ['jedno', 'zapytanie'], tone: 'ok' }],
      note: 'Bez numeru zostaje zgadywanie po godzinie.' }] },
    { plik: 'nitka', pytania: [61, 74, 75, 80, 81, 82], svg: ['przeplyw', {
      title: 'Po nitce do kłębka',
      alt: 'Pivot w tym śledztwie.',
      steps: [{ code: 'powłoka', lines: ['sklep-api-1', '09:41'], tone: 'no' }, { code: 'beacon', lines: ['203.0.113.80', '09:43'], tone: 'no' }, { code: 'konto', lines: ['raport', '10:20'], tone: 'no' }, { code: 'baza', lines: ['klienci', '10:23'], tone: 'no' }],
      note: '439 z 29 105 zdarzeń. Szukaj tego, co się powtarza.' }] },
    { plik: 'mury', pytania: [96, 97, 98], svg: ['warstwy', {
      title: 'Gdzie dało się go zatrzymać?',
      alt: 'Zmiany po incydencie.',
      rows: [{ name: 'obraz bez sh i curl', desc: 'nie ma czym pobrać', tag: 'platforma', tone: 'ok' }, { name: '/tmp z noexec', desc: 'plik nie ruszy', tag: 'platforma', tone: 'ok' }, { name: 'lista wyjść', desc: 'nie ma dokąd wysłać', tag: 'sieć', tone: 'ok' }],
      note: 'Każda zmiana ma nazwisko i termin, a na koniec próbny atak.' }] },
  ],
};
