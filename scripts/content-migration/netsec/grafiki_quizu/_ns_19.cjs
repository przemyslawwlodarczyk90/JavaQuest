module.exports = {
  '01': [
    { plik: 'suid', pytania: [1, 2, 3, 4, 5, 6, 63, 81, 91, 99], svg: ['przeplyw', {
      title: 'Kim jesteś, gdy uruchamiasz find?',
      alt: 'Bit SUID.',
      steps: [{ code: 'intern', lines: ['zwykłe', 'konto'], tone: 'host' }, { code: 'find', lines: ['SUID, właściciel', 'root'], tone: 'no' }, { code: '-exec', lines: ['dowolny', 'program'], tone: 'no' }, { code: 'wynik', lines: ['id -u', 'pokazuje 0'], tone: 'no' }],
      note: 'W czystym systemie find nie ma tego bitu.' }] },
    { plik: 'sudo', pytania: [7, 8, 9, 10, 11, 12, 13, 14, 15, 73, 76, 87, 88], svg: ['warstwy', {
      title: 'Ile naprawdę daje ta reguła?',
      alt: 'sudoers dla deploy.',
      rows: [{ name: 'vim', desc: 'wystarczy wpisać :!bash', tag: 'cały root', tone: 'no' }, { name: 'find', desc: '-exec bash', tag: 'cały root', tone: 'no' }, { name: 'systemctl restart *', desc: 'każda usługa', tag: 'za dużo', tone: 'host' }, { name: 'restart app.service', desc: 'jedno polecenie, co do słowa', tag: 'tyle, ile trzeba', tone: 'ok' }],
      note: 'Do edycji pliku daj sudoedit.' }] },
    { plik: 'tar', pytania: [16, 17, 18, 79], svg: ['warstwy', {
      title: 'Co widać, a czego nie?',
      alt: '/usr/bin/tar.',
      rows: [{ name: 'ls -l', desc: '-rwxr-xr-x', tag: 'nic złego', tone: 'host' }, { name: 'getcap', desc: 'cap_dac_override=ep', tag: 'czyta wszystko', tone: 'no' }],
      note: 'Spakuje nawet /etc/shadow.' }] },
    { plik: 'uid', pytania: [19, 20, 21, 61, 100], svg: ['warstwy', {
      title: 'Kto jest rootem?',
      alt: 'System patrzy na numer.',
      rows: [{ name: 'root', desc: 'UID 0', tag: 'root', tone: 'ok' }, { name: 'svc-old', desc: 'UID 0, zrobione przez useradd -o', tag: 'też root', tone: 'no' }, { name: 'app', desc: 'UID 999', tag: 'zwykłe konto', tone: 'ok' }],
      note: 'Nazwa konta niczego tu nie zmienia.' }] },
    { plik: 'prawa', pytania: [22, 23, 24, 62, 82], svg: ['warstwy', {
      title: 'Kto przeczyta hasło do bazy?',
      alt: 'application.properties.',
      rows: [{ name: '0666', desc: 'właściciel, grupa, inni: czyta i pisze', tag: 'każdy', tone: 'no' }, { name: '0640 root:app', desc: 'root pisze, app czyta, inni nic', tag: 'root i app', tone: 'ok' }],
      note: 'Hasło, które było widoczne, i tak zmień.' }] },
    { plik: 'rce', pytania: [25, 26, 27, 83], svg: ['warstwy', {
      title: 'Co dostaje włamywacz przez aplikację?',
      alt: 'Java na porcie 443.',
      rows: [{ name: 'działa jako root', desc: 'cały serwer', tag: 'wszystko', tone: 'no' }, { name: 'działa jako app', desc: 'jedno konto i jeden port', tag: 'mały pokój', tone: 'ok' }],
      note: 'Tylko to znalezisko widać z sieci.' }] },
    { plik: 'konto', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Które konta mają sudo?',
      alt: 'Audyt serwera.',
      rows: [{ name: 'ubuntu', desc: 'z obrazu, nikt go nie używa', tag: 'usuń', tone: 'no' }, { name: 'deploy', desc: 'wdraża aplikację', tag: 'jedno polecenie', tone: 'ok' }, { name: 'intern', desc: 'nie potrzebuje', tag: 'zabierz', tone: 'host' }],
      note: 'Najpierw sprawdź, czy masz inne konto z sudo.' }] },
    { plik: 'port', pytania: [31, 32, 33, 65, 90, 94], svg: ['warstwy', {
      title: 'Czy app zajmie port 443?',
      alt: 'Zwykły serwer, granica 1024.',
      rows: [{ name: 'bez niczego', desc: 'Permission denied', tag: 'nie', tone: 'no' }, { name: 'NET_BIND_SERVICE', desc: 'jeden klucz do portów', tag: 'tak', tone: 'ok' }, { name: 'port 8443 i proxy', desc: 'powyżej 1024 wolno każdemu', tag: 'tak', tone: 'ok' }, { name: 'jako root', desc: 'razem z całym serwerem', tag: 'tak, ale nie rób', tone: 'no' }],
      note: 'Permission denied to prawa, a nie zajęty port.' }] },
    { plik: 'docker', pytania: [34, 35, 36, 75, 93], svg: ['warstwy', {
      title: 'Dlaczego w kontenerze działa?',
      alt: 'ip_unprivileged_port_start.',
      rows: [{ name: 'Docker', desc: '0', tag: 'port 80 działa', tone: 'host' }, { name: 'zwykły serwer', desc: '1024', tag: 'odmowa', tone: 'no' }, { name: 'dobry test', desc: '1024 ustawione w kontenerze', tag: 'odmowa u Ciebie', tone: 'ok' }],
      note: 'Lepiej zobaczyć błąd przed wdrożeniem.' }] },
    { plik: 'setcap', pytania: [37, 38, 39, 67, 89], svg: ['warstwy', {
      title: 'Komu dać prawo do portu?',
      alt: 'Plik czy usługa.',
      rows: [{ name: 'plik java', desc: 'każdy program w Javie, brak libjli.so', tag: 'źle', tone: 'no' }, { name: 'usługa', desc: 'AmbientCapabilities, tylko ta jedna', tag: 'dobrze', tone: 'ok' }],
      note: 'Ambient przechodzi do zwykłego programu.' }] },
    { plik: 'jit', pytania: [40, 41, 42, 74], svg: ['przeplyw', {
      title: 'Dlaczego JVM pada?',
      alt: 'MemoryDenyWriteExecute.',
      steps: [{ code: 'JIT', lines: ['pisze kod', 'do pamięci'], tone: 'net' }, { code: 'zaraz potem', lines: ['uruchamia', 'ten kod'], tone: 'host' }, { code: 'opcja', lines: ['zabrania', 'obu naraz'], tone: 'no' }, { code: 'naprawa', lines: ['usuń tylko', 'tę jedną'], tone: 'ok' }],
      note: 'Resztę ochrony zostaw.' }] },
    { plik: 'visudo', pytania: [43, 44, 45, 72], svg: ['warstwy', {
      title: 'Co się stanie z literówką?',
      alt: '/etc/sudoers.',
      rows: [{ name: 'echo >>', desc: 'zapisze błąd', tag: 'nikt nie ma sudo', tone: 'no' }, { name: 'visudo', desc: 'sprawdzi przed zapisem', tag: 'nie zapisze', tone: 'ok' }],
      note: 'Druga otwarta sesja to wyjście awaryjne.' }] },
    { plik: 'skrypt', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Kto pisze to, co uruchomi root?',
      alt: 'restart.sh w sudo.',
      rows: [{ name: 'skrypt deploy', desc: 'dopisze linię', tag: 'root', tone: 'no' }, { name: 'katalog deploy', desc: 'podmieni cały plik', tag: 'root', tone: 'no' }, { name: 'oba root:root 0755', desc: 'może tylko uruchomić', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Sprawdzaj plik i katalog.' }] },
    { plik: 'nowy', pytania: [49, 50, 51, 71], svg: ['przeplyw', {
      title: 'Nowy plik SUID: zły czy dobry?',
      alt: 'Audyt po aktualizacji.',
      steps: [{ code: 'lista', lines: ['jest nowy', 'plik'], tone: 'host' }, { code: 'dpkg -S', lines: ['czy to', 'z pakietu?'], tone: 'net' }, { code: 'suma', lines: ['czy taka', 'jak w pakiecie?'], tone: 'net' }, { code: 'lista', lines: ['dopisz', 'po sprawdzeniu'], tone: 'ok' }],
      note: 'Bez ostatniego kroku alarm wróci jutro.' }] },
    { plik: 'cap', pytania: [52, 53, 54, 66, 80, 85], svg: ['warstwy', {
      title: 'Ile kluczy ma ten proces?',
      alt: 'CapEff.',
      rows: [{ name: '000001ffffffffff', desc: 'wszystkie', tag: 'jak root', tone: 'no' }, { name: '0000000000000400', desc: 'bit 10, niskie porty', tag: 'jeden', tone: 'ok' }, { name: '0000000000000000', desc: 'żadnego', tag: 'dość z proxy', tone: 'ok' }],
      note: 'Bounding to sufit: sam nic nie daje.' }] },
    { plik: 'obraz', pytania: [55, 56, 57, 97, 98], svg: ['warstwy', {
      title: 'Na jakim koncie działa kontener?',
      alt: 'Dockerfile i pod.',
      rows: [{ name: 'brak USER', desc: 'uid=0', tag: 'root', tone: 'no' }, { name: 'USER 10001', desc: 'w obrazie', tag: 'zwykłe konto', tone: 'ok' }, { name: 'runAsNonRoot', desc: 'Kubernetes tego pilnuje', tag: 'nie wpuści roota', tone: 'ok' }],
      note: 'Poziom restricted wymaga tego od każdego poda.' }] },
    { plik: 'pam', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Jak zmieniać PAM i się nie zamknąć?',
      alt: '/etc/pam.d/sshd.',
      steps: [{ code: 'kopia', lines: ['pliku', 'przed zmianą'], tone: 'ok' }, { code: 'sesja 1', lines: ['zostaje', 'otwarta'], tone: 'ok' }, { code: 'sesja 2', lines: ['próba', 'logowania'], tone: 'host' }, { code: 'nie działa?', lines: ['cofnij', 'w sesji 1'], tone: 'ok' }],
      note: 'Otwarta sesja działa dalej mimo błędu.' }] },
    { plik: 'nnp', pytania: [68, 86, 92], svg: ['warstwy', {
      title: 'Kto zatrzyma SUID na find?',
      alt: 'Bit nadal jest na pliku.',
      rows: [{ name: 'zwykły proces', desc: 'find działa jako root', tag: 'nikt', tone: 'no' }, { name: 'NoNewPrivs: 1', desc: 'ten proces nic nie zyska', tag: 'jądro', tone: 'ok' }, { name: 'partycja nosuid', desc: 'bit nie działa dla nikogo', tag: 'jądro', tone: 'ok' }],
      note: 'nosuid pasuje do /tmp i /home.' }] },
    { plik: 'sticky', pytania: [64], svg: ['warstwy', {
      title: 'Kto usunie cudzy plik?',
      alt: 'Katalog, w którym pisze każdy.',
      rows: [{ name: '0777', desc: 'usunie każdy', tag: 'źle', tone: 'no' }, { name: '1777, jak /tmp', desc: 'usunie tylko właściciel', tag: 'dobrze', tone: 'ok' }],
      note: 'Jedynka na początku to sticky bit.' }] },
    { plik: 'audyt', pytania: [69, 70, 84, 95, 96], svg: ['warstwy', {
      title: 'Skąd 12 z 9 rodzajów?',
      alt: 'Audyt z labu.',
      rows: [{ name: '3 rodzaje po 2', desc: 'SUID, pełny root, ucieczka do powłoki', tag: '6', tone: 'host' }, { name: '6 rodzajów po 1', desc: 'tar, UID 0, 0666, sekret, gwiazdka, Java', tag: '6', tone: 'host' }, { name: 'po poprawkach', desc: 'ten sam skrypt', tag: '0', tone: 'ok' }],
      note: 'Zapisz obie liczby: przed i po.' }] },
    { plik: 'shadow', pytania: [77, 78], svg: ['warstwy', {
      title: 'Co, gdzie i dla kogo?',
      alt: 'Konta w Linuksie.',
      rows: [{ name: '/etc/passwd', desc: 'nazwa, numer, powłoka', tag: 'czyta każdy', tone: 'net' }, { name: '/etc/shadow', desc: 'skróty haseł', tag: 'tylko root', tone: 'ok' }, { name: 'nologin', desc: 'powłoka konta usługi', tag: 'kończy sesję', tone: 'ok' }],
      note: 'Usłudze powłoka nie jest potrzebna.' }] },
  ],
  '02': [
    { plik: 'trzy', pytania: [1, 2, 4, 5, 25, 26, 27, 68, 74, 81, 82], svg: ['warstwy', {
      title: 'Atak czy literówka?',
      alt: 'Trzy adresy z labu.',
      rows: [{ name: '127.0.0.66', desc: '30 porażek, 25 na konta, których nie ma', tag: 'słownik', tone: 'no' }, { name: '127.0.0.77', desc: '3 prawdziwe konta, po 1–2 próby', tag: 'spray', tone: 'no' }, { name: '127.0.0.10', desc: '1 porażka, potem wejście', tag: 'literówka', tone: 'ok' }],
      note: 'Patrz na różne konta, a nie na samą liczbę.' }] },
    { plik: 'bob', pytania: [7, 8, 9, 10, 11, 12, 70, 75, 83, 89, 90, 96], svg: ['przeplyw', {
      title: 'Kiedy ktoś wszedł?',
      alt: '127.0.0.77.',
      steps: [{ code: 'porażki', lines: ['4 razy', 'trzy konta'], tone: 'host' }, { code: 'Accepted', lines: ['konto', 'bob'], tone: 'no' }, { code: 'sudo id', lines: ['NOT in', 'sudoers'], tone: 'no' }, { code: 'reakcja', lines: ['hasło, sesje,', 'klucze SSH'], tone: 'ok' }],
      note: 'Same porażki to ktoś dopiero przed drzwiami.' }] },
    { plik: 'obrona', pytania: [3, 6, 46, 47, 48, 80], svg: ['warstwy', {
      title: 'Co zatrzyma zgadywanie?',
      alt: 'SSH.',
      rows: [{ name: 'blokada adresu', desc: 'przyjdzie z innego', tag: 'na dziś', tone: 'host' }, { name: 'blokada konta', desc: 'spray ją omija', tag: 'czasem', tone: 'host' }, { name: 'MFA', desc: 'hasło nie wystarczy', tag: 'zatrzyma', tone: 'ok' }, { name: 'klucze zamiast haseł', desc: 'nie ma czego zgadywać', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Root nie loguje się wcale, tylko przez sudo.' }] },
    { plik: 'czysc', pytania: [13, 14, 15, 69, 71, 84, 94], svg: ['przeplyw', {
      title: 'Komu wierzyć?',
      alt: 'Ten sam dzień, dwa miejsca.',
      steps: [{ code: 'serwer', lines: ['198', 'wierszy'], tone: 'ok' }, { code: 'root', lines: ['czyści', 'plik'], tone: 'no' }, { code: 'serwer', lines: ['0', 'wierszy'], tone: 'no' }, { code: 'kolektor', lines: ['199', 'zdarzeń'], tone: 'ok' }],
      note: 'Różnica powinna sama podnosić alarm.' }] },
    { plik: 'transport', pytania: [16, 17, 18, 66, 72, 76, 77, 87, 88], svg: ['warstwy', {
      title: 'Co daje każda warstwa?',
      alt: 'Od serwera do kolektora.',
      rows: [{ name: 'UDP 514', desc: 'gubi wpisy, każdy przeczyta', tag: 'źle', tone: 'no' }, { name: 'TCP', desc: 'dostarczy', tag: 'nie zginie', tone: 'ok' }, { name: 'TLS 6514', desc: 'nikt nie przeczyta ani nie podrzuci', tag: 'zakryte', tone: 'ok' }, { name: 'kolejka na dysku', desc: 'poczeka, gdy kolektor nie działa', tag: 'nie przepadnie', tone: 'ok' }],
      note: 'Każda rozwiązuje inny kłopot.' }] },
    { plik: 'journal', pytania: [19, 20, 21, 73], svg: ['warstwy', {
      title: 'Co zostanie po restarcie?',
      alt: 'journald, Storage=.',
      rows: [{ name: 'volatile', desc: 'tylko w pamięci', tag: 'nic', tone: 'no' }, { name: 'auto', desc: 'zależy od /var/log/journal', tag: 'sprawdź', tone: 'host' }, { name: 'persistent', desc: 'na dysku', tag: 'wszystko', tone: 'ok' }],
      note: 'Dysk pomaga po restarcie, a nie po włamaniu.' }] },
    { plik: 'haslo', pytania: [22, 23, 24, 97, 98], svg: ['przeplyw', {
      title: 'Dokąd trafia hasło wpisane za wcześnie?',
      alt: 'Pole „login”.',
      steps: [{ code: 'login:', lines: ['wpisał', 'Haslo123!'], tone: 'host' }, { code: 'auth.log', lines: ['Invalid user', 'Haslo123!'], tone: 'no' }, { code: 'SIEM', lines: ['widzi je', 'cały zespół'], tone: 'no' }, { code: 'teraz', lines: ['zmień', 'hasło'], tone: 'ok' }],
      note: 'Dlatego surowe wpisy czyta mało osób.' }] },
    { plik: 'cisza', pytania: [28, 29, 30, 95], svg: ['warstwy', {
      title: 'Dlaczego serwer milczy?',
      alt: 'Zero wpisów od 2 godzin.',
      rows: [{ name: 'usługa', desc: 'rsyslog nie działa', tag: 'uruchom', tone: 'host' }, { name: 'kolektor', desc: 'kolejka rośnie, nic nie ginie', tag: 'poczekaj', tone: 'ok' }, { name: 'ktoś ją wyłączył', desc: 'spokojny dzień tak wygląda', tag: 'sprawdź serwer', tone: 'no' }],
      note: 'Potrzebna jest reguła na brak wpisów.' }] },
    { plik: 'nazwa', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Dlaczego kolektor nie wpuszcza?',
      alt: 'Certyfikat serwera.',
      rows: [{ name: 'na liście', desc: 'srv-app01.lab', tag: 'tego czeka', tone: 'net' }, { name: 'w certyfikacie', desc: 'srv-app1.lab', tag: 'odmowa', tone: 'no' }, { name: 'po poprawce', desc: 'srv-app01.lab', tag: 'wpuści', tone: 'ok' }],
      note: 'Pilnuj też daty, bo po niej logi ucichną.' }] },
    { plik: 'czas', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co było pierwsze?',
      alt: 'Dwa serwery.',
      rows: [{ name: 'wejście na A', desc: 'naprawdę 10:01, ale zegar spieszy się 5 minut', tag: '10:06', tone: 'no' }, { name: 'atak z A na B', desc: 'zegar dobry', tag: '10:02', tone: 'ok' }, { name: 'wejście na C', desc: 'inna strefa, ta sama chwila co 10:02', tag: '11:02', tone: 'host' }],
      note: 'Jeden wzorzec czasu i strefa w każdym wpisie.' }] },
    { plik: 'progi', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Ile alarmów z tysiąca porażek?',
      alt: 'Reguła Failed password.',
      rows: [{ name: 'na każdy wpis', desc: 'jeden wpis, jeden alarm', tag: '1000', tone: 'no' }, { name: 'na adres w oknie', desc: '10 porażek w 15 minut', tag: 'kilka', tone: 'host' }, { name: 'sukces po porażkach', desc: 'ktoś jest w środku', tag: '1, pilny', tone: 'ok' }],
      note: 'Prawdziwy atak nie może zginąć w szumie.' }] },
    { plik: 'nat', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Zespół czy atakujący?',
      alt: 'Jeden adres, 5 porażek.',
      rows: [{ name: 'zespół za NAT', desc: '5 osób po 1 literówce', tag: 'ludzie', tone: 'ok' }, { name: 'brute force', desc: '1 konto, 5 haseł', tag: 'atak', tone: 'no' }],
      note: 'Sama liczba porażek jest w obu taka sama.' }] },
    { plik: 'pliki', pytania: [43, 44, 45, 63, 93], svg: ['warstwy', {
      title: 'Gdzie zostaje ślad logowania?',
      alt: 'Root może zmienić pliki na serwerze.',
      rows: [{ name: 'wtmp', desc: 'udane, polecenie last', tag: 'można zmienić', tone: 'no' }, { name: 'btmp', desc: 'nieudane, polecenie lastb', tag: 'można zmienić', tone: 'no' }, { name: 'kolektor', desc: 'kopia poza serwerem', tag: 'zostaje', tone: 'ok' }],
      note: 'Gdzie czegoś brakuje, tam ktoś grzebał.' }] },
    { plik: 'java', pytania: [49, 50, 51, 78, 91, 92, 99], svg: ['przeplyw', {
      title: 'Droga wpisu z aplikacji',
      alt: 'Spring Boot pod systemd.',
      steps: [{ code: 'Logback', lines: ['stdout,', 'JSON'], tone: 'net' }, { code: 'journald', lines: ['łapie', 'sam'], tone: 'net' }, { code: 'imjournal', lines: ['rsyslog', 'czyta'], tone: 'net' }, { code: 'TLS', lines: ['do', 'SIEM'], tone: 'ok' }],
      note: 'Sam plik na dysku kończy się na serwerze.' }] },
    { plik: 'dane', pytania: [52, 53, 54, 100], svg: ['warstwy', {
      title: 'Co wolno zapisać?',
      alt: 'Zdarzenie w aplikacji.',
      rows: [{ name: 'czas, numer żądania', desc: 'bez nich nic nie znajdziesz', tag: 'zapisz', tone: 'ok' }, { name: 'PESEL', desc: 'do szukania błędu zbędny', tag: 'zasłoń', tone: 'host' }, { name: 'hasło, token', desc: 'kto przeczyta, ten użyje', tag: 'nigdy', tone: 'no' }],
      note: 'Zasłaniaj w aplikacji, w SIEM jest za późno.' }] },
    { plik: 'klucz', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Dobry klucz, dziwne miejsce',
      alt: 'Accepted publickey.',
      steps: [{ code: 'wpis', lines: ['nowy', 'kraj'], tone: 'host' }, { code: 'odcisk', lines: ['który klucz,', 'czyj laptop'], tone: 'net' }, { code: 'telefon', lines: ['jesteś', 'na urlopie?'], tone: 'net' }, { code: 'nie?', lines: ['usuń klucz', 'od razu'], tone: 'no' }],
      note: 'Plik z kluczem można skopiować po cichu.' }] },
    { plik: 'filtr', pytania: [58, 59, 60, 64, 65, 79, 85, 86], svg: ['warstwy', {
      title: 'Czy to pójdzie do SIEM?',
      alt: 'Logowania albo numer 4 i mniej.',
      rows: [{ name: 'auth.notice', desc: 'logowania idą zawsze', tag: 'tak', tone: 'ok' }, { name: 'daemon.err', desc: 'err to 3', tag: 'tak', tone: 'ok' }, { name: 'user.info', desc: 'info to 6, a user to nie logowanie', tag: 'nie', tone: 'no' }],
      note: '0 to najgorzej, a 7 to drobiazgi.' }] },
    { plik: 'gdzie', pytania: [61, 62, 67], svg: ['warstwy', {
      title: 'Gdzie szukać logowań?',
      alt: 'Zależy od systemu.',
      rows: [{ name: 'Debian, Ubuntu', desc: 'z rsyslog', tag: 'auth.log', tone: 'ok' }, { name: 'RHEL, Fedora', desc: 'z rsyslog', tag: 'secure', tone: 'ok' }, { name: 'bez rsyslog', desc: 'np. nowy Debian', tag: 'journalctl', tone: 'host' }],
      note: 'Invalid user znaczy, że takiego konta nie ma.' }] },
  ],
  '03': [
    { plik: 'sesja', pytania: [1, 2, 3, 9, 14, 23, 77, 87], svg: ['przeplyw', {
      title: 'Idź za numerem sesji',
      alt: 'ses=7, auid=deploy.',
      steps: [{ code: 'sudoers', lines: ['NOPASSWD:', 'ALL'], tone: 'no' }, { code: 'rootkey', lines: ['klucz SSH', 'roota'], tone: 'no' }, { code: 'identity', lines: ['konto', 'z UID 0'], tone: 'no' }, { code: 'cron', lines: ['zadanie', 'updater'], tone: 'no' }],
      note: 'Zwykłe wdrożenie miało inną sesję: ses=5.' }] },
    { plik: 'klucz', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Co usunie klucz włamywacza?',
      alt: 'authorized_keys roota.',
      rows: [{ name: 'zmiana hasła', desc: 'klucz o haśle nic nie wie', tag: 'zostaje', tone: 'no' }, { name: 'wylogowanie', desc: 'wróci za chwilę', tag: 'zostaje', tone: 'no' }, { name: 'usunięcie z pliku', desc: 'i zakaz logowania na roota', tag: 'koniec', tone: 'ok' }],
      note: 'Odcisk z pliku znajdziesz w logach sshd.' }] },
    { plik: 'auid', pytania: [7, 8, 22, 24, 64, 65, 84], svg: ['warstwy', {
      title: 'Kto to zrobił?',
      alt: 'Zmiana wykonana przez sudo.',
      rows: [{ name: 'uid=0', desc: 'za kogo działa', tag: 'root', tone: 'host' }, { name: 'auid=1002', desc: 'kto się zalogował', tag: 'deploy', tone: 'ok' }, { name: 'auid=unset', desc: 'nikt, usługa z systemd', tag: 'usługa', tone: 'net' }],
      note: 'sudo zmienia uid, ale nie auid.' }] },
    { plik: 'cron', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Co minutę coś innego',
      alt: '/etc/cron.d/updater.',
      steps: [{ code: 'cron', lines: ['startuje', 'sam'], tone: 'host' }, { code: 'curl', lines: ['pobiera', 'skrypt'], tone: 'no' }, { code: 'sh', lines: ['uruchamia go', 'jako root'], tone: 'no' }, { code: 'jutro', lines: ['inna treść', 'skryptu'], tone: 'no' }],
      note: 'Usuń zadanie i zablokuj adres.' }] },
    { plik: 'suid', pytania: [13, 15, 88], svg: ['warstwy', {
      title: 'Co się zmieniło w find?',
      alt: 'Klucz perm_mod.',
      rows: [{ name: 'przed', desc: '-rwxr-xr-x', tag: 'Twoje prawa', tone: 'ok' }, { name: 'po', desc: '-rwsr-xr-x', tag: 'prawa roota', tone: 'no' }, { name: 'naprawa', desc: 'chmod u-s', tag: 'jak przed', tone: 'ok' }],
      note: 'Zabierz bit, a program zostaw.' }] },
    { plik: 'rce', pytania: [16, 17, 18, 72, 75, 82, 95, 100], svg: ['przeplyw', {
      title: 'Co uruchomiła aplikacja?',
      alt: 'Klucz app_exec, 6 wpisów.',
      steps: [{ code: 'java', lines: ['ma wyjątek,', 'bez wpisu'], tone: 'ok' }, { code: 'jspawnhelper', lines: ['pomocnik', 'Javy'], tone: 'net' }, { code: '/bin/sh', lines: ['po to', 'był atak'], tone: 'no' }, { code: 'id … curl', lines: ['rozgląda się', 'i pobiera'], tone: 'no' }],
      note: 'Aplikacja sama niczego nie uruchamia.' }] },
    { plik: 'net', pytania: [19, 20, 21, 73, 96], svg: ['warstwy', {
      title: 'Dokąd łączy się aplikacja?',
      alt: 'Klucz app_net.',
      rows: [{ name: '127.0.0.1', desc: 'znany adres', tag: 'zwykłe', tone: 'ok' }, { name: '203.0.113.50', desc: 'curl, nikt go nie zna', tag: 'alarm', tone: 'no' }],
      note: 'Zabroń wszystkiego poza znaną listą.' }] },
    { plik: 'koszt', pytania: [25, 26, 27, 68, 69, 70, 85, 86, 89], svg: ['warstwy', {
      title: 'Ile wpisów z tej samej minuty?',
      alt: '679 sprawdzonych wywołań.',
      rows: [{ name: 'wszystko', desc: 'execve, openat, connect', tag: '655', tone: 'no' }, { name: '18 reguł', desc: 'tylko to, co ważne', tag: '35', tone: 'ok' }],
      note: 'Ataku jest w obu tyle samo.' }] },
    { plik: 'lost', pytania: [28, 29, 30, 79, 99], svg: ['przeplyw', {
      title: 'Gdzie giną wpisy?',
      alt: 'auditctl -s.',
      steps: [{ code: 'jądro', lines: ['tysiące', 'na sekundę'], tone: 'host' }, { code: 'kolejka', lines: ['backlog', 'pełna'], tone: 'no' }, { code: 'lost', lines: ['rośnie,', 'nie wrócą'], tone: 'no' }, { code: 'naprawa', lines: ['mniej reguł,', 'większe -b'], tone: 'ok' }],
      note: 'lost ma być 0.' }] },
    { plik: 'kolej', pytania: [31, 32, 33, 66, 91, 92], svg: ['warstwy', {
      title: 'Pod którym kluczem jest curl?',
      alt: 'Uruchomiło go konto aplikacji.',
      rows: [{ name: 'reguła 12', desc: 'execve, uid=998', tag: 'app_exec', tone: 'ok' }, { name: 'reguła 16', desc: '/usr/bin/curl', tag: 'nie sprawdzona', tone: 'host' }],
      note: 'Wygrywa pierwsza, która pasuje.' }] },
    { plik: 'wyjatek', pytania: [34, 35, 36, 37, 38, 39, 71, 81], svg: ['warstwy', {
      title: 'Jak uciszyć tylko javę?',
      alt: 'Reguła never przed always.',
      rows: [{ name: 'brak wyjątku', desc: 'java alarmuje przy każdym starcie', tag: 'hałas', tone: 'host' }, { name: 'never dla uid=998', desc: 'milczy też /bin/sh', tag: 'atak ukryty', tone: 'no' }, { name: 'never dla exe=java', desc: 'milczy tylko java', tag: 'dobrze', tone: 'ok' }],
      note: 'Potem sprawdź, uruchamiając coś innego.' }] },
    { plik: 'restart', pytania: [40, 41, 42, 43, 44, 45, 67, 93], svg: ['warstwy', {
      title: 'Co przetrwa?',
      alt: 'Reguły audytu.',
      rows: [{ name: 'auditctl', desc: 'tylko w pamięci', tag: 'do restartu', tone: 'no' }, { name: 'rules.d', desc: 'plik wczytywany przy starcie', tag: 'na stałe', tone: 'ok' }, { name: 'rules.d i -e 2', desc: 'root też ich nie zmieni', tag: 'do restartu', tone: 'ok' }],
      note: 'Restart serwera to też sygnał.' }] },
    { plik: 'kontener', pytania: [46, 47, 48, 76, 97, 98], svg: ['warstwy', {
      title: 'Gdzie ustawić reguły?',
      alt: 'Jedno jądro dla wszystkich.',
      rows: [{ name: 'w kontenerze', desc: 'Operation not permitted', tag: 'nie działa', tone: 'no' }, { name: 'na hoście', desc: 'widzi też kontenery', tag: 'działa', tone: 'ok' }, { name: 'Falco, Tetragon', desc: 'poda też nazwę poda', tag: 'działa', tone: 'ok' }],
      note: 'Kontener nie ma własnego jądra.' }] },
    { plik: 'b32', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Czy reguła to zobaczy?',
      alt: 'Ustawiona tylko dla b64.',
      rows: [{ name: 'program 64-bitowy', desc: 'execve ma numer 59', tag: 'widzi', tone: 'ok' }, { name: 'program 32-bitowy', desc: 'execve ma numer 11', tag: 'nie widzi', tone: 'no' }],
      note: 'Każdą regułę napisz też dla b32.' }] },
    { plik: 'odczyt', pytania: [52, 53, 54, 63, 90], svg: ['warstwy', {
      title: 'Co zostawi ślad?',
      alt: 'Plik z hasłem do bazy.',
      rows: [{ name: '-p wa', desc: 'ktoś go zmienił', tag: 'tylko zapis', tone: 'host' }, { name: '-p r', desc: 'ktoś go przeczytał', tag: 'odczyt', tone: 'ok' }],
      note: 'Java czyta go przy starcie, więc daj jej wyjątek.' }] },
    { plik: 'dysk', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co, gdy zabraknie miejsca?',
      alt: 'auditd.conf.',
      rows: [{ name: 'halt', desc: 'serwer się wyłącza', tag: 'awaria', tone: 'no' }, { name: 'suspend', desc: 'serwer działa, zapisu brak', tag: 'dziura', tone: 'host' }, { name: 'space_left_action', desc: 'ostrzega wcześniej', tag: 'zdążysz', tone: 'ok' }],
      note: 'Ustal to, zanim dysk się zapełni.' }] },
    { plik: 'laurel', pytania: [58, 59, 60, 78], svg: ['przeplyw', {
      title: 'Pięć linii, jedno zdarzenie',
      alt: 'audit(…:1014).',
      steps: [{ code: 'SYSCALL', lines: ['kto', 'i jak'], tone: 'net' }, { code: 'EXECVE', lines: ['jakie', 'polecenie'], tone: 'net' }, { code: 'PATH', lines: ['jaki', 'plik'], tone: 'net' }, { code: 'Laurel', lines: ['jeden', 'JSON'], tone: 'ok' }],
      note: 'Wspólny numer mówi, że to jedno zdarzenie.' }] },
    { plik: 'narzedzia', pytania: [61, 62, 74, 80], svg: ['warstwy', {
      title: 'Które polecenie do czego?',
      alt: 'Pakiet auditd.',
      rows: [{ name: 'auditctl', desc: 'ustawia i pokazuje', tag: 'reguły', tone: 'net' }, { name: 'ausearch', desc: 'szuka', tag: 'zdarzeń', tone: 'ok' }, { name: 'aureport', desc: 'liczy', tag: 'ile czego', tone: 'ok' }],
      note: 'Reguły są w /etc/audit, a zdarzenia w /var/log/audit.' }] },
    { plik: 'flagi', pytania: [83], svg: ['przeplyw', {
      title: 'Jak czytać a2=441?',
      alt: 'openat, szesnastkowo.',
      steps: [{ code: '0x1', lines: ['O_WRONLY', 'zapis'], tone: 'net' }, { code: '0x40', lines: ['O_CREAT', 'utwórz'], tone: 'net' }, { code: '0x400', lines: ['O_APPEND', 'dopisz'], tone: 'net' }, { code: '0x441', lines: ['to zwykłe', '>> w bashu'], tone: 'ok' }],
      note: 'Suma trzech liczb.' }] },
    { plik: 'ukryc', pytania: [94], svg: ['warstwy', {
      title: 'Co zostanie po włamaniu na roota?',
      alt: 'audit.log.',
      rows: [{ name: 'większy dysk', desc: 'root usunie', tag: 'nic', tone: 'no' }, { name: 'rotacja', desc: 'root usunie', tag: 'nic', tone: 'no' }, { name: 'SIEM', desc: 'poza serwerem', tag: 'wszystko', tone: 'ok' }],
      note: 'Wysyłaj od razu, a nie raz dziennie.' }] },
  ],
  '04': [
    { plik: 'rce', pytania: [1, 2, 3, 71, 85, 100], svg: ['przeplyw', {
      title: 'Co się dzieje przy /debug?cmd=id?',
      alt: 'Bez ochrony.',
      steps: [{ code: 'java', lines: ['dostaje', 'żądanie'], tone: 'net' }, { code: 'jspawnhelper', lines: ['pomocnik', 'Javy'], tone: 'net' }, { code: '/bin/sh', lines: ['tego nie', 'powinno być'], tone: 'no' }, { code: 'id', lines: ['wynik wraca', 'do obcego'], tone: 'no' }],
      note: 'Najłatwiej przerwać to w drugim kroku.' }] },
    { plik: 'kroki', pytania: [4, 7, 10, 13, 67, 68, 81, 82, 98], svg: ['warstwy', {
      title: 'Kto zauważył?',
      alt: 'Pięć kroków ataku.',
      rows: [{ name: 'id; uname', desc: 'tylko własna reguła', tag: 'gotowe: nie', tone: 'no' }, { name: 'cat /etc/shadow', desc: 'własna i gotowa', tag: 'gotowe: tak', tone: 'ok' }, { name: 'wget', desc: 'tylko własna reguła', tag: 'gotowe: nie', tone: 'no' }, { name: 'program w /tmp', desc: 'własna i gotowa', tag: 'gotowe: tak', tone: 'ok' }, { name: 'zapis w /etc', desc: 'tylko własna reguła', tag: 'gotowe: nie', tone: 'no' }],
      note: 'Gotowe reguły nie znają Twojej aplikacji.' }] },
    { plik: 'obrona', pytania: [6, 9, 12, 15, 48], svg: ['warstwy', {
      title: 'Co zatrzyma który krok?',
      alt: 'Ustawienia poda.',
      rows: [{ name: 'nie-root', desc: 'odczyt /etc/shadow', tag: 'odmowa', tone: 'ok' }, { name: 'NetworkPolicy', desc: 'wget do obcego adresu', tag: 'bez odpowiedzi', tone: 'ok' }, { name: 'system read-only', desc: 'zapis w /etc i program w /tmp', tag: 'odmowa', tone: 'ok' }, { name: 'bez tokenu', desc: 'wejście do API klastra', tag: 'nie ma czym', tone: 'ok' }],
      note: 'Każde to jedna linia, a razem zatrzymają prawie wszystko.' }] },
    { plik: 'kto', pytania: [5, 8, 11, 14, 16, 17, 18, 76], svg: ['warstwy', {
      title: 'Włamywacz czy administrator?',
      alt: 'Powłoka w kontenerze.',
      rows: [{ name: 'rodzic to java', desc: 'bez terminala', tag: 'włamanie', tone: 'no' }, { name: 'docker exec -t', desc: 'jest terminal', tag: 'zapytaj', tone: 'host' }, { name: 'audyt API', desc: 'podaje, kto wszedł', tag: 'nazwisko', tone: 'ok' }],
      note: 'Sam alarm nie powie, kto pisał.' }] },
    { plik: 'pname', pytania: [19, 20, 21, 72, 73, 83], svg: ['warstwy', {
      title: 'Kto jest rodzicem sh?',
      alt: 'Dwa pola Falco.',
      rows: [{ name: 'proc.pname', desc: 'HTTP-Dispatcher, nazwa wątku', tag: 'myli', tone: 'no' }, { name: 'proc.pexepath', desc: '/opt/java/openjdk/bin/java', tag: 'pewne', tone: 'ok' }],
      note: 'Reguła z pname = java nigdy nie zadziała.' }] },
    { plik: 'start', pytania: [22, 23, 24, 89], svg: ['przeplyw', {
      title: 'Kto przyszedł pierwszy?',
      alt: 'Falco i Java.',
      steps: [{ code: 'java', lines: ['rusza', 'pierwsza'], tone: 'host' }, { code: 'Falco', lines: ['rusza', 'za późno'], tone: 'host' }, { code: 'sh', lines: ['rodzic:', '<NA>'], tone: 'no' }, { code: 'na odwrót', lines: ['najpierw', 'Falco'], tone: 'ok' }],
      note: 'DaemonSet ma stać na węźle przed aplikacją.' }] },
    { plik: 'zakres', pytania: [25, 26, 27, 75, 91], svg: ['warstwy', {
      title: 'Kogo zabije ta polityka?',
      alt: 'Sigkill przy /etc/shadow.',
      rows: [{ name: 'bez selektora', desc: 'każdy kontener na węźle', tag: 'wszystkich', tone: 'no' }, { name: 'numer mnt ns', desc: 'zmienia się z każdym podem', tag: 'do labu', tone: 'host' }, { name: 'podSelector', desc: 'app=orders', tag: 'tylko tę', tone: 'ok' }],
      note: 'Zawsze zacznij od samego patrzenia.' }] },
    { plik: 'match', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Skąd Tetragon wie, co to za program?',
      alt: 'Dwa sposoby.',
      rows: [{ name: 'matchBinaries', desc: 'z tego, co sam zapamiętał', tag: 'bywa puste', tone: 'no' }, { name: 'linux_binprm', desc: 'z pliku, który właśnie startuje', tag: 'zawsze jest', tone: 'ok' }],
      note: 'flags unknown: nie widział początku procesu.' }] },
    { plik: 'blok', pytania: [31, 32, 33, 64, 69, 70, 86], svg: ['przeplyw', {
      title: 'Co zobaczy użytkownik?',
      alt: 'Z polityką Tetragona.',
      steps: [{ code: '/debug', lines: ['Java woła', 'pomocnika'], tone: 'host' }, { code: 'Sigkill', lines: ['pomocnik', 'zabity'], tone: 'no' }, { code: '500', lines: ['to żądanie', 'nieudane'], tone: 'host' }, { code: '/hello', lines: ['dalej', '200'], tone: 'ok' }],
      note: '137 = 128 + 9, czyli zabity sygnałem 9.' }] },
    { plik: 'szum', pytania: [34, 35, 36, 66, 84, 90, 97], svg: ['warstwy', {
      title: 'Jak uciszyć ps z monitoringu?',
      alt: 'Setki alarmów dziennie.',
      rows: [{ name: 'wyłącz regułę', desc: 'atak też będzie cicho', tag: 'źle', tone: 'no' }, { name: 'wyjątek na ps', desc: 'każdy może uruchomić ps', tag: 'za szeroko', tone: 'host' }, { name: 'ps od agenta', desc: 'program i jego rodzic', tag: 'dobrze', tone: 'ok' }],
      note: 'Zwykły ruch ma dawać 0 alarmów.' }] },
    { plik: 'sonda', pytania: [37, 38, 39, 62, 65, 74], svg: ['warstwy', {
      title: 'Która sonda zadziała?',
      alt: 'Falco na węźle.',
      rows: [{ name: 'jądro 5.8+ z BTF', desc: 'plik /sys/kernel/btf/vmlinux', tag: 'modern_ebpf', tone: 'ok' }, { name: 'starsze', desc: 'moduł budowany pod wersję', tag: 'kmod', tone: 'host' }],
      note: 'BTF to mapa jądra.' }] },
    { plik: 'cisza', pytania: [40, 41, 42, 95, 96], svg: ['warstwy', {
      title: 'Dlaczego węzeł milczy?',
      alt: 'Brak alarmów od godziny.',
      rows: [{ name: 'nic się nie dzieje', desc: 'znak życia nadal przychodzi', tag: 'spokój', tone: 'ok' }, { name: 'Falco padł', desc: 'brak znaku życia', tag: 'sprawdź', tone: 'host' }, { name: 'ktoś go wyłączył', desc: 'brak znaku życia', tag: 'włamanie?', tone: 'no' }],
      note: 'Bez znaku życia trzy powody wyglądają tak samo.' }] },
    { plik: 'koparka', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Koparka to tylko objaw',
      alt: 'Port 3333, procesor 100%.',
      steps: [{ code: 'dziura', lines: ['ktoś', 'wszedł'], tone: 'no' }, { code: 'koparka', lines: ['widać', 'ją'], tone: 'host' }, { code: 'co jeszcze?', lines: ['tokeny,', 'hasła'], tone: 'no' }, { code: 'działaj', lines: ['odetnij,', 'sprawdź'], tone: 'ok' }],
      note: 'Samo zabicie koparki nie zamyka dziury.' }] },
    { plik: 'token', pytania: [46, 47], svg: ['przeplyw', {
      title: 'Co otworzy skradziony token?',
      alt: 'Konto usługi poda.',
      steps: [{ code: 'sh', lines: ['czyta', 'token'], tone: 'no' }, { code: 'API', lines: ['to samo', 'konto'], tone: 'host' }, { code: 'RBAC', lines: ['co temu', 'kontu wolno'], tone: 'net' }, { code: 'mało', lines: ['wolno mu', 'niewiele'], tone: 'ok' }],
      note: 'RBAC decyduje, ile naprawdę skradziono.' }] },
    { plik: 'sock', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Z kontenera na hosta',
      alt: 'docker.sock.',
      steps: [{ code: 'kontener', lines: ['ma gniazdo', 'Dockera'], tone: 'host' }, { code: 'prosi', lines: ['nowy kontener', 'z dyskiem /'], tone: 'no' }, { code: 'host', lines: ['czyta', 'i zapisuje'], tone: 'no' }, { code: 'obrona', lines: ['klaster', 'odrzuca pod'], tone: 'ok' }],
      note: 'Gniazdo Dockera to tyle, co root na hoście.' }] },
    { plik: 'obraz', pytania: [52, 53, 54, 80, 93, 94], svg: ['warstwy', {
      title: 'Co zastanie włamywacz?',
      alt: 'Obraz aplikacji.',
      rows: [{ name: 'pełny', desc: 'sh, wget, cat, menedżer pakietów', tag: 'wygoda', tone: 'no' }, { name: 'distroless, jlink', desc: 'Java i aplikacja', tag: 'prawie nic', tone: 'ok' }, { name: 'gdy coś zbadać', desc: 'kubectl debug', tag: 'na chwilę', tone: 'net' }],
      note: 'Dziura w aplikacji zostaje, ale mniej da.' }] },
    { plik: 'meta', pytania: [55, 56, 57, 77], svg: ['warstwy', {
      title: 'Co da się zrobić z tym alarmem?',
      alt: 'Wpis w SIEM.',
      rows: [{ name: 'PID 4425', desc: 'poda może już nie być', tag: 'nic', tone: 'no' }, { name: 'orders-7f9c', desc: 'przestrzeń, pod, obraz', tag: 'dzwoń', tone: 'ok' }],
      note: 'Falco dopisuje nazwy, a Falcosidekick je roznosi.' }] },
    { plik: 'etapy', pytania: [58, 59, 60, 92], svg: ['przeplyw', {
      title: 'Jak włączyć zabijanie?',
      alt: 'Polityka Tetragona.',
      steps: [{ code: 'patrz', lines: ['tylko', 'zapisuje'], tone: 'net' }, { code: 'sprawdź', lines: ['kogo by', 'zabiła'], tone: 'host' }, { code: 'jedna', lines: ['usługa', 'na próbę'], tone: 'host' }, { code: 'reszta', lines: ['po', 'kolei'], tone: 'ok' }],
      note: 'Pomyłkę lepiej zobaczyć w zapisie niż w awarii.' }] },
    { plik: 'trzy', pytania: [63, 87, 88, 61, 78], svg: ['warstwy', {
      title: 'Kto co umie?',
      alt: 'Trzy narzędzia.',
      rows: [{ name: 'auditd', desc: 'bez nazw kontenerów', tag: 'normy', tone: 'host' }, { name: 'Falco', desc: 'zna pody, tylko mówi', tag: 'wykrywa', tone: 'net' }, { name: 'Tetragon', desc: 'działa w jądrze', tag: 'zatrzymuje', tone: 'ok' }],
      note: 'Falco i Tetragon potrzebują dużych uprawnień.' }] },
    { plik: 'pod', pytania: [99], svg: ['przeplyw', {
      title: 'Najpierw dowody',
      alt: 'Pod po włamaniu.',
      steps: [{ code: 'odetnij', lines: ['sieć', 'poda'], tone: 'ok' }, { code: 'zapisz', lines: ['pliki', 'i logi'], tone: 'ok' }, { code: 'nowy pod', lines: ['z załatanego', 'obrazu'], tone: 'ok' }, { code: 'usuń', lines: ['dopiero', 'teraz'], tone: 'host' }],
      note: 'Usunięty pod zabiera wszystko ze sobą.' }] },
  ],
  '05': [
    { plik: 'daty', pytania: [1, 2, 28, 29, 30, 67, 83, 84, 94, 99], svg: ['warstwy', {
      title: 'Której dacie wierzyć?',
      alt: '/etc/cron.d/apt-compat-check.',
      rows: [{ name: 'mtime', desc: '2025-03-14, ustawia każdy przez touch', tag: 'podrobiona', tone: 'no' }, { name: 'ctime', desc: '2026-12-05, ustawia jądro', tag: 'prawdziwa', tone: 'ok' }],
      note: 'Pliki z pakietów też mają stary mtime.' }] },
    { plik: 'trzy', pytania: [4, 5, 6, 37, 39, 71, 74, 82], svg: ['warstwy', {
      title: 'Jeden mechanizm, trzy pliki',
      alt: 'systemd.',
      rows: [{ name: '.service', desc: 'co uruchomić', tag: 'usuń', tone: 'no' }, { name: '.timer', desc: 'kiedy uruchomić', tag: 'usuń', tone: 'no' }, { name: 'timers.target.wants', desc: 'włącz przy starcie', tag: 'usuń', tone: 'no' }],
      note: 'Potem restart i jeszcze jedno szukanie.' }] },
    { plik: 'klucz', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Czyj to klucz?',
      alt: 'authorized_keys roota.',
      steps: [{ code: 'opis', lines: ['backup@prod', 'wpisał, kto chciał'], tone: 'no' }, { code: 'odcisk', lines: ['prawdziwy znak', 'klucza'], tone: 'net' }, { code: 'auth.log', lines: ['kiedy i skąd', 'wchodził'], tone: 'net' }, { code: 'lista', lines: ['nie ma go?', 'usuń'], tone: 'ok' }],
      note: 'Opis klucza niczego nie dowodzi.' }] },
    { plik: 'bashrc', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Kto do kogo dzwoni?',
      alt: '.bashrc konta deploy.',
      steps: [{ code: 'deploy', lines: ['loguje się', 'jak co dzień'], tone: 'ok' }, { code: '.bashrc', lines: ['jedna linia', 'więcej'], tone: 'no' }, { code: 'serwer', lines: ['sam łączy się', 'z 203.0.113.50'], tone: 'no' }, { code: 'obcy', lines: ['ma', 'powłokę'], tone: 'no' }],
      note: 'Zapora często pilnuje tylko wejścia.' }] },
    { plik: 'preload', pytania: [13, 14, 15, 61, 69, 72, 87], svg: ['przeplyw', {
      title: 'Co się dzieje po wpisaniu ls?',
      alt: '/etc/ld.so.preload.',
      steps: [{ code: 'ls', lines: ['startuje', 'zwykły program'], tone: 'host' }, { code: 'biblioteka', lines: ['obca, wczytana', 'jako pierwsza'], tone: 'no' }, { code: 'main', lines: ['dopiero', 'teraz'], tone: 'host' }, { code: 'wynik', lines: ['może czegoś', 'nie pokazać'], tone: 'no' }],
      note: 'W labie 82 razy, więc usuń ją najpierw.' }] },
    { plik: 'pam', pytania: [16, 17, 18, 58, 59, 60, 73, 91, 92], svg: ['przeplyw', {
      title: 'Gdzie trafia hasło?',
      alt: 'pam_exec, expose_authtok.',
      steps: [{ code: 'anna', lines: ['wpisuje', 'hasło'], tone: 'ok' }, { code: '.pwlog', lines: ['dostaje', 'kopię'], tone: 'no' }, { code: 'logowanie', lines: ['działa', 'jak zawsze'], tone: 'host' }, { code: 'naprawa', lines: ['plik i WSZYSTKIE', 'hasła'], tone: 'ok' }],
      note: 'Sam usunięty wpis nie cofnie wycieku.' }] },
    { plik: 'kiedy', pytania: [3, 19, 20, 21, 22, 23, 75, 76, 52, 53, 54], svg: ['warstwy', {
      title: 'Kiedy to się uruchomi?',
      alt: 'Mechanizmy trwałości.',
      rows: [{ name: 'cron', desc: 'o ustalonej porze', tag: 'sam', tone: 'no' }, { name: 'MOTD', desc: 'gdy ktoś się zaloguje', tag: 'Ty', tone: 'no' }, { name: 'hak APT', desc: 'przed apt update', tag: 'Ty albo timer', tone: 'no' }, { name: 'udev', desc: 'gdy pojawi się urządzenie', tag: 'przy starcie', tone: 'no' }],
      note: 'Często uruchamia je sam administrator.' }] },
    { plik: 'para', pytania: [24, 25, 26, 27], svg: ['warstwy', {
      title: 'Kto woła, a kto robi?',
      alt: 'Ukryte pliki w /usr/local/sbin.',
      rows: [{ name: 'common-auth', desc: 'woła', tag: '.pwlog', tone: 'no' }, { name: '99periodic-check', desc: 'woła', tag: '.upd', tone: 'no' }],
      note: 'Usuwaj zawsze oba końce.' }] },
    { plik: 'baza', pytania: [31, 32, 33, 70, 85, 86], svg: ['warstwy', {
      title: 'Ile trzeba przejrzeć ręcznie?',
      alt: '54 pliki, 8 mechanizmów.',
      rows: [{ name: 'bez bazy', desc: 'znalezione 8 z 8, a zwykłych plików', tag: '14', tone: 'host' }, { name: 'z bazą', desc: 'znalezione 8 z 8, a zwykłych plików', tag: '0', tone: 'ok' }],
      note: 'Zdjęcie zrób, gdy system jest jeszcze czysty.' }] },
    { plik: 'nasz', pytania: [34, 35, 36, 77, 90], svg: ['warstwy', {
      title: 'Nasz czy obcy?',
      alt: 'Plik spoza pakietów.',
      rows: [{ name: 'backup-db', desc: 'jest numer zgłoszenia', tag: 'nasz', tone: 'ok' }, { name: 'apt-compat-check', desc: 'nikt się nie przyznaje', tag: 'obcy', tone: 'no' }],
      note: 'Nazwa nic nie znaczy, bo wybiera ją autor.' }] },
    { plik: 'klamie', pytania: [40, 41, 42, 55, 56, 57, 88], svg: ['warstwy', {
      title: 'Kto może Cię okłamać?',
      alt: 'Na przejętym serwerze.',
      rows: [{ name: 'zwykły ls', desc: 'wczytuje obcą bibliotekę', tag: 'kłamie', tone: 'no' }, { name: 'program statyczny', desc: 'biblioteka go nie dotyczy', tag: 'a jądro?', tone: 'host' }, { name: 'dysk w innym PC', desc: 'nic z tamtego nie działa', tag: 'prawda', tone: 'ok' }],
      note: 'Obcy moduł jądra oszuka też program statyczny.' }] },
    { plik: 'java', pytania: [43, 44, 45, 78, 93, 95], svg: ['warstwy', {
      title: 'Dlaczego JAR wygląda na czysty?',
      alt: '-javaagent.',
      rows: [{ name: 'app.jar', desc: 'suma się zgadza', tag: 'bez zmian', tone: 'ok' }, { name: 'JAVA_TOOL_OPTIONS', desc: 'dokleja /tmp/.a.jar', tag: 'tu jest obcy', tone: 'no' }],
      note: 'Szukaj w zmiennych procesu, a nie w JAR-ze.' }] },
    { plik: 'gdzie', pytania: [46, 47, 48, 49, 50, 51, 96], svg: ['warstwy', {
      title: 'Czy nowy obraz to usunie?',
      alt: 'Miejsca w aplikacji Java.',
      rows: [{ name: 'nowy .jsp', desc: 'plik w kontenerze', tag: 'znika', tone: 'ok' }, { name: 'podmieniony JAR', desc: 'plik w kontenerze', tag: 'znika', tone: 'ok' }, { name: 'zadanie Quartz', desc: 'wpis w bazie danych', tag: 'zostaje', tone: 'no' }],
      note: 'Bazę trzeba sprawdzić osobno.' }] },
    { plik: 'plan', pytania: [38, 68, 81], svg: ['przeplyw', {
      title: 'W jakiej kolejności?',
      alt: '12 linii, 8 mechanizmów.',
      steps: [{ code: 'dowody', lines: ['najpierw', 'kopia'], tone: 'net' }, { code: 'preload', lines: ['żeby narzędzia', 'nie kłamały'], tone: 'ok' }, { code: 'reszta', lines: ['wszystko', 'naraz'], tone: 'ok' }, { code: 'sprawdź', lines: ['0 znalezisk', 'po restarcie'], tone: 'ok' }],
      note: 'Jeden zostawiony wystarczy, żeby wrócić.' }] },
    { plik: 'dpkg', pytania: [65, 66], svg: ['warstwy', {
      title: 'O co zapytać dpkg?',
      alt: 'Dwa różne pytania.',
      rows: [{ name: 'dpkg -S', desc: 'plik dorzucony: nikt go nie zna', tag: 'czyj?', tone: 'ok' }, { name: 'dpkg --verify', desc: 'plik z pakietu, ale zmieniony', tag: 'ten sam?', tone: 'ok' }],
      note: 'Dorzuconego pliku --verify nie zauważy.' }] },
    { plik: 'odbuduj', pytania: [79, 97, 98], svg: ['warstwy', {
      title: 'Czyścić czy postawić nowy?',
      alt: 'Po włamaniu.',
      rows: [{ name: 'jest baza', desc: 'zmiany znane, jądro czyste', tag: 'czyść', tone: 'ok' }, { name: 'narzędzia kłamią', desc: 'biblioteka albo moduł jądra', tag: 'postaw nowy', tone: 'no' }, { name: 'brak bazy', desc: 'nie wiesz, jak było', tag: 'postaw nowy', tone: 'no' }],
      note: 'Serwer opisany w kodzie powstaje sam.' }] },
    { plik: 'ciagle', pytania: [80, 89, 100], svg: ['warstwy', {
      title: 'Kiedy się dowiesz?',
      alt: 'Nowy plik w /etc/cron.d.',
      rows: [{ name: 'ls', desc: 'gdy ktoś przypadkiem zajrzy', tag: 'może nigdy', tone: 'no' }, { name: 'auditd, Falco', desc: 'przy samym zapisie', tag: 'od razu', tone: 'ok' }, { name: 'AIDE', desc: 'przy następnym sprawdzeniu', tag: 'np. rano', tone: 'host' }],
      note: 'Zmianę preload oznacz osobnym kluczem.' }] },
    { plik: 'mitre', pytania: [62, 63, 64], svg: ['warstwy', {
      title: 'Jak czytać numer?',
      alt: 'MITRE ATT&CK.',
      rows: [{ name: 'T1053.003', desc: 'zadania na czas', tag: 'cron', tone: 'net' }, { name: 'T1098.004', desc: 'zmiany przy koncie', tag: 'klucz SSH', tone: 'net' }, { name: 'T1556.003', desc: 'zmiana logowania', tag: 'PAM', tone: 'net' }],
      note: 'Przed kropką rodzina, po kropce odmiana.' }] },
  ],
  '06': [
    { plik: 'jar', pytania: [1, 2, 3, 67, 73, 78, 82, 85, 86], svg: ['warstwy', {
      title: 'Co zdradziło podmianę?',
      alt: 'app.jar przed i po.',
      rows: [{ name: 'mtime', desc: 'cofnięty przez touch -r', tag: 'taki sam', tone: 'no' }, { name: 'ctime', desc: 'ustawia go jądro', tag: 'inny', tone: 'ok' }, { name: 'i-węzeł', desc: 'to nowy plik pod starą nazwą', tag: 'inny', tone: 'ok' }, { name: 'SHA-256', desc: '7d55b592… i 7c5357a5…', tag: 'inny', tone: 'ok' }],
      note: 'Datę da się podrobić, a sumy nie.' }] },
    { plik: 'echo', pytania: [13, 14, 15, 68, 70, 81], svg: ['warstwy', {
      title: 'Ile z tego to atak?',
      alt: 'Raport AIDE, 10 pozycji.',
      rows: [{ name: '5 pozycji', desc: 'app.jar, passwd, shadow, group, sudoers.d/90', tag: 'atak', tone: 'no' }, { name: '5 pozycji', desc: 'trzy kopie z minusem i dwa katalogi', tag: 'echo', tone: 'host' }],
      note: 'useradd sam robi kopie, więc godziny są te same.' }] },
    { plik: 'konto', pytania: [4, 5, 6, 7, 8, 9, 10, 11, 12, 71, 72], svg: ['przeplyw', {
      title: 'Cztery ślady jednego włamania',
      alt: 'svc-monitor.',
      steps: [{ code: 'passwd', lines: ['nowe konto', 'uid 1002'], tone: 'no' }, { code: 'sudoers.d', lines: ['NOPASSWD', 'dla niego'], tone: 'no' }, { code: '4444', lines: ['python3', 'czeka'], tone: 'no' }, { code: 'Ty', lines: ['zapisz, zabij,', 'usuń'], tone: 'ok' }],
      note: 'Zanim zabijesz proces, zapisz jego połączenia.' }] },
    { plik: 'szum', pytania: [16, 17, 18, 69, 76, 83, 84, 100], svg: ['warstwy', {
      title: 'Jaka część raportu jest ważna?',
      alt: 'Ten sam atak, dwie konfiguracje.',
      rows: [{ name: 'wszystko', desc: '5 z 74, reszta to logi i cache', tag: '7%', tone: 'no' }, { name: 'ważne ścieżki', desc: '5 z 10', tag: '50%', tone: 'ok' }],
      note: 'Logi chroń, wysyłając je do SIEM.' }] },
    { plik: 'baza', pytania: [19, 20, 21, 65, 97], svg: ['przeplyw', {
      title: 'Jak oszukać AIDE?',
      alt: 'Baza na tym samym serwerze.',
      steps: [{ code: 'root', lines: ['zmienia', 'plik'], tone: 'no' }, { code: '--update', lines: ['nowa baza', 'ze zmianą'], tone: 'no' }, { code: '--check', lines: ['wszystko', 'w porządku'], tone: 'no' }, { code: 'kopia', lines: ['poza serwerem', 'mówi prawdę'], tone: 'ok' }],
      note: 'Bazę trzymaj tam, gdzie ten root nie sięga.' }] },
    { plik: 'zmiana', pytania: [22, 23, 24, 75, 89, 90], svg: ['przeplyw', {
      title: 'Wdrożenie czy atak?',
      alt: 'Zmienił się app.jar.',
      steps: [{ code: 'zmiana', lines: ['suma', 'inna'], tone: 'host' }, { code: 'wdrożenie?', lines: ['było o tej', 'godzinie'], tone: 'net' }, { code: 'suma?', lines: ['taka jak', 'w repozytorium'], tone: 'net' }, { code: 'dwa razy tak', lines: ['bez', 'alarmu'], tone: 'ok' }],
      note: 'Choć jedno „nie” to incydent.' }] },
    { plik: 'ptrace', pytania: [25, 26, 27, 74], svg: ['warstwy', {
      title: 'Dlaczego tabela jest pusta?',
      alt: 'listening_ports w kontenerze.',
      rows: [{ name: 'bez CAP_SYS_PTRACE', desc: 'nie zajrzy do cudzych procesów', tag: 'pusto', tone: 'no' }, { name: 'z CAP_SYS_PTRACE', desc: 'python3, uid 1002, 4444', tag: 'widać', tone: 'ok' }],
      note: 'Błędu nie będzie, więc sprawdź na znanym porcie.' }] },
    { plik: 'cacerts', pytania: [28, 29, 30, 80, 99], svg: ['przeplyw', {
      title: 'Co daje jeden wpis w cacerts?',
      alt: 'JDK aplikacji.',
      steps: [{ code: 'cacerts', lines: ['obcy urząd', 'na liście'], tone: 'no' }, { code: 'fałszywy bank', lines: ['certyfikat', 'od niego'], tone: 'no' }, { code: 'Java', lines: ['sprawdza', 'i ufa'], tone: 'no' }, { code: 'FIM', lines: ['pilnuje', 'tego pliku'], tone: 'ok' }],
      note: 'Dla aplikacji połączenie wygląda na bezpieczne.' }] },
    { plik: 'sbom', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto to tu włożył?',
      alt: 'BOOT-INF/lib.',
      rows: [{ name: 'biblioteka ze spisu', desc: 'dodana przy budowie', tag: 'zwykła', tone: 'ok' }, { name: 'biblioteka spoza', desc: 'nikt jej nie dodawał', tag: 'wyjaśnij', tone: 'no' }],
      note: 'Java wczyta obie tak samo.' }] },
    { plik: 'agent', pytania: [34, 35, 36, 92], svg: ['warstwy', {
      title: 'Gdzie szukać agenta?',
      alt: 'JAR bez zmian.',
      rows: [{ name: 'jednostka systemd', desc: 'JAVA_TOOL_OPTIONS', tag: 'plik', tone: 'net' }, { name: 'process_envs', desc: 'zmienne działającej Javy', tag: 'teraz', tone: 'net' }, { name: 'MANIFEST agenta', desc: 'Premain-Class', tag: 'to agent', tone: 'net' }],
      note: 'Po usunięciu wpisu zrestartuj Javę.' }] },
    { plik: 'czesto', pytania: [37, 38, 39, 66, 95, 96], svg: ['warstwy', {
      title: 'Jak długo nie wiesz?',
      alt: 'Od zmiany do alarmu.',
      rows: [{ name: 'raz w tygodniu', desc: 'nawet 7 dni', tag: 'za długo', tone: 'no' }, { name: 'raz dziennie', desc: 'wszystko od zera', tag: 'reszta plików', tone: 'ok' }, { name: 'na żywo', desc: 'file_events', tag: 'ważne pliki', tone: 'ok' }],
      note: 'Najlepiej jedno i drugie.' }] },
    { plik: 'kto', pytania: [40, 41, 42, 77, 93, 94], svg: ['warstwy', {
      title: 'Kto odpowie na które pytanie?',
      alt: 'Zmiana w sudoers.d.',
      rows: [{ name: 'co?', desc: '90-monitor', tag: 'FIM', tone: 'ok' }, { name: 'kiedy?', desc: 'ctime', tag: 'FIM', tone: 'ok' }, { name: 'kto?', desc: 'auid, program, sesja', tag: 'auditd', tone: 'net' }],
      note: 'Łączy je godzina.' }] },
    { plik: 'potok', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Dlaczego FIM milczy?',
      alt: 'Zły kod w paczce.',
      steps: [{ code: 'potok CI', lines: ['tu dodano', 'zły kod'], tone: 'no' }, { code: 'podpis', lines: ['paczka', 'jest nasza'], tone: 'host' }, { code: 'serwer', lines: ['suma', 'się zgadza'], tone: 'host' }, { code: 'FIM', lines: ['bez', 'zmian'], tone: 'no' }],
      note: 'Sprawdzaj też, z jakiego kodu powstała paczka.' }] },
    { plik: 'ro', pytania: [46, 47, 48, 79], svg: ['warstwy', {
      title: 'Czy da się podmienić JAR w podzie?',
      alt: 'readOnlyRootFilesystem.',
      rows: [{ name: 'nie ustawione', desc: 'domyślnie wolno zapisywać', tag: 'da się', tone: 'no' }, { name: 'true', desc: 'zapis odrzucony', tag: 'nie da się', tone: 'ok' }],
      note: 'Restart usunie podmianę, ale nie przeszkodzi w następnej.' }] },
    { plik: 'uploads', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co gdzie trzymać?',
      alt: 'Kod osobno, dane osobno.',
      rows: [{ name: '/opt/app', desc: 'app.jar i ustawienia', tag: 'pilnuj', tone: 'ok' }, { name: '/srv/uploads', desc: 'pliki od użytkowników', tag: 'pomiń', tone: 'host' }],
      note: 'Skąd Java bierze kod, tam nikt nie wgrywa plików.' }] },
    { plik: 'xattr', pytania: [52, 53, 54, 55, 56, 57], svg: ['warstwy', {
      title: 'Suma ta sama, a co się zmieniło?',
      alt: 'Trzy miejsca w pliku.',
      rows: [{ name: 'treść', desc: 'sha256', tag: 'bez zmian', tone: 'ok' }, { name: 'prawa', desc: 'bit s, widać w ls -l', tag: 'flaga p', tone: 'no' }, { name: 'xattr', desc: 'cap_setuid, widać w getcap', tag: 'trzeba dopisać', tone: 'no' }],
      note: 'Reguła z labu nie pilnuje xattr.' }] },
    { plik: 'pci', pytania: [58, 59, 60, 62], svg: ['warstwy', {
      title: 'O co zapyta audytor?',
      alt: 'PCI DSS 11.5.',
      rows: [{ name: 'narzędzie', desc: 'zainstalowane', tag: 'za mało', tone: 'no' }, { name: 'raporty', desc: 'sprawdzane regularnie', tag: 'dobrze', tone: 'ok' }, { name: 'reakcja', desc: 'ktoś na nie odpowiada', tag: 'dobrze', tone: 'ok' }],
      note: 'Liczy się to, co da się pokazać.' }] },
    { plik: 'aide', pytania: [61, 63, 64], svg: ['przeplyw', {
      title: 'Trzy polecenia AIDE',
      alt: 'Kolejność pracy.',
      steps: [{ code: '--init', lines: ['czysty', 'system'], tone: 'ok' }, { code: '--check', lines: ['porównaj', 'z bazą'], tone: 'net' }, { code: 'wdrożenie', lines: ['zmiana', 'zatwierdzona'], tone: 'host' }, { code: '--update', lines: ['nowa', 'baza'], tone: 'ok' }],
      note: '--init na zmienionym systemie utrwali zmiany.' }] },
    { plik: 'badaj', pytania: [91], svg: ['warstwy', {
      title: 'Jak zajrzeć do klasy bez ryzyka?',
      alt: 'Updater.class.',
      rows: [{ name: 'java, jshell', desc: 'uruchamia kod', tag: 'nie', tone: 'no' }, { name: 'javap -c', desc: 'tylko czyta', tag: 'tak', tone: 'ok' }],
      note: 'W labie w środku był adres 203.0.113.50.' }] },
    { plik: 'cisza', pytania: [98], svg: ['warstwy', {
      title: 'Dziś nie ma raportu',
      alt: 'Co to znaczy?',
      rows: [{ name: 'raport: 0 zmian', desc: 'sprawdzono', tag: 'spokój', tone: 'ok' }, { name: 'brak raportu', desc: 'cron wyłączony albo pełny dysk', tag: 'zajrzyj', tone: 'no' }],
      note: 'Ustaw alarm na brak raportu.' }] },
  ],
  '07': [
    { plik: 'szesc', pytania: [1, 3, 4, 61, 68, 69, 81, 82], svg: ['warstwy', {
      title: 'Co wolno rootowi pod Landlockiem?',
      alt: 'Ta sama aplikacja, uid 0.',
      rows: [{ name: 'ustawienia, dane', desc: 'jej zwykła praca', tag: 'wolno', tone: 'ok' }, { name: '/etc/shadow', desc: 'nie ma na liście', tag: 'odmowa', tone: 'no' }, { name: '/etc/cron.d', desc: 'nie ma na liście', tag: 'odmowa', tone: 'no' }, { name: 'evil.jar w /opt/app', desc: 'katalog tylko do czytania', tag: 'odmowa', tone: 'no' }, { name: '/bin/sh', desc: 'nie ma na liście', tag: 'odmowa', tone: 'no' }],
      note: 'Bez Landlocka udało się wszystkie 6.' }] },
    { plik: 'dwie', pytania: [2, 5, 6, 62], svg: ['przeplyw', {
      title: 'Dwa pytania przy każdym pliku',
      alt: 'Root otwiera /etc/shadow.',
      steps: [{ code: 'open', lines: ['aplikacja', 'prosi'], tone: 'net' }, { code: 'prawa', lines: ['root?', 'proszę'], tone: 'ok' }, { code: 'MAC', lines: ['jest na', 'liście?'], tone: 'net' }, { code: 'nie ma', lines: ['odmowa,', 'choć to root'], tone: 'no' }],
      note: 'Trzeba dwóch zgód.' }] },
    { plik: 'blad', pytania: [7, 8, 9, 71], svg: ['warstwy', {
      title: 'Co mówi numer błędu?',
      alt: 'ProcessBuilder i /bin/sh.',
      rows: [{ name: 'error=2', desc: 'nie ma takiego pliku', tag: 'brak', tone: 'host' }, { name: 'error=13', desc: 'plik jest, ale nie wolno', tag: 'odmowa', tone: 'no' }],
      note: 'Usługa bez programów niech tak zostanie.' }] },
    { plik: 'ld', pytania: [10, 11, 12, 78, 89, 90], svg: ['przeplyw', {
      title: 'Kto naprawdę startuje pierwszy?',
      alt: 'execve pod Landlockiem.',
      steps: [{ code: 'java', lines: ['ma', 'pozwolenie'], tone: 'ok' }, { code: 'ld-linux', lines: ['wczytuje', 'biblioteki'], tone: 'host' }, { code: 'brak zgody', lines: ['Permission', 'denied'], tone: 'no' }, { code: '--exec', lines: ['dopisz', 'ld-linux'], tone: 'ok' }],
      note: 'readelf -l pokaże, kogo program potrzebuje.' }] },
    { plik: 'katalogi', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Co wolno w którym katalogu?',
      alt: 'Sandbox usługi.',
      rows: [{ name: '/opt/app', desc: '--ro', tag: 'czytać', tone: 'net' }, { name: '/var/lib/app', desc: '--rw', tag: 'czytać, pisać', tone: 'ok' }, { name: 'JDK i ld-linux', desc: '--exec', tag: 'uruchamiać', tone: 'host' }],
      note: 'Gdzie można pisać, tam nic nie uruchomisz.' }] },
    { plik: 'etapy', pytania: [16, 17, 18, 58, 59, 60, 66, 99, 100], svg: ['przeplyw', {
      title: 'Jak wdrożyć profil bez awarii?',
      alt: 'AppArmor.',
      steps: [{ code: 'complain', lines: ['zapisuje,', 'przepuszcza'], tone: 'net' }, { code: 'aa-logprof', lines: ['czego', 'brakuje'], tone: 'net' }, { code: 'przeczytaj', lines: ['każdą', 'regułę'], tone: 'host' }, { code: 'enforce', lines: ['teraz', 'blokuje'], tone: 'ok' }],
      note: 'Jawne deny blokują już w complain.' }] },
    { plik: 'ci', pytania: [19, 20, 21, 77], svg: ['przeplyw', {
      title: 'Kiedy wyjdzie brak przecinka?',
      alt: 'apparmor_parser -Q.',
      steps: [{ code: 'zmiana', lines: ['ktoś poprawia', 'profil'], tone: 'host' }, { code: 'CI', lines: ['parser -Q', 'sprawdza'], tone: 'net' }, { code: 'błąd', lines: ['linia 28', 'bez wdrożenia'], tone: 'no' }, { code: 'poprawka', lines: ['dopiero', 'potem serwer'], tone: 'ok' }],
      note: '-Q czyta, ale niczego nie włącza.' }] },
    { plik: 'avc', pytania: [22, 23, 24, 25, 26, 27, 83, 86, 95, 96], svg: ['warstwy', {
      title: 'Zgodzić się czy szukać włamywacza?',
      alt: 'Odmowy domeny httpd_t.',
      rows: [{ name: 'bash', desc: 'aplikacja go nie używa', tag: 'włamanie', tone: 'no' }, { name: 'port 4444', desc: 'zna tylko bazę', tag: 'włamanie', tone: 'no' }, { name: 'shadow_t', desc: 'po co jej skróty haseł?', tag: 'włamanie', tone: 'no' }, { name: 'własny katalog', desc: 'zła etykieta', tag: 'popraw', tone: 'ok' }],
      note: 'Najpierw pytanie, czy aplikacja tego potrzebuje.' }] },
    { plik: 'allow', pytania: [28, 29, 30, 74, 80, 85], svg: ['przeplyw', {
      title: 'Jak wpuścić włamywacza?',
      alt: 'audit2allow bez czytania.',
      steps: [{ code: 'atak', lines: ['4', 'odmowy'], tone: 'ok' }, { code: 'audit2allow', lines: ['4', 'zgody'], tone: 'host' }, { code: 'semodule -i', lines: ['wgrane', 'bez czytania'], tone: 'no' }, { code: 'atak', lines: ['teraz', 'się udaje'], tone: 'no' }],
      note: 'Najpierw audit2why, a potem decyzja.' }] },
    { plik: 'bool', pytania: [73, 84], svg: ['warstwy', {
      title: 'Ile otwiera ten przełącznik?',
      alt: 'httpd_can_network_connect.',
      rows: [{ name: 'potrzeba', desc: 'jeden port bazy', tag: '1', tone: 'ok' }, { name: 'przełącznik', desc: 'wszystkie porty', tag: '65535', tone: 'no' }],
      note: 'Podpowiedź narzędzia to nie decyzja.' }] },
    { plik: 'tryby', pytania: [31, 32, 33, 67, 91], svg: ['warstwy', {
      title: 'Co robi który tryb?',
      alt: 'SELinux.',
      rows: [{ name: 'enforcing', desc: 'blokuje i zapisuje', tag: 'broni', tone: 'ok' }, { name: 'permissive', desc: 'tylko zapisuje', tag: 'nie broni', tone: 'host' }, { name: 'disabled', desc: 'nic', tag: 'nie broni', tone: 'no' }],
      note: 'Permissive włączaj dla jednej domeny, a nie dla serwera.' }] },
    { plik: 'mv', pytania: [34, 35, 36, 76], svg: ['przeplyw', {
      title: 'Dlaczego plik nie działa po mv?',
      alt: 'Etykieta SELinux.',
      steps: [{ code: '/home', lines: ['etykieta:', 'plik domowy'], tone: 'host' }, { code: 'mv', lines: ['etykieta', 'jedzie z nim'], tone: 'no' }, { code: 'ls -Z', lines: ['widać', 'starą'], tone: 'net' }, { code: 'restorecon', lines: ['etykieta', 'z tego miejsca'], tone: 'ok' }],
      note: 'cp nadaje nową, mv zostawia starą.' }] },
    { plik: 'domena', pytania: [37, 38, 39, 75, 92], svg: ['warstwy', {
      title: 'Czy SELinux pilnuje tej usługi?',
      alt: 'ps -Z w RHEL.',
      rows: [{ name: 'tomcat_t', desc: 'Tomcat z pakietu', tag: 'pilnuje', tone: 'ok' }, { name: 'unconfined_service_t', desc: 'Twój Spring Boot', tag: 'prawie nie', tone: 'no' }, { name: 'orders_t', desc: 'po sepolicy generate', tag: 'pilnuje', tone: 'ok' }],
      note: 'Usługa bez własnej polityki ma wolną rękę.' }] },
    { plik: 'port', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Kto może zająć port?',
      alt: 'semanage port.',
      rows: [{ name: '8443', desc: 'http_port_t', tag: 'od razu', tone: 'ok' }, { name: '8085', desc: 'bez etykiety WWW', tag: 'dopisz: -a', tone: 'host' }, { name: '8080', desc: 'http_cache_port_t', tag: 'zmień: -m', tone: 'host' }],
      note: 'Porty też mają etykiety.' }] },
    { plik: 'sciezka', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Dlaczego profil milczy?',
      alt: 'Zapisany dla /usr/bin/java.',
      rows: [{ name: '/usr/bin/java', desc: 'to tylko dowiązanie', tag: 'nie trafi', tone: 'no' }, { name: '/opt/jdk/bin/java', desc: 'stąd rusza usługa', tag: 'bez profilu', tone: 'no' }, { name: 'nazwa w systemd', desc: 'AppArmorProfile=orders-app', tag: 'trafi zawsze', tone: 'ok' }],
      note: 'aa-status pokaże, kogo naprawdę pilnuje.' }] },
    { plik: 'abi', pytania: [46, 47, 48, 70], svg: ['warstwy', {
      title: 'Co umie to jądro?',
      alt: 'Landlock.',
      rows: [{ name: 'jądro 6.6', desc: 'ABI 3: tylko pliki', tag: 'sieć otwarta', tone: 'no' }, { name: 'jądro 6.7+', desc: 'ABI 4: pliki i porty TCP', tag: 'sieć też', tone: 'ok' }, { name: 'zapora', desc: 'działa na każdym', tag: 'już dziś', tone: 'ok' }],
      note: 'O tym decyduje jądro, a nie program.' }] },
    { plik: 'docker', pytania: [49, 50, 51, 79], svg: ['warstwy', {
      title: 'Kogo chroni który profil?',
      alt: 'Kontener z aplikacją.',
      rows: [{ name: 'docker-default', desc: 'ucieczka z kontenera', tag: 'hosta', tone: 'host' }, { name: 'własny profil', desc: 'powłoka, sekrety, zapis', tag: 'aplikację', tone: 'ok' }],
      note: 'Jeden profil dla wszystkich musi być luźny.' }] },
    { plik: 'log', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czy ktoś się o tym dowie?',
      alt: 'AppArmor blokuje sh.',
      rows: [{ name: 'deny', desc: 'blokuje po cichu', tag: 'brak wpisu', tone: 'no' }, { name: 'audit deny', desc: 'blokuje i zapisuje', tag: 'jest wpis', tone: 'ok' }, { name: 'SIEM', desc: 'ktoś to czyta', tag: 'alarm', tone: 'ok' }],
      note: 'Nieudana próba też jest wiadomością.' }] },
    { plik: 'gwiazdki', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Czy ten profil coś daje?',
      alt: 'Oba są na liście aa-status.',
      rows: [{ name: '/** rwix', desc: 'wszystko wolno wszędzie', tag: 'nic', tone: 'no' }, { name: '/opt/app/** r', desc: 'tylko to, czego używa', tag: 'chroni', tone: 'ok' }],
      note: 'Czytaj reguły, a nie samą nazwę.' }] },
    { plik: 'trzy', pytania: [63, 64, 65, 72, 93, 94], svg: ['warstwy', {
      title: 'Po czym poznają plik?',
      alt: 'Trzy moduły jądra.',
      rows: [{ name: 'SELinux', desc: 'po etykiecie', tag: 'RHEL', tone: 'net' }, { name: 'AppArmor', desc: 'po ścieżce', tag: 'Ubuntu', tone: 'net' }, { name: 'Landlock', desc: 'po ścieżce, program sam sobie', tag: 'bez admina', tone: 'ok' }],
      note: 'Landlocka nie da się już zdjąć.' }] },
    { plik: 'prawa', pytania: [87, 88, 97, 98], svg: ['warstwy', {
      title: 'Litery w profilu AppArmor',
      alt: 'Usługa i wkhtmltopdf.',
      rows: [{ name: 'm', desc: 'wczytaj bibliotekę jako kod', tag: '.so', tone: 'net' }, { name: 'ix', desc: 'uruchom z tym samym profilem', tag: 'dziedziczy', tone: 'host' }, { name: 'Px', desc: 'uruchom z osobnym profilem', tag: 'ciaśniej', tone: 'ok' }],
      note: 'Program uruchamiaj wprost, bez sh -c.' }] },
  ],
  '08': [
    { plik: 'klamki', pytania: [1, 2, 3, 62, 97, 98], svg: ['przeplyw', {
      title: 'Kiedy się zaniepokoić?',
      alt: '127.0.0.66.',
      steps: [{ code: '6 razy 404', lines: ['szuka', 'drzwi'], tone: 'host' }, { code: '200', lines: ['/debug', 'otwarte'], tone: 'no' }, { code: 'id', lines: ['działa', 'jako root'], tone: 'no' }, { code: 'alarm', lines: ['krytyczny', 'właśnie teraz'], tone: 'ok' }],
      note: 'Samo pukanie w internecie słychać cały dzień.' }] },
    { plik: 'calosc', pytania: [4, 5, 6, 61, 81, 82], svg: ['przeplyw', {
      title: 'Cały atak w dwie sekundy',
      alt: 'Od wejścia do wycieku.',
      steps: [{ code: 'T1190', lines: ['/debug', '?cmd=id'], tone: 'no' }, { code: 'T1105', lines: ['ściąga', 's.sh'], tone: 'no' }, { code: 'furtki', lines: ['cron, klucz,', 'port 31337'], tone: 'no' }, { code: 'T1041', lines: ['wysyła', '508 bajtów'], tone: 'no' }],
      note: 'Każdy krok ma swój numer w MITRE.' }] },
    { plik: 'logi', pytania: [7, 8, 9, 63, 64, 83, 84, 99], svg: ['warstwy', {
      title: 'Komu wierzyć?',
      alt: 'Ten sam dzień, dwa logi.',
      rows: [{ name: 'kolektor', desc: 'stoi gdzie indziej', tag: '65', tone: 'ok' }, { name: 'serwer', desc: 'włamywacz go czyścił', tag: '57', tone: 'no' }, { name: 'różnica', desc: 'to właśnie chciał ukryć', tag: '8', tone: 'host' }],
      note: 'Tego, co już wysłano, nie da się wykreślić.' }] },
    { plik: 'ostatni', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Dlaczego jeden wpis przetrwał?',
      alt: 'Zapis po obsłudze.',
      steps: [{ code: 'żądanie 9', lines: ['aplikacja', 'zaczyna'], tone: 'host' }, { code: 'skrypt', lines: ['czyści', 'log'], tone: 'no' }, { code: 'koniec', lines: ['żądanie 9', 'skończone'], tone: 'host' }, { code: 'zapis', lines: ['wiersz', 'już po czyszczeniu'], tone: 'ok' }],
      note: 'Zdradza adres i polecenie.' }] },
    { plik: 'kworker', pytania: [10, 11, 12, 68, 75, 85, 86], svg: ['warstwy', {
      title: 'Prawdziwy czy udawany?',
      alt: '[kworker/u8:2-events].',
      rows: [{ name: 'wątek jądra', desc: '/proc/PID/exe jest puste', tag: 'prawdziwy', tone: 'ok' }, { name: 'pid 4448', desc: '/proc/4448/exe to /var/tmp/.kw', tag: 'udawany', tone: 'no' }],
      note: 'Nawiasy w nazwie może dopisać każdy.' }] },
    { plik: 'port', pytania: [13, 14, 15, 66], svg: ['warstwy', {
      title: 'Czy ktoś przez nie wejdzie?',
      alt: '0.0.0.0:31337.',
      rows: [{ name: 'zapora otwarta', desc: 'słucha i wpuszcza każdego', tag: 'wejdzie', tone: 'no' }, { name: 'tylko porty usługi', desc: 'słucha, ale nikt nie dojdzie', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Sam program i tak trzeba usunąć.' }] },
    { plik: 'cron', pytania: [16, 17, 18, 77], svg: ['warstwy', {
      title: 'Ile lat ma ten plik?',
      alt: 'php-sessionclean.',
      rows: [{ name: 'mtime', desc: '2025-06-02, cofnięty', tag: 'podrobiony', tone: 'no' }, { name: 'ctime', desc: 'dzień ataku', tag: 'prawdziwy', tone: 'ok' }, { name: 'baza FIM', desc: 'wcześniej go nie było', tag: 'nowy', tone: 'ok' }],
      note: 'Co kwadrans pobierał nowe polecenia.' }] },
    { plik: 'klucz', pytania: [19, 20, 21, 58, 59, 60, 96], svg: ['przeplyw', {
      title: 'Czy to tylko jeden serwer?',
      alt: 'root@kali.',
      steps: [{ code: 'srv-app01', lines: ['klucz', 'znaleziony'], tone: 'no' }, { code: 'wszystkie', lines: ['pytanie', 'do osquery'], tone: 'net' }, { code: 'gdzie jest?', lines: ['kto nim', 'wchodził'], tone: 'host' }, { code: 'usuń', lines: ['wszędzie', 'tego dnia'], tone: 'ok' }],
      note: 'Jeden zostawiony klucz wystarczy do powrotu.' }] },
    { plik: 'paczka', pytania: [22, 23, 24, 40, 41, 42, 74, 91], svg: ['warstwy', {
      title: 'Co trzeba zmienić?',
      alt: '508 bajtów u obcego.',
      rows: [{ name: 'application.properties', desc: 'hasło bazy', tag: 'w bazie i pliku', tone: 'no' }, { name: '/etc/shadow', desc: 'skróty haseł ludzi', tag: 'nowe hasła', tone: 'no' }, { name: '/root/.ssh', desc: 'klucze', tag: 'nowe klucze', tone: 'no' }],
      note: 'Wycieku nie cofniesz, możesz go tylko unieważnić.' }] },
    { plik: 'bajty', pytania: [65, 92], svg: ['warstwy', {
      title: 'Skąd różnica?',
      alt: 'Zapis ruchu i serwer włamywacza.',
      rows: [{ name: 'paczka', desc: 'tar z trzema rzeczami', tag: '508 B', tone: 'no' }, { name: 'nagłówki i GET', desc: 'reszta ruchu', tag: '239 B', tone: 'host' }, { name: 'razem', desc: 'to, co widać w pcap', tag: '747 B', tone: 'net' }],
      note: 'Obie liczby są dobre, tylko liczą co innego.' }] },
    { plik: 'noexec', pytania: [28, 29, 30, 67, 76], svg: ['warstwy', {
      title: 'Co zatrzyma noexec?',
      alt: '/dev/shm.',
      rows: [{ name: '/dev/shm/.kw', desc: 'program uruchamiany wprost', tag: 'zatrzyma', tone: 'ok' }, { name: 'bash /dev/shm/.s', desc: 'rusza bash, a plik tylko czyta', tag: 'nie zatrzyma', tone: 'no' }, { name: '/var/tmp/.kw', desc: 'tam noexec nie było', tag: 'nie zatrzyma', tone: 'no' }],
      note: 'Ustaw go też na /tmp i /var/tmp.' }] },
    { plik: 'kolejnosc', pytania: [31, 32, 33, 69, 70, 71, 95], svg: ['przeplyw', {
      title: 'Co zebrać najpierw?',
      alt: 'RFC 3227.',
      steps: [{ code: 'procesy', lines: ['i połączenia', 'znikną pierwsze'], tone: 'no' }, { code: 'pliki', lines: ['i ich', 'daty'], tone: 'host' }, { code: 'logi', lines: ['i zapis', 'ruchu'], tone: 'net' }, { code: 'teraz', lines: ['zabij', 'i sprzątaj'], tone: 'ok' }],
      note: 'Restart kasuje to, co najcenniejsze.' }] },
    { plik: 'd1', pytania: [34, 35, 36, 73, 87, 88], svg: ['warstwy', {
      title: 'Czy reguła jest dobra?',
      alt: 'D1, dwa testy.',
      rows: [{ name: 'atak', desc: 'trzy razy /debug?cmd=', tag: 'ma krzyczeć: 3', tone: 'ok' }, { name: 'zwykły ruch', desc: 'sześć źródeł', tag: 'ma milczeć: 0', tone: 'ok' }, { name: 'sort=a;b', desc: 'sam średnik to za mało', tag: 'poprawka', tone: 'host' }],
      note: 'Reguła bez drugiego testu zaleje Cię alarmami.' }] },
    { plik: 'stare', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Czy atak wrócił?',
      alt: 'D1 nadal pokazuje 3.',
      rows: [{ name: '10:38', desc: 'sprzed sprzątania', tag: 'stare', tone: 'ok' }, { name: 'po sprzątaniu', desc: 'ani jednego', tag: 'spokój', tone: 'ok' }],
      note: 'Oznacz je numerem incydentu, ale nie kasuj.' }] },
    { plik: 'przyczyna', pytania: [43, 44, 45, 78], svg: ['warstwy', {
      title: 'Czy to już koniec?',
      alt: 'Po sprzątaniu.',
      rows: [{ name: 'restart', desc: 'ta sama wersja, /debug działa', tag: 'nie', tone: 'no' }, { name: 'nowa wersja', desc: '/debug daje 404', tag: 'tak', tone: 'ok' }, { name: 'drugi triage', desc: 'D2 = 0, D3 = 0', tag: 'dowód', tone: 'ok' }],
      note: 'Restart czyści pamięć, a nie błędy.' }] },
    { plik: 'root', pytania: [46, 47, 48, 100], svg: ['warstwy', {
      title: 'Ile dałaby ta sama dziura?',
      alt: 'Java na dwóch kontach.',
      rows: [{ name: 'root', desc: 'cron, shadow, klucze roota', tag: 'cały serwer', tone: 'no' }, { name: 'orders', desc: 'tylko pliki aplikacji', tag: 'dużo mniej', tone: 'ok' }],
      note: 'Port 443 da się dać bez roota.' }] },
    { plik: 'gdzie', pytania: [49, 50, 51, 52, 53, 54, 79, 80, 93, 94], svg: ['warstwy', {
      title: 'Kto przerwałby atak i kiedy?',
      alt: 'Warstwy z rozdziału 19.',
      rows: [{ name: 'bez /debug', desc: 'nie ma od czego zacząć', tag: 'krok 1', tone: 'ok' }, { name: 'MAC, Falco', desc: 'powłoka z Javy', tag: 'krok 2', tone: 'ok' }, { name: 'zakaz wyjścia', desc: 'ani s.sh, ani wycieku', tag: 'krok 3', tone: 'ok' }, { name: 'FIM, logi', desc: 'powiedzą, co się stało', tag: 'po fakcie', tone: 'host' }],
      note: 'Wystarczyłaby jedna z trzech pierwszych.' }] },
    { plik: 'dowod', pytania: [55, 56, 57, 72, 89, 90], svg: ['przeplyw', {
      title: 'Jak nie zepsuć dowodu?',
      alt: 'Paczka z triage.',
      steps: [{ code: 'zbierz', lines: ['policz', 'sumy'], tone: 'net' }, { code: 'wynieś', lines: ['poza', 'serwer'], tone: 'ok' }, { code: 'pracuj', lines: ['tylko', 'na kopii'], tone: 'ok' }, { code: 'raport', lines: ['sumy nadal', 'te same'], tone: 'ok' }],
      note: 'Zapisuj, kto i kiedy brał paczkę.' }] },
  ],
};
