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
};
