module.exports = {
  '01': [
    { plik: 'dwapliki', pytania: [1, 2, 3, 72, 73, 82], svg: ['przeplyw', {
      title: 'Root nie wchodzi, a skaner mówi fail',
      alt: 'Dwa pliki sshd.',
      steps: [{ code: '00-…', lines: ['PermitRootLogin', 'no'], tone: 'ok' }, { code: '25-…', lines: ['PermitRootLogin', 'yes'], tone: 'no' }, { code: 'sshd', lines: ['bierze', 'pierwszą'], tone: 'ok' }, { code: 'skaner', lines: ['czyta', 'oba'], tone: 'host' }],
      note: 'Ktoś usunie pierwszy plik i „yes” wróci. Usuń drugi.' }] },
    { plik: 'srednia', pytania: [4, 5, 6, 69, 70, 81], svg: ['warstwy', {
      title: 'Co zauważyło otwarcie roota?',
      alt: 'Przed dryfem i po nim.',
      rows: [{ name: 'wynik punktowy', desc: '70,1 i 70,1', tag: 'nic', tone: 'no' }, { name: 'lista braków', desc: '91 i 92', tag: 'ma nazwę', tone: 'ok' }],
      note: 'Nowy wiersz: sshd_disable_root_login.' }] },
    { plik: 'naprawa', pytania: [7, 8, 9, 71, 78], svg: ['przeplyw', {
      title: 'Dlaczego 3, a potem 15?',
      alt: 'oscap --remediate.',
      steps: [{ code: 'naprawa', lines: ['83 zmiany', 'w 18 s'], tone: 'net' }, { code: 'automat', lines: ['„zostały', '3 braki”'], tone: 'host' }, { code: 'cron', lines: ['przyszedł', 'z ustawieniami'], tone: 'no' }, { code: 'nowy skan', lines: ['15', 'braków'], tone: 'ok' }],
      note: 'Podsumowanie opisuje świat sprzed naprawy.' }] },
    { plik: 'noexec', pytania: [10, 11, 12, 79, 89, 90], svg: ['przeplyw', {
      title: 'Dlaczego Netty nie wstaje?',
      alt: '/tmp z noexec.',
      steps: [{ code: 'Netty', lines: ['wypakowuje', 'plik .so'], tone: 'net' }, { code: '/tmp', lines: ['nie wolno', 'ładować'], tone: 'no' }, { code: 'Java', lines: ['Unsatisfied', 'LinkError'], tone: 'no' }, { code: 'naprawa', lines: ['własny', 'katalog'], tone: 'ok' }],
      note: 'Albo NIO, które nie wypakowuje niczego.' }] },
    { plik: 'router', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Ta sama reguła, dwie maszyny',
      alt: 'ip_forward = 0.',
      rows: [{ name: 'zwykły serwer', desc: 'nie podaje cudzych pakietów', tag: 'dobrze', tone: 'ok' }, { name: 'węzeł Kubernetes', desc: 'żyje z podawania pakietów', tag: 'awaria', tone: 'no' }],
      note: 'Wyjmij jedną regułę i napisz powód.' }] },
    { plik: 'wyniki', pytania: [16, 17, 18, 74, 75], svg: ['warstwy', {
      title: 'Co znaczy wynik reguły?',
      alt: 'oscap.',
      rows: [{ name: 'pass', desc: 'sprawdzono, dobrze', tag: 'tak', tone: 'ok' }, { name: 'fail', desc: 'sprawdzono, źle', tag: 'nie', tone: 'no' }, { name: 'error', desc: 'nie umiał sprawdzić', tag: 'nie wiadomo', tone: 'host' }, { name: 'notapplicable', desc: 'nie ma czego sprawdzać', tag: 'nie dotyczy', tone: 'net' }],
      note: 'Kod wyjścia 2: są braki. 1: awaria skanera.' }] },
    { plik: 'gdzie', pytania: [19, 20, 21], svg: ['warstwy', {
      title: '220 razy „nie dotyczy”',
      alt: 'Profil serwera.',
      rows: [{ name: 'w kontenerze', desc: 'nie ma partycji ani zapory', tag: 'puste pytania', tone: 'no' }, { name: 'na serwerze', desc: 'jest co sprawdzać', tag: 'prawdziwy wynik', tone: 'ok' }],
      note: 'Kontener ma swój własny profil.' }] },
    { plik: 'fale', pytania: [22, 23, 24, 93, 94], svg: ['przeplyw', {
      title: 'Jak zmieniać logowanie na 60 serwerach?',
      alt: 'Ansible, serial.',
      steps: [{ code: '1 serwer', lines: ['druga sesja', 'otwarta'], tone: 'net' }, { code: 'test', lines: ['nowe', 'logowanie'], tone: 'host' }, { code: '5', lines: ['znowu', 'test'], tone: 'ok' }, { code: 'reszta', lines: ['po 25%', 'naraz'], tone: 'ok' }],
      note: 'Stare połączenie działa, nawet gdy nowe już nie wejdą.' }] },
    { plik: 'faillock', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Kto blokuje konto monitoringu?',
      alt: 'deny=5.',
      steps: [{ code: 'skrypt', lines: ['stare', 'hasło'], tone: 'host' }, { code: '5 razy', lines: ['ciągle', 'źle'], tone: 'no' }, { code: 'blokada', lines: ['całe', 'konto'], tone: 'no' }, { code: 'naprawa', lines: ['klucz', 'zamiast hasła'], tone: 'ok' }],
      note: 'Reguła zadziałała, więc zostaje.' }] },
    { plik: 'wersja', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Profil a system',
      alt: 'Skaner szuka plików.',
      rows: [{ name: 'profil 8, system 9', desc: 'stare ścieżki i nazwy', tag: 'wynik bez sensu', tone: 'no' }, { name: 'profil 9, system 9', desc: 'pyta o to, co jest', tag: 'wynik prawdziwy', tone: 'ok' }],
      note: 'Porównaj nazwę pliku z /etc/os-release.' }] },
    { plik: 'wyjatek', pytania: [31, 32, 33, 76, 92], svg: ['warstwy', {
      title: 'Czego brakuje temu wyjątkowi?',
      alt: 'Ma trzy lata.',
      rows: [{ name: 'co', desc: 'jaka reguła', tag: 'jest', tone: 'ok' }, { name: 'dlaczego i kto', desc: 'nikt już nie pamięta', tag: 'brak', tone: 'no' }, { name: 'do kiedy', desc: 'bez daty zostaje na zawsze', tag: 'brak', tone: 'no' }],
      note: 'Nikt go nie broni? Znika.' }] },
    { plik: 'dwaskany', pytania: [34, 35, 36, 77], svg: ['warstwy', {
      title: 'Dwa skany, dwa pytania',
      alt: '96% i krytyczna luka.',
      rows: [{ name: 'zgodność', desc: 'jak ustawione?', tag: '96%', tone: 'ok' }, { name: 'podatności', desc: 'jaka wersja, czy dziurawa?', tag: 'Tomcat!', tone: 'no' }],
      note: 'Zamek założony, tylko drzwi z dziurą.' }] },
    { plik: 'zloty', pytania: [37, 38, 39, 91], svg: ['przeplyw', {
      title: 'Skąd biorą się nowe braki?',
      alt: 'Złoty obraz.',
      steps: [{ code: 'obraz', lines: ['ma', 'rok'], tone: 'no' }, { code: 'nowy serwer', lines: ['rodzi się', 'stary'], tone: 'no' }, { code: 'co tydzień', lines: ['nowy', 'obraz'], tone: 'net' }, { code: 'bramka', lines: ['skan', 'i test pracy'], tone: 'ok' }],
      note: 'Popraw obraz, a nie sto serwerów.' }] },
    { plik: 'future', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dlaczego baza przestała odpowiadać?',
      alt: 'Polityka FUTURE.',
      rows: [{ name: 'wymaga', desc: 'co najmniej 3072 bitów', tag: 'RSA 3072', tone: 'net' }, { name: 'certyfikat bazy', desc: 'za krótki', tag: 'RSA 2048', tone: 'no' }, { name: 'naprawa', desc: 'nowy certyfikat', tag: 'RSA 3072+', tone: 'ok' }],
      note: 'Do tego czasu wyjątek z datą.' }] },
    { plik: 'kucharze', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Dlaczego dryf wraca co noc?',
      alt: 'Człowiek i Ansible.',
      steps: [{ code: 'człowiek', lines: ['poprawia', 'serwer'], tone: 'host' }, { code: 'noc', lines: ['Ansible', 'cofa'], tone: 'no' }, { code: 'rano', lines: ['znów', 'alarm'], tone: 'no' }, { code: 'naprawa', lines: ['w repo-', 'zytorium'], tone: 'ok' }],
      note: 'Zmień przepis, a nie danie.' }] },
    { plik: 'poziomy', pytania: [46, 47, 48, 80, 83, 84], svg: ['warstwy', {
      title: 'Od czego zacząć?',
      alt: 'Nie od stu procent.',
      rows: [{ name: 'root i puste hasła', desc: 'przez nie się wchodzi', tag: 'dziś', tone: 'no' }, { name: 'reszta Level 1', desc: 'mało psuje', tag: 'po teście', tone: 'ok' }, { name: 'partycja /tmp', desc: 'przy przebudowie', tag: 'potem', tone: 'host' }, { name: 'Level 2', desc: 'tylko wybrane serwery', tag: 'ostrożnie', tone: 'host' }],
      note: 'Skutek reguły, a nie procent.' }] },
    { plik: 'cis', pytania: [49, 50, 51, 62, 63, 66], svg: ['warstwy', {
      title: 'Trzy podobne dokumenty',
      alt: 'Kto i o czym?',
      rows: [{ name: 'CIS Controls', desc: 'co robić, IG1 dla każdego', tag: 'program', tone: 'net' }, { name: 'CIS Benchmark', desc: 'jak ustawić produkt', tag: 'MaxAuthTries 4', tone: 'ok' }, { name: 'STIG', desc: 'wymagania DISA', tag: 'CAT I–III', tone: 'host' }],
      note: 'Sprawdź, o który prosi wymóg.' }] },
    { plik: 'autofs', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Dokąd poszły katalogi domowe?',
      alt: 'Naprawa wyłączyła autofs.',
      steps: [{ code: 'katalogi', lines: ['leżą', 'na NFS'], tone: 'ok' }, { code: 'autofs', lines: ['podłącza', 'je'], tone: 'net' }, { code: 'naprawa', lines: ['„zbędny”,', 'wyłącza'], tone: 'no' }, { code: 'wyjątek', lines: ['dla roli', 'i test'], tone: 'ok' }],
      note: 'Dane są całe, tylko nikt ich nie podłącza.' }] },
    { plik: 'procenty', pytania: [55, 56, 57, 87, 88], svg: ['warstwy', {
      title: 'Ile procent ma ten serwer?',
      alt: '148 pass, 101 fail.',
      rows: [{ name: 'po regułach', desc: '148 / 249', tag: '59%', tone: 'net' }, { name: 'score', desc: 'średnia z grup', tag: '69,5', tone: 'host' }],
      note: 'Oba prawdziwe. Porównuj regułę z regułą.' }] },
    { plik: 'czestosc', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Jak długo dryf może się ukrywać?',
      alt: 'Zależy od skanu.',
      rows: [{ name: 'raz na pół roku', desc: 'tu: 5 miesięcy', tag: 'długo', tone: 'no' }, { name: 'codziennie', desc: 'do jutra', tag: 'krótko', tone: 'ok' }],
      note: 'Napastnik nie czeka na termin skanu.' }] },
    { plik: 'skroty', pytania: [64, 65, 95, 96], svg: ['warstwy', {
      title: 'Kto jest kim w SCAP?',
      alt: 'Jedna reguła o SSH.',
      rows: [{ name: 'XCCDF', desc: 'lista reguł i profile', tag: 'co sprawdzać', tone: 'net' }, { name: 'OVAL', desc: 'który plik, jaka wartość', tag: 'jak sprawdzić', tone: 'ok' }, { name: 'CCE', desc: 'numer ustawienia', tag: 'konfiguracja', tone: 'host' }, { name: 'CPE', desc: 'AlmaLinux 9', tag: 'produkt', tone: 'host' }, { name: 'CVE', desc: 'numer luki', tag: 'inny skan', tone: 'no' }],
      note: 'CCE: konfiguracja, CPE: produkt.' }] },
    { plik: 'comm', pytania: [85, 86], svg: ['warstwy', {
      title: 'Co pojawiło się od wczoraj?',
      alt: 'comm -13.',
      rows: [{ name: 'nowy wiersz', desc: 'dziś jest, wczoraj nie było', tag: 'dryf', tone: 'no' }, { name: 'pusty plik', desc: 'skan się nie udał', tag: 'też alarm', tone: 'no' }, { name: 'ta sama lista', desc: 'nic nowego', tag: 'spokój', tone: 'ok' }],
      note: 'Awaria skanera wygląda jak idealny serwer.' }] },
    { plik: 'utrzymanie', pytania: [99, 100], svg: ['warstwy', {
      title: 'Jak pilnować ustawień?',
      alt: 'Kontenery i bazy.',
      rows: [{ name: '80 kontenerów', desc: 'zły wyrzuć, postaw nowy', tag: 'nowy obraz', tone: 'ok' }, { name: '12 baz', desc: 'sprawdzaj i alarmuj', tag: 'bez cofania', tone: 'net' }, { name: 'baza, wymuszanie', desc: 'cofnie ratunek w nocy', tag: 'ryzyko', tone: 'no' }],
      note: 'Bazy zmieniaj w umówionym oknie.' }] },
  ],
};
