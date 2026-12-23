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
};
