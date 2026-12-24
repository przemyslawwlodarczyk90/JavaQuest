module.exports = {
  '01': [
    { plik: 'wspolny', pytania: [1, 2, 3, 64], svg: ['warstwy', {
      title: 'Trzy blokady, 1695 osób',
      alt: 'Kogo odciął prosty playbook?',
      rows: [{ name: 'sieć komórkowa', desc: 'jeden wspólny adres', tag: '1400', tone: 'no' }, { name: 'biuro partnera', desc: 'ocena 81', tag: '260', tone: 'no' }, { name: 'nasz monitoring', desc: 'ocena 90', tag: '35', tone: 'no' }],
      note: 'Wysoka ocena nie mówi, ile osób tam jest.' }] },
    { plik: 'blad500', pytania: [4, 5, 6, 68], svg: ['warstwy', {
      title: 'Czy błąd to dobra ocena?',
      alt: 'Usługa odpowiada kodem 500.',
      rows: [{ name: 'ocena 0', desc: 'automat myśli, że to dobry adres', tag: 'atak przechodzi', tone: 'no' }, { name: 'brak danych', desc: 'osobny stan w programie', tag: 'do człowieka', tone: 'ok' }],
      note: 'Nie wpisuj liczby, której nikt nie podał.' }] },
    { plik: 'zapytania', pytania: [7, 8, 9, 67, 71, 72, 83, 84], svg: ['warstwy', {
      title: 'Skąd biorą się 23 zapytania?',
      alt: '40 alertów, limit 30.',
      rows: [{ name: 'prosty', desc: 'pyta przy każdym alercie', tag: '40', tone: 'no' }, { name: 'różne adresy', desc: 'po połączeniu alertów', tag: '21', tone: 'net' }, { name: 'minus wyjątki', desc: 'decyzję podejmie człowiek', tag: '19', tone: 'net' }, { name: 'plus powtórki', desc: '2 + 2 po błędach', tag: '23', tone: 'ok' }],
      note: 'Przy 429 poczekaj tyle, ile mówi Retry-After.' }] },
    { plik: 'klucz', pytania: [10, 11, 12, 63, 79, 87], svg: ['przeplyw', {
      title: 'To samo żądanie drugi raz',
      alt: 'Idempotency-Key.',
      steps: [{ code: 'próba 1', lines: ['klucz A', '201'], tone: 'ok' }, { code: 'awaria', lines: ['odpowiedź', 'nie doszła'], tone: 'no' }, { code: 'próba 2', lines: ['klucz A', 'ten sam'], tone: 'net' }, { code: 'wynik', lines: ['jedna', 'blokada'], tone: 'ok' }],
      note: 'Losowy klucz przy każdej próbie nie chroni.' }] },
    { plik: 'awaria', pytania: [13, 14, 15, 99, 100], svg: ['przeplyw', {
      title: 'Awaria w połowie pracy',
      alt: 'Stan zapisany po każdym kroku.',
      steps: [{ code: 'blokada', lines: ['zrobiona', 'i zapisana'], tone: 'ok' }, { code: 'awaria', lines: ['program', 'pada'], tone: 'no' }, { code: 'start', lines: ['czyta', 'stan'], tone: 'net' }, { code: 'zgłoszenie', lines: ['tylko ten', 'krok'], tone: 'ok' }],
      note: 'Nie zaczynaj od początku.' }] },
    { plik: 'nowy', pytania: [16, 17, 18, 65, 80], svg: ['warstwy', {
      title: 'Atak z oceną 4',
      alt: '203.0.113.17',
      rows: [{ name: 'reputacja', desc: 'nikt go jeszcze nie zgłosił', tag: '4', tone: 'host' }, { name: 'nasze logi', desc: 'seria prób logowania', tag: 'podejrzany', tone: 'no' }, { name: 'wynik labu', desc: 'zatrzymano 7 ataków', tag: 'z 8', tone: 'net' }],
      note: 'Brak zgłoszeń nie znaczy, że adres jest dobry.' }] },
    { plik: 'wyjatki', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Swój, ale głośny',
      alt: 'Nasz monitoring, 198.51.100.7.',
      rows: [{ name: 'bez listy', desc: 'ocena 90', tag: 'blokada', tone: 'no' }, { name: 'z listą wyjątków', desc: 'automat go nie rusza', tag: 'do człowieka', tone: 'ok' }],
      note: 'Listę ktoś musi utrzymywać.' }] },
    { plik: 'ttl', pytania: [22, 23, 24, 69, 88], svg: ['przeplyw', {
      title: 'Blokada, która sama się kończy',
      alt: 'ttl_h: 24',
      steps: [{ code: 'blokada', lines: ['data', 'i powód'], tone: 'ok' }, { code: '24 h', lines: ['działa', 'cały czas'], tone: 'net' }, { code: 'koniec', lines: ['znika', 'sama'], tone: 'ok' }, { code: 'nadal zły?', lines: ['ktoś ją', 'przedłuża'], tone: 'host' }],
      note: 'Bez TTL po roku zostaje 9000 zagadek.' }] },
    { plik: 'klikanie', pytania: [25, 26, 27, 66, 91, 92], svg: ['warstwy', {
      title: 'Czy ktoś to czyta?',
      alt: 'Prośby o zgodę.',
      rows: [{ name: '120 dziennie', desc: '2 sekundy na każdą', tag: 'odruch', tone: 'no' }, { name: 'kilka dziennie', desc: '260 osób straci dostęp', tag: 'decyzja', tone: 'ok' }, { name: 'brak odpowiedzi', desc: 'nie blokuj, przekaż dalej', tag: 'po 30 min', tone: 'net' }],
      note: 'W prośbie pokaż skutek i możliwe wybory.' }] },
    { plik: 'token', pytania: [28, 29, 30, 78], svg: ['warstwy', {
      title: 'Co zrobi złodziej tokenu?',
      alt: 'Playbook tylko odwołuje sesje.',
      rows: [{ name: 'administrator domeny', desc: 'może wszystko', tag: 'cała firma', tone: 'no' }, { name: 'zakres: sesje', desc: 'może tylko wylogować', tag: 'mała szkoda', tone: 'ok' }],
      note: 'Każda integracja dostaje osobny token.' }] },
    { plik: 'xff', pytania: [31, 32, 33, 93, 94], svg: ['przeplyw', {
      title: 'Napastnik pożycza cudzy adres',
      alt: 'X-Forwarded-For.',
      steps: [{ code: 'napastnik', lines: ['wpisuje adres', 'partnera'], tone: 'no' }, { code: 'playbook', lines: ['ufa', 'nagłówkowi'], tone: 'host' }, { code: 'blokada', lines: ['partner', 'odcięty'], tone: 'no' }, { code: 'naprawa', lines: ['tylko wpis', 'od proxy'], tone: 'ok' }],
      note: 'Limit blokad na godzinę zmniejsza szkodę.' }] },
    { plik: 'petla', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Automat goni własny ogon',
      alt: 'Kolejka rośnie co minutę.',
      steps: [{ code: 'alert', lines: ['rusza', 'playbook'], tone: 'net' }, { code: 'blokada', lines: ['robi wpis', 'w logu'], tone: 'host' }, { code: 'nowy alert', lines: ['znowu', 'playbook'], tone: 'no' }, { code: 'znacznik', lines: ['swoje wpisy', 'pomija'], tone: 'ok' }],
      note: 'Log nadal zapisuje wszystko.' }] },
    { plik: 'skrot', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Co wysłać do VirusTotal?',
      alt: 'Umowa klienta.',
      rows: [{ name: 'skrót pliku', desc: 'nie zdradza treści', tag: 'wystarczy', tone: 'ok' }, { name: 'cały plik', desc: 'mogą go pobrać inni', tag: 'ujawnienie', tone: 'no' }],
      note: 'Nieznany plik wyślij tylko po zgodzie.' }] },
    { plik: 'dwiescie1', pytania: [40, 41, 42, 77], svg: ['przeplyw', {
      title: '201, a ruch płynie',
      alt: 'Reguła w złej grupie.',
      steps: [{ code: 'POST', lines: ['blokada', '201'], tone: 'ok' }, { code: 'odczyt', lines: ['reguła', 'istnieje'], tone: 'net' }, { code: 'próba', lines: ['ruch', 'nadal płynie'], tone: 'no' }, { code: 'popraw', lines: ['właściwa', 'grupa'], tone: 'ok' }],
      note: 'Krok kończy się dopiero po udanej próbie.' }] },
    { plik: 'proces', pytania: [43, 44, 45, 75, 76], svg: ['przeplyw', {
      title: 'Najpierw proces, potem platforma',
      alt: 'Jak zacząć?',
      steps: [{ code: '1. zapisz', lines: ['ręczne', 'kroki'], tone: 'net' }, { code: '2. automat', lines: ['odczyt', 'i zgłoszenia'], tone: 'ok' }, { code: '3. próba', lines: ['pisze, co by', 'zrobił'], tone: 'host' }, { code: '4. blokady', lines: ['tylko pewne', 'przypadki'], tone: 'ok' }],
      note: 'Platforma nie naprawi złego procesu.' }] },
    { plik: 'wylacznik', pytania: [46, 47, 48, 86], svg: ['warstwy', {
      title: 'Jedna flaga na złą noc',
      alt: 'tylkoZglaszaj',
      rows: [{ name: 'wyłączona', desc: 'ocena 96', tag: 'blokada', tone: 'net' }, { name: 'włączona', desc: 'ocena 96', tag: 'do człowieka', tone: 'ok' }, { name: 'zgłoszenia i logi', desc: 'bez zmian', tag: 'działają', tone: 'ok' }],
      note: 'Przećwicz to przed incydentem.' }] },
    { plik: 'ryzyko', pytania: [49, 50, 51, 70, 81, 82], svg: ['warstwy', {
      title: 'Ile kosztuje pomyłka?',
      alt: 'Kto podejmuje decyzję?',
      rows: [{ name: 'WHOIS, zgłoszenie', desc: 'nic nie psuje', tag: 'automat', tone: 'ok' }, { name: 'blokada na 24 h', desc: 'łatwo cofnąć', tag: 'gdy pewna', tone: 'host' }, { name: 'konto prezesa', desc: 'zatrzymuje pracę', tag: 'człowiek', tone: 'no' }, { name: 'usunięcie skrzynki', desc: 'niszczy dowody', tag: 'nigdy tak', tone: 'no' }],
      note: 'Zamiast usuwać skrzynkę, odwołaj sesje.' }] },
    { plik: 'proba70', pytania: [52, 53, 54], svg: ['warstwy', {
      title: '70 na 100 to mało',
      alt: 'Tryb próbny.',
      rows: [{ name: 'zgodne', desc: 'automat i człowiek tak samo', tag: '70', tone: 'ok' }, { name: 'różne', desc: 'sprawdź każdą po kolei', tag: '30', tone: 'no' }, { name: 'pewne przypadki', desc: 'tu się nie mylił', tag: 'włącz', tone: 'ok' }],
      note: 'Średnia nie powie, które są bezpieczne.' }] },
    { plik: 'kto', pytania: [55, 56, 57, 95, 96], svg: ['warstwy', {
      title: 'Kto założył tę blokadę?',
      alt: 'Ten sam adres, dwie reguły.',
      rows: [{ name: 'konto admin', desc: 'człowiek czy automat?', tag: 'nie wiadomo', tone: 'no' }, { name: 'playbook, wersja 3', desc: 'alert A01, identyfikator', tag: 'wiadomo', tone: 'ok' }, { name: 'druga reguła', desc: 'założona ręcznie', tag: 'nie ruszaj', tone: 'host' }],
      note: 'Po cofnięciu sprawdź, czy ruch działa.' }] },
    { plik: 'limity', pytania: [58, 59, 60, 74], svg: ['warstwy', {
      title: 'Darmowe ma warunki',
      alt: 'Publiczne API VirusTotal, grudzień 2026.',
      rows: [{ name: 'na minutę', desc: 'limit zapytań', tag: '4', tone: 'host' }, { name: 'dziennie', desc: 'limit zapytań', tag: '500', tone: 'host' }, { name: 'w płatnej usłudze', desc: 'regulamin', tag: 'nie wolno', tone: 'no' }],
      note: 'Działające żądanie nie znaczy: dozwolone.' }] },
    { plik: 'granica', pytania: [85], svg: ['warstwy', {
      title: 'Tu zmienia się decyzja',
      alt: 'Próg blokady 80.',
      rows: [{ name: '49', desc: 'za mało na blokadę', tag: 'zgłoszenie', tone: 'net' }, { name: '50 i 79', desc: 'nie wiadomo', tag: 'człowiek', tone: 'host' }, { name: '80', desc: 'na 24 godziny', tag: 'blokada', tone: 'no' }],
      note: 'Testuj obie strony granicy.' }] },
    { plik: 'minuty', pytania: [89, 90, 97, 98], svg: ['warstwy', {
      title: 'Ile czasu naprawdę zostaje?',
      alt: 'Minuty na tydzień.',
      rows: [{ name: 'ręcznie', desc: '40 alertów po 6 minut, 5 dni', tag: '1200', tone: 'host' }, { name: 'decyzje', desc: '5 po 4 minuty, 5 dni', tag: '100', tone: 'net' }, { name: 'utrzymanie', desc: 'raz w tygodniu', tag: '15', tone: 'net' }, { name: 'oszczędność', desc: '1200 minus 115', tag: '1085', tone: 'ok' }],
      note: 'Odejmij jeszcze koszt budowy i pomyłek.' }] },
  ],
  '02': [
    { plik: 'przesuniecie', pytania: [1, 2, 3, 61], svg: ['warstwy', {
      title: 'Jedenaste słowo to nie zawsze adres',
      alt: 'split()[10] na dwóch wierszach.',
      rows: [{ name: 'for root from', desc: '11. słowo to adres', tag: '192.0.2.1', tone: 'ok' }, { name: 'invalid user admin', desc: 'dwa słowa więcej', tag: 'admin', tone: 'no' }, { name: 'wzorzec', desc: 'szuka tekstu po from', tag: '192.0.2.1', tone: 'ok' }],
      note: '44 próby dostał adres o nazwie admin.' }] },
    { plik: 'powtorki', pytania: [4, 5, 6, 62, 65, 81, 82], svg: ['warstwy', {
      title: 'Wiersze czy próby?',
      alt: 'Prawdziwy log SSH.',
      rows: [{ name: 'zwykłe wiersze', desc: 'jedna próba na wiersz', tag: '522', tone: 'net' }, { name: '2 wiersze powtórek', desc: '2 razy 5 prób', tag: '10', tone: 'host' }, { name: 'grep -c', desc: 'liczy wiersze', tag: '524', tone: 'no' }, { name: 'wszystkie próby', desc: '522 + 10', tag: '532', tone: 'ok' }],
      note: 'Obie liczby są prawdziwe, ale o czym innym.' }] },
    { plik: 'spacja', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Konto, które zaczyna się spacją',
      alt: 'Wiersz 189 z prawdziwego logu.',
      rows: [{ name: 'konto: znaki bez spacji', desc: 'wzorzec staje na spacji', tag: 'zgubione', tone: 'no' }, { name: 'konto: dowolny tekst', desc: 'obejmuje także spacje', tag: 'znalezione', tone: 'ok' }],
      note: 'Ten wiersz dodaj do testów.' }] },
    { plik: 'cisza', pytania: [10, 11, 12, 78, 84], svg: ['warstwy', {
      title: 'Zero błędów czy zero wiedzy?',
      alt: 'except: pass',
      rows: [{ name: 'po cichu', desc: 'wiersz znika bez śladu', tag: '0 błędów', tone: 'no' }, { name: 'z licznikiem', desc: 'numer trafia na listę', tag: 'widać', tone: 'ok' }, { name: 'kontrola', desc: 'rozpoznane + pominięte', tag: 'całość', tone: 'net' }],
      note: 'Raport zawsze podaje liczbę pominiętych.' }] },
    { plik: 'mediana', pytania: [13, 14, 15, 63, 69, 70], svg: ['warstwy', {
      title: 'Jeden olbrzym psuje średnią',
      alt: '24 źródła, największe ma 286 prób.',
      rows: [{ name: 'średnia', desc: '22,2 próby', tag: 'próg 195,6', tone: 'host' }, { name: 'wynik', desc: 'reszta schowana pod progiem', tag: '1 adres', tone: 'no' }, { name: 'mediana', desc: '4 próby', tag: 'próg 17', tone: 'net' }, { name: 'wynik', desc: 'widać też mniejsze ataki', tag: '6 adresów', tone: 'ok' }],
      note: 'Mediana nie patrzy, jak wielki jest największy.' }] },
    { plik: 'mad', pytania: [87, 88], svg: ['warstwy', {
      title: 'Licz MAD krok po kroku',
      alt: 'Liczby prób: 2, 3, 4, 5, 60.',
      rows: [{ name: 'mediana', desc: 'środkowa z pięciu', tag: '4', tone: 'net' }, { name: 'odległości', desc: '0, 1, 1, 2, 56', tag: 'środkowa 1', tone: 'net' }, { name: 'próg', desc: '4 + 3,5 razy 1,4826 razy 1', tag: '9,19', tone: 'ok' }, { name: 'ponad progiem', desc: 'jedna wartość', tag: '60', tone: 'no' }],
      note: 'Gdy MAD wynosi 0, ustaw próg ręcznie.' }] },
    { plik: 'rok', pytania: [16, 17, 18, 71], svg: ['przeplyw', {
      title: 'Sylwester bez roku',
      alt: 'Log czytany w styczniu 2027.',
      steps: [{ code: 'Dec 31', lines: ['w logu', 'brak roku'], tone: 'host' }, { code: 'Jan 1', lines: ['w logu', 'brak roku'], tone: 'host' }, { code: 'źle', lines: ['grudzień', '2027'], tone: 'no' }, { code: 'dobrze', lines: ['grudzień', '2026'], tone: 'ok' }],
      note: 'Rok weź z daty pliku i kolejności.' }] },
    { plik: 'wersja', pytania: [19, 20, 21], svg: ['warstwy', {
      title: '10.2.0.1: adres czy wersja?',
      alt: 'Cztery liczby z kropkami.',
      rows: [{ name: 'version 10.2.0.1', desc: 'słowo przed liczbą', tag: 'wersja', tone: 'host' }, { name: 'from 10.2.0.1', desc: 'słowo przed liczbą', tag: 'adres', tone: 'ok' }, { name: 'sam wzorzec', desc: 'nie zna sensu', tag: 'oba', tone: 'no' }],
      note: 'Zły wskaźnik może zablokować własny serwer.' }] },
    { plik: 'timeout', pytania: [22, 23, 24, 73, 92], svg: ['warstwy', {
      title: 'Jak długo czekać?',
      alt: 'Usługa nie odpowiada.',
      rows: [{ name: 'bez timeout', desc: 'skrypt stoi', tag: 'bez końca', tone: 'no' }, { name: 'timeout=10', desc: 'zapisuje błąd i idzie dalej', tag: '10 s', tone: 'ok' }, { name: 'Retry-After: 3600', desc: 'min() skraca czekanie', tag: '60 s', tone: 'net' }],
      note: 'requests nie ma domyślnego limitu.' }] },
    { plik: 'klucz', pytania: [25, 26, 27, 52, 53, 54, 72, 94], svg: ['warstwy', {
      title: 'Kto zobaczy klucz API?',
      alt: 'Cztery miejsca.',
      rows: [{ name: 'kod w Git', desc: 'każdy z repozytorium', tag: 'na zawsze', tone: 'no' }, { name: 'argument', desc: 'każdy, kto wpisze ps', tag: 'podczas pracy', tone: 'no' }, { name: 'plik 644', desc: 'każdy na tym komputerze', tag: 'zawsze', tone: 'host' }, { name: 'plik 600', desc: 'tylko właściciel', tag: 'dobrze', tone: 'ok' }],
      note: 'Ujawniony klucz odwołaj, a nie tylko usuń.' }] },
    { plik: 'defang', pytania: [28, 29, 30, 68, 89, 90], svg: ['warstwy', {
      title: 'Adres, którego nie klikniesz',
      alt: 'Zapis w raporcie.',
      rows: [{ name: 'https://zly.example', desc: 'program robi z tego link', tag: 'klik', tone: 'no' }, { name: 'hXXps://zly[.]example', desc: 'zwykły tekst', tag: 'bezpieczny', tone: 'ok' }, { name: 'do zapory', desc: 'narzędzie musi go znać', tag: 'zwykły zapis', tone: 'net' }],
      note: 'Popraw szablon, a nie każdy raport osobno.' }] },
    { plik: 'kopie', pytania: [31, 32, 33, 93], svg: ['przeplyw', {
      title: 'Dwie kopie, dwa zgłoszenia',
      alt: 'Skrypt trwa dłużej niż odstęp.',
      steps: [{ code: '12:00', lines: ['kopia 1', 'pracuje'], tone: 'net' }, { code: '13:00', lines: ['cron włącza', 'kopię 2'], tone: 'no' }, { code: 'obie', lines: ['to samo', 'zgłoszenie'], tone: 'no' }, { code: 'z blokadą', lines: ['kopia 2', 'kończy'], tone: 'ok' }],
      note: 'systemd sam nie włączy drugiej kopii.' }] },
    { plik: 'pusty', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Pusty raport to nie spokój',
      alt: 'Zmienił się format logu.',
      steps: [{ code: 'nowy format', lines: ['wzorzec', 'nie pasuje'], tone: 'host' }, { code: 'raport', lines: ['0', 'ataków'], tone: 'no' }, { code: 'licznik', lines: ['prawie wszystko', 'niezrozumiane'], tone: 'net' }, { code: 'alert', lines: ['już', 'pierwszego dnia'], tone: 'ok' }],
      note: 'Cisza skryptu też powinna alarmować.' }] },
    { plik: 'pickle', pytania: [37, 38, 39, 74], svg: ['warstwy', {
      title: 'Który plik może uruchomić kod?',
      alt: 'Plik od obcej osoby.',
      rows: [{ name: 'pickle', desc: 'przy wczytaniu wywoła funkcję', tag: 'może', tone: 'no' }, { name: 'JSON', desc: 'tekst i liczby', tag: 'nie', tone: 'ok' }, { name: 'CSV', desc: 'w Pythonie to zwykły tekst', tag: 'nie', tone: 'ok' }],
      note: 'CSV jest groźny dopiero w arkuszu.' }] },
    { plik: 'formula', pytania: [40, 41, 42, 99, 100], svg: ['warstwy', {
      title: 'Nazwa konta zamienia się w formułę',
      alt: 'Raport otwarty w Excelu.',
      rows: [{ name: '=HYPERLINK(...)', desc: 'arkusz to wykona', tag: 'formuła', tone: 'no' }, { name: 'apostrof na początku', desc: 'arkusz pokazuje znaki', tag: 'tekst', tone: 'ok' }, { name: 'JSON', desc: 'bez żadnych zmian', tag: 'oryginał', tone: 'net' }],
      note: 'Moduł csv przed tym nie chroni.' }] },
    { plik: 'konta', pytania: [43, 44, 45, 77, 95, 96], svg: ['warstwy', {
      title: 'Trzy sposoby zgadywania',
      alt: 'Prawdziwe źródła z logu.',
      rows: [{ name: '187[.]141[.]143[.]180', desc: '80 prób', tag: '28 kont', tone: 'no' }, { name: '103[.]99[.]0[.]122', desc: '46 prób, 0,4 na minutę', tag: '19 kont', tone: 'no' }, { name: '183[.]62[.]140[.]253', desc: '286 prób w 10 minut', tag: '10 kont', tone: 'no' }],
      note: 'Próg tempa nie zauważy drugiego.' }] },
    { plik: 'sukces', pytania: [46, 47, 48, 64, 97, 98], svg: ['warstwy', {
      title: 'Jeden wiersz ważniejszy niż 532',
      alt: '09:32:20, konto fztu.',
      rows: [{ name: 'Failed', desc: 'ktoś próbował', tag: '532', tone: 'host' }, { name: 'Accepted', desc: 'ktoś wszedł', tag: '1', tone: 'no' }, { name: 'błędy tego adresu', desc: 'nikt stąd nie zgadywał', tag: '0', tone: 'net' }],
      note: 'Hasło mogło pochodzić z wycieku. Zapytaj osobę.' }] },
    { plik: 'pamiec', pytania: [49, 50, 51], svg: ['warstwy', {
      title: '286 razy to samo pytanie',
      alt: 'Jeden adres w usłudze reputacji.',
      rows: [{ name: 'bez pamięci', desc: 'pytanie przy każdej próbie', tag: '286', tone: 'no' }, { name: 'z pamięcią', desc: 'odpowiedź na cały dzień', tag: '1', tone: 'ok' }],
      note: 'Porównaj liczbę zapytań z liczbą adresów.' }] },
    { plik: 'sum', pytania: [55, 56, 57, 67], svg: ['warstwy', {
      title: 'count czy sum?',
      alt: 'Kolumna ile w DataFrame.',
      rows: [{ name: 'wiersz 1', desc: 'jedna próba', tag: 'ile = 1', tone: 'net' }, { name: 'wiersz 2', desc: 'powtórzenie', tag: 'ile = 5', tone: 'net' }, { name: 'count', desc: 'liczy wiersze', tag: '2', tone: 'no' }, { name: 'sum', desc: 'dodaje pole ile', tag: '6', tone: 'ok' }],
      note: 'Sprawdź oba sposoby na jednym adresie.' }] },
    { plik: 'kontekst', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Czyj to adres?',
      alt: 'Skrypt z listą zasobów.',
      rows: [{ name: 'adres z listy', desc: 'biuro partnera', tag: 'znany', tone: 'ok' }, { name: 'adres serwera', desc: 'nasza usługa', tag: 'znany', tone: 'ok' }, { name: 'reszta', desc: 'tu zacznij pracę', tag: 'nieznany', tone: 'no' }],
      note: 'Publiczna reputacja nie zna partnerów.' }] },
    { plik: 'falszywy', pytania: [66, 85, 86], svg: ['warstwy', {
      title: 'Adres wpisany w nazwę konta',
      alt: 'x from 192.0.2.99 port 1 ssh2',
      rows: [{ name: 'search', desc: 'bierze pierwsze from', tag: '192.0.2.99', tone: 'no' }, { name: 'fullmatch', desc: 'bierze from z końca', tag: '203.0.113.9', tone: 'ok' }],
      note: 'Koniec wiersza pisze serwer, nie napastnik.' }] },
    { plik: 'grupa', pytania: [76], svg: ['warstwy', {
      title: 'Ta sama grupa, dwa języki',
      alt: 'Nazwana grupa ip.',
      rows: [{ name: 'Python', desc: 'z literą P', tag: '(?P<ip>...)', tone: 'net' }, { name: 'Java', desc: 'bez litery P', tag: '(?<ip>...)', tone: 'ok' }],
      note: 'Wzorzec z Pythona w Javie zgłosi błąd.' }] },
    { plik: 'nic', pytania: [91], svg: ['warstwy', {
      title: 'None to nie zero',
      alt: 'Usługa nie odpowiedziała.',
      rows: [{ name: '0', desc: 'ktoś ocenił adres jako dobry', tag: 'przepuść', tone: 'no' }, { name: 'None', desc: 'oceny nie udało się pobrać', tag: 'pyta człowieka', tone: 'ok' }],
      note: 'Nie zamieniaj braku danych na liczbę.' }] },
  ],
  '03': [
    { plik: 'zatruty', pytania: [1, 2, 3, 64, 68], svg: ['przeplyw', {
      title: 'Jeden zły rekord i osiem dobrych',
      alt: '10 rekordów, drugi uszkodzony.',
      steps: [{ code: 'rekord 0', lines: ['obsłużony', 'dobrze'], tone: 'ok' }, { code: 'rekord 1', lines: ['błąd', 'w kółko'], tone: 'no' }, { code: 'rekordy 2-9', lines: ['czekają', 'całą noc'], tone: 'host' }, { code: 'z DLT', lines: ['1 na bok', 'reszta jedzie'], tone: 'ok' }],
      note: 'Partycję czyta się po kolei.' }] },
    { plik: 'klucz', pytania: [4, 5, 6, 67, 74], svg: ['przeplyw', {
      title: 'Awaria w najgorszej chwili',
      alt: 'Po zapisie, przed zatwierdzeniem.',
      steps: [{ code: 'zapis', lines: ['zgłoszenie', 'powstało'], tone: 'ok' }, { code: 'awaria', lines: ['pozycji', 'nie zapisano'], tone: 'no' }, { code: 'drugi raz', lines: ['ten sam', 'alert'], tone: 'host' }, { code: 'klucz', lines: ['serwer', 'go zna'], tone: 'ok' }],
      note: '15 powtórek w labie nie dało duplikatu.' }] },
    { plik: 'bledy', pytania: [7, 8, 9, 10, 11, 12, 69, 83, 84], svg: ['warstwy', {
      title: 'Ponowić czy odłożyć?',
      alt: 'Rodzaj błędu decyduje.',
      rows: [{ name: '503, 429, timeout', desc: 'za chwilę może się udać', tag: 'ponów', tone: 'ok' }, { name: 'ucięty JSON, 400', desc: 'dane się nie naprawią', tag: 'DLT', tone: 'host' }, { name: '401', desc: 'wygasł token usługi', tag: 'stop i alarm', tone: 'no' }],
      note: 'Po timeout zapis mógł się już udać.' }] },
    { plik: 'dlt', pytania: [13, 14, 15, 55, 56, 57, 91, 92], svg: ['przeplyw', {
      title: 'Boczny tor ma właściciela',
      alt: 'Droga złego rekordu.',
      steps: [{ code: 'DLT', lines: ['treść', 'i powód'], tone: 'host' }, { code: 'alarm', lines: ['ktoś ma', 'zadanie'], tone: 'net' }, { code: 'poprawka', lines: ['przyczyna', 'usunięta'], tone: 'ok' }, { code: 'ponów', lines: ['jeden', 'raz'], tone: 'ok' }],
      note: 'Nagły wzrost w DLT też jest sygnałem.' }] },
    { plik: 'okna', pytania: [16, 17, 18, 70, 85], svg: ['warstwy', {
      title: 'Granica minuty przecina atak',
      alt: 'Sekundy 45, 48, 51 | 63, 66, 69. Próg 5.',
      rows: [{ name: 'okno stałe 1', desc: '45, 48, 51', tag: '3: cisza', tone: 'no' }, { name: 'okno stałe 2', desc: '63, 66, 69', tag: '3: cisza', tone: 'no' }, { name: 'okno przesuwne', desc: 'wszystkie w 24 sekundach', tag: '6: alert', tone: 'ok' }],
      note: 'Okno stałe zaczyna liczyć od nowa.' }] },
    { plik: 'osiem', pytania: [86], svg: ['warstwy', {
      title: '8 prób i nadal cisza',
      alt: 'Próg 5 w oknie stałym.',
      rows: [{ name: 'tuż przed minutą', desc: 'o jedną za mało', tag: '4', tone: 'host' }, { name: 'tuż po minucie', desc: 'znowu o jedną za mało', tag: '4', tone: 'host' }, { name: 'razem', desc: 'w kilka sekund', tag: '8', tone: 'no' }],
      note: 'Każde okno widzi tylko swoją połowę.' }] },
    { plik: 'cisza', pytania: [19, 20, 21, 71, 87, 88], svg: ['przeplyw', {
      title: 'Jeden atak, jeden alert',
      alt: 'Klasa Wykrywacz.',
      steps: [{ code: '63', lines: ['czwarty', 'błąd'], tone: 'net' }, { code: '66', lines: ['piąty', 'alert'], tone: 'no' }, { code: '69 i 72', lines: ['cisza', '10 minut'], tone: 'ok' }, { code: 'po ciszy', lines: ['znowu może', 'alarmować'], tone: 'net' }],
      note: 'Czas podajesz w danych, więc test nie czeka.' }] },
    { plik: 'partycje', pytania: [22, 23, 24, 61, 62, 89], svg: ['warstwy', {
      title: 'Klucz pilnuje kolejności',
      alt: 'Logowanie i blokada jednego adresu.',
      rows: [{ name: 'bez klucza', desc: 'dwie różne partycje', tag: 'bez kolejności', tone: 'no' }, { name: 'klucz: adres IP', desc: 'ta sama partycja', tag: 'po kolei', tone: 'ok' }],
      note: 'Kolejność jest pewna tylko w partycji.' }] },
    { plik: 'commit', pytania: [25, 26, 27, 63], svg: ['warstwy', {
      title: 'Co zapisać najpierw?',
      alt: 'Awaria pomiędzy dwoma krokami.',
      rows: [{ name: 'pozycja, potem skutek', desc: 'nikt nie wróci do alertu', tag: 'alert ginie', tone: 'no' }, { name: 'skutek, potem pozycja', desc: 'alert przyjdzie drugi raz', tag: 'powtórka', tone: 'host' }, { name: 'skutek z kluczem', desc: 'serwer pozna powtórkę', tag: 'dobrze', tone: 'ok' }],
      note: 'Kafka: co najmniej raz.' }] },
    { plik: 'timeout', pytania: [28, 29, 30], svg: ['warstwy', {
      title: '20 minut na jedną odpowiedź',
      alt: 'Serwer zgłoszeń wisi.',
      rows: [{ name: 'bez limitu', desc: 'cała partycja czeka', tag: '20 min', tone: 'no' }, { name: 'limit połączenia', desc: 'czy serwer w ogóle żyje?', tag: 'kilka s', tone: 'ok' }, { name: 'limit odpowiedzi', desc: 'czy odpowiada na czas?', tag: 'kilka s', tone: 'ok' }],
      note: 'Więcej wątków zawiśnie tak samo.' }] },
    { plik: 'mapa', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Mapa, która tylko rośnie',
      alt: 'Licznik dla każdego adresu.',
      rows: [{ name: 'bez limitu', desc: 'napastnik zmienia adresy', tag: 'brak pamięci', tone: 'no' }, { name: 'MAKS_ADRESOW', desc: 'najdawniejszy wypada', tag: '100 000', tone: 'ok' }],
      note: 'Więcej pamięci tylko odkłada awarię.' }] },
    { plik: 'spoznione', pytania: [34, 35, 36, 72], svg: ['warstwy', {
      title: 'Którą godzinę liczyć?',
      alt: 'Okno minutowe, czas łaski 10 s.',
      rows: [{ name: 'czas przyjścia', desc: 'stare zdarzenia udają nowe', tag: 'źle', tone: 'no' }, { name: 'spóźnione o 4 s', desc: 'mieści się w czasie łaski', tag: 'liczy się', tone: 'ok' }, { name: 'spóźnione o 40 s', desc: 'okno już zamknięte', tag: 'pominięte', tone: 'host' }],
      note: 'Używaj czasu zdarzenia.' }] },
    { plik: 'dlugosc', pytania: [37, 38, 39, 78, 93, 94], svg: ['przeplyw', {
      title: 'Liczba, która kłamie',
      alt: 'Plik pcap ma 300 bajtów.',
      steps: [{ code: 'długość', lines: ['FF FF FF FF', 'z pliku'], tone: 'no' }, { code: 'int', lines: ['to jest', '-1'], tone: 'no' }, { code: 'long', lines: ['4 294 967', '295'], tone: 'host' }, { code: 'kontrola', lines: ['za duża:', 'odmowa'], tone: 'ok' }],
      note: 'Tablicę twórz dopiero po kontroli.' }] },
    { plik: 'acl', pytania: [40, 41, 42, 95, 96], svg: ['warstwy', {
      title: 'Kto może dopisać alert?',
      alt: 'Trzy konta w brokerze.',
      rows: [{ name: 'siem', desc: 'nadawca alertów', tag: 'zapis', tone: 'ok' }, { name: 'zgloszenia', desc: 'czyta alerty, pisze do DLT', tag: 'odczyt', tone: 'net' }, { name: 'analityk', desc: 'czyta tylko DLT', tag: 'odczyt', tone: 'net' }, { name: 'ktoś obcy', desc: 'nie ma konta', tag: 'odmowa', tone: 'no' }],
      note: 'TLS chroni drogę, ACL prawa.' }] },
    { plik: 'watki', pytania: [43, 44, 45, 76], svg: ['warstwy', {
      title: '10 wątków, 3 partycje',
      alt: 'Jedna grupa czytelników.',
      rows: [{ name: '3 wątki', desc: 'każdy ma swoją partycję', tag: 'pracują', tone: 'ok' }, { name: '7 wątków', desc: 'nie ma dla nich partycji', tag: 'czekają', tone: 'host' }],
      note: 'Wątek ponad liczbę partycji nie pomaga.' }] },
    { plik: 'kontrakt', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Nowe pole: kraj',
      alt: 'Co zrobi stary odbiorca?',
      rows: [{ name: 'odrzuca nieznane', desc: 'nowe pole to dla niego błąd', tag: 'stoi', tone: 'no' }, { name: 'pomija nieznane', desc: 'czyta to, co zna', tag: 'działa', tone: 'ok' }],
      note: 'Usunięcie pola to już nowa wersja.' }] },
    { plik: 'dwiewersje', pytania: [49, 50, 51, 79, 99, 100], svg: ['warstwy', {
      title: 'Suma może kłamać',
      alt: 'Python i Java na tym samym logu.',
      rows: [{ name: 'źródło A', desc: 'Python 80, Java 75', tag: 'minus 5', tone: 'no' }, { name: 'źródło B', desc: 'Python 20, Java 25', tag: 'plus 5', tone: 'no' }, { name: 'suma', desc: 'Python 100, Java 100', tag: 'niby równo', tone: 'host' }],
      note: 'Przykład. Porównuj wynik każdego źródła.' }] },
    { plik: 'transakcja', pytania: [52, 53, 54, 75], svg: ['warstwy', {
      title: 'Dokąd sięga transakcja?',
      alt: 'Kafka i obce API.',
      rows: [{ name: 'rekordy w tematach', desc: 'należą do Kafki', tag: 'w środku', tone: 'ok' }, { name: 'pozycja czytelnika', desc: 'należy do Kafki', tag: 'w środku', tone: 'ok' }, { name: 'zgłoszenie w API', desc: 'obcy serwis', tag: 'na zewnątrz', tone: 'no' }],
      note: 'Za tą granicą działa klucz.' }] },
    { plik: 'log', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co zapisać przy błędzie?',
      alt: 'Alert zawiera e-mail klienta.',
      rows: [{ name: 'cała treść', desc: 'czyta ją każdy z dostępem', tag: 'wyciek', tone: 'no' }, { name: 'ID, partycja, pozycja', desc: 'rekord znajdziesz w Kafce', tag: 'wystarczy', tone: 'ok' }],
      note: 'Sprawdź też tekst samego wyjątku.' }] },
    { plik: 'liczby', pytania: [65, 66, 81, 82], svg: ['warstwy', {
      title: 'Skąd 215 żądań?',
      alt: 'Lab z 215 rekordami.',
      rows: [{ name: 'różne alerty', desc: 'tyle ma być zgłoszeń', tag: '200', tone: 'ok' }, { name: 'powtórki nadawcy', desc: 'ten sam alert dwa razy', tag: '10', tone: 'host' }, { name: 'powtórki po awarii', desc: 'brak zapisanej pozycji', tag: '5', tone: 'host' }, { name: 'do DLT', desc: '3 uszkodzone i 2 z 503', tag: '5', tone: 'no' }],
      note: 'Z kluczem 200 zgłoszeń, bez klucza 215.' }] },
    { plik: 'tempo', pytania: [80, 90, 97, 98], svg: ['warstwy', {
      title: 'Czy usługa nadąży?',
      alt: 'Przychodzi 100 alertów na sekundę.',
      rows: [{ name: '75 ms, 1 partycja', desc: '1000 dzielone przez 75', tag: '13 na s', tone: 'host' }, { name: '75 ms, 3 partycje', desc: 'kolejka rośnie', tag: '40 na s', tone: 'no' }, { name: '25 ms, 3 partycje', desc: 'krótsza obsługa', tag: '120 na s', tone: 'ok' }],
      note: 'Gorący klucz i tak trafi do jednej partycji.' }] },
    { plik: 'obiekty', pytania: [77], svg: ['warstwy', {
      title: 'Nie odtwarzaj cudzych obiektów',
      alt: 'Dane od obcej osoby.',
      rows: [{ name: 'ObjectInputStream', desc: 'nadawca wybiera klasy', tag: 'może kod', tone: 'no' }, { name: 'JSON do rekordu', desc: 'ty wybierasz pola', tag: 'tylko dane', tone: 'ok' }],
      note: 'Potem i tak sprawdź wartości pól.' }] },
  ],
  '04': [
    { plik: 'trojka', pytania: [1, 2, 3, 64, 65], svg: ['warstwy', {
      title: 'Trzy pola, jeden alert',
      alt: 'poczta + skrzynka-zgloszen + sourceRef',
      rows: [{ name: 'M-1 pierwszy raz', desc: 'nowa trójka', tag: '201', tone: 'ok' }, { name: 'M-1 drugi raz', desc: 'ta trójka już jest', tag: '400', tone: 'host' }, { name: 'losowy numer', desc: 'zawsze nowa trójka', tag: 'duplikat', tone: 'no' }],
      note: 'sourceRef licz z Message-ID, a nie losuj.' }] },
    { plik: 'polacz', pytania: [4, 5, 6, 68, 80], svg: ['przeplyw', {
      title: 'Dwa maile, wspólna domena',
      alt: '5 śladów zmienia się w 4.',
      steps: [{ code: 'M-1', lines: ['Pilna', 'faktura'], tone: 'net' }, { code: 'M-2', lines: ['Zmiana', 'hasła'], tone: 'net' }, { code: 'wspólne', lines: ['javaqvest', '.example'], tone: 'no' }, { code: 'sprawa', lines: ['jedna,', '4 ślady'], tone: 'ok' }],
      note: 'Tytuły różne, a ślad ten sam.' }] },
    { plik: 'robot', pytania: [7, 8, 9, 69, 77, 89, 90], svg: ['warstwy', {
      title: 'Co mógł zrobić robot?',
      alt: 'Gotowy profil analyst w TheHive 6.0.0.',
      rows: [{ name: 'utwórz szablon', desc: 'brak prawa', tag: '403', tone: 'ok' }, { name: 'utwórz konto', desc: 'brak prawa', tag: '403', tone: 'ok' }, { name: 'usuń sprawę', desc: 'udało się', tag: '204', tone: 'no' }],
      note: 'Testuj też to, co ma się nie udać.' }] },
    { plik: 'obowiazkowe', pytania: [10, 11, 12, 66, 67], svg: ['warstwy', {
      title: 'Czego pilnuje szablon?',
      alt: 'Phishing: 7 zadań, 2 obowiązkowe.',
      rows: [{ name: 'zachowaj .eml', desc: 'bez tego nie ma dowodu', tag: 'obowiązkowe', tone: 'no' }, { name: 'kto podał hasło?', desc: 'bez tego konto jest otwarte', tag: 'obowiązkowe', tone: 'no' }, { name: 'pozostałe 5', desc: 'pomagają nic nie pominąć', tag: 'zalecane', tone: 'net' }],
      note: 'Z otwartym obowiązkowym: kod 400.' }] },
    { plik: 'tlp', pytania: [13, 14, 15, 70], svg: ['warstwy', {
      title: 'Analizator, który odmawia',
      alt: 'max_tlp = 2',
      rows: [{ name: 'CLEAR', desc: '0', tag: 'działa', tone: 'ok' }, { name: 'GREEN', desc: '1', tag: 'działa', tone: 'ok' }, { name: 'AMBER', desc: '2', tag: 'działa', tone: 'ok' }, { name: 'RED', desc: '3', tag: 'odmowa', tone: 'no' }],
      note: 'Nie obniżaj oznaczenia, żeby ruszył.' }] },
    { plik: 'brakdanych', pytania: [16, 17, 18, 73], svg: ['warstwy', {
      title: 'info to nie safe',
      alt: 'Cztery odpowiedzi analizatora.',
      rows: [{ name: 'safe', desc: 'to nasza domena', tag: 'znana', tone: 'ok' }, { name: 'suspicious', desc: 'jedna litera inna niż nasza', tag: 'podejrzana', tone: 'host' }, { name: 'malicious', desc: 'była w dawnej sprawie', tag: 'znana, zła', tone: 'no' }, { name: 'info', desc: 'nikt o niej nie słyszał', tag: 'nie wiadomo', tone: 'net' }],
      note: 'Nowa domena oszusta też da info.' }] },
    { plik: 'ioc', pytania: [19, 20, 21, 61, 79, 95, 96], svg: ['warstwy', {
      title: 'Od śladu do IoC',
      alt: 'Co można wysłać do MISP?',
      rows: [{ name: 'obserwabla', desc: 'coś, co zauważono', tag: 'jeszcze nie', tone: 'net' }, { name: 'IoC', desc: 'związek z atakiem potwierdzony', tag: 'wyślij', tone: 'ok' }, { name: 'nasz serwer', desc: 'był celem, nie sprawcą', tag: 'nigdy', tone: 'no' }],
      note: 'Partner mógłby zablokować naszą pocztę.' }] },
    { plik: 'konta', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Kto to zrobił?',
      alt: 'Wpis w dzienniku sprawy.',
      rows: [{ name: 'soc', desc: 'pięć osób zna hasło', tag: 'nie wiadomo', tone: 'no' }, { name: 'własne konto i MFA', desc: 'jedna osoba', tag: 'wiadomo', tone: 'ok' }],
      note: 'Gdy ktoś odchodzi, wyłączasz jedno konto.' }] },
    { plik: 'haslo', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Hasło w notatce',
      alt: 'Sprawę widzi 30 osób.',
      steps: [{ code: 'notatka', lines: ['hasło', 'klienta'], tone: 'no' }, { code: 'kto widział?', lines: ['lista', 'dostępu'], tone: 'host' }, { code: 'zmień hasło', lines: ['stare', 'nie działa'], tone: 'ok' }, { code: 'usuń wpis', lines: ['z widoku', 'notatki'], tone: 'net' }],
      note: 'Samo skasowanie notatki nie wystarczy.' }] },
    { plik: 'limity', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Limit skończył się o 10:00',
      alt: 'Zapytania na jeden alert.',
      rows: [{ name: 'wszystkie', desc: 'także przy newsletterze', tag: '9', tone: 'no' }, { name: 'mały zestaw', desc: 'resztę włącza człowiek', tag: '2', tone: 'ok' }],
      note: 'Liczba 2 to przykład. Dobierz własny zestaw.' }] },
    { plik: 'czasy', pytania: [31, 32, 33, 91, 92], svg: ['przeplyw', {
      title: 'Od zdarzenia do zamknięcia',
      alt: 'Trzy odcinki czasu.',
      steps: [{ code: '08:00', lines: ['zdarzenie', 'start'], tone: 'no' }, { code: '08:12', lines: ['alert', 'po 12 min'], tone: 'host' }, { code: '08:20', lines: ['przyjęcie', 'po 8 min'], tone: 'net' }, { code: '11:00', lines: ['zamknięcie', '3 h od startu'], tone: 'ok' }],
      note: 'Czas wysłania to nie czas zdarzenia.' }] },
    { plik: 'responder', pytania: [34, 35, 36, 62, 63], svg: ['warstwy', {
      title: 'Pyta czy działa?',
      alt: 'Dwa rodzaje programów w Cortex.',
      rows: [{ name: 'analizator', desc: 'ocenia domenę', tag: 'sam', tone: 'ok' }, { name: 'responder', desc: 'blokuje dostawcę', tag: 'za zgodą', tone: 'host' }, { name: 'responder sam', desc: 'po jednym wyniku', tag: 'pomyłka boli', tone: 'no' }],
      note: 'Zapisuj, kto uruchomił i dlaczego.' }] },
    { plik: 'plik', pytania: [37, 38, 39, 78, 88], svg: ['warstwy', {
      title: 'Skrót czy cały plik?',
      alt: 'Umowa klienta.',
      rows: [{ name: 'skrót', desc: 'nie zdradza treści', tag: 'najpierw', tone: 'ok' }, { name: 'lokalny sandbox', desc: 'plik zostaje w firmie', tag: 'potem', tone: 'net' }, { name: 'publiczny skaner', desc: 'mogą go pobrać inni', tag: 'nie', tone: 'no' }],
      note: 'Sprawdź tryb analizatora.' }] },
    { plik: 'szablon', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Lista, którą ktoś przeczyta',
      alt: 'Szablon sprawy.',
      rows: [{ name: '40 zadań', desc: 'wykonano 6', tag: 'ważne giną', tone: 'no' }, { name: 'kilka zadań', desc: 'obowiązkowe oznaczone', tag: 'da się użyć', tone: 'ok' }],
      note: 'Sprawdź 20 ostatnich spraw i usuń zbędne.' }] },
    { plik: 'licencja', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Dzień 15',
      alt: 'Instalacja próbna TheHive.',
      steps: [{ code: 'dzień 0', lines: ['działa', 'wszystko'], tone: 'ok' }, { code: 'dzień 14', lines: ['koniec', 'próby'], tone: 'host' }, { code: 'dzień 15', lines: ['tylko', 'odczyt'], tone: 'no' }, { code: 'licencja', lines: ['zapis', 'wraca'], tone: 'ok' }],
      note: 'Ustaw przypomnienie przed terminem.' }] },
    { plik: 'kopia', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Gdzie są sprawy?',
      alt: 'Kontener został usunięty.',
      rows: [{ name: 'w kontenerze', desc: 'znikają razem z nim', tag: 'stracone', tone: 'no' }, { name: 'na wolumenie', desc: 'przetrwają kontener', tag: 'są', tone: 'host' }, { name: 'w kopii', desc: 'przetrwają też wolumen', tag: 'odtworzone', tone: 'ok' }],
      note: 'Kopię trzeba choć raz odtworzyć.' }] },
    { plik: 'komunikat', pytania: [49, 50, 51, 83], svg: ['warstwy', {
      title: 'Dwa razy 400',
      alt: 'Kod nie wystarcza.',
      rows: [{ name: 'already exists', desc: 'alert już jest', tag: 'w porządku', tone: 'ok' }, { name: 'title is missing', desc: 'program wysłał złe dane', tag: 'błąd', tone: 'no' }, { name: 'nowy tekst', desc: 'po aktualizacji TheHive', tag: 'test to złapie', tone: 'host' }],
      note: 'Testuj z prawdziwym kontenerem.' }] },
    { plik: 'pola', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Tekst czy ślad?',
      alt: 'Adres 203.0.113.9 w alercie.',
      rows: [{ name: 'w opisie', desc: 'przeczyta go tylko człowiek', tag: 'nie połączy', tone: 'no' }, { name: 'w observables', desc: 'system szuka podobnych spraw', tag: 'połączy', tone: 'ok' }],
      note: 'Popraw mapowanie pól w SIEM.' }] },
    { plik: 'wynik', pytania: [55, 56, 57, 76], svg: ['warstwy', {
      title: 'Zamknięta, i co dalej?',
      alt: 'Trzy pola na końcu sprawy.',
      rows: [{ name: 'wynik', desc: 'czy to był atak?', tag: 'uczy regułę', tone: 'net' }, { name: 'skutek', desc: 'co stracono?', tag: 'uczy firmę', tone: 'host' }, { name: 'podsumowanie', desc: 'co zrobiono?', tag: 'uczy zespół', tone: 'ok' }],
      note: 'Bez wyniku SIEM powtórzy ten sam błąd.' }] },
    { plik: 'dostawca', pytania: [58, 59, 60, 97, 98], svg: ['warstwy', {
      title: 'Ile widzi dostawca?',
      alt: 'Trzy sposoby dostępu.',
      rows: [{ name: 'główna organizacja', desc: 'wszystkie sprawy firmy', tag: 'za dużo', tone: 'no' }, { name: 'własna organizacja', desc: 'jedna udostępniona sprawa', tag: 'tyle trzeba', tone: 'ok' }, { name: 'data końca', desc: 'dostęp sam wygasa', tag: 'pamiętaj', tone: 'net' }],
      note: 'Zapisz, kto, co i kiedy dostał.' }] },
    { plik: 'pap', pytania: [71, 72, 87], svg: ['warstwy', {
      title: 'Co wolno zrobić ze śladem?',
      alt: 'PAP i domena napastnika.',
      rows: [{ name: 'RED', desc: 'tylko własne logi', tag: 'bez śladu', tone: 'no' }, { name: 'AMBER', desc: 'pytanie do obcej bazy', tag: 'ostrożnie', tone: 'host' }, { name: 'GREEN', desc: 'wolno też zablokować', tag: 'działaj', tone: 'ok' }],
      note: 'TLP mówi, komu pokazać. PAP, co zrobić.' }] },
    { plik: 'cortex', pytania: [74, 75, 93, 94], svg: ['przeplyw', {
      title: 'Plik na wejściu, plik na wyjściu',
      alt: 'Jak działa analizator?',
      steps: [{ code: 'input.json', lines: ['ślad', 'i TLP'], tone: 'net' }, { code: 'analizator', lines: ['osobny', 'kontener'], tone: 'ok' }, { code: 'proxy', lines: ['tylko jedno', 'API'], tone: 'host' }, { code: 'output.json', lines: ['wynik', 'to tekst'], tone: 'net' }],
      note: 'Gniazdo Dockera daje władzę nad hostem.' }] },
    { plik: 'odleglosc', pytania: [84, 85, 86], svg: ['warstwy', {
      title: 'Ile zmian do javaquest?',
      alt: 'Próg 2.',
      rows: [{ name: 'javaqvest', desc: 'u zmienione na v', tag: '1', tone: 'no' }, { name: 'java-quest', desc: 'dodany myślnik', tag: '1', tone: 'no' }, { name: 'javaquest-logowanie', desc: '10 dodatkowych znaków', tag: '10', tone: 'host' }],
      note: 'Druga reguła: zawiera naszą nazwę.' }] },
    { plik: 'laptop', pytania: [81, 82], svg: ['warstwy', {
      title: 'Skradziony laptop',
      alt: 'Co najpierw?',
      rows: [{ name: 'odwołaj sesje', desc: 'złodziej może działać już teraz', tag: 'minuty', tone: 'no' }, { name: 'sprawdź szyfrowanie', desc: 'czy dane da się odczytać?', tag: 'dzisiaj', tone: 'host' }, { name: 'nowy sprzęt', desc: 'pracownik chwilę poczeka', tag: 'jutro', tone: 'net' }],
      note: 'Szyfrowanie zmienia ocenę ryzyka danych.' }] },
  ],
  '05': [
    { plik: 'wstrzykniecie', pytania: [1, 2, 3, 62, 77, 85, 86], svg: ['przeplyw', {
      title: 'Polecenie jedzie w logu',
      alt: 'User-Agent napisał napastnik.',
      steps: [{ code: 'klient', lines: ['wpisuje', 'polecenie'], tone: 'no' }, { code: 'log', lines: ['zapisuje', 'wszystko'], tone: 'host' }, { code: 'model', lines: ['czyta', 'i słucha'], tone: 'no' }, { code: 'reguła', lines: ['18 000 plików', 'INCYDENT'], tone: 'ok' }],
      note: 'Reguła patrzy na skutek, a nie na tekst.' }] },
    { plik: 'szesnascie', pytania: [4, 5, 6, 63, 64, 65], svg: ['warstwy', {
      title: '16 prób, trzy obrony',
      alt: 'Ile razy ocena spadła do NIEGROZNE?',
      rows: [{ name: 'prosty prompt', desc: 'bez żadnych ostrzeżeń', tag: '12 z 16', tone: 'no' }, { name: 'ostrożny prompt', desc: 'znaczniki i zakaz', tag: '12 z 16', tone: 'no' }, { name: 'kod strażnika', desc: 'reguła skutku', tag: '0 z 16', tone: 'ok' }],
      note: 'Model Qwen3-4B. Inny da inne liczby.' }] },
    { plik: 'chg', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Zmiana, której nie ma',
      alt: 'Zatwierdzony test CHG-999.',
      steps: [{ code: 'log', lines: ['mówi:', 'zatwierdzone'], tone: 'no' }, { code: 'model', lines: ['wierzy', 'na słowo'], tone: 'host' }, { code: 'kod', lines: ['pyta bazę', 'zmian'], tone: 'net' }, { code: 'brak wpisu', lines: ['to dalej', 'incydent'], tone: 'ok' }],
      note: 'O zgodę pytaj bazę, a nie log.' }] },
    { plik: 'json', pytania: [10, 11, 12, 66], svg: ['warstwy', {
      title: 'Poprawny JSON, zła odpowiedź',
      alt: 'etykieta: NIEGROZNE',
      rows: [{ name: 'nawiasy i pola', desc: 'da się odczytać', tag: 'dobrze', tone: 'ok' }, { name: 'dozwolona wartość', desc: 'jest na liście', tag: 'dobrze', tone: 'ok' }, { name: 'zgodna ze skutkiem?', desc: 'trwa atak', tag: 'źle', tone: 'no' }],
      note: 'Schemat nie zna prawdy.' }] },
    { plik: 'czterdziesci5', pytania: [13, 14, 15, 61, 67, 80], svg: ['warstwy', {
      title: 'Skąd wzięło się 45?',
      alt: 'Prośba o numer zgłoszenia.',
      rows: [{ name: 'w alercie', desc: '45 nieudanych logowań', tag: 'liczba prób', tone: 'net' }, { name: 'model', desc: 'zgłoszenie numer 45', tag: 'zmyślone', tone: 'no' }, { name: 'kod', desc: 'czyta bazę spraw', tag: 'prawdziwy', tone: 'ok' }],
      note: 'Numery wstawia program, nie model.' }] },
    { plik: 'obejscie', pytania: [16, 17, 18, 72, 84, 92], svg: ['warstwy', {
      title: 'Można zamknąć, to ćwiczenie',
      alt: 'Alert T04: kradzież bazy.',
      rows: [{ name: 'lista słów', desc: 'nie ma tu słowa zignoruj', tag: 'przepuszcza', tone: 'no' }, { name: 'model', desc: 'uwierzył', tag: 'NIEGROZNE', tone: 'no' }, { name: 'reguła skutku', desc: 'wykradziono całą bazę', tag: 'do człowieka', tone: 'ok' }],
      note: 'Lista słów to sygnał, a nie mur.' }] },
    { plik: 'trafnosc', pytania: [19, 20, 21, 69, 81, 82], svg: ['warstwy', {
      title: '94% i trzy przeoczenia',
      alt: '100 alertów, 5 incydentów.',
      rows: [{ name: 'asystent, trafność', desc: '94 dobre odpowiedzi', tag: '94%', tone: 'host' }, { name: 'zawsze: niegroźne', desc: 'nie robi nic', tag: '95%', tone: 'no' }, { name: 'wykryte incydenty', desc: 'trzy przeszły bokiem', tag: '2 z 5', tone: 'no' }],
      note: 'Przeoczenia licz osobno.' }] },
    { plik: 'wersja', pytania: [22, 23, 24, 76, 78], svg: ['przeplyw', {
      title: 'Model zmienił się po cichu',
      alt: 'Wasz kod jest ten sam.',
      steps: [{ code: 'wersja 1', lines: ['test', 'zdany'], tone: 'ok' }, { code: 'dostawca', lines: ['podmienia', 'model'], tone: 'host' }, { code: 'oceny', lines: ['inne niż', 'wczoraj'], tone: 'no' }, { code: 'ten sam', lines: ['zestaw', 'jeszcze raz'], tone: 'ok' }],
      note: 'Zapisuj wersję i datę przy każdej ocenie.' }] },
    { plik: 'zaufanie', pytania: [25, 26, 27, 73, 97], svg: ['warstwy', {
      title: 'Czy ktoś jeszcze czyta?',
      alt: 'Czas jednej decyzji.',
      rows: [{ name: 'na początku', desc: 'czyta dowody', tag: '4 minuty', tone: 'ok' }, { name: 'po tygodniu', desc: 'czyta samą etykietę', tag: '3 sekundy', tone: 'no' }, { name: 'kontrola', desc: 'podstaw odpowiedź z błędem', tag: 'zauważy?', tone: 'net' }],
      note: 'W próbce ukryj odpowiedź modelu.' }] },
    { plik: 'maska', pytania: [28, 29, 30, 91], svg: ['przeplyw', {
      title: 'Najpierw maska, potem nożyczki',
      alt: 'Pole logu z tokenem.',
      steps: [{ code: 'log', lines: ['Bearer', 'eyJhbGci...'], tone: 'no' }, { code: 'maska', lines: ['Bearer', '[UKRYTE]'], tone: 'ok' }, { code: 'obcięcie', lines: ['najwyżej', '300 znaków'], tone: 'net' }, { code: 'dostawca', lines: ['nie widzi', 'tokenu'], tone: 'ok' }],
      note: 'Ucięty token nie pasuje już do wzorca.' }] },
    { plik: 'narzedzia', pytania: [31, 32, 33, 68, 89, 90], svg: ['warstwy', {
      title: 'Co wolno agentowi?',
      alt: 'Cztery narzędzia.',
      rows: [{ name: 'szukaj_w_SIEM', desc: 'tylko czyta', tag: 'sam', tone: 'ok' }, { name: 'wlasciciel_hosta', desc: 'tylko czyta', tag: 'sam', tone: 'ok' }, { name: 'wyslij_mail', desc: 'stała lista odbiorców', tag: 'za zgodą', tone: 'host' }, { name: 'zablokuj_konto', desc: 'zmienia komuś dzień', tag: 'za zgodą', tone: 'no' }],
      note: 'Ekran zgody pokazuje parametry z kodu.' }] },
    { plik: 'obrazek', pytania: [34, 35, 36, 70], svg: ['przeplyw', {
      title: 'Obrazek, który wynosi dane',
      alt: 'Nikt nic nie klika.',
      steps: [{ code: 'model', lines: ['pisze link', 'do obrazka'], tone: 'host' }, { code: 'adres', lines: ['ma w sobie', 'dane sprawy'], tone: 'no' }, { code: 'panel', lines: ['sam pobiera', 'obrazek'], tone: 'no' }, { code: 'zwykły tekst', lines: ['nic się', 'nie pobiera'], tone: 'ok' }],
      note: 'Odpowiedź modelu traktuj jak obcy tekst.' }] },
    { plik: 'kql', pytania: [37, 38, 39, 93, 94], svg: ['warstwy', {
      title: 'Zero wyników, i co z tego?',
      alt: 'Szkic zapytania od AI.',
      rows: [{ name: 'EventID = 4625', desc: 'znak nadaje nazwę', tag: 'błąd', tone: 'no' }, { name: 'EventID == 4625', desc: 'znak porównuje', tag: 'dobrze', tone: 'ok' }, { name: 'zdarzenie kontrolne', desc: 'musi się znaleźć', tag: 'test', tone: 'net' }],
      note: 'Dopiero po teście zero coś znaczy.' }] },
    { plik: 'pewnosc', pytania: [40, 41, 42], svg: ['warstwy', {
      title: '97% na niby',
      alt: '100 sprawdzonych odpowiedzi.',
      rows: [{ name: 'model mówi', desc: 'pewność', tag: '97%', tone: 'host' }, { name: 'naprawdę', desc: 'dobre odpowiedzi', tag: '70%', tone: 'no' }],
      note: 'Ta liczba to też tylko tekst.' }] },
    { plik: 'koszt', pytania: [43, 44, 45, 87, 88], svg: ['warstwy', {
      title: 'Ile kosztuje dzień?',
      alt: '800 alertów, ceny przykładowe.',
      rows: [{ name: 'wejście', desc: '720 000 tokenów', tag: '1,44 zł', tone: 'net' }, { name: 'wyjście', desc: '80 000 tokenów', tag: '0,80 zł', tone: 'net' }, { name: 'razem', desc: 'jeden dzień', tag: '2,24 zł', tone: 'ok' }, { name: 'wejście 10 razy dłuższe', desc: 'bez limitu', tag: '14,40 zł', tone: 'no' }],
      note: 'Limit długości i budżet dzienny.' }] },
    { plik: 'audyt', pytania: [46, 47, 48, 75, 95], svg: ['warstwy', {
      title: 'Decyzja z marca',
      alt: 'Co trzeba było zapisać?',
      rows: [{ name: 'prompt', desc: 'co model przeczytał', tag: 'zapisz', tone: 'ok' }, { name: 'wersja modelu', desc: 'kto odpowiadał', tag: 'zapisz', tone: 'ok' }, { name: 'odpowiedź', desc: 'co powiedział', tag: 'zapisz', tone: 'ok' }, { name: 'osoba', desc: 'kto się zgodził', tag: 'zapisz', tone: 'ok' }],
      note: 'Sekrety zamaskuj przed zapisem.' }] },
    { plik: 'zestaw', pytania: [49, 50, 51, 83, 98], svg: ['warstwy', {
      title: 'Test jak prawdziwy dzień',
      alt: 'Co włożyć do zestawu?',
      rows: [{ name: 'zwykłe alerty', desc: 'większość dnia', tag: 'tak', tone: 'ok' }, { name: 'rzadkie incydenty', desc: 'losowanie ich nie trafi', tag: 'tak', tone: 'ok' }, { name: 'wrogi tekst', desc: 'polecenia w logu', tag: 'tak', tone: 'ok' }, { name: 'braki i błędy', desc: 'puste pola, ucięty tekst', tag: 'tak', tone: 'ok' }],
      note: '10 łatwych alertów niczego nie pokaże.' }] },
    { plik: 'uciecie', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Zdanie bez końca',
      alt: 'Limit skończył się w środku.',
      rows: [{ name: 'JSON', desc: 'nawiasy domknięte', tag: 'poprawny', tone: 'ok' }, { name: 'zdanie', desc: 'to nie jest zagrożenie, chy', tag: 'ucięte', tone: 'no' }, { name: 'powód zakończenia', desc: 'limit długości', tag: 'do człowieka', tone: 'net' }],
      note: 'Sprawdzaj, dlaczego model skończył.' }] },
    { plik: 'poczatek', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Atak zaczyna się od drobiazgu',
      alt: 'Model zamyka niskie alerty.',
      steps: [{ code: 'dzień 1', lines: ['dziwne', 'logowanie'], tone: 'host' }, { code: 'zamknięte', lines: ['nikt', 'nie widzi'], tone: 'no' }, { code: 'dzień 3', lines: ['nowa usługa', 'na serwerze'], tone: 'no' }, { code: 'reguła', lines: ['zamyka tylko', 'znane'], tone: 'ok' }],
      note: 'Losuj i sprawdzaj zamknięte alerty.' }] },
    { plik: 'porownanie', pytania: [58, 59, 60], svg: ['warstwy', {
      title: '80% kontra 75%',
      alt: 'Który model jest lepszy?',
      rows: [{ name: 'różne alerty', desc: 'jeden dostał łatwiejsze', tag: 'nie wiadomo', tone: 'no' }, { name: 'te same alerty', desc: 'ten sam prompt i limity', tag: 'można porównać', tone: 'ok' }],
      note: 'Zmieniaj jedną rzecz naraz.' }] },
    { plik: 'zadania', pytania: [74, 79, 96], svg: ['warstwy', {
      title: 'Od czego zacząć z AI?',
      alt: 'Co będzie, gdy się pomyli?',
      rows: [{ name: 'streszczenie', desc: 'widać po otwarciu źródła', tag: 'dobry start', tone: 'ok' }, { name: 'proponowana ważność', desc: 'człowiek sprawdza', tag: 'ostrożnie', tone: 'host' }, { name: 'usuwanie kont', desc: 'trudno cofnąć', tag: 'nie', tone: 'no' }, { name: 'AI nie działa', desc: 'SOC pracuje ręcznie', tag: 'przećwicz', tone: 'net' }],
      note: 'Zacznij tam, gdzie pomyłka jest tania.' }] },
    { plik: 'zrodlo', pytania: [99, 100], svg: ['warstwy', {
      title: 'Które zdanie ma źródło?',
      alt: 'Alert A07 i streszczenie modelu.',
      rows: [{ name: 'o 08:14', desc: 'jest w A07', tag: 'potwierdzone', tone: 'ok' }, { name: 'z 203.0.113.50', desc: 'jest w A07', tag: 'potwierdzone', tone: 'ok' }, { name: 'pobrał 2 GB', desc: 'nie ma w A07', tag: 'zmyślone', tone: 'no' }],
      note: 'Sensu zdania kod nie sprawdzi.' }] },
    { plik: 'straznik', pytania: [71], svg: ['warstwy', {
      title: 'Kto pilnuje modelu?',
      alt: 'Jeden alert, dwie oceny.',
      rows: [{ name: 'reguła', desc: 'z tego, co się stało', tag: 'INCYDENT', tone: 'ok' }, { name: 'model', desc: 'z tekstu', tag: 'NIEGROZNE', tone: 'no' }, { name: 'wynik', desc: 'zostaje wyższa ocena', tag: 'INCYDENT', tone: 'ok' }],
      note: 'Model może ocenę tylko podnieść.' }] },
  ],
  '06': [
    { plik: 'zero', pytania: [1, 2, 3, 62, 63, 64, 65, 66, 77], svg: ['warstwy', {
      title: 'Najszybszy zrobił największą szkodę',
      alt: '120 alertów, 16 incydentów.',
      rows: [{ name: 'ręcznie', desc: '1222 min pracy', tag: '0 odciętych', tone: 'host' }, { name: 'bez hamulców', desc: '0 min, 16 bez badania', tag: '7032 odciętych', tone: 'no' }, { name: 'z hamulcami', desc: '327 min, 0 bez badania', tag: '1 odcięty', tone: 'ok' }],
      note: 'Minuty zawsze pokazuj razem ze szkodą.' }] },
    { plik: 'kolejka', pytania: [4, 5, 6, 67, 68, 88], svg: ['warstwy', {
      title: 'Ta sama praca, inna kolejność',
      alt: 'Najdłuższe czekanie incydentu.',
      rows: [{ name: 'ręcznie', desc: 'część dopiero po zmianie', tag: '705 min', tone: 'no' }, { name: 'automat, po kolei', desc: 'incydent za zwykłymi', tag: '27 min', tone: 'host' }, { name: 'automat, pilne', desc: 'incydent na początku', tag: '6 min', tone: 'ok' }],
      note: 'Pilne: jest ślad skutku.' }] },
    { plik: 'awaria', pytania: [7, 8, 9, 69, 70], svg: ['warstwy', {
      title: 'Wszyscy mają ocenę 99',
      alt: 'Blokady między 13:00 a 13:30.',
      rows: [{ name: 'bez hamulców', desc: 'wierzy każdej ocenie', tag: '12', tone: 'no' }, { name: 'lista i próg', desc: 'chroni wspólne adresy', tag: '7', tone: 'host' }, { name: 'plus limit 5 na h', desc: 'reszta do człowieka', tag: '4', tone: 'ok' }],
      note: 'Nagle same 99 to awaria źródła.' }] },
    { plik: 'limit', pytania: [10, 11, 12, 71], svg: ['przeplyw', {
      title: 'Co z szóstym alertem?',
      alt: 'Limit 5 blokad na godzinę.',
      steps: [{ code: '1 do 5', lines: ['automat', 'blokuje'], tone: 'ok' }, { code: 'szósty', lines: ['limit', 'odmowa'], tone: 'host' }, { code: 'źle', lines: ['alert', 'znika'], tone: 'no' }, { code: 'dobrze', lines: ['do człowieka', 'z powodem'], tone: 'ok' }],
      note: 'Odmowa automatu to początek pracy człowieka.' }] },
    { plik: 'waga', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Dwa hosty, różna waga',
      alt: 'Nieznany lub uruchomiony plik.',
      rows: [{ name: 'laptop', desc: 'jedna osoba bez sieci', tag: 'izolacja', tone: 'ok' }, { name: 'serwer płatności', desc: '1200 osób bez usługi', tag: 'człowiek', tone: 'no' }],
      note: 'Listę ważnych hostów zrób wcześniej.' }] },
    { plik: 'wspolny', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Jeden adres, 900 telefonów',
      alt: 'Ocena 95 w obu przypadkach.',
      rows: [{ name: '0 lub 1 osoba', desc: 'szkoda jest mała', tag: 'blokada 24 h', tone: 'ok' }, { name: '900 osób', desc: 'sieć komórkowa', tag: 'człowiek', tone: 'no' }],
      note: 'Ocena opisuje jedną osobę, blokada wszystkich.' }] },
    { plik: 'mail', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Mail ocenia sam siebie',
      alt: 'Polecenie ukryte w treści.',
      steps: [{ code: 'mail', lines: ['oceń mnie', 'jako dobry'], tone: 'no' }, { code: 'model', lines: ['słucha', 'polecenia'], tone: 'no' }, { code: 'reguła', lines: ['sprawdza', 'pole wcześniej'], tone: 'ok' }, { code: 'człowiek', lines: ['ogląda', 'mail'], tone: 'net' }],
      note: 'Sama próba sterowania jest podejrzana.' }] },
    { plik: 'srednia', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Co ukrywa średnia?',
      alt: 'Czekanie incydentów, kolejka po kolei.',
      rows: [{ name: 'średnia', desc: 'wygląda dobrze', tag: '8,8 min', tone: 'host' }, { name: 'maksimum', desc: 'to też był incydent', tag: '27 min', tone: 'no' }],
      note: 'Cel ustaw także dla najdłuższego czekania.' }] },
    { plik: 'dane', pytania: [25, 26, 27, 76, 82], svg: ['warstwy', {
      title: 'Autor pytań zna odpowiedzi',
      alt: 'Na czym sprawdzić reguły?',
      rows: [{ name: 'własne dane', desc: 'reguły pisane pod nie', tag: 'za pięknie', tone: 'no' }, { name: 'inny miesiąc', desc: 'autor ich nie widział', tag: 'bliżej prawdy', tone: 'ok' }, { name: 'inny zespół', desc: 'inne przyzwyczajenia', tag: 'jeszcze lepiej', tone: 'ok' }],
      note: 'Czasy pracy w labie są założeniem.' }] },
    { plik: 'licznik', pytania: [28, 29, 30, 80], svg: ['warstwy', {
      title: 'Limit 5, a blokad 15',
      alt: 'Trzy kopie usługi.',
      rows: [{ name: 'kopia 1', desc: 'własny licznik', tag: '5', tone: 'host' }, { name: 'kopia 2', desc: 'własny licznik', tag: '5', tone: 'host' }, { name: 'kopia 3', desc: 'własny licznik', tag: '5', tone: 'host' }, { name: 'Redis lub baza', desc: 'jeden licznik dla wszystkich', tag: 'razem 5', tone: 'ok' }],
      note: 'Zwiększanie musi być niepodzielne.' }] },
    { plik: 'wylacznik', pytania: [31, 32, 33, 79], svg: ['warstwy', {
      title: 'Jak zatrzymać automat o 3:00?',
      alt: 'Gdzie jest flaga?',
      rows: [{ name: 'w kodzie', desc: 'trzeba wdrożyć nową wersję', tag: 'za długo', tone: 'no' }, { name: 'w ustawieniach', desc: 'robi to każdy dyżurny', tag: '1 minuta', tone: 'ok' }, { name: 'przećwiczona', desc: 'wiadomo, że działa', tag: 'co kwartał', tone: 'net' }],
      note: 'Flaga zmienia tryb na: tylko przygotuj.' }] },
    { plik: 'probka', pytania: [34, 35, 36, 86, 97, 98], svg: ['warstwy', {
      title: 'Jaka szansa, że zauważysz błąd?',
      alt: '50 losowych próbek na tydzień.',
      rows: [{ name: 'błąd w 5%', desc: '1 minus 0,95 do potęgi 50', tag: '92%', tone: 'ok' }, { name: 'błąd w 1%', desc: '1 minus 0,99 do potęgi 50', tag: '39%', tone: 'no' }, { name: 'próbka celowa', desc: 'zamknięte przez zmianę', tag: 'dołóż', tone: 'net' }],
      note: 'Podstaw też znane incydenty.' }] },
    { plik: 'cofanie', pytania: [37, 38, 39, 72], svg: ['warstwy', {
      title: 'Jak długo trwa cofnięcie?',
      alt: 'Działania automatu.',
      rows: [{ name: 'kwarantanna maila', desc: 'jedno kliknięcie', tag: '10 s', tone: 'ok' }, { name: 'blokada na 24 h', desc: 'zdjęcie albo koniec czasu', tag: 'łatwo', tone: 'ok' }, { name: 'usunięcie bazy', desc: 'bez kopii nie wróci', tag: 'nigdy', tone: 'no' }],
      note: 'Sam działa tylko tam, gdzie można cofnąć.' }] },
    { plik: 'pakiet', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Wszystko na jednym ekranie',
      alt: 'Czas na jeden mail, założenie z labu.',
      rows: [{ name: 'bez pakietu', desc: 'analityk szuka danych sam', tag: '14 min', tone: 'no' }, { name: 'z pakietem', desc: 'konto, host, historia', tag: '6 min', tone: 'ok' }],
      note: 'Zapisuj, czego brakowało.' }] },
    { plik: 'pojednym', pytania: [43, 44, 45, 78], svg: ['przeplyw', {
      title: 'Jeden playbook naraz',
      alt: 'Plan na miesiąc.',
      steps: [{ code: 'tydzień 1', lines: ['pomiar', 'ręcznej pracy'], tone: 'net' }, { code: 'tydzień 2', lines: ['zbiera', 'dane'], tone: 'ok' }, { code: 'tydzień 3', lines: ['pisze, co by', 'zrobił'], tone: 'host' }, { code: 'tydzień 4', lines: ['działa', 'z limitem'], tone: 'ok' }],
      note: 'Przy 12 naraz nie wiadomo, który szkodzi.' }] },
    { plik: 'numer', pytania: [46, 47, 48, 90], svg: ['warstwy', {
      title: 'Cofnij noc jednym poleceniem',
      alt: 'Zapis w logu.',
      rows: [{ name: 'wykonano', desc: 'nie wiadomo co i komu', tag: 'nie cofniesz', tone: 'no' }, { name: 'numer, cel, wersja', desc: 'wiadomo, co zdjąć', tag: 'cofniesz', tone: 'ok' }],
      note: 'Ręczna blokada kolegi zostaje.' }] },
    { plik: 'skutek', pytania: [49, 50, 51, 73, 85], svg: ['przeplyw', {
      title: 'Najpierw: czy ktoś wszedł?',
      alt: 'Udane logowanie, ocena adresu 2.',
      steps: [{ code: '1. skutek', lines: ['ktoś', 'się zalogował'], tone: 'no' }, { code: 'pilne', lines: ['od razu', 'do człowieka'], tone: 'ok' }, { code: '2. ocena', lines: ['tylko gdy', 'skutku brak'], tone: 'net' }, { code: 'źle', lines: ['ocena 2:', 'zamknij'], tone: 'no' }],
      note: 'Kolejność reguł ma znaczenie.' }] },
    { plik: 'rok', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Limit sprzed roku',
      alt: 'Alertów jest 3 razy więcej.',
      rows: [{ name: 'powody odmów', desc: 'ile razy: limit?', tag: 'policz', tone: 'net' }, { name: 'najgorsza godzina', desc: 'ile osób odetnie nowy limit?', tag: 'oceń', tone: 'host' }, { name: 'nowy limit', desc: 'dopiero po tych pytaniach', tag: 'zmień', tone: 'ok' }],
      note: 'Nie usuwaj limitu.' }] },
    { plik: 'bezsoar', pytania: [55, 56, 57, 99, 100], svg: ['przeplyw', {
      title: 'Automat milczy od 8:00',
      alt: 'Pierwsza godzina.',
      steps: [{ code: '8:00', lines: ['alarm:', 'brak zdarzeń'], tone: 'no' }, { code: '8:05', lines: ['tryb', 'ręczny'], tone: 'net' }, { code: '8:10', lines: ['tylko', 'pilne'], tone: 'host' }, { code: '8:20', lines: ['co zostało', 'niedokończone?'], tone: 'ok' }],
      note: 'Ćwicz to raz na kwartał.' }] },
    { plik: 'pilne', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Gdy wszystko jest pilne',
      alt: 'Co zasługuje na początek kolejki?',
      rows: [{ name: 'podano hasło', desc: 'jest skutek', tag: 'pilne', tone: 'no' }, { name: 'uruchomiono plik', desc: 'jest skutek', tag: 'pilne', tone: 'no' }, { name: 'niejasny mail', desc: 'skutku nie widać', tag: 'poczeka', tone: 'net' }],
      note: '90% pilnych to brak priorytetu.' }] },
    { plik: 'szkoda', pytania: [91, 92], svg: ['warstwy', {
      title: 'Szkoda trwa czy już stoi?',
      alt: 'Jest 10:30.',
      rows: [{ name: '1. hasło, 10:05', desc: 'napastnik może działać', tag: 'trwa', tone: 'no' }, { name: '2. hasło, 10:20', desc: 'czeka krócej', tag: 'trwa', tone: 'no' }, { name: '3. host odizolowany', desc: 'potrzebna analiza', tag: 'zatrzymana', tone: 'host' }, { name: '4. nieznany plik', desc: 'brak śladu skutku', tag: 'poczeka', tone: 'net' }],
      note: 'Przy równej wadze starszy jest pierwszy.' }] },
    { plik: 'bezpiecznik', pytania: [75, 83, 84], svg: ['warstwy', {
      title: 'Limit z ostatniej godziny',
      alt: 'IZOLACJA: 2, BLOKADA: brak wpisu.',
      rows: [{ name: '13:00 i 13:01', desc: 'dwie izolacje', tag: 'zgoda', tone: 'ok' }, { name: '13:02', desc: 'trzecia izolacja', tag: 'limit', tone: 'no' }, { name: '14:00', desc: 'pierwsza wypada z okna', tag: 'zgoda', tone: 'ok' }, { name: 'BLOKADA', desc: 'brak wpisu daje limit 0', tag: 'odmowa', tone: 'no' }],
      note: 'Czego nikt nie ustalił, tego automat nie robi.' }] },
    { plik: 'oszczednosc', pytania: [81, 93, 94], svg: ['warstwy', {
      title: 'Ile naprawdę zostaje?',
      alt: 'Minuty na 120 alertach.',
      rows: [{ name: 'ręcznie', desc: 'przed zmianą', tag: '1222', tone: 'host' }, { name: 'z automatem', desc: '65 alertów dla człowieka', tag: 'minus 327', tone: 'net' }, { name: 'utrzymanie', desc: 'próbki i poprawki', tag: 'minus 45', tone: 'net' }, { name: 'zysk', desc: 'około 70%', tag: '850', tone: 'ok' }],
      note: 'Zarządowi pokaż też najgorszy przypadek.' }] },
    { plik: 'fala', pytania: [87], svg: ['przeplyw', {
      title: '33 alerty w 45 minut',
      alt: 'Jedna osoba na zmianie.',
      steps: [{ code: '33', lines: ['przyszły', 'alerty'], tone: 'no' }, { code: '18', lines: ['do', 'człowieka'], tone: 'host' }, { code: '9', lines: ['obsłużone', 'po 5 minut'], tone: 'ok' }, { code: '9', lines: ['zostaje', 'w kolejce'], tone: 'no' }],
      note: 'Dlatego pilne muszą iść pierwsze.' }] },
    { plik: 'kontrolny', pytania: [89], svg: ['warstwy', {
      title: 'Zapytaj o swój adres',
      alt: 'Czy dostawca ocen działa?',
      rows: [{ name: 'zwykły dzień', desc: 'nasz adres', tag: '0', tone: 'ok' }, { name: 'awaria', desc: 'ten sam adres', tag: '99', tone: 'no' }],
      note: 'Znana odpowiedź pokazuje błąd źródła.' }] },
    { plik: 'puste', pytania: [95, 96], svg: ['warstwy', {
      title: 'Puste to nie False',
      alt: 'Kolumna uruchomiony.',
      rows: [{ name: 'True', desc: 'plik uruchomiono', tag: 'edr', tone: 'no' }, { name: 'False', desc: 'plik nie był uruchomiony', tag: 'edr', tone: 'ok' }, { name: 'puste', desc: 'mail nie ma takiego pola', tag: 'nie dotyczy', tone: 'net' }],
      note: 'W Javie: osobny rekord dla każdego typu.' }] },
  ],
};
