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
};
