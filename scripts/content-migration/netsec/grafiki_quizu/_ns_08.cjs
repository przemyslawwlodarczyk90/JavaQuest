module.exports = {
  '01': [
    { plik: 'adres', pytania: [1, 2, 7, 8, 9, 17, 76, 82], svg: ['warstwy', {
      title: 'Kto może się połączyć?',
      alt: 'Adres przed portem w wyniku ss.',
      rows: [{ name: '127.0.0.1:5432', desc: 'tylko programy na tym serwerze', tag: 'schowany', tone: 'ok' }, { name: '0.0.0.0:6379', desc: 'każdy adres IPv4 serwera', tag: 'zależy od zapory', tone: 'no' }, { name: '*:8080', desc: 'każdy adres, IPv4 i IPv6', tag: 'zależy od zapory', tone: 'no' }],
      note: 'Sprawdzaj z innego komputera, nie z serwera.' }] },
    { plik: 'java', pytania: [4, 5, 6, 37, 38, 39, 40, 41, 42, 81, 96], svg: ['warstwy', {
      title: 'Porty Javy, których nikt obcy nie ma widzieć',
      alt: 'Co może zrobić ktoś, kto się połączy?',
      rows: [{ name: '5005, JDWP', desc: 'uruchomi kod, bez hasła', tag: 'wyłącz', tone: 'no' }, { name: '1099, JMX', desc: 'zarządza JVM', tag: 'hasło i TLS', tone: 'no' }, { name: '9090, Actuator', desc: 'czyta stan i ustawienia', tag: 'tylko monitoring', tone: 'host' }, { name: '8080, aplikacja', desc: 'omija nginx', tag: 'tylko proxy', tone: 'host' }],
      note: 'Zmiana numeru portu niczego nie chroni.' }] },
    { plik: 'jawne', pytania: [10, 12, 13, 15, 31, 33, 34, 36, 46, 48, 75], svg: ['warstwy', {
      title: 'Jawny protokół i jego następca',
      alt: 'Po lewej hasło lub dane widać w sieci.',
      rows: [{ name: 'Telnet 23', desc: 'SSH', tag: '22', tone: 'ok' }, { name: 'FTP 21', desc: 'SFTP (przez SSH)', tag: '22', tone: 'ok' }, { name: 'LDAP 389', desc: 'LDAPS', tag: '636', tone: 'ok' }, { name: 'syslog 514', desc: 'syslog TLS', tag: '6514', tone: 'ok' }],
      note: 'SNMP zostaje na 161, ale w wersji 3.' }] },
    { plik: 'docker', pytania: [3, 16, 18, 95], svg: ['warstwy', {
      title: 'Co znaczy zapis w ports?',
      alt: 'docker-compose.yml',
      rows: [{ name: '5432:5432', desc: 'każdy adres komputera', tag: 'cała sieć', tone: 'no' }, { name: '127.0.0.1:5432:5432', desc: 'tylko ten komputer', tag: 'Ty', tone: 'ok' }, { name: 'bez ports', desc: 'inne usługi w compose', tag: 'aplikacja', tone: 'ok' }],
      note: 'Docker często omija Twoją zaporę.' }] },
    { plik: 'baner', pytania: [19, 20, 21, 77, 78, 80, 87, 88], svg: ['warstwy', {
      title: 'Kto odzywa się pierwszy?',
      alt: 'Usługę poznasz po słowach, nie po porcie.',
      rows: [{ name: 'SSH', desc: 'SSH-2.0-…', tag: 'serwer', tone: 'ok' }, { name: 'SMTP, FTP', desc: '220 …', tag: 'serwer', tone: 'ok' }, { name: 'POP3, IMAP', desc: '+OK oraz * OK', tag: 'serwer', tone: 'ok' }, { name: 'HTTP, PostgreSQL', desc: 'cisza, czekają na pytanie', tag: 'klient', tone: 'net' }],
      note: 'Najpierw posłuchaj, potem pytaj.' }] },
    { plik: 'wersja', pytania: [22, 23, 24, 99, 100], svg: ['warstwy', {
      title: 'Co mówi SSH-2.0-OpenSSH_9.6p1 Ubuntu…?',
      alt: 'Te same dane czyta obrońca i napastnik.',
      rows: [{ name: '2.0', desc: 'wersja protokołu', tag: 'zwykła', tone: 'net' }, { name: '9.6p1', desc: 'wersja programu', tag: 'sprawdź', tone: 'host' }, { name: '3ubuntu13', desc: 'wersja pakietu z łatkami', tag: 'najważniejsza', tone: 'ok' }],
      note: 'Ukryta stara wersja nadal jest dziurawa.' }] },
    { plik: 'dnstcp', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Dlaczego duża odpowiedź nie dochodzi?',
      alt: 'DNS używa UDP i TCP.',
      steps: [{ code: 'UDP/53', lines: ['odpowiedź się', 'nie mieści'], tone: 'net' }, { code: 'serwer', lines: ['„zapytaj', 'przez TCP”'], tone: 'net' }, { code: 'TCP/53', lines: ['zapora', 'blokuje'], tone: 'no' }, { code: 'skutek', lines: ['małe działają,', 'duże nie'], tone: 'host' }],
      note: 'Otwórz TCP/53 do swojego resolvera.' }] },
    { plik: 'ntp', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Atak z odbiciem',
      alt: 'Napastnik podpisuje się adresem ofiary.',
      steps: [{ code: 'napastnik', lines: ['małe pytanie,', 'nadawca: ofiara'], tone: 'no' }, { code: 'serwer NTP', lines: ['wierzy', 'nadawcy'], tone: 'host' }, { code: 'odpowiedź', lines: ['dużo', 'większa'], tone: 'no' }, { code: 'ofiara', lines: ['dostaje', 'zalew'], tone: 'no' }],
      note: 'UDP nie sprawdza, kto naprawdę pyta.' }] },
    { plik: 'niskie', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Jak dać aplikacji port 80?',
      alt: 'Porty poniżej 1024 są chronione.',
      rows: [{ name: 'uruchom jako root', desc: 'działa, ale daje wszystko', tag: 'źle', tone: 'no' }, { name: 'CAP_NET_BIND_SERVICE', desc: 'tylko to jedno prawo', tag: 'dobrze', tone: 'ok' }, { name: 'proxy na 80 i 443', desc: 'aplikacja zostaje na 8080', tag: 'dobrze', tone: 'ok' }],
      note: 'Zajęty port daje inny błąd.' }] },
    { plik: 'brzeg', pytania: [49, 50, 51, 52, 53, 54], svg: ['warstwy', {
      title: 'Czego nie wystawiać do Internetu?',
      alt: 'Boty sprawdzają te porty bez przerwy.',
      rows: [{ name: '445, SMB', desc: 'robaki, np. WannaCry', tag: 'zamknij', tone: 'no' }, { name: '3389, RDP', desc: 'zgadywanie haseł', tag: 'VPN i MFA', tone: 'no' }, { name: '443, HTTPS', desc: 'strona dla ludzi', tag: 'otwarty', tone: 'ok' }],
      note: 'Patrz z zewnątrz: tak widzi to napastnik.' }] },
    { plik: 'nieznany', pytania: [11, 55, 56, 57], svg: ['przeplyw', {
      title: 'Nieznany port 4444',
      alt: 'Najpierw sprawdź, potem usuwaj.',
      steps: [{ code: 'ss -p', lines: ['jaki', 'proces?'], tone: 'net' }, { code: 'plik', lines: ['/usr/bin', 'czy /tmp?'], tone: 'net' }, { code: 'kto', lines: ['kto go', 'uruchomił?'], tone: 'net' }, { code: 'decyzja', lines: ['zostaje, znika', 'albo incydent'], tone: 'host' }],
      note: 'Zapisz ślady, zanim zabijesz proces.' }] },
    { plik: 'zakresy', pytania: [61, 62, 63, 85, 86], svg: ['warstwy', {
      title: 'Ile portów jest w każdej grupie?',
      alt: 'Ostatni minus pierwszy plus 1.',
      rows: [{ name: '0–1023', desc: 'well-known', tag: '1024', tone: 'net' }, { name: '1024–49151', desc: 'registered', tag: '48128', tone: 'net' }, { name: '49152–65535', desc: 'dynamic (IANA)', tag: '16384', tone: 'net' }, { name: '32768–60999', desc: 'Linux dla klientów', tag: '28232', tone: 'host' }],
      note: 'Plus 1, bo liczą się oba końce.' }] },
    { plik: 'poczta', pytania: [66, 67, 83], svg: ['warstwy', {
      title: 'Porty poczty',
      alt: 'Wysyłanie i odbieranie to osobne porty.',
      rows: [{ name: 'wysyłanie', desc: '587 (STARTTLS) lub 465 (TLS)', tag: 'klient', tone: 'ok' }, { name: 'między serwerami', desc: '25', tag: 'serwery', tone: 'host' }, { name: 'odbiór IMAP', desc: '143 → 993', tag: 'z TLS 993', tone: 'ok' }, { name: 'odbiór POP3', desc: '110 → 995', tag: 'z TLS 995', tone: 'ok' }],
      note: '993 i 995 najłatwiej pomylić.' }] },
    { plik: 'bazy', pytania: [70, 71, 72], svg: ['warstwy', {
      title: 'Numery, które się mylą',
      alt: 'Podobne cyfry, inne usługi.',
      rows: [{ name: '3306', desc: 'MySQL', tag: 'baza', tone: 'net' }, { name: '3389', desc: 'RDP', tag: 'pulpit Windows', tone: 'host' }, { name: '5432', desc: 'PostgreSQL', tag: 'baza', tone: 'net' }, { name: '1433, 1521', desc: 'SQL Server, Oracle', tag: 'bazy', tone: 'net' }],
      note: 'Żadna baza nie powinna być w Internecie.' }] },
    { plik: 'dns', pytania: [69, 74, 84], svg: ['warstwy', {
      title: 'Szyfrowany DNS i syslog',
      alt: 'Stary port i nowy.',
      rows: [{ name: 'DNS', desc: '53 jawny', tag: 'stary', tone: 'host' }, { name: 'DNS over TLS', desc: '853', tag: 'osobny port', tone: 'ok' }, { name: 'DNS over HTTPS', desc: '443', tag: 'jak zwykły HTTPS', tone: 'ok' }, { name: 'syslog TLS', desc: '514 → 6514', tag: 'osobny port', tone: 'ok' }],
      note: 'DoT łatwo zablokować, DoH trudno.' }] },
    { plik: 'udp', pytania: [68, 73, 93, 94], svg: ['warstwy', {
      title: 'Kiedy UDP?',
      alt: 'Gdy czekanie jest gorsze niż strata.',
      rows: [{ name: 'NTP, TFTP', desc: 'krótkie pytania, 123 i 69', tag: 'UDP', tone: 'net' }, { name: 'głos', desc: 'spóźniony dźwięk jest zbędny', tag: 'UDP', tone: 'net' }, { name: 'HTTP/3', desc: 'QUIC sam pilnuje kolejności', tag: 'UDP', tone: 'net' }, { name: 'baza, plik', desc: 'liczy się każdy bajt', tag: 'TCP', tone: 'ok' }],
      note: 'UDP sam nie szyfruje.' }] },
    { plik: 'ssl', pytania: [89, 90], svg: ['przeplyw', {
      title: '8 bajtów na początku rozmowy',
      alt: 'PostgreSQL pyta o TLS.',
      steps: [{ code: 'klient', lines: ['długość 8,', 'stały kod'], tone: 'net' }, { code: 'serwer: S', lines: ['zaczynamy', 'TLS'], tone: 'ok' }, { code: 'serwer: N', lines: ['nie umiem', 'TLS'], tone: 'host' }, { code: 'verify-full', lines: ['przy N', 'przerywa'], tone: 'ok' }],
      note: 'Słaby sslmode idzie dalej jawnie.' }] },
    { plik: 'mysql', pytania: [91, 92], svg: ['przeplyw', {
      title: 'Powitanie MySQL bajt po bajcie',
      alt: 'Serwer mówi pierwszy.',
      steps: [{ code: '4a 00 00', lines: ['długość:', '74'], tone: 'net' }, { code: '00', lines: ['numer', 'paczki'], tone: 'net' }, { code: '0a', lines: ['wersja', 'protokołu: 10'], tone: 'ok' }, { code: '38 2e 30 …', lines: ['tekst:', '8.0.36'], tone: 'host' }],
      note: '38 to znak „8”, a nie liczba.' }] },
    { plik: 'zapora', pytania: [97, 98], svg: ['warstwy', {
      title: 'Reguły czytane z góry na dół',
      alt: 'Pierwsza pasująca decyduje.',
      rows: [{ name: '443', desc: 'każdy', tag: 'wpuść', tone: 'ok' }, { name: '22', desc: '10.10.0.0/24', tag: 'wpuść', tone: 'ok' }, { name: '9090', desc: '10.20.0.5', tag: 'wpuść', tone: 'ok' }, { name: 'reszta', desc: 'ktokolwiek', tag: 'odrzuć', tone: 'no' }],
      note: 'Zapomniany port jest wtedy zamknięty.' }] },
    { plik: 'skan', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Czy wolno skanować?',
      alt: 'Liczy się właściciel, a nie zamiary.',
      rows: [{ name: 'własny serwer', desc: 'jest Twój', tag: 'tak', tone: 'ok' }, { name: 'partner, zgoda', desc: 'adresy i termin na piśmie', tag: 'tak', tone: 'ok' }, { name: 'partner, bez zgody', desc: '„na pewno się nie obrazi”', tag: 'nie', tone: 'no' }],
      note: 'Adres w chmurze mógł zmienić właściciela.' }] },
    { plik: 'przeglad', pytania: [79], svg: ['warstwy', {
      title: 'Pięć flag z przeglądu',
      alt: '12 nasłuchów na serwerze.',
      rows: [{ name: '6379, 8080, 21, 23', desc: 'jawne i widoczne z sieci', tag: '4', tone: 'no' }, { name: '5005', desc: 'port debugera', tag: '1', tone: 'no' }, { name: '9090', desc: 'skrypt go nie zna', tag: 'sprawdź sam', tone: 'host' }],
      note: 'Brak flagi nie znaczy, że jest dobrze.' }] },
  ],
  '02': [
    { plik: 'podsluch', pytania: [1, 2, 3, 61, 78, 81, 82], svg: ['warstwy', {
      title: 'Co widać w podsłuchu?',
      alt: 'To samo polecenie, wynik z laboratorium.',
      rows: [{ name: 'Telnet', desc: 'login, hasło hunter2, polecenie', tag: '72 B', tone: 'no' }, { name: 'SSH, początek', desc: 'baner SSH-2.0-OpenSSH_9.7', tag: 'jawny', tone: 'host' }, { name: 'SSH, reszta', desc: 'klucze, logowanie, polecenie', tag: 'szyfr, 7502 B', tone: 'ok' }],
      note: 'Większy ruch to cena ustalenia kluczy.' }] },
    { plik: 'zmiana', pytania: [4, 5, 6, 72, 73, 79, 85, 86], svg: ['przeplyw', {
      title: 'Klucz serwera się zmienił',
      alt: 'Reinstalacja albo ktoś pośrodku.',
      steps: [{ code: 'stop', lines: ['nie łącz', 'się dalej'], tone: 'no' }, { code: 'zapytaj', lines: ['inną drogą', 'o nowy odcisk'], tone: 'net' }, { code: 'porównaj', lines: ['z tym', 'na ekranie'], tone: 'net' }, { code: 'dopiero teraz', lines: ['ssh-keygen -R', 'i połącz'], tone: 'ok' }],
      note: 'Fałszywy serwer sam poda fałszywy odcisk.' }] },
    { plik: 'strict', pytania: [7, 8, 9, 25, 26, 27, 91, 95], svg: ['warstwy', {
      title: 'Co zrobi klient z kluczem serwera?',
      alt: 'StrictHostKeyChecking',
      rows: [{ name: 'no', desc: 'nieznany: tak, zmieniony: tak', tag: 'każdy wejdzie', tone: 'no' }, { name: 'accept-new', desc: 'nieznany: tak, zmieniony: nie', tag: 'pół ochrony', tone: 'host' }, { name: 'yes', desc: 'nieznany: nie, zmieniony: nie', tag: 'pewnie', tone: 'ok' }],
      note: 'AcceptAll w kodzie Javy działa jak „no”.' }] },
    { plik: 'hasla', pytania: [10, 11, 12, 75, 93, 94], svg: ['warstwy', {
      title: 'Co zatrzyma zgadywanie haseł?',
      alt: '4200 prób w godzinę.',
      rows: [{ name: 'port 2222', desc: 'mniej szumu w logach', tag: 'nie', tone: 'no' }, { name: 'krótszy czas', desc: 'próby idą wolniej', tag: 'nie', tone: 'no' }, { name: 'hasła wyłączone', desc: 'nie ma czego zgadywać', tag: 'tak', tone: 'ok' }, { name: 'bastion lub VPN', desc: 'portu nie widać z Internetu', tag: 'tak', tone: 'ok' }],
      note: 'Najpierw sprawdź, że Twój klucz działa.' }] },
    { plik: 'odejscie', pytania: [13, 14, 15, 43, 44, 45], svg: ['warstwy', {
      title: 'Ktoś odchodzi z firmy',
      alt: 'Kiedy traci dostęp przez SSH?',
      rows: [{ name: 'klucz na serwerze', desc: 'gdy ktoś go usunie', tag: 'może nigdy', tone: 'no' }, { name: 'certyfikat na 8 h', desc: 'sam wygaśnie', tag: 'tego dnia', tone: 'ok' }, { name: 'certyfikat na tydzień', desc: 'sam wygaśnie', tag: 'po tygodniu', tone: 'ok' }],
      note: 'Blokada konta w firmie nie usuwa klucza.' }] },
    { plik: 'agent', pytania: [16, 17, 18, 66, 67, 90], svg: ['warstwy', {
      title: 'Gdzie jest Twój klucz?',
      alt: 'Przesiadka przez bastion.',
      rows: [{ name: 'klucz na bastionie', desc: 'admin bastionu ma klucz', tag: 'źle', tone: 'no' }, { name: 'ForwardAgent', desc: 'admin może go używać', tag: 'ryzyko', tone: 'host' }, { name: 'ProxyJump', desc: 'zostaje u Ciebie', tag: 'dobrze', tone: 'ok' }],
      note: 'Bastion przy ProxyJump widzi tylko szyfr.' }] },
    { plik: 'tunele', pytania: [19, 20, 21, 22, 23, 24, 68, 69, 89], svg: ['warstwy', {
      title: 'Trzy rodzaje tuneli',
      alt: 'Gdzie otwiera się port i dokąd prowadzi?',
      rows: [{ name: '-L 15432:…:5432', desc: 'u Ciebie → baza za serwerem', tag: 'jeden cel', tone: 'ok' }, { name: '-R', desc: 'na serwerze → do Ciebie', tag: 'jeden cel', tone: 'host' }, { name: '-D 1080', desc: 'u Ciebie → dowolny adres', tag: 'omija zaporę', tone: 'no' }],
      note: 'Tunel jest do pracy, nie do produkcji.' }] },
    { plik: 'wyciek', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Klucz trafił do repozytorium',
      alt: 'Skasowanie pliku nie wystarczy.',
      steps: [{ code: 'historia git', lines: ['klucz', 'zostaje'], tone: 'no' }, { code: 'szukaj', lines: ['które serwery', 'go znają?'], tone: 'net' }, { code: 'serwery', lines: ['usuń', 'z authorized_keys'], tone: 'ok' }, { code: 'logi', lines: ['czy ktoś', 'już wszedł?'], tone: 'host' }],
      note: 'Klucz przestaje działać dopiero na serwerze.' }] },
    { plik: 'root', pytania: [31, 32, 33, 49, 50, 51], svg: ['warstwy', {
      title: 'Kto usunął plik?',
      alt: 'Co zostaje w logu?',
      rows: [{ name: 'logowanie jako root', desc: '„root wszedł”', tag: 'nie wiadomo', tone: 'no' }, { name: 'własne konto i sudo', desc: 'nazwisko i polecenie', tag: 'wiadomo', tone: 'ok' }, { name: 'bastion z nagraniem', desc: 'cały przebieg sesji', tag: 'widać', tone: 'ok' }],
      note: 'Log trzymaj poza serwerem.' }] },
    { plik: 'regresshion', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Czy OpenSSH 9.2 jest dziurawy?',
      alt: 'Luka: od 8.5p1 do 9.7p1.',
      rows: [{ name: 'numer 9.2', desc: 'mieści się w zakresie', tag: 'może', tone: 'host' }, { name: 'pakiet bez łatki', desc: 'sprawdź w biuletynie', tag: 'tak', tone: 'no' }, { name: 'pakiet z łatką', desc: 'numer 9.2 ten sam', tag: 'nie', tone: 'ok' }],
      note: 'Po aktualizacji uruchom sshd ponownie.' }] },
    { plik: 'algorytmy', pytania: [37, 38, 39, 74, 76, 77, 83, 84], svg: ['warstwy', {
      title: 'Co wynegocjował klient?',
      alt: 'Wynik ssh -vv z laboratorium.',
      rows: [{ name: 'wymiana kluczy', desc: 'sntrup761x25519-sha512', tag: 'hybryda', tone: 'ok' }, { name: 'klucz hosta', desc: 'ssh-ed25519', tag: 'kto to', tone: 'ok' }, { name: 'szyfr', desc: 'chacha20-poly1305', tag: 'treść', tone: 'ok' }, { name: 'MAC <implicit>', desc: 'jest wbudowany w szyfr', tag: 'nic nie brakuje', tone: 'net' }],
      note: 'Nie wpisuj listy szyfrów na stałe.' }] },
    { plik: 'hostca', pytania: [40, 41, 42, 92], svg: ['warstwy', {
      title: 'Nowa maszyna co godzinę',
      alt: 'Co zobaczy klient?',
      rows: [{ name: 'losowy klucz', desc: 'ostrzeżenie za każdym razem', tag: 'męczy', tone: 'no' }, { name: 'jeden klucz w obrazie', desc: 'wspólny dla wszystkich', tag: 'groźne', tone: 'no' }, { name: 'certyfikat hosta', desc: 'klient zna tylko CA', tag: 'cisza', tone: 'ok' }],
      note: 'Jeden wpis @cert-authority wystarczy.' }] },
    { plik: 'cert', pytania: [46, 47, 48, 70, 71, 87, 88], svg: ['warstwy', {
      title: 'Co jest w certyfikacie SSH?',
      alt: 'ssh-keygen -s user_ca …',
      rows: [{ name: '-I kontraktor-jan', desc: 'kto to, do logów', tag: 'opis', tone: 'net' }, { name: '-n deploy', desc: 'na jakie konto', tag: 'prawo', tone: 'ok' }, { name: '-V +7d', desc: 'do kiedy', tag: 'ważność', tone: 'ok' }, { name: '-s user_ca', desc: 'kto podpisał', tag: 'zaufanie', tone: 'host' }],
      note: 'Principal root nie powinien być podpisany.' }] },
    { plik: 'ftps', pytania: [52, 53, 54], svg: ['warstwy', {
      title: '„Bezpieczne FTP”, czyli co?',
      alt: 'Zapytaj o port.',
      rows: [{ name: 'SFTP', desc: 'część SSH', tag: '22', tone: 'ok' }, { name: 'FTPS explicit', desc: 'FTP, potem TLS', tag: '21', tone: 'net' }, { name: 'FTPS implicit', desc: 'TLS od początku', tag: '990', tone: 'net' }],
      note: 'Klient jednego nie połączy się z drugim.' }] },
    { plik: 'ansible', pytania: [55, 56, 57, 97, 98], svg: ['warstwy', {
      title: '200 serwerów, 30 zadań',
      alt: 'Ile razy trzeba się logować?',
      rows: [{ name: 'bez ControlMaster', desc: '200 × 30', tag: '6000', tone: 'no' }, { name: 'z ControlPersist', desc: '200 × 1', tag: '200', tone: 'ok' }],
      note: '30 razy mniej powitań.' }] },
    { plik: 'tofu', pytania: [58, 59, 60, 64, 65, 96, 99, 100], svg: ['przeplyw', {
      title: 'Pierwsze połączenie',
      alt: 'Klient jeszcze nie zna serwera.',
      steps: [{ code: 'pytanie', lines: ['Are you', 'sure?'], tone: 'net' }, { code: '„yes” od razu', lines: ['zapisze', 'cokolwiek'], tone: 'no' }, { code: 'porównaj', lines: ['ze stroną', 'lub partnerem'], tone: 'ok' }, { code: 'potem', lines: ['klucz musi się', 'zgadzać'], tone: 'ok' }],
      note: 'known_hosts jest u Ciebie, authorized_keys na serwerze.' }] },
    { plik: 'warstwy3', pytania: [62, 63, 80], svg: ['przeplyw', {
      title: 'Trzy warstwy SSH',
      alt: 'Kolejność chroni hasło.',
      steps: [{ code: 'połączenie', lines: ['port 22,', 'ustalenie szyfru'], tone: 'net' }, { code: 'serwer', lines: ['pokazuje', 'klucz hosta'], tone: 'net' }, { code: 'Ty', lines: ['hasło, klucz', 'lub certyfikat'], tone: 'ok' }, { code: 'kanały', lines: ['powłoka, SFTP,', 'tunel'], tone: 'ok' }],
      note: 'Logujesz się już w szyfrze.' }] },
  ],
  '03': [
    { plik: 'hasla', pytania: [1, 2, 3, 52, 53, 54, 79, 89, 99], svg: ['warstwy', {
      title: 'Co widać w podsłuchu?',
      alt: 'Ten sam plik z numerami rachunków.',
      rows: [{ name: 'FTP', desc: 'hasło, nazwa i treść', tag: 'wszystko', tone: 'no' }, { name: 'FTPS, PROT C', desc: 'treść pliku', tag: 'pół ochrony', tone: 'no' }, { name: 'FTPS, PROT P', desc: 'baner i AUTH TLS', tag: 'nic ważnego', tone: 'ok' }, { name: 'SFTP', desc: 'tylko baner SSH', tag: 'nic ważnego', tone: 'ok' }],
      note: 'Dłuższe hasło w FTP nic nie zmienia.' }] },
    { plik: 'tryby', pytania: [28, 29, 30, 61, 62, 63, 82, 84], svg: ['warstwy', {
      title: 'Kto zaczyna drugie połączenie?',
      alt: 'Polecenia zawsze idą na port 21.',
      rows: [{ name: 'aktywny, PORT', desc: 'serwer dzwoni do klienta', tag: 'NAT blokuje', tone: 'no' }, { name: 'pasywny, PASV', desc: 'klient dzwoni do serwera', tag: 'zwykle działa', tone: 'ok' }, { name: 'SFTP', desc: 'drugiego nie ma', tag: 'działa', tone: 'ok' }],
      note: 'Aktywny lub bierny jest tu serwer.' }] },
    { plik: 'wisi', pytania: [4, 5, 6, 80, 85, 86], svg: ['przeplyw', {
      title: 'Loguje się, ale lista wisi',
      alt: 'Serwer jest za NAT.',
      steps: [{ code: 'port 21', lines: ['logowanie', 'działa'], tone: 'ok' }, { code: 'serwer: 227', lines: ['„przyjdź na', '10.20.30.40”'], tone: 'no' }, { code: 'klient', lines: ['nie zna drogi,', 'czeka'], tone: 'no' }, { code: 'naprawa', lines: ['adres publiczny', 'i otwarte porty'], tone: 'ok' }],
      note: 'Nowsze klienty same pomijają zły adres.' }] },
    { plik: 'port227', pytania: [64, 81, 83], svg: ['przeplyw', {
      title: 'Jak przeczytać 227 (127,0,0,1,201,112)?',
      alt: 'Cztery liczby adresu, dwie portu.',
      steps: [{ code: '127,0,0,1', lines: ['adres', '127.0.0.1'], tone: 'net' }, { code: '201', lines: ['201 × 256', '= 51456'], tone: 'net' }, { code: '112', lines: ['dodaj', '112'], tone: 'net' }, { code: 'port', lines: ['51456 + 112', '= 51568'], tone: 'ok' }],
      note: 'Tak samo liczy się port w PORT.' }] },
    { plik: 'ftpsfw', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Dlaczego FTPS nie przechodzi przez zaporę?',
      alt: 'Zapora straciła podpowiedź.',
      steps: [{ code: 'FTP', lines: ['zapora czyta', '227 i otwiera'], tone: 'ok' }, { code: 'FTPS', lines: ['227 jest', 'w szyfrze'], tone: 'host' }, { code: 'zapora', lines: ['nie wie, co', 'otworzyć'], tone: 'no' }, { code: 'naprawa', lines: ['stały zakres', 'portów'], tone: 'ok' }],
      note: 'Certyfikat i hasło są tu dobre.' }] },
    { plik: 'prot', pytania: [10, 11, 12, 67, 87, 88], svg: ['przeplyw', {
      title: 'FTPS krok po kroku',
      alt: 'Dwa kanały, dwie zgody na szyfr.',
      steps: [{ code: 'AUTH TLS', lines: ['jeszcze', 'jawne'], tone: 'host' }, { code: 'USER, PASS', lines: ['już', 'w szyfrze'], tone: 'ok' }, { code: 'PROT P', lines: ['pliki', 'w szyfrze'], tone: 'ok' }, { code: 'PROT C', lines: ['pliki', 'jawne'], tone: 'no' }],
      note: 'Serwer powinien wymagać PROT P.' }] },
    { plik: 'nazwy', pytania: [13, 14, 15, 46, 47, 48, 65, 66, 68, 69], svg: ['warstwy', {
      title: 'Trzy różne „bezpieczne FTP”',
      alt: 'Rozstrzyga numer portu.',
      rows: [{ name: 'SFTP', desc: 'część SSH', tag: '22', tone: 'ok' }, { name: 'FTPS explicit', desc: 'prosi o TLS poleceniem', tag: '21', tone: 'net' }, { name: 'FTPS implicit', desc: 'TLS od pierwszego bajtu', tag: '990', tone: 'host' }],
      note: 'Klient SFTP nie połączy się z FTPS.' }] },
    { plik: 'czesc', pytania: [19, 20, 21, 96], svg: ['przeplyw', {
      title: 'Plik zjedzony w połowie',
      alt: 'Nazwa pojawia się przed końcem zapisu.',
      steps: [{ code: '8:00', lines: ['partner', 'zaczyna zapis'], tone: 'net' }, { code: '8:01', lines: ['import bierze', 'połowę'], tone: 'no' }, { code: '.part', lines: ['import go', 'pomija'], tone: 'ok' }, { code: 'rename', lines: ['pełny plik,', 'jedna chwila'], tone: 'ok' }],
      note: 'Obcięty CSV nie daje żadnego błędu.' }] },
    { plik: 'tftp', pytania: [22, 23, 24, 58, 59, 60, 71, 73], svg: ['warstwy', {
      title: 'Kto może pobrać plik przez TFTP?',
      alt: 'UDP 69, bez hasła i szyfru.',
      rows: [{ name: 'sieć zarządzania', desc: 'tylko urządzenia', tag: 'dobrze', tone: 'ok' }, { name: 'sieć biurowa', desc: 'każdy, kto zna nazwę pliku', tag: 'źle', tone: 'no' }, { name: 'Internet', desc: 'każdy, i może podmienić', tag: 'bardzo źle', tone: 'no' }],
      note: 'Firmware dodatkowo podpisuj.' }] },
    { plik: 'bloki', pytania: [72, 76, 77, 91, 92], svg: ['warstwy', {
      title: 'Kiedy kończy się transfer TFTP?',
      alt: 'Gdy przyjdzie blok krótszy niż 512 B.',
      rows: [{ name: '1300 B', desc: '512 + 512 + 276', tag: '3 bloki', tone: 'ok' }, { name: '1024 B', desc: '512 + 512 + 0', tag: '3 bloki', tone: 'ok' }, { name: 'pakiety', desc: 'pytanie 1 + dane 3 + ACK 3', tag: '7', tone: 'net' }],
      note: 'Przy równym podziale ostatni blok jest pusty.' }] },
    { plik: 'konta', pytania: [25, 26, 27, 49, 50, 51, 97, 98], svg: ['warstwy', {
      title: 'Co widzi partner po zalogowaniu?',
      alt: 'Serwer SFTP dla kilku firm.',
      rows: [{ name: 'wspólne konto', desc: 'pliki innych partnerów', tag: 'źle', tone: 'no' }, { name: 'konto bez chroot', desc: 'cały dysk serwera', tag: 'źle', tone: 'no' }, { name: 'chroot i internal-sftp', desc: 'swój katalog, bez powłoki', tag: 'dobrze', tone: 'ok' }],
      note: 'Katalog główny chroot należy do roota.' }] },
    { plik: 'klucz', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'allowUnknownKeys w Spring Integration',
      alt: 'Co, gdy odpowie obcy serwer?',
      rows: [{ name: 'true', desc: 'przyjmie go bez pytania', tag: 'pliki u obcego', tone: 'no' }, { name: 'false i known_hosts', desc: 'klucz się nie zgadza', tag: 'odmowa', tone: 'ok' }],
      note: 'Klucz partnera weź inną drogą.' }] },
    { plik: 'delta', pytania: [31, 32, 33, 74, 78, 93, 94, 100], svg: ['warstwy', {
      title: '1 MiB, zmieniły się dwa bloki',
      alt: '256 bloków po 4096 B.',
      rows: [{ name: 'scp', desc: '256 bloków', tag: '1048576 B', tone: 'no' }, { name: 'rsync', desc: '2 bloki', tag: '8192 B', tone: 'ok' }],
      note: 'Oszczędność 99,22%.' }] },
    { plik: 'scp', pytania: [34, 35, 36, 70], svg: ['warstwy', {
      title: 'Kto decyduje, co zapisać na Twoim dysku?',
      alt: 'To samo polecenie scp.',
      rows: [{ name: 'OpenSSH do 8.9', desc: 'serwer przysyła nazwy', tag: 'ryzyko', tone: 'no' }, { name: 'OpenSSH 9.0+', desc: 'klient, w środku SFTP', tag: 'dobrze', tone: 'ok' }, { name: 'scp -O', desc: 'wraca do starego sposobu', tag: 'ryzyko', tone: 'no' }],
      note: 'Liczy się wersja po Twojej stronie.' }] },
    { plik: 'zycie', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Życie pliku z PESEL',
      alt: 'Każdy krok ma koniec.',
      steps: [{ code: 'przyjęcie', lines: ['SFTP', 'w szyfrze'], tone: 'ok' }, { code: 'na dysku', lines: ['zaszyfrowany', 'plik'], tone: 'ok' }, { code: 'import', lines: ['dane', 'w bazie'], tone: 'net' }, { code: 'potem', lines: ['usuń', 'i zapisz to'], tone: 'ok' }],
      note: 'Plik, którego nie ma, nie wycieknie.' }] },
    { plik: 'pgp', pytania: [40, 41, 42, 55, 56, 57, 95], svg: ['warstwy', {
      title: 'Co wykryje podmianę pliku?',
      alt: 'Ktoś zmienił jedną cyfrę.',
      rows: [{ name: 'rozmiar', desc: 'ten sam', tag: 'nie', tone: 'no' }, { name: 'suma obok pliku', desc: 'można podmienić razem', tag: 'przypadek', tone: 'host' }, { name: 'podpis PGP', desc: 'trzeba klucza banku', tag: 'tak', tone: 'ok' }],
      note: 'Klucz PGP też ma datę końca.' }] },
    { plik: 'brak', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Plik, który nie przyszedł',
      alt: 'Brak błędu to nie spokój.',
      steps: [{ code: '6:00', lines: ['bank zwykle', 'wysyła'], tone: 'net' }, { code: '7:00', lines: ['koniec', 'okna'], tone: 'host' }, { code: '7:15', lines: ['pliku nie ma:', 'alarm'], tone: 'ok' }, { code: 'bez alertu', lines: ['nikt nie wie', 'przez 3 dni'], tone: 'no' }],
      note: 'Uwzględnij święta.' }] },
    { plik: 'narzut', pytania: [90], svg: ['warstwy', {
      title: 'Ile kosztuje SFTP?',
      alt: 'Plik z laboratorium ma 2200 B.',
      rows: [{ name: 'ruch razem', desc: 'zmierzony', tag: '10874 B', tone: 'net' }, { name: 'sam plik', desc: 'to, co chcesz wysłać', tag: '2200 B', tone: 'ok' }, { name: 'reszta', desc: 'klucze i logowanie, raz', tag: 'ok. 8,7 KB', tone: 'host' }],
      note: 'Przy dużym pliku tego nie zauważysz.' }] },
    { plik: 'spring', pytania: [75], svg: ['warstwy', {
      title: 'Biblioteka pod Spring Integration SFTP',
      alt: 'Wersja 6 zmieniła wnętrze.',
      rows: [{ name: '5.x', desc: 'JSch, oryginał porzucony', tag: 'stara', tone: 'host' }, { name: '6.x', desc: 'Apache MINA SSHD', tag: 'rozwijana', tone: 'ok' }],
      note: 'Przy przejściu zmienia się część kodu.' }] },
  ],
  '04': [
    { plik: 'droga', pytania: [16, 17, 18, 61, 62, 64, 65, 99, 100], svg: ['przeplyw', {
      title: 'Którędy idzie list z aplikacji?',
      alt: 'Każdy odcinek ma swój port.',
      steps: [{ code: 'aplikacja', lines: ['587 lub 465', 'z logowaniem'], tone: 'ok' }, { code: 'Twój serwer', lines: ['25', 'do serwera obcego'], tone: 'net' }, { code: 'skrzynka', lines: ['czeka', 'na odbiorcę'], tone: 'net' }, { code: 'odczyt', lines: ['IMAP 993', 'POP3 995'], tone: 'ok' }],
      note: 'Z chmury port 25 jest zwykle zamknięty.' }] },
    { plik: 'auth', pytania: [1, 2, 69, 81, 82], svg: ['warstwy', {
      title: 'Co kryje AUTH PLAIN?',
      alt: 'Ciąg AGFwcEBh… z laboratorium.',
      rows: [{ name: 'base64', desc: 'AGFwcEBhdGxhcy50ZXN0…', tag: 'wygląda tajnie', tone: 'host' }, { name: 'po odkodowaniu', desc: 'app@atlas.test, Mail#Haslo2026', tag: 'jawne', tone: 'no' }, { name: 'co robić', desc: 'zmień hasło, wymuś TLS', tag: 'od razu', tone: 'ok' }],
      note: 'Do odkodowania nie trzeba klucza.' }] },
    { plik: 'strip', pytania: [4, 5, 70], svg: ['przeplyw', {
      title: 'Jak znika STARTTLS',
      alt: 'Nikt nie łamie szyfru.',
      steps: [{ code: 'serwer', lines: ['ogłasza', 'STARTTLS'], tone: 'ok' }, { code: 'ktoś po drodze', lines: ['wycina', 'tę linię'], tone: 'no' }, { code: 'klient enable', lines: ['„nie umie,', 'to jawnie”'], tone: 'no' }, { code: 'klient required', lines: ['przerywa', 'wysyłkę'], tone: 'ok' }],
      note: 'Ochrona musi być po stronie klienta.' }] },
    { plik: 'wymus', pytania: [3, 6, 77, 85], svg: ['warstwy', {
      title: 'Co zrobi aplikacja, gdy serwer nie ma TLS?',
      alt: 'Trzy ustawienia Jakarta Mail.',
      rows: [{ name: 'starttls.enable', desc: 'wyśle hasło jawnie', tag: 'źle', tone: 'no' }, { name: 'starttls.required', desc: 'przerwie przed hasłem', tag: 'dobrze', tone: 'ok' }, { name: 'port 465', desc: 'bez TLS się nie połączy', tag: 'dobrze', tone: 'ok' }],
      note: 'enable to „spróbuj”, required to „musi”.' }] },
    { plik: 'k538', pytania: [7, 8, 9, 80, 86], svg: ['przeplyw', {
      title: 'Dlaczego 538 nie chroni hasła?',
      alt: 'Liczy się kolejność.',
      steps: [{ code: 'klient', lines: ['AUTH PLAIN', 'z hasłem'], tone: 'no' }, { code: 'sieć', lines: ['hasło', 'już przeszło'], tone: 'no' }, { code: 'serwer', lines: ['538', 'odmowa'], tone: 'host' }, { code: 'naprawa', lines: ['najpierw TLS,', 'potem hasło'], tone: 'ok' }],
      note: 'Odmowa przychodzi za późno.' }] },
    { plik: 'jawne', pytania: [63, 83, 84], svg: ['warstwy', {
      title: 'Co widać w podsłuchu?',
      alt: 'Trzy wysyłki z laboratorium.',
      rows: [{ name: 'bez TLS', desc: 'hasło, adresy i treść', tag: '749 B', tone: 'no' }, { name: '587 i STARTTLS', desc: 'tylko EHLO i STARTTLS', tag: '3169 B', tone: 'ok' }, { name: '465', desc: 'żadnego polecenia', tag: '3048 B', tone: 'ok' }],
      note: 'Większy ruch to koszt TLS.' }] },
    { plik: 'koperta', pytania: [13, 14, 50, 72, 73, 87], svg: ['warstwy', {
      title: 'Koperta i list',
      alt: 'SMTP nie porównuje tych adresów.',
      rows: [{ name: 'MAIL FROM', desc: 'bounces+u123@mailer.example', tag: 'odbicia', tone: 'host' }, { name: 'From:', desc: 'Prezes Atlas <prezes@atlas.test>', tag: 'widzi człowiek', tone: 'no' }, { name: 'RCPT TO', desc: 'komu doręczyć', tag: 'dla serwera', tone: 'net' }],
      note: 'Czytelnik widzi tylko From.' }] },
    { plik: 'dmarc', pytania: [10, 11, 12, 15, 88], svg: ['warstwy', {
      title: 'Kto może pisać w imieniu domeny?',
      alt: 'Trzy wpisy w DNS nadawcy.',
      rows: [{ name: 'SPF', desc: 'lista serwerów', tag: 'sprawdza kopertę', tone: 'net' }, { name: 'DKIM', desc: 'podpis listu', tag: 'sprawdza treść', tone: 'net' }, { name: 'DMARC', desc: 'ta sama domena co w From?', tag: 'reject', tone: 'ok' }],
      note: 'Podobna domena oszusta i tak przejdzie.' }] },
    { plik: 'kody', pytania: [25, 26, 27, 58, 59, 60, 66, 67, 68, 89, 90], svg: ['warstwy', {
      title: 'Co zrobić z odpowiedzią serwera?',
      alt: 'Wystarczy pierwsza cyfra.',
      rows: [{ name: '2xx', desc: 'np. 250, przyjęte', tag: 'gotowe', tone: 'ok' }, { name: '3xx', desc: 'np. 354, czekam na treść', tag: 'wysyłaj dalej', tone: 'net' }, { name: '4xx', desc: 'np. 452, pełna skrzynka', tag: 'spróbuj później', tone: 'host' }, { name: '5xx', desc: 'np. 550, odmowa', tag: 'nie ponawiaj', tone: 'no' }],
      note: 'W HTTP jest inaczej: tam 5xx często mija.' }] },
    { plik: 'relay', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Obcy prosi o wysyłkę bez logowania',
      alt: 'Połączenie z Internetu.',
      rows: [{ name: 'do ola@atlas.test', desc: 'to Twoja skrzynka', tag: '250', tone: 'ok' }, { name: 'do obcej domeny', desc: 'dobry serwer', tag: '550', tone: 'ok' }, { name: 'do obcej domeny', desc: 'otwarty przekaźnik', tag: '250', tone: 'no' }],
      note: 'Testuj z zewnątrz, nie z biura.' }] },
    { plik: 'outbox', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Rejestracja nie czeka na pocztę',
      alt: 'Serwer SMTP właśnie nie działa.',
      steps: [{ code: 'w kontrolerze', lines: ['wątek stoi', 'na send()'], tone: 'no' }, { code: 'outbox', lines: ['zapis', 'do tabeli'], tone: 'ok' }, { code: 'odpowiedź', lines: ['użytkownik', 'nie czeka'], tone: 'ok' }, { code: 'zadanie', lines: ['wyśle, gdy', 'poczta wróci'], tone: 'ok' }],
      note: 'Limit czasu ustaw i tak.' }] },
    { plik: 'crlf', pytania: [28, 29, 30, 97, 98], svg: ['przeplyw', {
      title: 'Jeden temat, dwa nagłówki',
      alt: 'Pole „temat” z formularza.',
      steps: [{ code: 'wpisano', lines: ['Pytanie, CR LF,', 'Bcc: lista'], tone: 'no' }, { code: 'setHeader', lines: ['wkleja', 'bez zmian'], tone: 'no' }, { code: 'w liście', lines: ['Subject', 'i nowe Bcc'], tone: 'no' }, { code: 'naprawa', lines: ['odrzuć', 'CR i LF'], tone: 'ok' }],
      note: 'Stały adresat ogranicza szkody.' }] },
    { plik: 'trust', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Komu ufa aplikacja?',
      alt: 'TLS działa w każdym wierszu.',
      rows: [{ name: 'ssl.trust=*', desc: 'każdemu, także obcemu', tag: 'podsłuch', tone: 'no' }, { name: 'bez nazwy', desc: 'każdemu z ważnym certyfikatem', tag: 'ryzyko', tone: 'host' }, { name: 'urząd i nazwa', desc: 'tylko temu serwerowi', tag: 'dobrze', tone: 'ok' }],
      note: 'Firmowy urząd dodaj do truststore.' }] },
    { plik: 'pop', pytania: [34, 35, 36, 78, 95, 96], svg: ['warstwy', {
      title: 'Gdzie leży poczta?',
      alt: 'Telefon i laptop, jedna skrzynka.',
      rows: [{ name: 'POP3', desc: 'na laptopie, serwer pusty', tag: 'telefon: nic', tone: 'no' }, { name: 'POP3 z kopią', desc: 'wszędzie, ale bez flag', tag: 'półśrodek', tone: 'host' }, { name: 'IMAP', desc: 'na serwerze', tag: 'telefon: widzi', tone: 'ok' }],
      note: 'POP3 kasuje dopiero przy QUIT.' }] },
    { plik: 'faktury', pytania: [37, 38, 39, 79, 93, 94], svg: ['przeplyw', {
      title: 'Faktura z maila tylko raz',
      alt: 'Awaria może przyjść w każdej chwili.',
      steps: [{ code: 'BODY.PEEK', lines: ['czytaj,', 'bez flagi'], tone: 'net' }, { code: 'baza', lines: ['Message-ID', 'unikalny'], tone: 'ok' }, { code: 'flaga', lines: ['dopiero', 'po zapisie'], tone: 'ok' }, { code: 'powtórka', lines: ['ten sam numer,', 'pomiń'], tone: 'ok' }],
      note: 'Sama flaga nie wystarczy.' }] },
    { plik: 'oauth', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czym loguje się usługa?',
      alt: 'Skrzynka w Microsoft 365.',
      rows: [{ name: 'LOGIN, PLAIN', desc: 'hasło do konta', tag: 'odmowa', tone: 'no' }, { name: 'XOAUTH2', desc: 'token na krótko', tag: 'działa', tone: 'ok' }],
      note: 'Nowe hasło nic nie zmieni.' }] },
    { plik: 'testy', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Dokąd pójdzie list z testu?',
      alt: 'Zależy od adresu serwera.',
      rows: [{ name: 'serwer produkcyjny', desc: 'do prawdziwego klienta', tag: 'źle', tone: 'no' }, { name: 'Mailpit, GreenMail', desc: 'zostaje w narzędziu', tag: 'dobrze', tone: 'ok' }],
      note: 'Osobne hasło to druga blokada.' }] },
    { plik: 'haslo', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'List leży w skrzynce rok',
      alt: 'Ktoś przejął skrzynkę.',
      rows: [{ name: 'nowe hasło', desc: 'dalej działa', tag: 'wejdzie', tone: 'no' }, { name: 'link na 15 minut', desc: 'dawno wygasł', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Szyfrowana wysyłka tego nie zmienia.' }] },
    { plik: 'odbicia', pytania: [49, 51], svg: ['przeplyw', {
      title: 'Co się dzieje z odbiciem?',
      alt: 'Adres odbiorcy już nie istnieje.',
      steps: [{ code: 'list', lines: ['na zły', 'adres'], tone: 'net' }, { code: 'odbicie', lines: ['wraca na', 'adres z koperty'], tone: 'host' }, { code: 'webhook', lines: ['program', 'to czyta'], tone: 'ok' }, { code: 'baza', lines: ['adres', 'wyłączony'], tone: 'ok' }],
      note: 'Bez tego piszesz w próżnię.' }] },
    { plik: 'mta', pytania: [52, 53, 54, 71], svg: ['warstwy', {
      title: 'Poczta między serwerami',
      alt: 'Druga strona nie ogłasza TLS.',
      rows: [{ name: 'bez zasad', desc: 'wyśle jawnie', tag: 'źle', tone: 'no' }, { name: 'MTA-STS testing', desc: 'wyśle i zgłosi', tag: 'raport', tone: 'host' }, { name: 'MTA-STS enforce', desc: 'nie wyśle', tag: 'dobrze', tone: 'ok' }],
      note: 'Zasadę publikuje domena odbiorcy.' }] },
    { plik: 'kropka', pytania: [55, 56, 57, 76], svg: ['przeplyw', {
      title: 'Kropka na początku linii',
      alt: 'Samotna kropka kończy list.',
      steps: [{ code: 'treść', lines: ['linia', '.'], tone: 'net' }, { code: 'bez podwojenia', lines: ['serwer:', 'koniec listu'], tone: 'no' }, { code: 'biblioteka', lines: ['wysyła', '..'], tone: 'ok' }, { code: 'serwer', lines: ['zdejmuje', 'jedną kropkę'], tone: 'ok' }],
      note: 'Jakarta Mail robi to sama.' }] },
    { plik: 'mx', pytania: [74, 75, 91, 92], svg: ['warstwy', {
      title: 'Do którego serwera najpierw?',
      alt: 'Rekordy MX domeny atlas.test.',
      rows: [{ name: '10 mx1', desc: 'najmniejsza liczba', tag: 'pierwszy', tone: 'ok' }, { name: '20 mx2', desc: 'gdy mx1 milczy', tag: 'drugi', tone: 'net' }, { name: '30 backup', desc: 'cel spamerów', tag: 'te same filtry', tone: 'host' }],
      note: 'Kolejność zapisu nie ma znaczenia.' }] },
  ],
  '05': [
    { plik: 'wzor', pytania: [63, 64, 81, 82], svg: ['przeplyw', {
      title: 'Jak policzyć offset i opóźnienie?',
      alt: 'T1 10,000, T2 10,270, T3 10,271, T4 10,041.',
      steps: [{ code: 'T2 − T1', lines: ['tam:', '270 ms'], tone: 'net' }, { code: 'T3 − T4', lines: ['z powrotem:', '230 ms'], tone: 'net' }, { code: 'offset', lines: ['(270 + 230) / 2', '= 250 ms'], tone: 'ok' }, { code: 'opóźnienie', lines: ['41 − 1', '= 40 ms'], tone: 'ok' }],
      note: 'Plus znaczy: Twój zegar się spóźnia.' }] },
    { plik: 'asym', pytania: [52, 53, 54, 65, 83, 84], svg: ['warstwy', {
      title: 'Dlaczego dobry zegar pokazuje błąd?',
      alt: 'Droga tam i z powrotem trwa inaczej.',
      rows: [{ name: '30 ms i 30 ms', desc: 'równa droga', tag: 'błąd 0', tone: 'ok' }, { name: '60 ms i 0 ms', desc: 'suma ta sama', tag: 'błąd 30 ms', tone: 'no' }, { name: 'zegar na miejscu', desc: 'bez długiej drogi', tag: 'błąd mały', tone: 'ok' }],
      note: 'Klient zna tylko sumę, więc nie odróżni.' }] },
    { plik: 'klamca', pytania: [10, 11, 12, 66, 69, 80, 85, 86], svg: ['warstwy', {
      title: 'Kto kłamie?',
      alt: 'Cztery źródła z laboratorium.',
      rows: [{ name: 'ntp1', desc: '+10 ms, stratum 2', tag: 'zgodne', tone: 'ok' }, { name: 'ntp2', desc: '−5 ms, stratum 2', tag: 'zgodne', tone: 'ok' }, { name: 'ntp3', desc: '+4 ms, stratum 2', tag: 'zgodne', tone: 'ok' }, { name: 'zly', desc: '+2 doby, stratum 1', tag: 'x', tone: 'no' }],
      note: 'Wygrywa większość, a nie niski stratum.' }] },
    { plik: 'ile', pytania: [13, 14, 15, 68], svg: ['warstwy', {
      title: 'Ile źródeł potrzeba?',
      alt: 'Jedno z nich kłamie.',
      rows: [{ name: '1 źródło', desc: 'wierzysz mu zawsze', tag: 'nie wykryjesz', tone: 'no' }, { name: '2 źródła', desc: 'różnią się, ale kto kłamie?', tag: 'nie wiesz', tone: 'no' }, { name: '4 źródła', desc: 'trzy przeciw jednemu', tag: 'wykryjesz', tone: 'ok' }],
      note: 'Czwarte to zapas na awarię.' }] },
    { plik: 'cert', pytania: [1, 2, 3, 78, 79, 87, 88], svg: ['warstwy', {
      title: 'Ten sam certyfikat, trzy zegary',
      alt: 'Ważny jeden dzień od teraz.',
      rows: [{ name: 'zegar −2 dni', desc: 'jeszcze się nie zaczął', tag: 'not yet valid', tone: 'no' }, { name: 'zegar dobry', desc: 'w terminie', tag: 'OK', tone: 'ok' }, { name: 'zegar +2 dni', desc: 'termin minął', tag: 'expired', tone: 'no' }],
      note: 'Najpierw zegar, potem certyfikat.' }] },
    { plik: 'jwt', pytania: [4, 5, 6, 37, 38, 39, 72, 89, 90], svg: ['warstwy', {
      title: 'Token na 15 minut',
      alt: 'Walidator ma 60 s zapasu.',
      rows: [{ name: 'zegar −30 s', desc: 'mieści się w zapasie', tag: 'ok', tone: 'ok' }, { name: 'zegar +2 dni', desc: 'dawno po terminie', tag: 'expired', tone: 'no' }, { name: 'zapas 2 h', desc: 'stary token dalej działa', tag: 'ryzyko', tone: 'host' }],
      note: 'Napraw zegar, nie zwiększaj zapasu.' }] },
    { plik: 'kerb', pytania: [7, 8, 9, 71, 91, 92], svg: ['warstwy', {
      title: 'Kerberos: granica 5 minut',
      alt: 'Liczy się odległość, nie znak.',
      rows: [{ name: 'A, 4 min', desc: 'mieści się', tag: 'działa', tone: 'ok' }, { name: 'B, 6 min', desc: 'za daleko', tag: 'SKEW', tone: 'no' }, { name: 'C, −7 min', desc: 'za daleko', tag: 'SKEW', tone: 'no' }],
      note: 'Serwer A też popraw, jest blisko granicy.' }] },
    { plik: 'minus', pytania: [16, 17, 18, 73, 93, 94], svg: ['przeplyw', {
      title: 'Skąd ujemny czas odpowiedzi?',
      alt: 'Pomiar zegarem ściennym.',
      steps: [{ code: 'start', lines: ['zegar:', '12:00:01,000'], tone: 'net' }, { code: 'NTP', lines: ['cofa', 'o sekundę'], tone: 'host' }, { code: 'koniec', lines: ['zegar:', '12:00:00,002'], tone: 'no' }, { code: 'wynik', lines: ['−998 ms', 'nanoTime: 2 ms'], tone: 'ok' }],
      note: 'Do odcinków używaj stopera, nanoTime.' }] },
    { plik: 'logi', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Odpowiedź przed pytaniem?',
      alt: 'Serwer B spóźnia się o 2 s.',
      steps: [{ code: 'A wysyła', lines: ['naprawdę', '12:00:05'], tone: 'ok' }, { code: 'B odpowiada', lines: ['naprawdę', '12:00:06'], tone: 'ok' }, { code: 'B zapisuje', lines: ['swój zegar', '12:00:04'], tone: 'no' }, { code: 'SIEM', lines: ['układa B', 'przed A'], tone: 'host' }],
      note: 'SIEM tylko sortuje po dacie.' }] },
    { plik: 'pod', pytania: [22, 23, 24, 75], svg: ['warstwy', {
      title: 'Czyj zegar widzi pod?',
      alt: 'Jeden węzeł, jeden zegar.',
      rows: [{ name: 'zwykły pod', desc: 'czyta zegar węzła', tag: 'dobrze', tone: 'ok' }, { name: 'pod z SYS_TIME', desc: 'zmienia go wszystkim', tag: 'źle', tone: 'no' }, { name: 'chrony na węźle', desc: 'pilnuje czasu', tag: 'dobrze', tone: 'ok' }],
      note: 'privileged: true też daje to prawo.' }] },
    { plik: 'snap', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Maszyna budzi się w zeszłym tygodniu',
      alt: 'Przywrócono ją ze snapshotu.',
      steps: [{ code: 'start', lines: ['zegar', 'sprzed 7 dni'], tone: 'no' }, { code: 'token', lines: ['„z przyszłości”', 'odmowa'], tone: 'no' }, { code: 'makestep', lines: ['skok', 'do dziś'], tone: 'ok' }, { code: 'token', lines: ['znów', 'ważny'], tone: 'ok' }],
      note: 'Płynna korekta trwałaby bardzo długo.' }] },
    { plik: 'siec', pytania: [28, 29, 30, 61, 95, 96], svg: ['warstwy', {
      title: 'Skąd serwer ma brać czas?',
      alt: 'Sieć bez wyjścia do Internetu.',
      rows: [{ name: 'prosto z Internetu', desc: 'zapora blokuje UDP 123', tag: '?', tone: 'no' }, { name: 'własny serwer NTP', desc: 'tylko on wychodzi', tag: '*', tone: 'ok' }, { name: 'AWS', desc: '169.254.169.123', tag: '*', tone: 'ok' }],
      note: 'W chronyc: ? milczy, * wybrane.' }] },
    { plik: 'totp', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kod z telefonu co 30 sekund',
      alt: 'Obie strony liczą go z godziny.',
      rows: [{ name: 'ten sam czas', desc: 'ten sam kod', tag: 'wejdzie', tone: 'ok' }, { name: 'różnica 20 s', desc: 'sąsiednie okno, zapas ±1', tag: 'wejdzie', tone: 'ok' }, { name: 'różnica 2 min', desc: 'inny kod', tag: 'odmowa', tone: 'no' }],
      note: 'Telefon i serwer się nie kontaktują.' }] },
    { plik: 'aws', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co mówi błąd AWS?',
      alt: 'Nazwa wskazuje przyczynę.',
      rows: [{ name: 'RequestTimeTooSkewed', desc: 'zegar o ponad 15 min', tag: 'napraw czas', tone: 'ok' }, { name: 'InvalidAccessKeyId', desc: 'nie ma takiego klucza', tag: 'sprawdź klucz', tone: 'net' }, { name: 'AccessDenied', desc: 'brak prawa', tag: 'sprawdź IAM', tone: 'net' }],
      note: 'Nowy klucz nie naprawi zegara.' }] },
    { plik: 'smear', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dodatkowa sekunda',
      alt: 'Dwa sposoby, oba poprawne.',
      rows: [{ name: 'od razu', desc: 'jedna sekunda więcej', tag: 'skok', tone: 'net' }, { name: 'smear', desc: 'po trochu przez dobę', tag: 'płynnie', tone: 'net' }, { name: 'pomieszane', desc: 'źródła się nie zgadzają', tag: 'rozjazd', tone: 'no' }],
      note: 'Wybierz jeden rodzaj źródeł.' }] },
    { plik: 'atak', pytania: [43, 44, 45, 70, 97, 98], svg: ['przeplyw', {
      title: 'Stary certyfikat znów „ważny”',
      alt: 'Zwykły NTP nie ma podpisu.',
      steps: [{ code: 'laptop', lines: ['pyta', 'o czas'], tone: 'net' }, { code: 'atakujący', lines: ['„jest', 'zeszły rok”'], tone: 'no' }, { code: 'certyfikat', lines: ['wygasły,', 'a przyjęty'], tone: 'no' }, { code: 'NTS', lines: ['podróbka', 'odrzucona'], tone: 'ok' }],
      note: 'NTS nie ukrywa czasu, tylko go potwierdza.' }] },
    { plik: 'clock', pytania: [46, 47, 48, 74, 99, 100], svg: ['warstwy', {
      title: 'Który zegar podać?',
      alt: 'Klasa dostaje Clock w konstruktorze.',
      rows: [{ name: 'Clock.systemUTC()', desc: 'chodzi naprawdę', tag: 'produkcja', tone: 'ok' }, { name: 'Clock.fixed', desc: 'stoi w miejscu', tag: 'test', tone: 'net' }, { name: 'Clock.offset', desc: 'przesunięty o 31 min', tag: 'test', tone: 'net' }, { name: 'Instant.now()', desc: 'nie da się podmienić', tag: 'unikaj', tone: 'no' }],
      note: 'Fixed na produkcji zatrzyma czas.' }] },
    { plik: 'cron', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Zadanie o 2:00 dwa razy',
      alt: 'Zegar cofnął się po starcie.',
      steps: [{ code: '2:00', lines: ['zadanie', 'rusza'], tone: 'ok' }, { code: '2:01', lines: ['NTP cofa', 'do 1:59'], tone: 'host' }, { code: '2:00', lines: ['zadanie', 'rusza znowu'], tone: 'no' }, { code: 'slew', lines: ['zegar zwalnia,', 'nie cofa się'], tone: 'ok' }],
      note: 'Zadanie i tak ma znieść powtórkę.' }] },
    { plik: 'ptp', pytania: [55, 56, 57, 77], svg: ['warstwy', {
      title: 'Jak dokładny czas jest potrzebny?',
      alt: 'Giełda wymaga 100 µs.',
      rows: [{ name: 'NTP przez sieć', desc: 'zwykle milisekundy', tag: 'za mało', tone: 'no' }, { name: 'PTP w karcie', desc: 'mikrosekundy i lepiej', tag: 'wystarczy', tone: 'ok' }],
      note: 'Zwykłej aplikacji wystarczy NTP.' }] },
    { plik: 'era', pytania: [58, 59, 60, 62, 76], svg: ['warstwy', {
      title: 'Od kiedy liczą się sekundy?',
      alt: 'NTP ma na to 32 bity.',
      rows: [{ name: 'NTP', desc: 'od 1900', tag: 'do 2036', tone: 'net' }, { name: 'Unix', desc: 'od 1970', tag: '+2208988800 s', tone: 'net' }, { name: 'wartość 0', desc: 'brak czasu', tag: 'nie rok 1900', tone: 'host' }],
      note: 'Po 7 lutego 2036 licznik rusza od zera.' }] },
    { plik: 'str', pytania: [67], svg: ['warstwy', {
      title: 'Co mówi stratum?',
      alt: 'Liczba kroków od wzorca.',
      rows: [{ name: '1', desc: 'przy GPS lub atomowym', tag: 'blisko', tone: 'ok' }, { name: '2', desc: 'pyta serwer 1', tag: 'krok dalej', tone: 'ok' }, { name: '16', desc: 'nie ma pewnego czasu', tag: 'nie używaj', tone: 'no' }],
      note: 'To odległość, a nie ocena jakości.' }] },
  ],
  '06': [
    { plik: 'drut', pytania: [1, 2, 3, 65, 85, 86, 100], svg: ['warstwy', {
      title: 'Co widać w podsłuchu LDAP?',
      alt: 'Te same operacje, dwa nagrania.',
      rows: [{ name: 'ldap://', desc: 'login, hasło, pytania, wyniki', tag: '1851 B', tone: 'no' }, { name: 'ldaps://', desc: 'tylko szyfr', tag: '13121 B', tone: 'ok' }],
      note: 'Większy ruch to ustalanie szyfru.' }] },
    { plik: 'filtr', pytania: [4, 5, 6, 66, 67, 69, 79, 81, 82, 99], svg: ['warstwy', {
      title: 'Co znaczy gwiazdka?',
      alt: 'Pole „nazwisko” w wyszukiwarce.',
      rows: [{ name: 'sklejone *', desc: 'każdy, kto ma uid', tag: '4 osoby', tone: 'no' }, { name: 'sklejone e*', desc: 'uid na „e”', tag: 'ewa', tone: 'no' }, { name: '{0} i *', desc: 'szuka gwiazdki, \\2a', tag: 'nikt', tone: 'ok' }],
      note: 'To samo, co PreparedStatement w SQL.' }] },
    { plik: 'puste', pytania: [7, 8, 9, 68, 83, 84], svg: ['przeplyw', {
      title: 'Jak wejść bez hasła?',
      alt: 'Aplikacja pyta serwer LDAP.',
      steps: [{ code: 'formularz', lines: ['login: ola', 'hasło: puste'], tone: 'net' }, { code: 'serwer', lines: ['„wejście', 'anonimowe, OK”'], tone: 'host' }, { code: 'aplikacja', lines: ['„OK, więc', 'dobre hasło”'], tone: 'no' }, { code: 'naprawa', lines: ['puste odrzuć', 'przed pytaniem'], tone: 'ok' }],
      note: 'Złe hasło działa jak trzeba, puste nie.' }] },
    { plik: 'konto', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Co da znalezione hasło svc-app?',
      alt: 'Leżało w repozytorium.',
      rows: [{ name: 'konto z zapisem', desc: 'zmieni grupy i ludzi', tag: 'cała domena', tone: 'no' }, { name: 'konto do odczytu', desc: 'przeczyta część katalogu', tag: 'mniej', tone: 'host' }, { name: 'po zmianie hasła', desc: 'nie wejdzie', tag: 'nic', tone: 'ok' }],
      note: 'Z historii git hasło nie znika.' }] },
    { plik: 'mapa', pytania: [13, 14, 15, 16, 17, 18], svg: ['warstwy', {
      title: 'Kto czyta katalog?',
      alt: 'Lista ludzi i grup to mapa dla atakującego.',
      rows: [{ name: 'bez logowania', desc: 'każdy w sieci', tag: 'wyłącz', tone: 'no' }, { name: 'tysiące pytań', desc: 'narzędzie zbiera mapę', tag: 'alarm', tone: 'no' }, { name: 'kilka pytań', desc: 'zwykła praca', tag: 'dobrze', tone: 'ok' }],
      note: 'Szyfr nie pomoże, gdy ktoś jest zalogowany.' }] },
    { plik: 'log4', pytania: [19, 20, 21, 95, 96], svg: ['przeplyw', {
      title: 'Log4Shell krok po kroku',
      alt: 'Zatrzymaj go w dwóch miejscach.',
      steps: [{ code: 'żądanie', lines: ['${jndi:', 'ldap://…}'], tone: 'no' }, { code: 'stary Log4j', lines: ['wykonuje', 'ten tekst'], tone: 'no' }, { code: 'sieć', lines: ['wyjście', 'zablokowane'], tone: 'ok' }, { code: 'nowy Log4j', lines: ['tylko zapisuje', 'tekst'], tone: 'ok' }],
      note: 'Sam wpis w logu to dopiero próba.' }] },
    { plik: 'smb', pytania: [22, 23, 24, 55, 56, 57, 71, 72, 78, 80, 87, 97, 98], svg: ['warstwy', {
      title: 'Która wersja SMB?',
      alt: 'Obie strony biorą najwyższą wspólną.',
      rows: [{ name: 'SMBv1', desc: 'WannaCry, stary jcifs', tag: 'wyłącz', tone: 'no' }, { name: 'SMB 2.0.2', desc: 'bez szyfrowania', tag: 'zgodność', tone: 'host' }, { name: 'SMB 3.1.1', desc: 'podpis i AES-256-GCM', tag: 'używaj', tone: 'ok' }],
      note: 'Jedna drukarka nie może decydować.' }] },
    { plik: 'port445', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Kto widzi port 445?',
      alt: 'Serwer plików firmy.',
      rows: [{ name: 'cały Internet', desc: 'boty próbują bez przerwy', tag: 'źle', tone: 'no' }, { name: 'VPN', desc: 'tylko pracownicy', tag: 'dobrze', tone: 'ok' }, { name: 'biuro', desc: 'swoje działy', tag: 'dobrze', tone: 'ok' }],
      note: 'Luka w SMB działa przed hasłem.' }] },
    { plik: 'relay', pytania: [28, 29, 30, 73, 88], svg: ['przeplyw', {
      title: 'Cudze logowanie przekazane dalej',
      alt: 'NTLM relay.',
      steps: [{ code: 'ofiara', lines: ['loguje się', 'do złego'], tone: 'net' }, { code: 'atakujący', lines: ['przekazuje', 'dalej'], tone: 'no' }, { code: 'bez podpisu', lines: ['serwer', 'wpuszcza'], tone: 'no' }, { code: 'z podpisem', lines: ['serwer', 'odmawia'], tone: 'ok' }],
      note: 'Atakujący nie musi znać hasła.' }] },
    { plik: 'ransom', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Co zaszyfruje wirus?',
      alt: 'Działa z prawami użytkownika.',
      rows: [{ name: 'zapis wszędzie', desc: 'wszystkie udziały', tag: 'całość', tone: 'no' }, { name: 'zapis u siebie', desc: 'jeden katalog', tag: 'część', tone: 'host' }, { name: 'kopia niezmienialna', desc: 'nie da się nadpisać', tag: 'wrócisz', tone: 'ok' }],
      note: 'Kopia na mapowanym dysku też przepadnie.' }] },
    { plik: 'squash', pytania: [34, 35, 36, 75, 76, 89, 90], svg: ['warstwy', {
      title: '„Jestem użytkownikiem numer…”',
      alt: 'NFS z AUTH_SYS wierzy klientowi.',
      rows: [{ name: '0, no_root_squash', desc: 'root na serwerze', tag: 'wszystko', tone: 'no' }, { name: '0, root_squash', desc: '65534, czyli nikt', tag: 'prawie nic', tone: 'ok' }, { name: '1001', desc: 'ten użytkownik', tag: 'jego pliki', tone: 'no' }, { name: 'Kerberos', desc: 'trzeba mieć bilet', tag: 'sprawdzone', tone: 'ok' }],
      note: 'root_squash zmienia tylko numer 0.' }] },
    { plik: 'krb5', pytania: [37, 38, 39, 77], svg: ['warstwy', {
      title: 'Co chroni NFS w drodze?',
      alt: 'Opcja sec w pliku exports.',
      rows: [{ name: 'sys', desc: 'nic', tag: 'jawne', tone: 'no' }, { name: 'krb5', desc: 'wiadomo, kto pyta', tag: 'jawne', tone: 'host' }, { name: 'krb5i', desc: 'i nikt nie zmieni', tag: 'jawne', tone: 'host' }, { name: 'krb5p', desc: 'i nikt nie przeczyta', tag: 'szyfr', tone: 'ok' }],
      note: 'Tunel VPN też ukryje dane.' }] },
    { plik: 'uid', pytania: [40, 41, 42, 93, 94], svg: ['warstwy', {
      title: 'Dlaczego pod nie może pisać?',
      alt: 'Katalog należy do numeru 2001.',
      rows: [{ name: 'runAsUser 1000', desc: '1000 to nie 2001', tag: 'odmowa', tone: 'no' }, { name: 'runAsUser 2001', desc: 'numery zgodne', tag: 'zapis', tone: 'ok' }, { name: 'chmod 777', desc: 'zapis ma każdy', tag: 'niebezpieczne', tone: 'no' }],
      note: 'NFS patrzy na numery, nie na nazwy.' }] },
    { plik: 'starttls', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'StartTLS, który znika',
      alt: 'Ten sam trik, co w poczcie.',
      steps: [{ code: 'klient', lines: ['prosi', 'o StartTLS'], tone: 'net' }, { code: 'pośrednik', lines: ['odpowiada', '„nie umiem”'], tone: 'no' }, { code: '„jeśli się da”', lines: ['hasło', 'jawnie'], tone: 'no' }, { code: 'wymagany', lines: ['przerywa', 'połączenie'], tone: 'ok' }],
      note: 'LDAPS nie ma jawnego początku.' }] },
    { plik: 'trust', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Z kim rozmawia klient LDAPS?',
      alt: 'Szyfr działa w obu wierszach.',
      rows: [{ name: 'ufam wszystkim', desc: 'także pośrednikowi', tag: 'hasła wyciekną', tone: 'no' }, { name: 'truststore z CA', desc: 'tylko katalogowi firmy', tag: 'dobrze', tone: 'ok' }],
      note: 'Udany test połączenia niczego nie dowodzi.' }] },
    { plik: 'limit', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ile wpisów wróci?',
      alt: 'W katalogu jest 80 000 osób.',
      rows: [{ name: 'bez limitu', desc: 'wszystkie naraz', tag: 'brak pamięci', tone: 'no' }, { name: 'setCountLimit(100)', desc: 'pierwsze 100', tag: 'działa', tone: 'ok' }, { name: 'Paged Results', desc: 'po kawałku', tag: 'działa', tone: 'ok' }],
      note: 'Domyślne 0 znaczy bez limitu.' }] },
    { plik: 'byli', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Ktoś odszedł z firmy',
      alt: 'Konto w katalogu wyłączono rano.',
      rows: [{ name: 'kopia w aplikacji', desc: 'nie wie o tym', tag: 'wejdzie', tone: 'no' }, { name: 'bind przy logowaniu', desc: 'katalog odmawia', tag: 'nie wejdzie', tone: 'ok' }, { name: 'OIDC', desc: 'strona firmy odmawia', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Zakończ też trwające sesje.' }] },
    { plik: 'sign', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co mówi zdarzenie na kontrolerze?',
      alt: 'Klienci bez podpisu LDAP.',
      rows: [{ name: '2887', desc: 'ile takich logowań', tag: 'liczba', tone: 'net' }, { name: '2889', desc: 'który komputer i konto', tag: 'kto', tone: 'ok' }, { name: 'potem', desc: 'LDAPS lub podpis', tag: 'wymagaj', tone: 'ok' }],
      note: 'Najpierw lista, dopiero potem blokada.' }] },
    { plik: 'porty', pytania: [61, 62, 70, 74], svg: ['warstwy', {
      title: 'Który port do czego?',
      alt: 'Cztery numery z lekcji.',
      rows: [{ name: '389', desc: 'LDAP, także StartTLS', tag: 'katalog', tone: 'net' }, { name: '636', desc: 'LDAPS', tag: 'katalog, szyfr', tone: 'ok' }, { name: '445', desc: 'SMB', tag: 'pliki Windows', tone: 'net' }, { name: '2049', desc: 'NFS', tag: 'pliki Linux', tone: 'net' }],
      note: '139 i 111 to starsze dodatki.' }] },
    { plik: 'dn', pytania: [63, 64], svg: ['przeplyw', {
      title: 'Jak czytać DN?',
      alt: 'uid=ola,ou=people,dc=atlas,dc=test',
      steps: [{ code: 'uid=ola', lines: ['ta', 'osoba'], tone: 'ok' }, { code: 'ou=people', lines: ['dział', 'w drzewie'], tone: 'net' }, { code: 'dc=atlas', lines: ['firma', 'atlas'], tone: 'net' }, { code: 'dc=test', lines: ['szczyt', 'drzewa'], tone: 'net' }],
      note: 'Od osoby w górę, jak adres na kopercie.' }] },
    { plik: 'oidc', pytania: [91, 92], svg: ['warstwy', {
      title: 'Kto widzi hasło pracownika?',
      alt: 'Dwa sposoby logowania firmowego.',
      rows: [{ name: 'LDAP bind', desc: 'każda aplikacja', tag: 'bez MFA', tone: 'host' }, { name: 'OIDC', desc: 'tylko strona firmy', tag: 'MFA i SSO', tone: 'ok' }],
      note: 'W OIDC aplikacja dostaje token.' }] },
  ],
  '07': [
    { plik: 'rdp', pytania: [1, 2, 3, 6, 60, 61, 89, 90, 99, 100], svg: ['warstwy', {
      title: 'Jak wpuścić ludzi na pulpit?',
      alt: 'Skąd widać port 3389?',
      rows: [{ name: 'wprost z Internetu', desc: 'boty zgadują hasła', tag: 'źle', tone: 'no' }, { name: 'VPN i MFA', desc: 'potem dostęp do sieci', tag: 'dobrze', tone: 'ok' }, { name: 'RD Gateway i MFA', desc: 'tylko pulpit, port 443', tag: 'dobrze', tone: 'ok' }, { name: 'PAM', desc: 'jeden serwer i nagranie', tag: 'najlepiej', tone: 'ok' }],
      note: 'Po zamknięciu sprawdź, czy ktoś już nie wszedł.' }] },
    { plik: 'zdarz', pytania: [4, 5], svg: ['warstwy', {
      title: 'Co mówi numer zdarzenia?',
      alt: 'Dziennik zabezpieczeń Windows.',
      rows: [{ name: '4625, tysiące', desc: 'program zgaduje hasła', tag: 'atak', tone: 'no' }, { name: '4625, jedno', desc: 'ktoś się pomylił', tag: 'zwykłe', tone: 'ok' }, { name: '4624 z obcego adresu', desc: 'ktoś wszedł', tag: 'działaj', tone: 'no' }],
      note: 'Przy NLA nieudane próby mają zwykle typ 3.' }] },
    { plik: 'nla', pytania: [25, 26, 27, 28, 29, 30, 63, 91, 92], svg: ['przeplyw', {
      title: 'Kiedy serwer pyta „kto?”',
      alt: 'NLA zmienia kolejność.',
      steps: [{ code: 'bez NLA', lines: ['najpierw', 'ekran'], tone: 'no' }, { code: 'BlueKeep', lines: ['atak przed', 'logowaniem'], tone: 'no' }, { code: 'z NLA', lines: ['najpierw', 'logowanie'], tone: 'ok' }, { code: 'potem', lines: ['dopiero', 'pulpit'], tone: 'ok' }],
      note: 'Łatka i tak jest potrzebna.' }] },
    { plik: 'vnc', pytania: [7, 8, 9, 55, 56, 57, 62, 97, 98], svg: ['warstwy', {
      title: 'Jak chroniony jest VNC?',
      alt: 'Serwer sam podaje listę typów.',
      rows: [{ name: 'None', desc: 'bez hasła', tag: 'każdy wejdzie', tone: 'no' }, { name: 'VNC Authentication', desc: '8 znaków, obraz jawny', tag: 'słabo', tone: 'no' }, { name: 'VeNCrypt', desc: 'TLS', tag: 'dobrze', tone: 'ok' }, { name: '127.0.0.1 i SSH', desc: 'tylko przez tunel', tag: 'dobrze', tone: 'ok' }],
      note: 'ssh -L 5901:localhost:5901' }] },
    { plik: 'toll', pytania: [10, 11, 12, 78], svg: ['przeplyw', {
      title: 'Rachunek za weekend',
      alt: 'Konto 1001 z hasłem 1234.',
      steps: [{ code: 'piątek', lines: ['hasło', 'odgadnięte'], tone: 'no' }, { code: 'sobota', lines: ['drogie', 'numery'], tone: 'no' }, { code: 'limit', lines: ['stop po', 'np. 200 zł'], tone: 'ok' }, { code: 'blokada', lines: ['kierunki', 'premium'], tone: 'ok' }],
      note: 'Limit zadziała, nawet gdy hasło wycieknie.' }] },
    { plik: 'digest', pytania: [13, 14, 15, 79, 83, 84], svg: ['przeplyw', {
      title: 'Jak zgadnąć hasło bez centrali?',
      alt: 'Wystarczy nagrany REGISTER.',
      steps: [{ code: 'nagranie', lines: ['nonce', 'i response'], tone: 'no' }, { code: 'u siebie', lines: ['MD5 dla', '„1234”'], tone: 'no' }, { code: 'porównaj', lines: ['ten sam', 'wynik'], tone: 'no' }, { code: 'SIP TLS', lines: ['nie ma', 'nagrania'], tone: 'ok' }],
      note: 'W laboratorium: 6. próba.' }] },
    { plik: 'glos', pytania: [16, 17, 18, 65, 73], svg: ['warstwy', {
      title: 'Co chroni co?',
      alt: 'SIP i głos idą osobno.',
      rows: [{ name: 'SIP TLS', desc: 'kto i do kogo dzwoni', tag: 'umawianie', tone: 'net' }, { name: 'SRTP', desc: 'treść rozmowy', tag: 'głos', tone: 'ok' }, { name: 'RTP', desc: 'nic', tag: 'da się odsłuchać', tone: 'no' }],
      note: 'Potrzebujesz obu: SIP TLS i SRTP.' }] },
    { plik: 'jedna', pytania: [19, 20, 21, 66, 95], svg: ['przeplyw', {
      title: 'Dlaczego słychać jedną stronę?',
      alt: 'Telefon stoi za NAT.',
      steps: [{ code: 'SDP', lines: ['c=', '192.168.1.20'], tone: 'no' }, { code: 'druga strona', lines: ['wysyła głos', 'w pustkę'], tone: 'no' }, { code: 'STUN', lines: ['podaje adres', 'publiczny'], tone: 'ok' }, { code: 'SDP', lines: ['c=', '203.0.113.10'], tone: 'ok' }],
      note: 'SIP działa, bo idzie inną drogą.' }] },
    { plik: 'jakosc', pytania: [22, 23, 24, 71, 72, 80, 85, 86], svg: ['warstwy', {
      title: 'Kiedy głos się rwie?',
      alt: 'Pomiar z laboratorium: 48 z 50 pakietów.',
      rows: [{ name: 'opóźnienie', desc: 'do 150 ms', tag: 'w jedną stronę', tone: 'net' }, { name: 'jitter', desc: 'do 30 ms', tag: 'było 3,65 ms', tone: 'ok' }, { name: 'straty', desc: 'do 1%', tag: 'było 4%', tone: 'no' }],
      note: 'QoS puszcza głos przodem (EF, 46).' }] },
    { plik: 'schowek', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Jak wynieść dane przez pulpit?',
      alt: 'Konto kontraktora jest prawdziwe.',
      rows: [{ name: 'schowek', desc: 'Ctrl+C tam, Ctrl+V tu', tag: 'wyłącz', tone: 'no' }, { name: 'dysk', desc: 'widać swój dysk w sesji', tag: 'wyłącz', tone: 'no' }, { name: 'zdjęcie ekranu', desc: 'nie zablokujesz', tag: 'nagrywaj', tone: 'host' }],
      note: 'Szyfrowanie tu nie pomaga.' }] },
    { plik: 'oszust', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: '„Dzwonię z banku”',
      alt: 'Program działa dobrze.',
      steps: [{ code: 'telefon', lines: ['„proszę', 'zainstalować”'], tone: 'no' }, { code: 'AnyDesk', lines: ['obcy widzi', 'ekran'], tone: 'no' }, { code: 'blokada', lines: ['program się', 'nie uruchomi'], tone: 'ok' }, { code: 'szkolenie', lines: ['rozłącz się', 'i oddzwoń'], tone: 'ok' }],
      note: 'Bank nigdy o to nie prosi.' }] },
    { plik: 'turn', pytania: [37, 38, 39, 94], svg: ['warstwy', {
      title: 'Dokąd TURN może przekazać ruch?',
      alt: 'Klient sam podaje adres.',
      rows: [{ name: 'drugi rozmówca', desc: 'adres publiczny', tag: 'tak', tone: 'ok' }, { name: '127.0.0.1', desc: 'sam serwer', tag: 'zablokuj', tone: 'no' }, { name: '10.x', desc: 'sieć firmy', tag: 'zablokuj', tone: 'no' }],
      note: 'denied-peer-ip i no-loopback-peers.' }] },
    { plik: 'cred', pytania: [40, 41, 42, 93], svg: ['warstwy', {
      title: 'Hasło do TURN w przeglądarce',
      alt: 'Kod strony widzi każdy.',
      rows: [{ name: 'stałe', desc: 'działa zawsze i u każdego', tag: 'źle', tone: 'no' }, { name: 'na godzinę', desc: 'tylko dla zalogowanych', tag: 'dobrze', tone: 'ok' }],
      note: 'Główny sekret zostaje na serwerze.' }] },
    { plik: 'pokoj', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Kto wejdzie do pokoju?',
      alt: 'Decyduje serwer, nie przeglądarka.',
      steps: [{ code: 'prośba', lines: ['pokój', '1234'], tone: 'net' }, { code: 'bez kontroli', lines: ['„proszę', 'wejść”'], tone: 'no' }, { code: 'kontrola', lines: ['„czy masz', 'zaproszenie?”'], tone: 'ok' }, { code: 'poczekalnia', lines: ['gospodarz', 'decyduje'], tone: 'ok' }],
      note: 'Szyfr nie pomoże, gdy obcy jest uczestnikiem.' }] },
    { plik: 'sbc', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Kto puka na port 5060?',
      alt: 'Centrala widoczna z Internetu.',
      rows: [{ name: 'friendly-scanner', desc: 'szuka słabych haseł', tag: 'blokuj', tone: 'no' }, { name: 'operator', desc: 'znany adres', tag: 'wpuść', tone: 'ok' }, { name: 'telefon z biura', desc: 'przez VPN lub SBC', tag: 'wpuść', tone: 'ok' }],
      note: 'SBC stoi przed centralą.' }] },
    { plik: 'alg', pytania: [49, 50, 51, 96], svg: ['warstwy', {
      title: 'Router, który „pomaga”',
      alt: 'SIP ALG przepisuje pakiety.',
      rows: [{ name: 'ALG włączony', desc: 'zmienia adresy w SIP', tag: 'gubi telefony', tone: 'no' }, { name: 'ALG wyłączony', desc: 'nie rusza treści', tag: 'działa', tone: 'ok' }, { name: 'SIP TLS', desc: 'nie widzi treści', tag: 'działa', tone: 'ok' }],
      note: 'Kłopot zaczął się po wymianie routera.' }] },
    { plik: 'mdns', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co strona widzi w kandydatach?',
      alt: 'Rozmowa przez WebRTC.',
      rows: [{ name: 'dawniej', desc: '192.168.1.20', tag: 'wyciek', tone: 'no' }, { name: 'mDNS', desc: 'losowa nazwa .local', tag: 'ukryte', tone: 'ok' }],
      note: 'Po zgodzie na mikrofon adres może wrócić.' }] },
    { plik: 'udp', pytania: [58, 59], svg: ['warstwy', {
      title: 'Dlaczego pulpit się zacina?',
      alt: 'Zginął jeden pakiet.',
      rows: [{ name: 'tylko TCP', desc: 'wszystko czeka na powtórkę', tag: 'zacięcie', tone: 'host' }, { name: 'TCP i UDP', desc: 'obraz idzie dalej', tag: 'płynnie', tone: 'ok' }],
      note: 'UDP 3389 przepuść tylko wewnątrz VPN.' }] },
    { plik: 'sip', pytania: [64, 67, 68, 81, 82], svg: ['przeplyw', {
      title: 'Jedna rozmowa w czterech krokach',
      alt: 'SIP umawia, RTP mówi.',
      steps: [{ code: 'INVITE', lines: ['moje SDP:', 'tu słucham'], tone: 'net' }, { code: '100, 180', lines: ['przyjąłem,', 'dzwoni'], tone: 'net' }, { code: '200 OK', lines: ['odebrane,', 'jego SDP'], tone: 'ok' }, { code: 'RTP i BYE', lines: ['głos wprost,', 'potem koniec'], tone: 'ok' }],
      note: 'Głos nie idzie przez port 5060.' }] },
    { plik: 'pcmu', pytania: [69, 70], svg: ['przeplyw', {
      title: 'Ile bajtów ma 20 ms głosu?',
      alt: 'PCMU, typ 0.',
      steps: [{ code: '8000', lines: ['próbek', 'na sekundę'], tone: 'net' }, { code: '× 0,02 s', lines: ['160', 'próbek'], tone: 'net' }, { code: '× 1 B', lines: ['160', 'bajtów'], tone: 'ok' }, { code: '+ 12 B', lines: ['nagłówek', 'RTP'], tone: 'net' }],
      note: 'PCMA liczy się tak samo, ale ma typ 8.' }] },
    { plik: 'ice', pytania: [74, 75, 77], svg: ['warstwy', {
      title: 'Którą drogą pójdzie rozmowa?',
      alt: 'ICE próbuje po kolei.',
      rows: [{ name: 'host', desc: 'ta sama sieć', tag: 'najlepiej', tone: 'ok' }, { name: 'STUN', desc: 'wprost przez NAT', tag: 'dobrze', tone: 'ok' }, { name: 'TURN', desc: 'przez pośrednika', tag: 'kosztuje', tone: 'host' }],
      note: 'STUN podaje adres, TURN przenosi głos.' }] },
    { plik: 'xor', pytania: [76, 87, 88], svg: ['przeplyw', {
      title: 'Jak odczytać port ze STUN?',
      alt: 'Klient miał port 56036.',
      steps: [{ code: 'w pakiecie', lines: ['64497', 'zakryty'], tone: 'host' }, { code: 'XOR', lines: ['0x2112', '= 8466'], tone: 'net' }, { code: 'wynik', lines: ['56035', 'port NAT'], tone: 'ok' }, { code: 'po co?', lines: ['router go', 'nie podmieni'], tone: 'ok' }],
      note: 'To nie szyfr, bo klucz zna każdy.' }] },
  ],
  '08': [
    { plik: 'otwarty', pytania: [1, 2, 3], svg: ['warstwy', {
      title: 'Co widzi obcy na brokerze?',
      alt: 'Port 1883 dostępny z Internetu.',
      rows: [{ name: 'bez hasła', desc: 'wszystkie pomiary', tag: 'otwarte', tone: 'no' }, { name: 'hasło, bez TLS', desc: 'hasło w podsłuchu', tag: 'słabo', tone: 'no' }, { name: 'TLS, hasło i ACL', desc: 'tylko swoje', tag: 'dobrze', tone: 'ok' }, { name: 'niewidoczny z zewnątrz', desc: 'nic', tag: 'najlepiej', tone: 'ok' }],
      note: 'Inny port skaner i tak znajdzie.' }] },
    { plik: 'wild', pytania: [4, 5, 6, 63, 64, 68, 78, 81, 82, 84], svg: ['warstwy', {
      title: 'Co obejmuje wzorzec MQTT?',
      alt: 'Temat hala/1/czujnik-17/temperatura.',
      rows: [{ name: 'hala/+/+/temperatura', desc: '+ to jeden poziom', tag: 'pasuje', tone: 'ok' }, { name: 'hala/1/#', desc: '# to cała reszta', tag: 'pasuje', tone: 'ok' }, { name: 'hala/+/temperatura', desc: 'brakuje poziomu', tag: 'nie pasuje', tone: 'no' }, { name: '#', desc: 'wszystko na brokerze', tag: '0x80 z ACL', tone: 'no' }],
      note: 'Bez ACL intruz z # dostał 5 wiadomości.' }] },
    { plik: 'falsz', pytania: [7, 8, 9, 83, 98], svg: ['przeplyw', {
      title: 'Skąd 99,9 w hali 2?',
      alt: 'Temat to tylko napis.',
      steps: [{ code: 'czujnik-17', lines: ['pisze do', 'czujnik-99'], tone: 'no' }, { code: 'bez ACL', lines: ['broker', 'przyjmuje'], tone: 'no' }, { code: 'ACL z %u', lines: ['tylko', 'własna gałąź'], tone: 'ok' }, { code: 'log brokera', lines: ['pokaże,', 'kto pisał'], tone: 'ok' }],
      note: '%c to client id, a jego każdy wpisze sam.' }] },
    { plik: 'cert', pytania: [10, 11, 12, 97], svg: ['warstwy', {
      title: 'Wyciekło z jednego czujnika',
      alt: 'Firma ma 10 000 urządzeń.',
      rows: [{ name: 'wspólne hasło', desc: 'działa na wszystkich', tag: '10 000', tone: 'no' }, { name: 'własny certyfikat', desc: 'działa na jednym', tag: '1', tone: 'ok' }],
      note: 'Jeden certyfikat można odwołać.' }] },
    { plik: 'connect', pytania: [13, 14, 15, 61, 62], svg: ['przeplyw', {
      title: 'Kiedy leci hasło?',
      alt: 'MQTT na porcie 1883.',
      steps: [{ code: 'CONNECT', lines: ['login i hasło', 'S3nsor!17'], tone: 'no' }, { code: 'CONNACK', lines: ['broker', 'wpuszcza'], tone: 'net' }, { code: 'PUBLISH', lines: ['pomiar', '21.4'], tone: 'no' }, { code: 'port 8883', lines: ['wszystko', 'w szyfrze'], tone: 'ok' }],
      note: 'Czujnik ma sprawdzać certyfikat brokera.' }] },
    { plik: 'will', pytania: [16, 17, 18, 66, 67, 85, 86], svg: ['przeplyw', {
      title: 'Skąd dashboard wie, że czujnik padł?',
      alt: 'Last Will i retained.',
      steps: [{ code: 'CONNECT', lines: ['„gdy zniknę,', 'ogłoś offline”'], tone: 'net' }, { code: 'cisza', lines: ['brak znaku', 'życia'], tone: 'host' }, { code: 'broker', lines: ['ogłasza', 'offline'], tone: 'ok' }, { code: 'nowy klient', lines: ['od razu', 'widzi offline'], tone: 'ok' }],
      note: 'Po DISCONNECT testamentu nie ma.' }] },
    { plik: 'dwa', pytania: [19, 20, 21, 65, 95], svg: ['przeplyw', {
      title: 'Dlaczego karta obciążona dwa razy?',
      alt: 'Broker woli powtórzyć niż zgubić.',
      steps: [{ code: 'wiadomość', lines: ['eventId 7', 'obciąż'], tone: 'net' }, { code: 'potwierdzenie', lines: ['zginęło', 'po drodze'], tone: 'host' }, { code: 'powtórka', lines: ['eventId 7', 'znowu'], tone: 'host' }, { code: 'baza', lines: ['„7 już było”', 'pomiń'], tone: 'ok' }],
      note: 'Zapis eventId i obciążenie w jednej transakcji.' }] },
    { plik: 'part', pytania: [22, 23, 24, 72, 73, 79, 89, 90], svg: ['warstwy', {
      title: 'Do której partycji?',
      alt: 'Reszta z dzielenia przez 6.',
      rows: [{ name: 'klient-1001', desc: 'zawsze ta sama', tag: '3', tone: 'ok' }, { name: 'klient-1002', desc: 'zawsze ta sama', tag: '1', tone: 'ok' }, { name: 'bez klucza', desc: 'raz tu, raz tam', tag: 'kolejność ginie', tone: 'no' }, { name: '12 partycji', desc: 'reszta może być inna', tag: 'uważaj', tone: 'host' }],
      note: 'Kolejność jest tylko w jednej partycji.' }] },
    { plik: 'kafka', pytania: [25, 26, 27, 74], svg: ['warstwy', {
      title: 'Co chroni ustawienie Kafki?',
      alt: 'security.protocol',
      rows: [{ name: 'PLAINTEXT', desc: 'nic', tag: 'źle', tone: 'no' }, { name: 'SASL_PLAINTEXT', desc: 'logowanie, ale jawne', tag: 'słabo', tone: 'no' }, { name: 'SSL', desc: 'szyfr', tag: 'bez kont SASL', tone: 'host' }, { name: 'SASL_SSL', desc: 'logowanie i szyfr', tag: 'i dodaj ACL', tone: 'ok' }],
      note: 'Bez ACL i tak każdy czyta payments.' }] },
    { plik: 'guest', pytania: [28, 29, 30, 31, 32, 33, 69], svg: ['warstwy', {
      title: 'Kto wejdzie do RabbitMQ?',
      alt: 'Trzy wejścia do tego samego brokera.',
      rows: [{ name: 'guest z localhost', desc: 'domyślnie', tag: 'tylko lokalnie', tone: 'host' }, { name: 'guest z sieci', desc: 'ktoś zdjął blokadę', tag: 'usuń', tone: 'no' }, { name: 'panel 15672', desc: 'zarządza wszystkim', tag: 'tylko VPN', tone: 'host' }, { name: 'svc-orders, 5671', desc: 'własne konto i TLS', tag: 'dobrze', tone: 'ok' }],
      note: 'Hasło guest zna każdy.' }] },
    { plik: 'deser', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kto decyduje, co powstanie?',
      alt: 'Wiadomość napisał ktoś obcy.',
      rows: [{ name: 'ObjectInputStream', desc: 'nadawca wybiera klasę', tag: 'obcy kod', tone: 'no' }, { name: 'JSON do OrderDto', desc: 'klasę wybierasz Ty', tag: 'tylko dane', tone: 'ok' }],
      note: 'Atak działa, zanim sprawdzisz treść.' }] },
    { plik: 'dlq', pytania: [37, 38, 39, 96], svg: ['przeplyw', {
      title: 'Jedna zła wiadomość',
      alt: 'Reszta czeka za nią.',
      steps: [{ code: 'próba 1', lines: ['błąd', 'wraca'], tone: 'host' }, { code: 'próba 2, 3', lines: ['znów', 'błąd'], tone: 'host' }, { code: 'DLQ', lines: ['odłożona', 'na bok'], tone: 'ok' }, { code: 'reszta', lines: ['kolejka', 'rusza dalej'], tone: 'ok' }],
      note: 'Ustaw alert, bo do DLQ nikt nie zagląda.' }] },
    { plik: 'duze', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Jak wysłać plik 20 MB?',
      alt: 'Broker ma kopie na kilku serwerach.',
      rows: [{ name: 'plik w wiadomości', desc: '20 MB × kopie', tag: 'broker zwalnia', tone: 'no' }, { name: 'adres w wiadomości', desc: 'kilkadziesiąt bajtów', tag: 'szybko', tone: 'ok' }],
      note: 'Jak numerek z szatni.' }] },
    { plik: 'brama', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Kto otworzył bramę?',
      alt: 'Rozkaz przyszedł przez MQTT.',
      steps: [{ code: 'ACL', lines: ['kto może', 'rozkazywać'], tone: 'ok' }, { code: 'podpis', lines: ['brama sama', 'sprawdza'], tone: 'ok' }, { code: 'brama', lines: ['„otwarta,', 'rozkaz 81”'], tone: 'net' }, { code: 'log', lines: ['konto', 'i godzina'], tone: 'net' }],
      note: 'Podpis broni także przejętego brokera.' }] },
    { plik: 'zk', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Boczne wejście do Kafki',
      alt: 'Port 2181.',
      rows: [{ name: 'ZooKeeper otwarty', desc: 'zmieni ustawienia Kafki', tag: 'źle', tone: 'no' }, { name: 'ZooKeeper i SASL', desc: 'trzeba się zalogować', tag: 'na teraz', tone: 'host' }, { name: 'KRaft', desc: 'ZooKeepera nie ma', tag: 'docelowo', tone: 'ok' }],
      note: 'Kafka 4.0 działa już tylko z KRaft.' }] },
    { plik: 'limit', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Jeden klient, 50 000 subskrypcji',
      alt: 'Broker obsługuje też innych.',
      rows: [{ name: 'bez limitu', desc: 'zajmuje całą pamięć', tag: 'stoją wszyscy', tone: 'no' }, { name: 'limit na klienta', desc: 'odmowa dla jednego', tag: 'reszta działa', tone: 'ok' }],
      note: 'Często to błąd w pętli, a nie atak.' }] },
    { plik: 'ampl', pytania: [52, 53, 54, 75], svg: ['przeplyw', {
      title: 'Cudzy adres w pytaniu',
      alt: 'CoAP na UDP nie sprawdza nadawcy.',
      steps: [{ code: 'atakujący', lines: ['podaje adres', 'ofiary'], tone: 'no' }, { code: 'czujnik', lines: ['duża', 'odpowiedź'], tone: 'host' }, { code: 'ofiara', lines: ['zalana', 'ruchem'], tone: 'no' }, { code: 'DTLS', lines: ['najpierw', 'sprawdza adres'], tone: 'ok' }],
      note: 'Urządzenia trzymaj poza Internetem.' }] },
    { plik: 'retain', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co zostaje na brokerze?',
      alt: 'Temat z lokalizacją pracownika.',
      rows: [{ name: 'zwykła wiadomość', desc: 'znika po wysłaniu', tag: 'dobrze', tone: 'ok' }, { name: 'retained', desc: 'dostaje ją każdy nowy', tag: 'wyciek', tone: 'no' }, { name: 'pusta retained', desc: 'kasuje poprzednią', tag: 'sprzątanie', tone: 'ok' }],
      note: 'Samo wyłączenie nie usuwa starej.' }] },
    { plik: 'amqp', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Dwa języki, jedna nazwa',
      alt: 'Kto kogo zrozumie?',
      rows: [{ name: '0-9-1', desc: 'Spring AMQP', tag: 'RabbitMQ', tone: 'ok' }, { name: '1.0 i RabbitMQ 3.x', desc: 'trzeba włączyć wtyczkę', tag: 'dopiero wtedy', tone: 'host' }, { name: '1.0 i RabbitMQ 4.x', desc: 'działa od razu', tag: 'tak', tone: 'ok' }],
      note: 'To nie starsza i nowsza wersja.' }] },
    { plik: 'exch', pytania: [70, 71, 87, 88], svg: ['warstwy', {
      title: 'Dokąd trafi order.pl.created?',
      alt: 'Klucz ma trzy słowa.',
      rows: [{ name: '#', desc: 'wszystko', tag: 'q-audit', tone: 'ok' }, { name: 'order.#', desc: 'order i cokolwiek dalej', tag: 'q-orders-all', tone: 'ok' }, { name: '*.pl.*', desc: 'słowo, pl, słowo', tag: 'q-pl', tone: 'ok' }],
      note: 'order.pl nie pasuje do *.pl.*, ma dwa słowa.' }] },
    { plik: 'bajty', pytania: [91, 92], svg: ['przeplyw', {
      title: 'Jak przeczytać żądanie Kafki?',
      alt: '23 bajty z laboratorium.',
      steps: [{ code: '00000013', lines: ['długość', '19'], tone: 'net' }, { code: '0012', lines: ['ApiVersions', '18'], tone: 'ok' }, { code: '00000007', lines: ['numer', 'żądania: 7'], tone: 'net' }, { code: '0009…', lines: ['9 znaków:', 'atlas-app'], tone: 'ok' }],
      note: 'Liczby są szesnastkowe: 0012 to 18.' }] },
    { plik: 'coap', pytania: [76, 77, 80, 93, 94], svg: ['przeplyw', {
      title: 'Jak przeczytać żądanie CoAP?',
      alt: '25 bajtów, HTTP miałoby 106.',
      steps: [{ code: '42', lines: ['wersja 1,', 'token 2 B'], tone: 'net' }, { code: '01', lines: ['0.01', 'GET'], tone: 'ok' }, { code: 'b4 …', lines: ['opcja 11:', 'hala'], tone: 'ok' }, { code: 'odpowiedź', lines: ['2.05', '21.4'], tone: 'ok' }],
      note: 'Każdy kawałek ścieżki to osobna opcja.' }] },
    { plik: 'wybor', pytania: [99, 100], svg: ['warstwy', {
      title: 'Co wybrać?',
      alt: 'Cztery zadania, cztery narzędzia.',
      rows: [{ name: 'Kafka', desc: 'wiele zespołów i historia', tag: 'dziennik', tone: 'ok' }, { name: 'RabbitMQ', desc: 'zadania, ponowienia, DLQ', tag: 'kolejka', tone: 'ok' }, { name: 'MQTT', desc: 'tysiące czujników, GSM', tag: 'tablica', tone: 'ok' }, { name: 'CoAP', desc: 'bateria, małe pakiety', tag: 'UDP', tone: 'ok' }],
      note: 'RabbitMQ usuwa wiadomość po odebraniu.' }] },
  ],
  '09': [
    { plik: 'dora', pytania: [61, 62, 63, 64], svg: ['przeplyw', {
      title: 'Jak komputer dostaje adres?',
      alt: 'DORA, cztery wiadomości.',
      steps: [{ code: 'DISCOVER', lines: ['„kto da', 'mi adres?”'], tone: 'net' }, { code: 'OFFER', lines: ['„mam', '10.20.0.101”'], tone: 'net' }, { code: 'REQUEST', lines: ['„biorę', 'od 10.20.0.1”'], tone: 'net' }, { code: 'ACK', lines: ['„jest', 'Twój”'], tone: 'ok' }],
      note: 'Opcje: 1 maska, 3 brama, 6 DNS, 54 serwer.' }] },
    { plik: 'apipa', pytania: [1, 2, 3, 66, 93], svg: ['warstwy', {
      title: 'Co mówi adres komputera?',
      alt: 'Pierwsze polecenie: ipconfig lub ip addr.',
      rows: [{ name: '10.20.0.101', desc: 'dostał od DHCP', tag: 'dobrze', tone: 'ok' }, { name: '169.254.x.x', desc: 'wymyślił go sam', tag: 'DHCP milczy', tone: 'no' }, { name: '127.0.0.1', desc: 'to zawsze on sam', tag: 'nie dotyczy', tone: 'host' }],
      note: 'Bez adresu nie sprawdzaj DNS.' }] },
    { plik: 'falszywy', pytania: [4, 5, 6, 79, 81, 82, 100], svg: ['warstwy', {
      title: 'Dwie oferty, jedna fałszywa',
      alt: 'Wyniki z laboratorium.',
      rows: [{ name: '10.20.0.66', desc: 'brama i DNS to on sam', tag: '0 ms, wybrana', tone: 'no' }, { name: '10.20.0.1', desc: 'brama 10.20.0.1, DNS .53', tag: '51 ms', tone: 'ok' }],
      note: 'Różne numery w opcji 54 to alarm.' }] },
    { plik: 'snoop', pytania: [31, 32, 33, 67], svg: ['warstwy', {
      title: 'Z którego portu wolno rozdawać adresy?',
      alt: 'DHCP snooping na przełączniku.',
      rows: [{ name: 'port serwera', desc: 'OFFER i ACK', tag: 'przepuść', tone: 'ok' }, { name: 'gniazdko w biurze', desc: 'OFFER od routera', tag: 'odrzuć', tone: 'no' }, { name: 'gniazdko w biurze', desc: 'DISCOVER od laptopa', tag: 'przepuść', tone: 'ok' }],
      note: '802.1X nie wpuści obcego sprzętu wcale.' }] },
    { plik: 'starv', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kto zabrał wszystkie adresy?',
      alt: 'Pula ma 200 adresów.',
      rows: [{ name: 'zwykły port', desc: '1 lub 2 adresy MAC', tag: 'dobrze', tone: 'ok' }, { name: 'port atakującego', desc: 'setki losowych MAC', tag: 'atak', tone: 'no' }, { name: 'limit na porcie', desc: 'po kilku stop', tag: 'pula zostaje', tone: 'ok' }],
      note: 'Większa pula też się wyczerpie.' }] },
    { plik: 'dzierz', pytania: [22, 23, 24, 65, 91, 92], svg: ['przeplyw', {
      title: 'Dzierżawa na 8 godzin',
      alt: 'Serwer padł o 9:00.',
      steps: [{ code: '8:00', lines: ['adres', 'dostany'], tone: 'ok' }, { code: '12:00', lines: ['T1: pyta', 'swój serwer'], tone: 'host' }, { code: '15:00', lines: ['T2: pyta', 'każdego'], tone: 'host' }, { code: '16:00', lines: ['koniec,', 'brak adresu'], tone: 'no' }],
      note: 'Awaria z rana wychodzi po południu.' }] },
    { plik: 'dns', pytania: [7, 8, 9, 97, 98], svg: ['warstwy', {
      title: 'Co odpowiedział DNS?',
      alt: 'Trzy nazwy z laboratorium.',
      rows: [{ name: 'api.partner.test', desc: '198.51.100.20', tag: 'łącz się', tone: 'ok' }, { name: 'db.atlas.test', desc: 'SERVFAIL, serwer zawiódł', tag: 'spróbuj później', tone: 'host' }, { name: 'nie-ma.atlas.test', desc: 'NXDOMAIN, nie ma nazwy', tag: 'sprawdź pisownię', tone: 'no' }],
      note: 'Java w obu błędach pokaże UnknownHostException.' }] },
    { plik: 'piec', pytania: [19, 20, 21, 89, 90], svg: ['przeplyw', {
      title: 'Skąd równe 5 sekund?',
      alt: 'Na liście są dwa serwery DNS.',
      steps: [{ code: '10.20.0.250', lines: ['pytanie,', 'cisza'], tone: 'no' }, { code: '5 s', lines: ['system', 'czeka'], tone: 'host' }, { code: '10.20.0.53', lines: ['odpowiada', 'od razu'], tone: 'ok' }, { code: 'baza', lines: ['połączenie', 'działa'], tone: 'ok' }],
      note: 'Popraw listę w DHCP, w opcji 6.' }] },
    { plik: 'zegar', pytania: [10, 11, 12, 25, 26, 27], svg: ['warstwy', {
      title: 'Kiedy winny jest zegar?',
      alt: 'Trzy objawy, jedna przyczyna.',
      rows: [{ name: 'not yet valid', desc: 'zegar w tyle', tag: 'sprawdź NTP', tone: 'host' }, { name: 'expired na jednym', desc: 'zegar do przodu', tag: 'sprawdź NTP', tone: 'host' }, { name: 'KRB_AP_ERR_SKEW', desc: 'ponad 5 minut', tag: 'sprawdź NTP', tone: 'host' }],
      note: 'Pada jeden serwer? Zacznij od zegara.' }] },
    { plik: 'snmp', pytania: [13, 14, 15, 28, 29, 30, 68, 69], svg: ['warstwy', {
      title: 'Kto kogo pyta?',
      alt: 'Dwa kierunki, dwa porty.',
      rows: [{ name: 'GET na 161', desc: 'monitoring pyta', tag: 'co minutę', tone: 'net' }, { name: 'TRAP na 162', desc: 'urządzenie zgłasza samo', tag: 'może zginąć', tone: 'host' }, { name: 'INFORM na 162', desc: 'zgłasza i czeka na odpowiedź', tag: 'pewniej', tone: 'ok' }],
      note: 'Brak danych to też alarm.' }] },
    { plik: 'v3', pytania: [37, 38, 39, 70, 71, 95, 96], svg: ['warstwy', {
      title: 'Jak chroniony jest SNMP?',
      alt: 'Dostęp do przełącznika.',
      rows: [{ name: 'v2c, private RW', desc: 'jawne i może zmieniać', tag: 'usuń dziś', tone: 'no' }, { name: 'v2c, public RO', desc: 'jawne, tylko czyta', tag: 'usuń', tone: 'no' }, { name: 'v3 authNoPriv', desc: 'sprawdza, kto pyta', tag: 'treść jawna', tone: 'host' }, { name: 'v3 authPriv', desc: 'sprawdza i szyfruje', tag: 'używaj', tone: 'ok' }],
      note: 'Port 161 zamknij od strony Internetu.' }] },
    { plik: 'repo', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Hasło do przełączników w git',
      alt: 'Usunięcie z pliku nie wystarczy.',
      steps: [{ code: 'skan', lines: ['z całą', 'historią'], tone: 'net' }, { code: 'zmiana', lines: ['nowe hasło', 'od razu'], tone: 'ok' }, { code: 'sejf', lines: ['hasło poza', 'repozytorium'], tone: 'ok' }, { code: 'commit', lines: ['sprawdzany', 'automatycznie'], tone: 'ok' }],
      note: 'Community RW pozwala zmienić konfigurację.' }] },
    { plik: 'ber', pytania: [72, 80, 83, 84], svg: ['przeplyw', {
      title: 'Jak czytać 30 49 02 01 01 04 0d …?',
      alt: 'Początek pakietu SNMP.',
      steps: [{ code: '30 49', lines: ['całość,', '73 bajty'], tone: 'net' }, { code: '02 01 01', lines: ['wersja: 1,', 'czyli v2c'], tone: 'host' }, { code: '04 0d', lines: ['community:', 'Atlas-RO-7731'], tone: 'no' }, { code: 'a0', lines: ['pytanie', 'GET'], tone: 'ok' }],
      note: 'Na złe community agent po prostu milczy.' }] },
    { plik: 'cisza', pytania: [16, 17, 18, 94, 99], svg: ['warstwy', {
      title: 'SIEM milczy od 3 godzin',
      alt: 'Gdzie urwały się logi?',
      rows: [{ name: 'zapora', desc: 'pisze dalej', tag: 'działa', tone: 'ok' }, { name: 'agent', desc: 'kolejka rośnie', tag: 'tu szukaj', tone: 'host' }, { name: 'SIEM', desc: 'licznik stoi', tag: 'brak logów', tone: 'no' }],
      note: 'Cisza wygląda jak spokojny dzień.' }] },
    { plik: 'udp', pytania: [49, 50, 51, 52, 53, 54, 76, 78, 87, 88], svg: ['warstwy', {
      title: 'Ile logów dotarło?',
      alt: 'Wysłano 4000, odbiorca był wolny.',
      rows: [{ name: 'UDP 514', desc: '200, strata 3800', tag: 'bez błędu', tone: 'no' }, { name: 'TCP', desc: '4000', tag: 'poczeka', tone: 'ok' }, { name: 'TLS 6514 i kolejka', desc: '4000, także po awarii', tag: 'i w szyfrze', tone: 'ok' }],
      note: 'Logi giną wtedy, gdy są najbardziej potrzebne.' }] },
    { plik: 'token', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Co trafia do logu?',
      alt: 'Żądanie z nagłówkiem Authorization.',
      rows: [{ name: 'wszystkie nagłówki', desc: 'Bearer eyJhbGci…', tag: 'token wyciekł', tone: 'no' }, { name: 'wybrane pola', desc: 'użytkownik, adres, wynik', tag: 'dobrze', tone: 'ok' }],
      note: 'Token z logu unieważnij, nie tylko skasuj.' }] },
    { plik: 'inj', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Login z nową linią w środku',
      alt: 'Wpisano: jan CR LF login ok user=admin',
      rows: [{ name: 'zwykły tekst', desc: 'powstają dwa wpisy', tag: 'oszustwo', tone: 'no' }, { name: 'JSON', desc: 'jeden wpis, \\r\\n jako tekst', tag: 'widać próbę', tone: 'ok' }],
      note: 'Admin wcale się nie logował.' }] },
    { plik: 'strefa', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Która to godzina?',
      alt: 'To samo zdarzenie w trzech zapisach.',
      rows: [{ name: '11:15:30', desc: 'bez strefy', tag: 'nie wiadomo', tone: 'no' }, { name: '11:15:30+01:00', desc: 'czas polski zimą', tag: 'jasne', tone: 'ok' }, { name: '10:15:30.123Z', desc: 'UTC z milisekundami', tag: 'najlepiej', tone: 'ok' }],
      note: 'Równa godzina różnicy to strefa, nie zegar.' }] },
    { plik: 'vpc', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Nazwa z biura w chmurze',
      alt: 'Kto zna srv.biuro.local?',
      steps: [{ code: 'instancja', lines: ['pyta DNS', 'w chmurze'], tone: 'net' }, { code: 'bez reguły', lines: ['chmura:', '„nie znam”'], tone: 'no' }, { code: 'z regułą', lines: ['pytanie idzie', 'do biura'], tone: 'ok' }, { code: 'biuro', lines: ['zna', 'adres'], tone: 'ok' }],
      note: 'Zacznij od resolv.conf instancji.' }] },
    { plik: 'pri', pytania: [73, 74, 75, 85, 86], svg: ['przeplyw', {
      title: 'Jak policzyć PRI?',
      alt: 'Źródło razy 8 plus ważność.',
      steps: [{ code: 'auth.warning', lines: ['4 × 8 + 4', '= 36'], tone: 'ok' }, { code: 'local0.err', lines: ['16 × 8 + 3', '= 131'], tone: 'ok' }, { code: 'user.info', lines: ['1 × 8 + 6', '= 14'], tone: 'ok' }, { code: '<190>', lines: ['23 × 8 + 6', 'local7.info'], tone: 'net' }],
      note: 'Ważność ma 8 stopni, od 0 do 7.' }] },
    { plik: 'ramka', pytania: [77], svg: ['warstwy', {
      title: 'Gdzie kończy się wpis w TCP?',
      alt: 'TCP to jeden ciąg bajtów.',
      rows: [{ name: 'nowa linia', desc: 'wpis z dwiema liniami', tag: 'rozpadnie się', tone: 'host' }, { name: 'długość na początku', desc: 'np. 83 i spacja', tag: 'zawsze dobrze', tone: 'ok' }],
      note: 'To octet-counting z RFC 6587.' }] },
  ],
  '10': [
    { plik: 'port443', pytania: [1, 2, 3, 72, 81, 82, 95, 100], svg: ['warstwy', {
      title: 'Co naprawdę idzie portem 443?',
      alt: 'Zapora przepuszcza oba.',
      rows: [{ name: '16 03 01 … 01', desc: 'TLS, ClientHello', tag: 'HTTPS', tone: 'ok' }, { name: 'SSH-2.0-OpenSSH_8.9', desc: 'zdalna powłoka', tag: 'PORT!', tone: 'no' }],
      note: 'Port to naklejka, treść to zawartość.' }] },
    { plik: 'bajty', pytania: [23, 59, 61, 62, 65, 66], svg: ['warstwy', {
      title: 'Po czym poznać protokół?',
      alt: 'Pierwsze bajty rozmowy.',
      rows: [{ name: '16 03 01', desc: 'TLS', tag: 'szyfr', tone: 'ok' }, { name: 'SSH-2.0-', desc: 'SSH', tag: 'szyfr', tone: 'ok' }, { name: '10 … MQTT', desc: 'MQTT CONNECT', tag: 'jawne', tone: 'no' }, { name: 'GET / HTTP/1.1', desc: 'HTTP', tag: 'jawne', tone: 'no' }, { name: '*1 $4 PING', desc: 'Redis', tag: 'jawne', tone: 'no' }],
      note: 'Działa na każdym porcie.' }] },
    { plik: 'magic', pytania: [67, 68, 69], svg: ['warstwy', {
      title: 'Stałe znaki rozpoznawcze',
      alt: '„Magic” to umówiona liczba.',
      rows: [{ name: '63 82 53 63', desc: 'przed opcjami', tag: 'DHCP', tone: 'net' }, { name: '21 12 A4 42', desc: 'w pakiecie', tag: 'STUN', tone: 'net' }, { name: 'A1 B2 C3 D4', desc: 'początek pliku', tag: 'pcap', tone: 'ok' }, { name: 'linktype 1', desc: 'w nagłówku pliku', tag: 'Ethernet', tone: 'ok' }],
      note: 'D4 C3 B2 A1 to też pcap, w innej kolejności.' }] },
    { plik: 'hasla', pytania: [71, 77, 83, 84, 99], svg: ['warstwy', {
      title: 'Które hasło zmienić najpierw?',
      alt: 'Sześć znalezionych w pliku.',
      rows: [{ name: 'LDAP cn=admin', desc: 'konta całej firmy', tag: 'teraz', tone: 'no' }, { name: 'Telnet admin', desc: 'przełącznik, czyli sieć', tag: 'teraz', tone: 'no' }, { name: 'HTTP admin', desc: 'panel', tag: 'dziś', tone: 'host' }, { name: 'FTP, MQTT, SNMP', desc: 'partner, czujnik, odczyt', tag: 'zaraz potem', tone: 'net' }],
      note: 'Zacznij od tego, co otwiera najwięcej drzwi.' }] },
    { plik: 'basic', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Hasło do panelu',
      alt: 'Authorization: Basic …',
      rows: [{ name: 'HTTP i Basic', desc: 'admin:Lato2026!', tag: 'widać', tone: 'no' }, { name: 'HTTPS i Basic', desc: 'w szyfrze', tag: 'lepiej', tone: 'host' }, { name: 'HTTPS i OIDC', desc: 'panel nie zna hasła', tag: 'najlepiej', tone: 'ok' }],
      note: 'base64 to nie szyfr.' }] },
    { plik: 'zamiana', pytania: [7, 8, 9, 10, 11, 12, 89, 90], svg: ['warstwy', {
      title: 'Co zamiast czego?',
      alt: 'Potem wyłącz stare.',
      rows: [{ name: 'FTP', desc: 'SFTP lub FTPS z PROT P', tag: 'hasła i pliki', tone: 'ok' }, { name: 'Telnet', desc: 'SSH', tag: 'każdy klawisz', tone: 'ok' }, { name: 'SNMP v2c', desc: 'SNMPv3 authPriv', tag: 'community', tone: 'ok' }, { name: 'LDAP 389', desc: 'LDAPS lub StartTLS', tag: 'hasło', tone: 'ok' }],
      note: 'Zmień też hasła, które już leciały jawnie.' }] },
    { plik: 'mqttsnmp', pytania: [13, 14, 15, 16, 17, 18], svg: ['warstwy', {
      title: 'Jaki filtr pokaże hasło?',
      alt: 'Wireshark, urządzenia.',
      rows: [{ name: 'mqtt.passwd', desc: 'czujnik-9:Hala#999', tag: '8883 i mTLS', tone: 'no' }, { name: 'snmp.community', desc: 'public', tag: 'SNMPv3', tone: 'no' }, { name: 'telnet', desc: 'po jednej literze', tag: 'SSH', tone: 'no' }],
      note: 'Pusty wynik po migracji to dobry znak.' }] },
    { plik: 'admin', pytania: [19, 20, 21, 96], svg: ['warstwy', {
      title: 'Kim loguje się aplikacja?',
      alt: 'BindRequest na porcie 389.',
      rows: [{ name: 'cn=admin, jawnie', desc: 'każdy może zostać adminem', tag: 'najgorsze', tone: 'no' }, { name: 'svc-app, LDAPS', desc: 'tylko czyta, w szyfrze', tag: 'dobrze', tone: 'ok' }],
      note: 'Port pasuje, więc wykryje to tylko reguła o hasłach.' }] },
    { plik: 'redis', pytania: [22, 24, 79, 92], svg: ['warstwy', {
      title: 'KEYS * bez hasła',
      alt: 'Redis na 6379.',
      rows: [{ name: 'bez hasła', desc: 'każdy czyta i kasuje', tag: 'źle', tone: 'no' }, { name: 'hasło bez TLS', desc: 'hasło w podsłuchu', tag: 'słabo', tone: 'host' }, { name: 'TLS, ACL i sieć', desc: 'tylko aplikacja', tag: 'dobrze', tone: 'ok' }],
      note: 'Leżą tam często sesje użytkowników.' }] },
    { plik: 'smtp', pytania: [25, 26, 27, 87, 88], svg: ['przeplyw', {
      title: 'Czy poczta naprawdę jest w szyfrze?',
      alt: 'Czytaj polecenia po kolei.',
      steps: [{ code: 'EHLO', lines: ['powitanie,', 'jawne'], tone: 'net' }, { code: 'STARTTLS', lines: ['prośba', 'o szyfr'], tone: 'host' }, { code: '220 i 16 03', lines: ['zgoda', 'i bajty TLS'], tone: 'ok' }, { code: 'AUTH', lines: ['hasło', 'już w szyfrze'], tone: 'ok' }],
      note: 'AUTH zaraz po EHLO to hasło na wierzchu.' }] },
    { plik: 'pri38', pytania: [28, 29, 30, 97, 98], svg: ['przeplyw', {
      title: '<38> Accepted password for root',
      alt: 'Jedna linia, dwa błędy.',
      steps: [{ code: '38', lines: ['4 × 8 + 6:', 'auth, info'], tone: 'net' }, { code: 'treść', lines: ['root wszedł', 'na hasło'], tone: 'no' }, { code: 'droga', lines: ['UDP,', 'jawnie'], tone: 'no' }, { code: 'naprawa', lines: ['bez roota,', 'TLS 6514'], tone: 'ok' }],
      note: 'Ważność info nie znaczy, że nic się nie stało.' }] },
    { plik: 'meta', pytania: [63, 64, 74, 75, 85, 86], svg: ['warstwy', {
      title: 'Co widać mimo szyfru?',
      alt: 'ClientHello z pliku.',
      rows: [{ name: 'SNI', desc: 'api.atlas.test', tag: 'ECH ukryje', tone: 'host' }, { name: '0x0304', desc: 'tylko TLS 1.3', tag: 'widać', tone: 'net' }, { name: 'JA4', desc: 'jak klient się wita', tag: 'widać', tone: 'net' }, { name: 'adres IP i rozmiar', desc: 'dokąd i ile', tag: 'widać', tone: 'net' }],
      note: 'Treści i haseł nie widać.' }] },
    { plik: 'ja4', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Obcy „akcent” na porcie 443',
      alt: 'JA4 nie pasuje do przeglądarek.',
      steps: [{ code: 'porównaj', lines: ['z listą', 'znanych'], tone: 'net' }, { code: 'odłącz', lines: ['od sieci,', 'nie wyłączaj'], tone: 'host' }, { code: 'sprawdź', lines: ['który', 'program'], tone: 'ok' }, { code: 'wynik', lines: ['skrypt', 'albo malware'], tone: 'net' }],
      note: 'Wyłączenie skasuje ślady z pamięci.' }] },
    { plik: 'tunel', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dane schowane w nazwach',
      alt: 'Pytania DNS co sekundę.',
      rows: [{ name: 'www.atlas.test', desc: 'krótka, powtarza się', tag: 'zwykła', tone: 'ok' }, { name: 'k3j9x0q…zly.test', desc: '60 losowych znaków', tag: 'tunel', tone: 'no' }, { name: 'resolwer firmowy', desc: 'widzi i filtruje', tag: 'obrona', tone: 'ok' }],
      note: 'Pojedyncze pytanie wygląda poprawnie.' }] },
    { plik: 'obcy', pytania: [37, 38, 39, 40, 41, 42], svg: ['warstwy', {
      title: 'Kto tu nie powinien mówić?',
      alt: 'Dwa obce głosy w sieci.',
      rows: [{ name: 'INVITE z zagranicy', desc: 'szuka darmowych rozmów', tag: 'SBC', tone: 'no' }, { name: 'OFFER od obcego', desc: 'podaje siebie jako bramę', tag: 'DHCP snooping', tone: 'no' }],
      note: 'Opcja 54 zdradza obcy serwer DHCP.' }] },
    { plik: 'ntp', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kto pyta świat o godzinę?',
      alt: 'Serwery produkcyjne.',
      rows: [{ name: 'każdy sam', desc: 'zapora otwarta dla wszystkich', tag: 'źle', tone: 'no' }, { name: '2 lub 3 własne', desc: 'reszta pyta je', tag: 'dobrze', tone: 'ok' }, { name: 'NTS', desc: 'odpowiedź potwierdzona', tag: 'dobrze', tone: 'ok' }],
      note: 'Samo zablokowanie rozjedzie zegary.' }] },
    { plik: 'suma', pytania: [46, 47, 48, 76, 93, 94], svg: ['przeplyw', {
      title: 'Skąd „złe” sumy kontrolne?',
      alt: 'Nagranie na nadawcy.',
      steps: [{ code: 'system', lines: ['suma', 'niegotowa'], tone: 'net' }, { code: 'Wireshark', lines: ['nagrywa,', '„zła suma”'], tone: 'host' }, { code: 'karta', lines: ['liczy', 'sumę'], tone: 'ok' }, { code: 'odbiorca', lines: ['suma', 'dobra'], tone: 'ok' }],
      note: 'Potwierdzi to ethtool -k.' }] },
    { plik: 'snap', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Gdzie podziała się treść?',
      alt: 'Pakiet miał 1514 bajtów.',
      rows: [{ name: '-s 96', desc: 'zapisano 96', tag: 'ucięte', tone: 'no' }, { name: '-s 0', desc: 'zapisano 1514', tag: 'całość', tone: 'ok' }],
      note: 'Uciętych bajtów nie da się odzyskać.' }] },
    { plik: 'mail', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Zrzut z hasłami w mailu',
      alt: 'Usunięcie nie wystarczy.',
      steps: [{ code: 'kto dostał?', lines: ['lista', 'i przekazania'], tone: 'net' }, { code: 'hasła', lines: ['zmień', 'wszystkie'], tone: 'ok' }, { code: 'kopie', lines: ['usuń,', 'gdzie się da'], tone: 'host' }, { code: 'potem', lines: ['zamknięte', 'miejsce'], tone: 'ok' }],
      note: 'Nikt nie sprawdzi, czy wszyscy usunęli.' }] },
    { plik: 'cert', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Czy widać certyfikat serwera?',
      alt: 'Dwie wersje TLS.',
      rows: [{ name: 'TLS 1.2', desc: 'certyfikat i wszystkie nazwy', tag: 'widać', tone: 'host' }, { name: 'TLS 1.3', desc: 'certyfikat w szyfrze', tag: 'nie widać', tone: 'ok' }, { name: 'SNI w obu', desc: 'jedna nazwa', tag: 'widać', tone: 'host' }],
      note: 'Klucz prywatny nigdy nie jest wysyłany.' }] },
    { plik: 'p8443', pytania: [58, 60], svg: ['warstwy', {
      title: 'Port 8443, a w środku tekst',
      alt: 'Numer niczego nie włącza.',
      rows: [{ name: '8443 bez TLS', desc: 'wygląda bezpiecznie', tag: 'jawne', tone: 'no' }, { name: '8080 bez TLS', desc: 'uczciwiej', tag: 'jawne', tone: 'no' }, { name: '8443 z TLS', desc: 'zgodne z nazwą', tag: 'szyfr', tone: 'ok' }],
      note: 'Sprawdź usługi z tego samego szablonu.' }] },
    { plik: 'licz', pytania: [70, 80, 91], svg: ['warstwy', {
      title: 'Ile przepływów czego?',
      alt: 'Razem 16 ramek.',
      rows: [{ name: 'szyfrowane', desc: 'TLS, SSH, SSH na 443, SMTP', tag: '4', tone: 'ok' }, { name: 'jawne z hasłem', desc: 'HTTP FTP Telnet MQTT SNMP LDAP', tag: '6', tone: 'no' }, { name: 'jawne bez hasła', desc: 'DNS syslog NTP DHCP SIP Redis', tag: '6', tone: 'host' }],
      note: '4 + 6 + 6 = 16.' }] },
    { plik: 'baner', pytania: [73], svg: ['warstwy', {
      title: 'Co zdradza jedna linia?',
      alt: 'SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.10',
      rows: [{ name: '8.9p1', desc: 'wersja programu', tag: 'widać', tone: 'host' }, { name: 'Ubuntu', desc: 'system', tag: 'widać', tone: 'host' }, { name: '3ubuntu0.10', desc: 'dokładna łatka', tag: 'widać', tone: 'host' }],
      note: 'Hasło i klucz idą dopiero później.' }] },
    { plik: 'ftpf', pytania: [78], svg: ['warstwy', {
      title: 'Który filtr do czego?',
      alt: 'Trzy podobne pytania.',
      rows: [{ name: 'ftp … == "PASS"', desc: 'hasło FTP', tag: 'jest', tone: 'ok' }, { name: 'tcp.port == 22', desc: 'SSH, wszystko w szyfrze', tag: 'hasła brak', tone: 'net' }, { name: 'dns.qry.name', desc: 'pytane nazwy', tag: 'hasła brak', tone: 'net' }],
      note: 'Filtruj po polu, nie po porcie.' }] },
  ],
};
