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
};
