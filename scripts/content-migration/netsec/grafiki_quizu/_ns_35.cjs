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
};
