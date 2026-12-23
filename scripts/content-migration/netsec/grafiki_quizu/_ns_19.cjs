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
};
