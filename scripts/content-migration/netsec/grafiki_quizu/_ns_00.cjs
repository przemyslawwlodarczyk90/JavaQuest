module.exports = {
  '01': [
    { plik: 'czesci-toru', pytania: [13, 14, 15, 77, 87], svg: ['skala', {
      title: '41 rozdziałów w trzech częściach',
      alt: 'Część I to sieci (rozdziały 00–12), część II to infrastruktura i operacje (13–14), a część III to cyberbezpieczeństwo (15–40), które korzysta z obu poprzednich.',
      parts: [{ label: 'I: 00–12', sub: 'sieci dla Java developera', tone: 'net' }, { label: 'II: 13–14', sub: 'infrastruktura i operacje', tone: 'host' }, { label: 'III: 15–40', sub: 'cyberbezpieczeństwo', tone: 'vio' }],
      marks: [{ part: 0, at: 0.5, label: 'kto z kim rozmawia', tone: 'net' }, { part: 1, at: 0.5, label: 'automatyzacja: 14', tone: 'host' }, { part: 2, at: 0.5, label: 'kto atakuje i jak to widać', tone: 'vio' }],
      note: 'Szerokość pola nie oznacza liczby rozdziałów: część III ma ich 26, część II tylko 2.' }] },
    { plik: 'warstwa-rozdzial', pytania: [2, 3, 4, 5, 6, 7, 90, 91, 92], svg: ['warstwy', {
      title: 'Objaw wskazuje warstwę, a warstwa rozdział',
      alt: 'Każda warstwa żądania ma swój rozdział i swój typowy objaw: brak adresu dla nazwy to DNS, brak zaufania do certyfikatu to TLS, a pakiet ginący po drodze to IP i routing.',
      rows: [
        { name: 'DNS', desc: 'UnknownHostException: nazwa bez adresu', tag: 'rozdział 05', tone: 'vio' },
        { name: 'HTTP', desc: 'odpowiedź przyszła, ale ma zły status lub nagłówek', tag: 'rozdział 06', tone: 'ok' },
        { name: 'TLS', desc: 'SSLHandshakeException: brak zaufania do certyfikatu', tag: 'rozdział 07', tone: 'no' },
        { name: 'TCP, UDP, QUIC', desc: 'odmowa połączenia, zajęty port, timeout', tag: 'rozdział 04', tone: 'host' },
        { name: 'IP i routing', desc: 'pakiet nie dociera do innej sieci', tag: 'rozdział 03', tone: 'net' },
        { name: 'Ethernet', desc: 'problem w sieci lokalnej: ramka, MTU, przełącznik', tag: 'rozdział 02' }],
      note: 'DNS działa przed połączeniem; pozostałe wiersze to kolejne warstwy tego samego żądania.' }] },
    { plik: 'poziomy', pytania: [41, 42, 43, 44, 45], svg: ['przeplyw', {
      title: 'Poziomy L1–L5: coraz mniej prowadzenia',
      alt: 'Od L1 do L5 rośnie samodzielność: najpierw instrukcja, potem typowe zadania, mechanizmy wewnętrzne, atak z obroną w labie i na końcu problem bez prowadzenia.',
      steps: [
        { code: 'L1', lines: ['Foundation', 'pojęcia, narzędzia', 'z instrukcją'], tone: 'net' },
        { code: 'L2', lines: ['Professional', 'typowe zadania', 'samodzielnie'], tone: 'net' },
        { code: 'L3', lines: ['Advanced', 'co jest w środku,', 'przypadki brzegowe'], tone: 'host' },
        { code: 'L4', lines: ['Attack & Defense', 'atak w labie, jego', 'wykrycie i obrona'], tone: 'no' },
        { code: 'L5', lines: ['Expert', 'cały problem', 'bez prowadzenia'], tone: 'vio' }],
      note: 'Poziom mówi, jak trudno. Priorytet (K, W, Z, U) mówi, jak ważne.' }] },
    { plik: 'cykl', pytania: [59, 60, 61, 62, 63, 64, 65, 86], svg: ['przeplyw', {
      title: 'Cykl nauki: każdy krok potrzebuje wyniku poprzedniego',
      alt: 'Najpierw poznajesz normalne działanie, potem psujesz i atakujesz własny lab, naprawiasz go i dopiero na końcu dowodzisz, że obrona działa.',
      steps: [
        { code: 'UNDERSTAND', lines: ['masz model', 'w głowie'], tone: 'net' }, { code: 'BUILD', lines: ['działa', 'środowisko'], tone: 'net' },
        { code: 'OBSERVE', lines: ['wiesz, co', 'normalne'], tone: 'ok' }, { code: 'BREAK', lines: ['znasz objawy', 'awarii'], tone: 'host' },
        { code: 'ATTACK', lines: ['znasz ślady', 'ataku'], tone: 'no' }, { code: 'FIX', lines: ['poprawka', 'lub reguła'], tone: 'vio' },
        { code: 'PROVE', lines: ['masz dowód,', 'że działa'], tone: 'ok' }],
      note: 'Bez OBSERVE nie odróżnisz anomalii od zwykłego ruchu. Bez PROVE nie wiesz, czy FIX coś dał.' }] },
    { plik: 'role-przy-alercie', pytania: [66, 68, 69, 70], svg: ['przeplyw', {
      title: 'Jeden alert, cztery role',
      alt: 'Detection engineer pisze regułę, analityk SOC ocenia alert, incident responder zatrzymuje atak, a threat hunter szuka tego, czego żadna reguła nie wykryła; wnioski wracają jako nowe reguły.',
      steps: [
        { code: 'Detection Engineer', lines: ['pisze i testuje regułę', 'zanim coś się stanie'], tone: 'vio' }, { code: 'Analityk SOC', lines: ['ocenia alert:', 'prawdziwy czy fałszywy?'], tone: 'net' },
        { code: 'Incident Responder', lines: ['ogranicza, usuwa,', 'odtwarza systemy'], tone: 'no' }, { code: 'Threat Hunter', lines: ['szuka tam, gdzie', 'alertu nie było'], tone: 'host' }],
      back: 'wnioski wracają jako nowe reguły', note: 'Pytaj: czy alert już jest? Kto działa przed nim, kto po nim, a kto bez niego?' }] },
  ],
  '02': [
    { plik: 'publikacja-portu', pytania: [13, 14, 15, 16, 39, 54, 75], svg: ['warstwy', {
      title: 'Zapis portu w compose decyduje, kto może wejść',
      alt: 'Bez adresu lub z adresem 0.0.0.0 port jest otwarty dla całej sieci, z adresem 127.0.0.1 tylko dla tego komputera, a bez sekcji ports tylko dla kontenerów we wspólnej sieci.',
      rows: [
        { name: '"8443:443"', desc: 'ten komputer i każdy w tej samej sieci (IPv4 i IPv6)', tag: 'OTWARTY', tone: 'no' },
        { name: '"0.0.0.0:8443:443"', desc: 'ten komputer i każdy w tej samej sieci (IPv4)', tag: 'OTWARTY', tone: 'no' },
        { name: '"127.0.0.1:8443:443"', desc: 'tylko programy na tym komputerze', tag: 'LOKALNY', tone: 'ok' },
        { name: 'brak sekcji ports', desc: 'tylko kontenery we wspólnej sieci Dockera', tag: 'UKRYTY', tone: 'net' }],
      note: 'Sprawdź: ss -tlnp i kolumna Local Address.' }] },
    { plik: 'check-droga', pytania: [41, 58, 72, 87, 88, 89, 90], svg: ['przeplyw', {
      title: 'Który test check.sh dociera dokąd?',
      alt: 'Testy proxy_tls i health idą przez Caddy do aplikacji, a health sprawdza jeszcze bazę; test db_isolated idzie osobno, prosto z hosta do portu 5432, i ma się nie udać.',
      steps: [
        { code: 'host: curl', lines: ['port 8443', 'oba testy zaczynają', 'w tym miejscu'], tone: 'brak' }, { code: 'Caddy', lines: ['TLS', 'gdy padnie: FAIL', 'proxy_tls i health'], tone: 'net' },
        { code: 'app:8080', lines: ['Spring Boot', 'odpowiada', 'na proxy_tls'], tone: 'ok' }, { code: 'postgres:5432', lines: ['tylko sieć backend', 'gdy padnie:', 'FAIL samego health'], tone: 'vio' }],
      note: 'db_isolated łączy się z hosta prosto na 5432. Tu OK oznacza, że połączenie się NIE udało.' }] },
    { plik: 'ufw-docker', pytania: [33, 34, 77], svg: ['przeplyw', {
      title: 'Pakiet z sieci do kontenera nie przechodzi przez reguły wejściowe UFW',
      alt: 'Docker podmienia adres docelowy na adres kontenera, więc pakiet idzie łańcuchem FORWARD przez DOCKER-USER i reguły Dockera, a nie przez INPUT, w którym stoi ufw deny.',
      steps: [
        { code: 'pakiet z LAN', lines: ['do portu 8443', 'na hoście'] }, { code: 'zmiana celu', lines: ['Docker (DNAT):', 'adres kontenera'], tone: 'host' },
        { code: 'DOCKER-USER', lines: ['tu wpisz', 'własne reguły'], tone: 'ok' }, { code: 'reguły Dockera', lines: ['przepuszczają', 'opublikowany port'], tone: 'net' }, { code: 'kontener', lines: ['odbiera', 'połączenie'], tone: 'vio' }],
      note: 'ufw deny działa w łańcuchu INPUT, czyli dla pakietów kierowanych do samego hosta.' }] },
    { plik: 'kolejnosc-startu', pytania: [18, 20, 23, 65], svg: ['osCzasu', {
      title: 'service_healthy: aplikacja czeka, aż baza naprawdę odpowiada',
      alt: 'Kontener bazy działa od kroku 1, ale pierwsze sprawdzenie zawodzi; aplikacja startuje dopiero po udanym pg_isready, dlatego nie trafia na niegotową bazę.',
      actors: ['postgres', 'healthcheck', 'app'],
      steps: [{ who: 0, text: 'start procesu', tone: 'net' }, { who: 1, text: 'jeszcze nie', tone: 'no' }, { who: 0, text: 'gotowy', tone: 'net' }, { who: 1, text: 'healthy', tone: 'ok' }, { who: 2, text: 'start', tone: 'vio' }],
      note: 'Zwykłe depends_on uruchomiłoby aplikację już po kroku 1.' }] },
    { plik: 'narzedzie-pytanie', pytania: [3, 4, 5, 6, 7, 8, 11, 43], svg: ['warstwy', {
      title: 'Najpierw pytanie, potem narzędzie',
      alt: 'Każde narzędzie odpowiada na inne pytanie: ss patrzy od środka na własne porty, nc sprawdza port z zewnątrz, dig pyta o nazwę, a mtr i iperf3 mierzą trasę i przepływność.',
      rows: [
        { name: 'dig', desc: 'Jaki adres ma ta nazwa?', tag: 'DNS', tone: 'vio' }, { name: 'nc', desc: 'Czy z zewnątrz da się wejść na port?', tag: 'TCP/UDP', tone: 'host' },
        { name: 'ss', desc: 'Co nasłuchuje na tym komputerze i na jakim adresie?', tag: 'gniazda', tone: 'host' }, { name: 'openssl s_client', desc: 'Jaki certyfikat pokazuje serwer i czy jest zaufany?', tag: 'TLS', tone: 'no' },
        { name: 'mtr', desc: 'Na którym odcinku trasy rosną opóźnienia lub straty?', tag: 'trasa', tone: 'net' }, { name: 'iperf3', desc: 'Ile danych na sekundę przejdzie między hostami?', tag: 'przepływność', tone: 'net' },
        { name: 'conntrack', desc: 'Jakie połączenia i NAT pamięta ten Linux?', tag: 'NAT', tone: 'ok' }],
      note: 'ss i nc często się myli: pierwsze patrzy od środka, drugie puka z zewnątrz.' }] },
  ],
  '03': [
    { plik: 'cztery-pytania', pytania: [2, 5, 6, 13, 14, 40, 64, 67, 71, 75, 79], svg: ['przeplyw', {
      title: 'Cztery pytania przed testem cudzego systemu',
      alt: 'Test cudzego systemu jest dozwolony tylko wtedy, gdy zgodę dał właściciel, a system, czas i metoda mieszczą się w tej zgodzie; jedno „nie” wystarczy, by się zatrzymać.',
      steps: [
        { code: '1. KTO?', lines: ['Zgodę dał', 'właściciel?'], tone: 'net' }, { code: '2. CO?', lines: ['System jest na', 'liście zakresu?'], tone: 'host' },
        { code: '3. KIEDY?', lines: ['Trwa uzgodnione', 'okno czasowe?'], tone: 'vio' }, { code: '4. JAK?', lines: ['Metoda jest', 'dozwolona?'], tone: 'host' }, { code: '4 x TAK', lines: ['Możesz zacząć,', 'dokumentuj'], tone: 'ok' }],
      note: 'Jedno „nie” oznacza stop. Dobry zamiar nie zastępuje żadnej z odpowiedzi.' }] },
    { plik: 'skad-prawo', pytania: [1, 9, 10, 11, 19, 61, 66, 70, 73, 78], svg: ['warstwy', {
      title: 'Skąd bierze się prawo do czynności?',
      alt: 'Własny lab nie wymaga niczyjej zgody, cudzy system wymaga pisemnej zgody właściciela, stałe zadania w firmie wymagają procedury, a bez żadnej z tych podstaw czynność jest niedozwolona.',
      rows: [
        { name: 'Własny lab', desc: 'system, dane i sieć należą do ciebie', tag: 'DOZWOLONE', tone: 'ok' },
        { name: 'Test za zgodą', desc: 'umowa, RoE lub regulamin programu: zakres i czas', tag: 'ZGODA', tone: 'net' },
        { name: 'Zadanie w firmie', desc: 'polityka, zatwierdzenie i minimalny zakres danych', tag: 'PROCEDURA', tone: 'host' },
        { name: 'Brak podstawy', desc: 'ciekawość, dobry zamiar, „tylko sprawdzam”', tag: 'NIE WOLNO', tone: 'no' }],
      note: 'Dostęp techniczny (hasło, konto administratora) nie jest żadną z tych podstaw.' }] },
    { plik: 'przepisy', pytania: [21, 22, 23, 24, 25, 26, 27, 28], svg: ['warstwy', {
      title: 'Kodeks karny: co się stało i który to przepis (w uproszczeniu)',
      alt: 'Paragrafy art. 267 dotyczą wejścia, podsłuchu i ujawnienia, art. 268a i 269 danych, 269a zakłócenia systemu, 269b haseł i narzędzi, a 269c jest wąskim wyjątkiem, a nie przestępstwem.',
      rows: [
        { name: 'Wejście', desc: 'dostęp do systemu bez uprawnienia', tag: 'art. 267 § 2', tone: 'net' }, { name: 'Podsłuch', desc: 'przechwytywanie informacji, np. haseł', tag: 'art. 267 § 3', tone: 'net' },
        { name: 'Ujawnienie', desc: 'przekazanie zdobytej informacji dalej', tag: 'art. 267 § 4', tone: 'net' }, { name: 'Dane', desc: 'zniszczenie, zmiana, zablokowanie (ransomware)', tag: 'art. 268a', tone: 'host' },
        { name: 'Dane szczególne', desc: 'obronność, administracja, komunikacja', tag: 'art. 269', tone: 'host' }, { name: 'Działanie systemu', desc: 'istotne zakłócenie pracy, np. DoS', tag: 'art. 269a', tone: 'no' },
        { name: 'Hasła i narzędzia', desc: 'udostępnianie środków do popełnienia przestępstwa', tag: 'art. 269b', tone: 'vio' }, { name: 'Wyjątek', desc: 'zabezpieczanie systemu: tylko przy wszystkich warunkach', tag: 'art. 269c', tone: 'ok' }],
      note: 'Jeden atak może naruszyć kilka przepisów. To opis edukacyjny, a nie porada prawna.' }] },
    { plik: 'ujawnianie', pytania: [41, 42, 81, 82, 83, 84, 85], svg: ['osCzasu', {
      title: 'Skoordynowane ujawnianie: publikacja jest na końcu',
      alt: 'Zgłaszający zatrzymuje się i zgłasza problem, właściciel go potwierdza i naprawia, a publikacja następuje dopiero po naprawie lub w uzgodnionym terminie.',
      actors: ['Zgłaszający', 'Właściciel'],
      steps: [{ who: 0, text: 'odkrycie, STOP', tone: 'no' }, { who: 0, text: 'zgłoszenie', tone: 'net' }, { who: 1, text: 'potwierdzenie', tone: 'host' }, { who: 1, text: 'naprawa', tone: 'ok' }, { who: 0, text: 'publikacja', tone: 'vio' }],
      note: 'Od zgłoszenia do publikacji zachowaj poufność, typowo do 90 dni. Brak odpowiedzi? CERT Polska.' }] },
    { plik: 'roe', pytania: [29, 30, 31, 32, 33, 34], svg: ['warstwy', {
      title: 'RoE: każdy punkt odpowiada na inne pytanie',
      alt: 'Zakres mówi, co wolno testować, wyłączenia czego nie wolno, okno kiedy, kontakty do kogo dzwonić, procedura przerwania jak zatrzymać test, a postępowanie z danymi co zrobić z wynikami.',
      rows: [
        { name: 'Zakres', desc: 'Co wolno testować?', tag: '10.30.0.0/24', tone: 'ok' }, { name: 'Wyłączenia', desc: 'Czego i jakimi metodami nie wolno?', tag: 'DoS', tone: 'no' },
        { name: 'Okno czasowe', desc: 'Kiedy wolno?', tag: '09:00–15:00', tone: 'vio' }, { name: 'Kontakty', desc: 'Do kogo dzwonić przy problemie?', tag: 'dyżurny SOC', tone: 'net' },
        { name: 'Przerwanie', desc: 'Jak natychmiast zatrzymać test?', tag: 'telefon', tone: 'no' }, { name: 'Dane', desc: 'Gdzie są wyniki, kto je widzi, kiedy znikną?', tag: 'po 90 dniach', tone: 'host' }],
      note: 'Wartości po prawej pochodzą z przykładu purple team w teorii.' }] },
  ],
};
