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
  '02': [
    { plik: 'gniazdo', pytania: [1, 2, 3, 72], svg: ['przeplyw', {
      title: 'Kto budzi rpcbind?',
      alt: 'Po systemctl stop.',
      steps: [{ code: 'usługa', lines: ['zatrzymana', 'śpi'], tone: 'ok' }, { code: 'gniazdo', lines: ['dalej słucha', 'na 111'], tone: 'no' }, { code: 'pukanie', lines: ['ktoś się', 'łączy'], tone: 'net' }, { code: 'usługa', lines: ['znowu', 'działa'], tone: 'no' }],
      note: 'Usuń pakiet i sprawdź po restarcie.' }] },
    { plik: 'jit', pytania: [4, 5, 6, 66, 87, 88], svg: ['przeplyw', {
      title: 'Dlaczego JVM nie wstaje?',
      alt: 'MemoryDenyWriteExecute.',
      steps: [{ code: 'JIT', lines: ['tłumaczy', 'bajtkod'], tone: 'net' }, { code: 'zapis', lines: ['kod trafia', 'do pamięci'], tone: 'host' }, { code: 'wykonanie', lines: ['z tej samej', 'pamięci'], tone: 'no' }, { code: 'opcja', lines: ['zabrania', '→ koniec'], tone: 'no' }],
      note: 'GraalVM native image kompiluje wcześniej, więc może działać.' }] },
    { plik: 'sonda', pytania: [7, 8, 9, 64, 65, 96], svg: ['warstwy', {
      title: 'Co może ta sama aplikacja?',
      alt: 'Pięć groźnych prób.',
      rows: [{ name: 'zwykła, root', desc: 'shadow, cron, home, kod, powłoka', tag: '5 z 5', tone: 'no' }, { name: 'w piaskownicy', desc: 'żadna się nie udała', tag: '0 z 5', tone: 'ok' }],
      note: 'Strona odpowiada w obu. Ocena 9,6 i 1,5.' }] },
    { plik: 'lynis', pytania: [10, 11, 12, 62, 63, 78, 81, 82], svg: ['warstwy', {
      title: 'Co było ważniejsze?',
      alt: 'Lynis i porty.',
      rows: [{ name: 'usunięte usługi', desc: '8 portów, a potem 1', tag: '+0 punktów', tone: 'ok' }, { name: 'sysctl, moduły, umask', desc: 'port bez zmian', tag: '+9 punktów', tone: 'host' }],
      note: 'Lynis liczy ustawienia, a nie drzwi.' }] },
    { plik: 'stan', pytania: [13, 14, 15, 68, 69], svg: ['warstwy', {
      title: 'Gdzie wolno pisać?',
      alt: 'ProtectSystem=strict.',
      rows: [{ name: '/etc, /opt, /usr', desc: 'tylko do odczytu', tag: 'nie', tone: 'no' }, { name: '/var/lib/app', desc: 'StateDirectory=app', tag: 'tak', tone: 'ok' }],
      note: 'Jeden wyjątek, a nie wyłączona ochrona.' }] },
    { plik: 'seccomp', pytania: [16, 17, 18, 70], svg: ['przeplyw', {
      title: 'Skąd status 31/SYS?',
      alt: 'SystemCallFilter.',
      steps: [{ code: 'aplikacja', lines: ['prosi', 'jądro'], tone: 'net' }, { code: 'lista', lines: ['tego', 'tu nie ma'], tone: 'host' }, { code: 'jądro', lines: ['zabija', '31/SYS'], tone: 'no' }, { code: 'naprawa', lines: ['dopuść', 'to jedno'], tone: 'ok' }],
      note: 'Dziennik poda numer wywołania.' }] },
    { plik: 'sudo', pytania: [19, 20, 21, 74, 91, 92], svg: ['warstwy', {
      title: 'Z którego sudo wyjdziesz do roota?',
      alt: 'Cztery wpisy.',
      rows: [{ name: 'vim', desc: 'uruchomi powłokę', tag: 'root', tone: 'no' }, { name: 'less', desc: '!sh', tag: 'root', tone: 'no' }, { name: 'tar', desc: 'wykona podane polecenie', tag: 'root', tone: 'no' }, { name: 'restart shop', desc: 'jedna usługa', tag: 'tylko to', tone: 'ok' }],
      note: 'Do edycji plików służy sudoedit.' }] },
    { plik: 'stara', pytania: [22, 23, 24, 73, 90], svg: ['przeplyw', {
      title: 'Załatane, a jednak stare?',
      alt: 'Proces działa 90 dni.',
      steps: [{ code: 'dzień 1', lines: ['proces', 'wczytał starą'], tone: 'host' }, { code: 'dzień 89', lines: ['nowa', 'na dysku'], tone: 'ok' }, { code: 'pamięć', lines: ['dalej', 'stara'], tone: 'no' }, { code: 'restart', lines: ['wczyta', 'nową'], tone: 'ok' }],
      note: 'needrestart pokaże, kto trzyma starą.' }] },
    { plik: 'czwarta', pytania: [25, 26, 27, 89], svg: ['przeplyw', {
      title: 'Jak nie zgasnąć o czwartej?',
      alt: 'Restart po łatkach.',
      steps: [{ code: 'wyjmij', lines: ['z load', 'balancera'], tone: 'net' }, { code: 'restart', lines: ['jeden', 'serwer'], tone: 'host' }, { code: 'sprawdź', lines: ['czy', 'odpowiada'], tone: 'ok' }, { code: 'następny', lines: ['i tak', 'po kolei'], tone: 'ok' }],
      note: 'Wszystkie naraz: nie ma na kogo przełączyć.' }] },
    { plik: 'rola', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'ip_forward = 0',
      alt: 'Ta sama reguła, dwie role.',
      rows: [{ name: 'zwykły serwer', desc: 'nie podaje pakietów dalej', tag: 'dobrze', tone: 'ok' }, { name: 'host kontenerów', desc: 'podaje je kontenerom', tag: 'brak sieci', tone: 'no' }],
      note: 'Jeden wyjątek z powodem, reszta zostaje.' }] },
    { plik: 'obok', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto uruchomił Javę?',
      alt: 'Rodzic procesu.',
      rows: [{ name: 'systemd', desc: 'piaskownica założona', tag: 'chroniona', tone: 'ok' }, { name: 'bash roota', desc: 'nikt jej nie założył', tag: 'bez ochrony', tone: 'no' }],
      note: 'Alarm: java z UID 0.' }] },
    { plik: 'uid0', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Ile jest kont roota?',
      alt: 'Trzecia kolumna /etc/passwd.',
      rows: [{ name: 'root', desc: 'UID 0', tag: 'jeden wystarczy', tone: 'ok' }, { name: 'backup2, test, admin', desc: 'też UID 0', tag: 'też root', tone: 'no' }, { name: 'jan przez sudo', desc: 'w logu jest imię', tag: 'tak rób', tone: 'ok' }],
      note: 'Liczy się numer, a nie nazwa.' }] },
    { plik: 'sekret', pytania: [37, 38, 39, 75, 84], svg: ['warstwy', {
      title: 'Kto przeczyta hasło bazy?',
      alt: 'Trzy miejsca.',
      rows: [{ name: 'Environment=', desc: 'systemctl show', tag: 'każdy', tone: 'no' }, { name: 'ExecStart', desc: 'lista procesów', tag: 'każdy', tone: 'no' }, { name: 'LoadCredential', desc: 'plik dla usługi', tag: 'tylko ona', tone: 'ok' }],
      note: 'Spring czyta ten plik przez configtree.' }] },
    { plik: 'petla', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: '400 startów na minutę',
      alt: 'StartLimitIntervalSec=0.',
      steps: [{ code: 'start', lines: ['zły adres', 'bazy'], tone: 'no' }, { code: 'koniec', lines: ['i od razu', 'znowu'], tone: 'no' }, { code: 'RestartSec', lines: ['odczekaj', 'chwilę'], tone: 'host' }, { code: 'limit', lines: ['po 5', 'zawołaj'], tone: 'ok' }],
      note: 'Złego adresu nie naprawi restart.' }] },
    { plik: 'kody', pytania: [43, 44, 45, 76], svg: ['warstwy', {
      title: 'Co mówi kod wyjścia?',
      alt: '128 + numer sygnału.',
      rows: [{ name: '143', desc: '128 + 15, TERM', tag: 'poproszono', tone: 'ok' }, { name: '137', desc: '128 + 9, KILL', tag: 'zabito', tone: 'no' }],
      note: 'SuccessExitStatus=143, żeby prośba nie była błędem.' }] },
    { plik: 'siec', pytania: [46, 47, 48, 79, 83], svg: ['warstwy', {
      title: 'Z kim może rozmawiać usługa?',
      alt: 'IPAddressDeny=any.',
      rows: [{ name: 'baza 10.0.3.7', desc: 'wyjątek', tag: 'tak', tone: 'ok' }, { name: 'load balancer', desc: 'też wyjątek, bo filtr w obie strony', tag: 'tak', tone: 'ok' }, { name: 'reszta świata', desc: 'odrzucone', tag: 'nie', tone: 'no' }],
      note: 'Reszta serwera tego nie odczuje.' }] },
    { plik: 'suid', pytania: [49, 50, 51, 77], svg: ['przeplyw', {
      title: 'Plik, do którego nikt się nie przyznaje',
      alt: 'SUID w /usr/local/bin.',
      steps: [{ code: 'dpkg -S', lines: ['żaden', 'pakiet'], tone: 'no' }, { code: 'data', lines: ['kto był', 'wtedy?'], tone: 'host' }, { code: 'zbadaj', lines: ['skopiuj,', 'potem usuń'], tone: 'net' }, { code: 'usługi', lines: ['NoNew', 'Privileges'], tone: 'ok' }],
      note: 'SUID: uruchomi każdy, a działa jako root.' }] },
    { plik: 'profiler', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czego potrzebuje profiler?',
      alt: '„Wyłączcie piaskownicę”.',
      rows: [{ name: 'wyłączyć wszystko', desc: '„do jutra” trwa latami', tag: 'nie', tone: 'no' }, { name: 'jedno wywołanie', desc: 'drop-in z datą', tag: 'na chwilę', tone: 'host' }, { name: 'środowisko testowe', desc: 'bez ryzyka', tag: 'najlepiej', tone: 'ok' }],
      note: 'Zapytaj, czego dokładnie mu odmówiono.' }] },
    { plik: 'sugestie', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co zrobić z 39 sugestiami?',
      alt: 'Lynis podpowiada.',
      rows: [{ name: 'przyjęta', desc: 'ma test', tag: 'tak', tone: 'ok' }, { name: 'zaplanowana', desc: 'ma datę', tag: 'później', tone: 'host' }, { name: 'odrzucona', desc: 'ma powód', tag: 'nie', tone: 'net' }],
      note: 'Wszystkie naraz: 39 możliwych przyczyn awarii.' }] },
    { plik: 'porty', pytania: [58, 59, 60, 71, 93, 94], svg: ['warstwy', {
      title: 'Kto może dojść do tych portów?',
      alt: 'ss -ltunp.',
      rows: [{ name: '0.0.0.0:5005', desc: 'debugger, uruchomi cudzy kod', tag: 'zamknij teraz', tone: 'no' }, { name: '0.0.0.0:22', desc: 'SSH', tag: 'tylko bastion', tone: 'host' }, { name: '0.0.0.0:8080', desc: 'aplikacja', tag: 'load balancer', tone: 'host' }, { name: '127.0.0.1:5432', desc: 'słyszy tylko ta maszyna', tag: 'zostaje', tone: 'ok' }],
      note: 'Sprawdź z innego komputera.' }] },
    { plik: 'grupy', pytania: [85, 86, 95], svg: ['przeplyw', {
      title: 'Która opcja zepsuła aplikację?',
      alt: 'Dodawaj po trochu.',
      steps: [{ code: 'grupa A', lines: ['test', 'działa'], tone: 'ok' }, { code: 'grupa B', lines: ['test', 'działa'], tone: 'ok' }, { code: 'grupa C', lines: ['test', 'nie działa'], tone: 'no' }, { code: 'cofnij C', lines: ['skasuj', 'drop-in'], tone: 'ok' }],
      note: 'Test sprawdza też to, co ma działać.' }] },
    { plik: 'ssh', pytania: [80], svg: ['przeplyw', {
      title: 'Kiedy zamknąć stare okno?',
      alt: 'Zmiana w SSH.',
      steps: [{ code: 'okno 1', lines: ['zmiana', 'i reload'], tone: 'host' }, { code: 'okno 2', lines: ['nowe', 'logowanie'], tone: 'net' }, { code: 'udało się', lines: ['można', 'zamknąć 1'], tone: 'ok' }, { code: 'nie udało', lines: ['cofnij', 'w oknie 1'], tone: 'no' }],
      note: 'Stare połączenie to jedyna droga powrotu.' }] },
    { plik: 'rachunek', pytania: [61, 97, 98], svg: ['warstwy', {
      title: 'Usunąć czy łatać?',
      alt: '60 serwerów po 6 gniazd.',
      rows: [{ name: 'łatać', desc: 'co miesiąc 360 miejsc', tag: 'bez końca', tone: 'no' }, { name: 'usunąć', desc: 'raz i spokój', tag: '360 mniej', tone: 'ok' }],
      note: 'Najpierw 15 serwerów z krytyczną luką (25% z 60).' }] },
  ],
  '03': [
    { plik: 'office', pytania: [1, 2, 3, 85, 86], svg: ['przeplyw', {
      title: 'Dlaczego raport nie powstaje?',
      alt: 'Reguła ASR dla Office.',
      steps: [{ code: 'Excel', lines: ['makro', 'uruchamia'], tone: 'net' }, { code: 'raport.exe', lines: ['nowy', 'proces'], tone: 'host' }, { code: 'reguła', lines: ['tak robią', 'ataki'], tone: 'no' }, { code: 'wyjątek', lines: ['ten plik,', 'ta reguła'], tone: 'ok' }],
      note: 'Inny program z Excela ma nadal dawać 1121.' }] },
    { plik: 'liczba', pytania: [4, 5, 6, 75, 76, 81], svg: ['warstwy', {
      title: 'Która reguła jest gotowa?',
      alt: '30 dni audytu.',
      rows: [{ name: 'lsass', desc: '793 wpisy, agent działa bez tego', tag: 'blokuj', tone: 'ok' }, { name: 'Office', desc: '109 wpisów, księgowość stanie', tag: 'wyjątek', tone: 'host' }, { name: 'PsExec i WMI', desc: '2346 wpisów, stanie zarządzanie', tag: 'czekaj', tone: 'no' }],
      note: 'Liczy się, co się zepsuje, a nie ile jest wpisów.' }] },
    { plik: 'sciezka', pytania: [7, 8, 9, 69], svg: ['warstwy', {
      title: 'Co wpuszcza reguła ścieżki?',
      alt: 'AppLocker.',
      rows: [{ name: 'Program Files', desc: 'zwykły użytkownik nic nie wrzuci', tag: 'bezpiecznie', tone: 'ok' }, { name: 'D:\\Narzedzia', desc: 'wrzuci każdy', tag: 'wejdzie każdy', tone: 'no' }],
      note: 'Sprawdź prawa zapisu przez icacls.' }] },
    { plik: 'reguly', pytania: [10, 11, 12, 13, 14, 15, 68, 70, 83, 84], svg: ['warstwy', {
      title: 'Po czym poznać program?',
      alt: 'Cztery sposoby.',
      rows: [{ name: 'ścieżka', desc: 'kto stoi w kolejce VIP', tag: 'wrzucony obcy', tone: 'no' }, { name: 'skrót', desc: 'dokładnie ten plik', tag: 'aktualizacja', tone: 'host' }, { name: 'wydawca', desc: 'każdy z legitymacją', tag: 'stara wersja', tone: 'host' }, { name: 'wydawca i wersja', desc: 'legitymacja i data', tag: 'najlepiej', tone: 'ok' }],
      note: 'JAR w java.exe przejdzie przez wszystkie cztery.' }] },
    { plik: 'jar', pytania: [16, 17, 18, 67, 95, 96], svg: ['przeplyw', {
      title: 'Kto sprawdził JAR?',
      alt: 'Kontrola aplikacji.',
      steps: [{ code: 'java.exe', lines: ['podpis', 'jest dobry'], tone: 'ok' }, { code: 'Windows', lines: ['„proszę', 'wejść”'], tone: 'net' }, { code: 'Java', lines: ['czyta', 'obcy JAR'], tone: 'no' }, { code: 'nikt', lines: ['JAR-a nie', 'sprawdził'], tone: 'no' }],
      note: 'Katalog z JAR ma być zamknięty do zapisu.' }] },
    { plik: 'bitlocker', pytania: [19, 20, 21, 73], svg: ['przeplyw', {
      title: 'Skąd pytanie o klucz?',
      alt: 'Po aktualizacji UEFI.',
      steps: [{ code: 'UEFI', lines: ['zmieniło', 'się'], tone: 'host' }, { code: 'TPM', lines: ['nie poznaje', 'komputera'], tone: 'net' }, { code: 'BitLocker', lines: ['prosi', 'o klucz'], tone: 'host' }, { code: 'katalog', lines: ['klucz', 'jest / nie ma'], tone: 'no' }],
      note: 'Zapisz klucze wszystkich stacji i zrób próbę.' }] },
    { plik: 'laps', pytania: [22, 23, 24, 71], svg: ['warstwy', {
      title: 'Ile stacji otwiera jedno hasło?',
      alt: 'Konto Administrator.',
      rows: [{ name: 'hasło z obrazu', desc: 'wszędzie takie samo', tag: '200', tone: 'no' }, { name: 'Windows LAPS', desc: 'każda ma inne i zmienne', tag: '1', tone: 'ok' }],
      note: 'Długość hasła niczego tu nie zmienia.' }] },
    { plik: 'build', pytania: [25, 26, 27, 87, 88], svg: ['warstwy', {
      title: 'Jak przyspieszyć build?',
      alt: '9 minut i 6 minut.',
      rows: [{ name: 'wyłączyć Defendera', desc: '5001 w dzienniku', tag: 'nie', tone: 'no' }, { name: 'zmierzyć', desc: 'co zabiera te 3 minuty', tag: 'najpierw', tone: 'net' }, { name: 'Dev Drive', desc: 'skan idzie obok', tag: 'szybciej', tone: 'ok' }],
      note: 'Tamper Protection pilnuje, by nikt nie zgasił ochrony.' }] },
    { plik: 'audyt', pytania: [28, 29, 30, 61, 62, 77, 82], svg: ['przeplyw', {
      title: 'Audyt to dopiero początek',
      alt: 'ASR, tryb 2.',
      steps: [{ code: 'audyt', lines: ['30 dni', 'zapisuje'], tone: 'net' }, { code: 'kto?', lines: ['program', 'i właściciel'], tone: 'host' }, { code: 'wyjątek', lines: ['jeden', 'i wąski'], tone: 'host' }, { code: 'blokada', lines: ['tryb 1', 'zatrzymuje'], tone: 'ok' }],
      note: 'Podejrzane zbadaj od razu, bo audyt nic nie zatrzymał.' }] },
    { plik: 'wykluczenie', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Ile wykluczono?',
      alt: 'Zgłoszenie: wolny build.',
      rows: [{ name: 'potrzebne', desc: 'target jednego projektu', tag: 'mało', tone: 'ok' }, { name: 'zrobione', desc: 'C:\\Users: poczta, Pobrane', tag: 'wszystko', tone: 'no' }],
      note: 'Wrzuć EICAR do Pobranych i zobacz, czy zniknie.' }] },
    { plik: 'podpis', pytania: [34, 35, 36, 93], svg: ['przeplyw', {
      title: 'W jakiej kolejności podpisywać?',
      alt: 'jpackage w CI.',
      steps: [{ code: 'EXE i DLL', lines: ['podpisz', 'środek'], tone: 'net' }, { code: 'MSI', lines: ['zapakuj', 'i podpisz'], tone: 'net' }, { code: 'czas', lines: ['dodaj', 'znacznik'], tone: 'host' }, { code: 'test', lines: ['czysty', 'komputer'], tone: 'ok' }],
      note: 'Na Twoim komputerze zadziała zawsze.' }] },
    { plik: 'czas', pytania: [37, 38, 39, 79], svg: ['warstwy', {
      title: 'Podpis po wygaśnięciu certyfikatu',
      alt: 'Podpisano rok temu.',
      rows: [{ name: 'bez znacznika', desc: 'kiedy? nie wiadomo', tag: 'nieważny', tone: 'no' }, { name: 'ze znacznikiem', desc: 'czas potwierdził obcy serwer', tag: 'ważny', tone: 'ok' }],
      note: 'Sprawdź pole TimeStamperCertificate.' }] },
    { plik: 'bit', pytania: [40, 41, 42, 65, 66, 94], svg: ['warstwy', {
      title: 'Co mówi podpis?',
      alt: 'Trzy pliki z labu.',
      rows: [{ name: 'java.exe', desc: 'f961fb8d…', tag: 'Valid', tone: 'ok' }, { name: 'kopia gdzie indziej', desc: 'f961fb8d…', tag: 'Valid', tone: 'ok' }, { name: 'zmieniony bit', desc: '65997bea…', tag: 'HashMismatch', tone: 'no' }],
      note: 'Podpis pilnuje zawartości, a nie miejsca.' }] },
    { plik: 'smb', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Skaner zna tylko SMBv1',
      alt: 'Co zrobić?',
      rows: [{ name: 'włączyć SMBv1', desc: 'otworzy się dla wszystkich', tag: 'nie', tone: 'no' }, { name: 'firmware lub SFTP', desc: 'ten sam skaner, inna droga', tag: 'dobrze', tone: 'ok' }, { name: 'wymiana', desc: 'gdy nie ma nowszego firmware', tag: 'dobrze', tone: 'ok' }],
      note: 'Audyt SMB1 pokaże, czy jest jedyny.' }] },
    { plik: 'admin', pytania: [46, 47, 48, 72], svg: ['warstwy', {
      title: 'Kto może wyłączyć zaporę?',
      alt: 'Stacja biurowa.',
      rows: [{ name: 'administrator', desc: 'ma do tego prawo', tag: 'może', tone: 'no' }, { name: 'zwykły użytkownik', desc: 'prawa tylko na chwilę', tag: 'nie może', tone: 'ok' }],
      note: 'Sprawdź, kto należy do grupy Administratorzy.' }] },
    { plik: 'konto', pytania: [49, 50, 51, 80], svg: ['warstwy', {
      title: 'Co może usługa Java?',
      alt: 'Po włamaniu.',
      rows: [{ name: 'LocalSystem', desc: 'jak root', tag: 'cały komputer', tone: 'no' }, { name: 'NT SERVICE\\shop', desc: 'tylko swój katalog', tag: 'jeden pokój', tone: 'ok' }],
      note: 'sc qc pokaże, na jakim koncie działa.' }] },
    { plik: 'fale', pytania: [52, 53, 54, 91, 92], svg: ['przeplyw', {
      title: '200 stacji w czterech falach',
      alt: 'Audyt 30 dni, potem 4 × 7.',
      steps: [{ code: '5%', lines: ['10', 'stacji'], tone: 'net' }, { code: '15%', lines: ['30,', 'razem 40'], tone: 'net' }, { code: '30%', lines: ['60,', 'razem 100'], tone: 'host' }, { code: '50%', lines: ['100,', 'razem 200'], tone: 'ok' }],
      note: '30 + 28 = 58 dni.' }] },
    { plik: 'win10', pytania: [55, 56, 57, 78, 99], svg: ['przeplyw', {
      title: 'Kiedy skończył się Windows 10?',
      alt: '14.10.2025.',
      steps: [{ code: 'do 14.10', lines: ['zwykłe', 'poprawki'], tone: 'ok' }, { code: 'potem', lines: ['tylko', 'z ESU'], tone: 'host' }, { code: 'bez ESU', lines: ['cisza', 'i dziury'], tone: 'no' }, { code: 'decyzja', lines: ['wymiana', '7 stacji'], tone: 'net' }],
      note: 'ESU kupuje czas, a nie nowy system.' }] },
    { plik: 'spooler', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Po co drukarka kontrolerowi domeny?',
      alt: 'Print Spooler.',
      rows: [{ name: 'kontroler domeny', desc: 'trzyma wszystkie hasła', tag: 'bez drukarek', tone: 'no' }, { name: 'serwer wydruku', desc: 'po to stoi', tag: 'tak', tone: 'ok' }],
      note: 'Wyłącz przez GPO, bo ręcznie wróci po restarcie.' }] },
    { plik: 'numery', pytania: [63, 64], svg: ['warstwy', {
      title: 'Audyt czy blokada?',
      alt: 'Numery w dzienniku.',
      rows: [{ name: 'ASR', desc: '1122 audyt', tag: '1121 blokada', tone: 'net' }, { name: 'AppLocker', desc: '8003 audyt', tag: '8004 blokada', tone: 'host' }, { name: 'App Control', desc: '3076 audyt', tag: '3077 blokada', tone: 'ok' }],
      note: 'ASR jest odwrotny: blokada ma mniejszy numer.' }] },
    { plik: 'laptop', pytania: [89, 90], svg: ['warstwy', {
      title: 'Skradziony laptop z BitLockerem',
      alt: 'Sam TPM.',
      rows: [{ name: 'wyłączony', desc: 'dysk nieczytelny, lepiej z PIN', tag: 'chroni', tone: 'ok' }, { name: 'uśpiony', desc: 'klucz jest w pamięci', tag: 'słabiej', tone: 'host' }, { name: 'odblokowany', desc: 'złodziej ma otwarty dysk', tag: 'nie chroni', tone: 'no' }],
      note: 'Krótka blokada ekranu i hibernacja.' }] },
    { plik: 'zapora', pytania: [97, 98], svg: ['warstwy', {
      title: 'Kto wejdzie przez RDP?',
      alt: '10.0.9.0/28.',
      rows: [{ name: '10.0.9.14', desc: 'od .0 do .15', tag: 'wejdzie', tone: 'ok' }, { name: '10.0.9.20', desc: 'poza zakresem', tag: 'nie wejdzie', tone: 'no' }],
      note: '/28 to 16 adresów. Reguły tylko z GPO.' }] },
    { plik: 'analyzer', pytania: [74, 100], svg: ['warstwy', {
      title: '188 z 200. To dobrze?',
      alt: 'Raport miesięczny.',
      rows: [{ name: 'sama liczba', desc: 'nie wiadomo', tag: '?', tone: 'host' }, { name: 'miesiąc temu 170', desc: 'idzie w górę', tag: 'dobrze', tone: 'ok' }, { name: 'miesiąc temu 199', desc: 'idzie w dół', tag: 'szukaj', tone: 'no' }],
      note: 'Podaj też, skąd jest liczba.' }] },
  ],
  '04': [
    { plik: 'token', pytania: [1, 2, 3, 70], svg: ['przeplyw', {
      title: 'Jak przeczytano Secrety?',
      alt: 'Token konta default.',
      steps: [{ code: 'pod', lines: ['token', 'na dysku'], tone: 'host' }, { code: 'konto', lines: ['rola', 'admin'], tone: 'no' }, { code: 'API', lines: ['„proszę', 'bardzo”'], tone: 'no' }, { code: 'naprawa', lines: ['bez tokenu', 'i bez roli'], tone: 'ok' }],
      note: 'Aplikacja nie rozmawia z API, więc token jest zbędny.' }] },
    { plik: 'zero', pytania: [4, 5, 6, 65], svg: ['przeplyw', {
      title: 'Dlaczego jest 0/1 podów?',
      alt: 'apply pokazał ostrzeżenie.',
      steps: [{ code: 'Deployment', lines: ['przepis', 'przyjęty'], tone: 'ok' }, { code: 'ReplicaSet', lines: ['próbuje', 'utworzyć pod'], tone: 'net' }, { code: 'bramka', lines: ['odrzuca', 'pod'], tone: 'no' }, { code: 'zdarzenia', lines: ['tu jest', 'powód'], tone: 'host' }],
      note: '„created” to jeszcze nie działająca aplikacja.' }] },
    { plik: 'stary', pytania: [7, 8, 9, 10, 11, 12, 63, 64, 87, 99], svg: ['przeplyw', {
      title: 'Awaria odłożona w czasie',
      alt: 'enforce=restricted.',
      steps: [{ code: 'etykieta', lines: ['stary pod', 'działa dalej'], tone: 'ok' }, { code: 'tydzień', lines: ['nikt nic', 'nie widzi'], tone: 'host' }, { code: 'węzeł pada', lines: ['nowy pod', 'odrzucony'], tone: 'no' }, { code: 'naprawa', lines: ['restart od razu', 'po zmianie'], tone: 'ok' }],
      note: 'Bramka patrzy tylko na wchodzących.' }] },
    { plik: 'listy', pytania: [13, 14, 15, 73, 84], svg: ['warstwy', {
      title: 'Które kontenery sprawdza polityka?',
      alt: 'Trzy listy w podzie.',
      rows: [{ name: 'containers', desc: 'zwykłe', tag: 'sprawdzone', tone: 'ok' }, { name: 'initContainers', desc: 'ruszają pierwsze', tag: 'pominięte', tone: 'no' }, { name: 'ephemeralContainers', desc: 'przychodzą innymi drzwiami', tag: 'pominięte', tone: 'no' }],
      note: 'Dla trzecich dopisz zasób pods/ephemeralcontainers.' }] },
    { plik: 'dns', pytania: [16, 17, 18, 68], svg: ['przeplyw', {
      title: 'Dlaczego baza „zniknęła”?',
      alt: 'UnknownHostException.',
      steps: [{ code: 'sklep', lines: ['„gdzie jest', 'baza?”'], tone: 'net' }, { code: 'DNS', lines: ['port 53', 'zamknięty'], tone: 'no' }, { code: 'baza', lines: ['działa,', 'nikt nie pyta'], tone: 'host' }, { code: 'naprawa', lines: ['53 UDP', 'i TCP'], tone: 'ok' }],
      note: 'Po adresie IP zadziała? Winna jest nazwa.' }] },
    { plik: 'cni', pytania: [19, 20, 21, 78], svg: ['warstwy', {
      title: 'Kto pilnuje NetworkPolicy?',
      alt: 'Polityka jest, ruch przechodzi.',
      rows: [{ name: 'NetworkPolicy', desc: 'kartka z zasadami', tag: 'zapisana', tone: 'host' }, { name: 'CNI bez wsparcia', desc: 'kartek nie czyta', tag: 'przechodzi', tone: 'no' }, { name: 'CNI ze wsparciem', desc: 'czyta i zatrzymuje', tag: 'odrzucone', tone: 'ok' }],
      note: 'Sprawdź połączeniem, które ma się nie udać.' }] },
    { plik: 'tmp', pytania: [22, 23, 24, 72], svg: ['warstwy', {
      title: 'Gdzie może pisać Tomcat?',
      alt: 'readOnlyRootFilesystem.',
      rows: [{ name: 'obraz z kodem', desc: 'nikt go nie zmieni', tag: 'zamknięty', tone: 'ok' }, { name: '/tmp bez wolumenu', desc: 'też część obrazu', tag: 'nie wstanie', tone: 'no' }, { name: '/tmp z emptyDir', desc: 'z limitem 64Mi', tag: 'działa', tone: 'ok' }],
      note: 'Jedno miejsce, a nie wyłączona ochrona.' }] },
    { plik: 'uid', pytania: [25, 26, 27, 67, 80], svg: ['warstwy', {
      title: 'Czy to na pewno nie root?',
      alt: 'runAsNonRoot.',
      rows: [{ name: 'USER app', desc: 'pod nazwą może być 0', tag: 'odmowa', tone: 'no' }, { name: 'USER 10001', desc: 'widać, że nie zero', tag: 'start', tone: 'ok' }],
      note: 'Kubelet nie zagląda do /etc/passwd w obrazie.' }] },
    { plik: 'etykieta', pytania: [28, 29, 30, 92], svg: ['przeplyw', {
      title: 'Kto trzyma klucz do bramki?',
      alt: 'patch namespaces.',
      steps: [{ code: 'developer', lines: ['może', 'zmienić etykietę'], tone: 'host' }, { code: 'etykieta', lines: ['enforce=', 'privileged'], tone: 'no' }, { code: 'bramka', lines: ['wpuszcza', 'wszystko'], tone: 'no' }, { code: 'naprawa', lines: ['tylko', 'przez GitOps'], tone: 'ok' }],
      note: 'Szukaj też ról z gwiazdką.' }] },
    { plik: 'bramkarz', pytania: [31, 32, 33, 75, 95, 96], svg: ['warstwy', {
      title: 'Bramkarz zachorował',
      alt: 'failurePolicy.',
      rows: [{ name: '1 replika, Fail', desc: 'nikt nie wchodzi', tag: 'stoją wdrożenia', tone: 'no' }, { name: '1 replika, Ignore', desc: 'wchodzi każdy', tag: 'bez ochrony', tone: 'no' }, { name: '3 repliki, Fail', desc: 'jest zastępca', tag: 'działa', tone: 'ok' }],
      note: 'Działające pody odpowiadają dalej w każdym przypadku.' }] },
    { plik: 'oom', pytania: [34, 35, 36, 79, 93, 94], svg: ['warstwy', {
      title: 'Czy zmieści się w 512 MiB?',
      alt: 'MaxRAMPercentage=70.',
      rows: [{ name: 'sterta', desc: '70% z 512', tag: '358,4', tone: 'net' }, { name: 'reszta', desc: '90 + 60 + 30', tag: '180', tone: 'host' }, { name: 'razem', desc: 'o 26,4 za dużo', tag: '538,4', tone: 'no' }, { name: 'sterta 60%', desc: '307,2 + 180', tag: '487,2', tone: 'ok' }],
      note: '137 = 128 + 9. Limitu nie usuwaj.' }] },
    { plik: 'base64', pytania: [37, 38, 39, 69], svg: ['warstwy', {
      title: 'Czy to jest zaszyfrowane?',
      alt: 'Secret w repozytorium.',
      rows: [{ name: 'base64', desc: 'inny alfabet, bez klucza', tag: 'każdy odczyta', tone: 'no' }, { name: 'SOPS', desc: 'szyfr z kluczem', tag: 'tylko z kluczem', tone: 'ok' }, { name: 'External Secrets', desc: 'w repozytorium sama nazwa', tag: 'nie ma czego', tone: 'ok' }],
      note: 'Stare hasło zmień, bo zostało w historii.' }] },
    { plik: 'sondy', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Baza padła. Co zrobić z aplikacją?',
      alt: 'Dwie sondy.',
      rows: [{ name: 'readiness', desc: '„nie przysyłaj ruchu”', tag: 'baza tutaj', tone: 'ok' }, { name: 'liveness', desc: '„zabij mnie i postaw nowy”', tag: 'nigdy baza', tone: 'no' }],
      note: 'Restart aplikacji nie wyleczy bazy.' }] },
    { plik: 'agent', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Gdzie wpuścić agenta z hostPath?',
      alt: 'Dwa sposoby.',
      rows: [{ name: 'w namespace sklep', desc: 'otwarte dla całego sklepu', tag: 'źle', tone: 'no' }, { name: 'w swoim namespace', desc: 'otwarte dla jednego agenta', tag: 'dobrze', tone: 'ok' }],
      note: 'Sklep zostaje na restricted.' }] },
    { plik: 'tag', pytania: [46, 47, 48, 74, 83], svg: ['warstwy', {
      title: 'Co wskazuje na ten sam obraz?',
      alt: 'Dwa węzły.',
      rows: [{ name: 'shop:1.2.3', desc: 'można nadpisać', tag: 'różnie', tone: 'no' }, { name: 'rejestr:5000/shop', desc: 'dwukropek z portu, tagu brak', tag: 'latest', tone: 'no' }, { name: 'shop@sha256:…', desc: 'opisuje zawartość', tag: 'zawsze ten sam', tone: 'ok' }],
      note: 'imageID pokaże, co naprawdę działa.' }] },
    { plik: 'posel', pytania: [49, 50, 51, 76, 91], svg: ['przeplyw', {
      title: 'Bez „get secrets”, a jednak czyta',
      alt: 'CI tworzy pody.',
      steps: [{ code: 'CI', lines: ['tworzy', 'pod'], tone: 'net' }, { code: 'pod', lines: ['montuje', 'każdy Secret'], tone: 'no' }, { code: 'CI', lines: ['czyta', 'z poda'], tone: 'no' }, { code: 'naprawa', lines: ['GitOps', 'tworzy pody'], tone: 'ok' }],
      note: 'list secrets też oddaje całą zawartość.' }] },
    { plik: 'exec', pytania: [52, 53, 54, 97, 98], svg: ['przeplyw', {
      title: 'Jak wejść do produkcji?',
      alt: 'Bez kubectl exec na co dzień.',
      steps: [{ code: 'powód', lines: ['zgłoszenie', 'i zgoda'], tone: 'net' }, { code: 'dostęp', lines: ['tylko', 'na chwilę'], tone: 'host' }, { code: 'debug', lines: ['kontener', 'obok'], tone: 'ok' }, { code: 'audit', lines: ['kto, kiedy,', 'po co'], tone: 'ok' }],
      note: 'Zrzut sterty chroń jak kopię bazy.' }] },
    { plik: 'etcd', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Skąd złodziej weźmie Secrety?',
      alt: 'Kopia etcd.',
      rows: [{ name: 'API klastra', desc: 'pilnuje RBAC', tag: 'trudno', tone: 'ok' }, { name: 'kopia na serwerze', desc: 'zwykły plik', tag: 'łatwo', tone: 'no' }, { name: 'po szyfrowaniu', desc: 'zapisz Secrety jeszcze raz', tag: 'trudno', tone: 'ok' }],
      note: 'Szyfruje się dopiero przy zapisie.' }] },
    { plik: 'kadry', pytania: [58, 59, 60, 85, 86], svg: ['warstwy', {
      title: 'Z kim rozmawia sklep?',
      alt: 'Klaster bez polityk i z nimi.',
      rows: [{ name: 'baza', desc: 'potrzebna', tag: 'przed i po', tone: 'ok' }, { name: 'DNS', desc: 'potrzebny', tag: 'przed i po', tone: 'ok' }, { name: 'kadry', desc: 'niepotrzebne', tag: 'tylko przed', tone: 'no' }],
      note: 'Namespace to tabliczka na drzwiach, a nie zamek.' }] },
    { plik: 'bramki', pytania: [61, 62, 66, 81, 82, 88], svg: ['warstwy', {
      title: 'Która bramka co złapie?',
      alt: 'Sześć złych podów i jeden dobry.',
      rows: [{ name: 'Pod Security', desc: 'privileged, hostPath, root', tag: '3 z 6', tone: 'net' }, { name: 'Kyverno z labu', desc: 'latest, rejestr, limit', tag: '3 z 6', tone: 'host' }, { name: 'obie', desc: 'dobry pod przechodzi', tag: '6 z 6', tone: 'ok' }],
      note: 'Zasady dla wszystkich i zasady Twojej firmy.' }] },
    { plik: 'capeff', pytania: [89, 90, 71], svg: ['warstwy', {
      title: 'Policz jedynki w a80425fb',
      alt: 'CapEff.',
      rows: [{ name: 'a 8 0 4', desc: '2 + 1 + 0 + 1', tag: '4', tone: 'net' }, { name: '2 5 f b', desc: '1 + 2 + 4 + 3', tag: '10', tone: 'net' }, { name: 'razem', desc: 'tyle daje kontener', tag: '14', tone: 'host' }, { name: 'port 8080', desc: 'powyżej 1023', tag: 'potrzeba 0', tone: 'ok' }],
      note: 'drop: ALL zabiera wszystkie.' }] },
    { plik: 'bench', pytania: [77], svg: ['warstwy', {
      title: 'Kto co sprawdza?',
      alt: 'Cztery narzędzia.',
      rows: [{ name: 'kube-bench', desc: 'ustawienia węzłów, CIS', tag: 'klaster', tone: 'net' }, { name: 'Pod Security, Kyverno', desc: 'manifest przy wejściu', tag: 'pod', tone: 'ok' }, { name: 'Falco', desc: 'co robi po starcie', tag: 'działanie', tone: 'host' }],
      note: 'Żadne nie zastąpi pozostałych.' }] },
    { plik: 'odbior', pytania: [100], svg: ['warstwy', {
      title: 'Czy namespace jest gotowy?',
      alt: 'Wyłączony sklep też „przejdzie”.',
      rows: [{ name: 'UID, token, latest', desc: 'groźne rzeczy się nie udają', tag: 'potrzebne', tone: 'net' }, { name: 'HTTP 200, główny test', desc: 'sklep sprzedaje', tag: 'też potrzebne', tone: 'ok' }],
      note: 'Bez drugiego wiersza wygra zepsuta aplikacja.' }] },
  ],
  '05': [
    { plik: 'drogi', pytania: [1, 2, 3, 4, 5, 6, 68, 77, 81, 82], svg: ['warstwy', {
      title: 'Którędy wyszło hasło?',
      alt: 'Trzy wersje z labu.',
      rows: [{ name: 'dev', desc: '/env pokazuje, zrzut też', tag: '2 drogi', tone: 'no' }, { name: 'połowa', desc: '/env ma gwiazdki, zrzut nie', tag: '1 droga', tone: 'no' }, { name: 'końcowa', desc: 'oba zamknięte', tag: '0 dróg', tone: 'ok' }],
      note: 'Hasło, które wyszło, trzeba zmienić.' }] },
    { plik: 'blad', pytania: [7, 8, 9, 73], svg: ['warstwy', {
      title: 'Kto co widzi po błędzie?',
      alt: 'include-stacktrace.',
      rows: [{ name: 'klient, always', desc: 'stos i nazwa serwera bazy', tag: 'za dużo', tone: 'no' }, { name: 'klient, never', desc: 'komunikat i numer', tag: 'wystarczy', tone: 'ok' }, { name: 'Twój log', desc: 'wszystko, pod tym numerem', tag: 'tu szukaj', tone: 'net' }],
      note: 'Wywołaj błąd i sprawdź, co wychodzi na zewnątrz.' }] },
    { plik: 'jdwp', pytania: [10, 11, 12, 72, 93, 94], svg: ['przeplyw', {
      title: 'Okno z klamką od zewnątrz',
      alt: 'Port 5005.',
      steps: [{ code: 'obraz', lines: ['przyszedł', 'z dev'], tone: 'host' }, { code: 'agent', lines: ['w poleceniu', 'lub zmiennej'], tone: 'no' }, { code: 'obcy', lines: ['łączy się', 'bez hasła'], tone: 'no' }, { code: 'w Javie', lines: ['działa', 'jego kod'], tone: 'no' }],
      note: 'jcmd VM.command_line i JAVA_TOOL_OPTIONS: sprawdź oba.' }] },
    { plik: 'limit', pytania: [13, 14, 15, 69, 74, 85, 86, 91], svg: ['warstwy', {
      title: 'Ile pamięci zje 50 żądań?',
      alt: 'Sterta 358,4 MB.',
      rows: [{ name: 'bez limitu', desc: '50 × 20 MB', tag: '1000 MB', tone: 'no' }, { name: 'limit 1 MB', desc: '50 × 1 MB', tag: '50 MB', tone: 'ok' }],
      note: 'Duże: 413. Małe: 200. Limit formularzy nie obejmuje JSON.' }] },
    { plik: 'chunked', pytania: [16, 17, 18, 75], svg: ['przeplyw', {
      title: 'Jak ominąć taki limit?',
      alt: 'Content-Length.',
      steps: [{ code: 'zwykły POST', lines: ['„mam', '20 MB”'], tone: 'net' }, { code: 'filtr', lines: ['za duże,', '413'], tone: 'ok' }, { code: 'chunked', lines: ['długości', 'nie podano'], tone: 'host' }, { code: 'filtr', lines: ['nie ma', 'czego sprawdzić'], tone: 'no' }],
      note: 'Licz to, co przyszło, a nie to, co obiecano.' }] },
    { plik: 'sesje', pytania: [19, 20, 21, 55, 56, 57, 63, 64, 87, 88], svg: ['przeplyw', {
      title: 'Skąd ciasteczko przy 403?',
      alt: '200 odmów na sekundę.',
      steps: [{ code: '403', lines: ['zapisz', 'adres'], tone: 'host' }, { code: 'sesja', lines: ['„wróci', 'po logowaniu”'], tone: 'no' }, { code: '30 minut', lines: ['360 000', 'sesji'], tone: 'no' }, { code: 'STATELESS', lines: ['nic nie', 'zapisuje'], tone: 'ok' }],
      note: '360 MB, a sterta ma 358,4.' }] },
    { plik: 'hsts', pytania: [22, 23, 24, 95], svg: ['przeplyw', {
      title: 'Kto ma wysłać HSTS?',
      alt: 'TLS kończy się na proxy.',
      steps: [{ code: 'przeglądarka', lines: ['rozmawia', 'przez HTTPS'], tone: 'net' }, { code: 'proxy', lines: ['tu dodaj', 'HSTS'], tone: 'ok' }, { code: 'aplikacja', lines: ['zwykłe', 'HTTP'], tone: 'host' }, { code: 'skaner', lines: ['stał', 'tutaj'], tone: 'no' }],
      note: 'HSTS wysłany po HTTP przeglądarka pomija.' }] },
    { plik: 'obraz', pytania: [25, 26, 27, 28, 29, 30, 65, 78], svg: ['warstwy', {
      title: 'Co zastanie włamywacz?',
      alt: 'Dwa obrazy.',
      rows: [{ name: 'zwykły JDK', desc: '115 pakietów, powłoka, apt', tag: 'UID 0', tone: 'no' }, { name: 'distroless', desc: '25 pakietów, bez powłoki', tag: 'UID 65532', tone: 'ok' }],
      note: 'Java nie potrzebuje powłoki ani apt.' }] },
    { plik: 'cve', pytania: [31, 32, 33, 83, 84], svg: ['warstwy', {
      title: 'Dlaczego mniejszy ma więcej HIGH?',
      alt: 'Trivy.',
      rows: [{ name: 'Ubuntu', desc: '115 pakietów, 212 wpisów', tag: 'HIGH 0', tone: 'host' }, { name: 'Debian', desc: '25 pakietów, 80 wpisów', tag: 'HIGH 9', tone: 'net' }, { name: 'ważne pytanie', desc: 'czy Java tego używa?', tag: 'VEX', tone: 'ok' }],
      note: 'Dwóch nauczycieli i dwie skale ocen.' }] },
    { plik: 'loggers', pytania: [34, 35, 36, 79, 89], svg: ['przeplyw', {
      title: 'Kto zgasił światło?',
      alt: 'POST /actuator/loggers.',
      steps: [{ code: 'obcy', lines: ['POST', 'na loggers'], tone: 'no' }, { code: 'poziom', lines: ['OFF', 'dla logów'], tone: 'no' }, { code: 'włamanie', lines: ['nikt', 'nie widzi'], tone: 'no' }, { code: 'naprawa', lines: ['nie', 'wystawiaj'], tone: 'ok' }],
      note: 'Śladu szukaj w logach proxy.' }] },
    { plik: 'sondy', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Baza padła. Co mówi aplikacja?',
      alt: 'Dwie sondy.',
      rows: [{ name: 'readiness', desc: '„nie przysyłaj mi ruchu”', tag: 'baza tutaj', tone: 'ok' }, { name: 'liveness', desc: '„zabij mnie”', tag: 'bez bazy', tone: 'no' }],
      note: 'Nowy pod też nie znajdzie bazy.' }] },
    { plik: 'profil', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Który profil wygrał?',
      alt: 'Zmienna i plik.',
      rows: [{ name: 'plik', desc: 'spring.profiles.active=prod', tag: 'przegrał', tone: 'host' }, { name: 'zmienna', desc: 'SPRING_PROFILES_ACTIVE=dev', tag: 'wygrała', tone: 'no' }],
      note: 'docker inspect pokaże, z czym naprawdę wystartowano.' }] },
    { plik: 'sekret', pytania: [43, 44, 45, 76], svg: ['warstwy', {
      title: 'Gdzie trzymać hasło?',
      alt: 'Kontener.',
      rows: [{ name: 'zmienna', desc: 'inspect i /proc/1/environ', tag: 'widać', tone: 'no' }, { name: 'w JAR', desc: 'kto ma plik, ten ma hasło', tag: 'widać', tone: 'no' }, { name: 'plik i configtree', desc: 'w opisie tylko ścieżka', tag: 'ukryte', tone: 'ok' }],
      note: 'W pamięci i tak jest, dlatego pilnuj zrzutów.' }] },
    { plik: 'bom', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Dlaczego Tomcat jest stary?',
      alt: 'pom.xml.',
      steps: [{ code: 'Boot', lines: ['przynosi', 'nową wersję'], tone: 'ok' }, { code: 'pom.xml', lines: ['tomcat.version', 'stara'], tone: 'no' }, { code: 'wynik', lines: ['wygrywa', 'pom.xml'], tone: 'no' }, { code: 'naprawa', lines: ['usuń', 'przypięcie'], tone: 'ok' }],
      note: 'Sprawdź przez mvn dependency:tree.' }] },
    { plik: 'porty', pytania: [49, 50, 51, 70, 71], svg: ['warstwy', {
      title: 'Gdzie są drzwi do zaplecza?',
      alt: 'Dwa porty.',
      rows: [{ name: '8080', desc: 'sklep dla klientów', tag: 'internet', tone: 'ok' }, { name: '8080/actuator', desc: 'przeniesiony', tag: '404', tone: 'net' }, { name: '9090', desc: 'Actuator dla obsługi', tag: 'tylko klaster', tone: 'host' }, { name: '9090 z internetu', desc: 'zły Service', tag: 'błąd', tone: 'no' }],
      note: 'Sprawdzaj z zewnątrz, bo z klastra ma działać.' }] },
    { plik: 'jmx', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Skąd brać wykresy?',
      alt: 'JMX i Micrometer.',
      rows: [{ name: 'zdalny JMX bez hasła', desc: 'steruje całą JVM', tag: 'zamknij', tone: 'no' }, { name: 'Micrometer', desc: 'tylko pokazuje liczby', tag: 'tak', tone: 'ok' }],
      note: 'Szukaj jmxremote w poleceniu startu.' }] },
    { plik: 'tmp', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Gdzie może pisać Tomcat?',
      alt: '--read-only.',
      rows: [{ name: 'cały dysk', desc: 'tylko do odczytu', tag: 'nie pisze', tone: 'ok' }, { name: '/tmp bez tmpfs', desc: 'też', tag: 'nie wstanie', tone: 'no' }, { name: '/tmp z tmpfs', desc: 'z limitem', tag: 'działa', tone: 'ok' }],
      note: 'Jedno miejsce, a nie wyłączona ochrona.' }] },
    { plik: 'nuclei', pytania: [61, 62, 96, 97], svg: ['warstwy', {
      title: 'Co zatrzymuje build?',
      alt: '19 trafień w dev.',
      rows: [{ name: 'springboot-*', desc: '9 otwartych endpointów', tag: 'stop', tone: 'no' }, { name: 'brak nagłówka', desc: 'przeczytaj i zdecyduj', tag: 'notatka', tone: 'host' }, { name: 'zrzut sterty', desc: 'skaner go nie zauważył', tag: 'sprawdź sam', tone: 'no' }],
      note: 'W wersji połowicznej nadal 9: treść ukryta, drzwi otwarte.' }] },
    { plik: 'actuator', pytania: [66, 67, 80], svg: ['warstwy', {
      title: 'Co widać w Actuatorze?',
      alt: 'Bez zmian w konfiguracji.',
      rows: [{ name: 'health', desc: 'wystawione', tag: 'tak', tone: 'ok' }, { name: 'env, loggers, mappings', desc: 'dopiero po dopisaniu', tag: 'nie', tone: 'host' }, { name: 'heapdump', desc: 'od Boot 3.5 osobna zgoda', tag: 'nie', tone: 'host' }],
      note: 'Dziurę robi konfiguracja, stąd A02.' }] },
    { plik: 'zapytaj', pytania: [90, 100], svg: ['warstwy', {
      title: 'Jak zapytać działającą Javę?',
      alt: 'Bez heapdump w sieci.',
      rows: [{ name: 'curl /actuator', desc: 'otwiera dziurę dla wszystkich', tag: 'nie', tone: 'no' }, { name: 'jcmd z kontenera obok', desc: 'na chwilę i ze śladem', tag: 'tak', tone: 'ok' }],
      note: 'VM.command_line poda argumenty startu.' }] },
    { plik: 'testy', pytania: [92, 98, 99], svg: ['warstwy', {
      title: 'Kto co sprawdzi?',
      alt: 'Trzy miejsca.',
      rows: [{ name: 'test w PR', desc: 'env, błąd, 413, strona 200', tag: 'aplikacja', tone: 'ok' }, { name: 'skan obrazu', desc: 'UID, powłoka, pakiety', tag: 'obraz', tone: 'net' }, { name: 'wyjątki', desc: 'właściciel i data', tag: 'repozytorium', tone: 'host' }],
      note: 'Bez „strona 200” wygra wyłączona aplikacja.' }] },
  ],
  '06': [
    { plik: 'backport', pytania: [1, 2, 3, 61, 62, 81], svg: ['warstwy', {
      title: 'Czy ten OpenSSH jest dziurawy?',
      alt: 'regreSSHion.',
      rows: [{ name: 'baner', desc: '9.2p1, taki był podatny', tag: 'wygląda źle', tone: 'no' }, { name: 'pakiet', desc: 'zainstalowano deb12u10', tag: 'nowszy', tone: 'net' }, { name: 'tracker', desc: 'naprawiono w deb12u3', tag: 'załatane', tone: 'ok' }],
      note: 'Debian włożył łatkę do starej wersji. 8 trafień, 0 prawdziwych.' }] },
    { plik: 'baner', pytania: [4, 5, 6, 64, 93, 94], svg: ['warstwy', {
      title: 'Co zmienia ukrycie banera?',
      alt: 'server_tokens off.',
      rows: [{ name: 'raport', desc: '8 trafień, a potem 5', tag: 'ładniejszy', tone: 'host' }, { name: 'serwer', desc: '469 wpisów, a potem 469', tag: 'ten sam', tone: 'no' }],
      note: 'Zdjęto identyfikator, a pacjent się nie zmienił.' }] },
    { plik: 'changelog', pytania: [7, 8, 9, 63], svg: ['warstwy', {
      title: 'Gdzie szukać łatki?',
      alt: 'CVE-2024-6387.',
      rows: [{ name: 'changelog', desc: 'opis funkcji, bez numeru', tag: 'myli', tone: 'no' }, { name: 'tracker Debiana', desc: 'od której wersji jest dobrze', tag: 'pewne', tone: 'ok' }],
      note: 'Porównuj wersje, a nie słowa.' }] },
    { plik: 'drzewo', pytania: [10, 11, 12, 67, 68, 85, 86], svg: ['warstwy', {
      title: 'Co widzi skaner Javy?',
      alt: 'pom.xml z pięcioma wpisami.',
      rows: [{ name: 'Grype, katalog', desc: '5 zapisanych w pliku', tag: '34 CVE', tone: 'host' }, { name: 'Trivy, z ~/.m2', desc: '16 z całego drzewa', tag: '39 CVE', tone: 'ok' }, { name: 'różnica', desc: '1 + 3 + 1', tag: '5 CVE', tone: 'no' }],
      note: 'Daj obu SBOM z budowy i zobaczą to samo.' }] },
    { plik: 'limit', pytania: [13, 14, 15, 74, 95, 96], svg: ['przeplyw', {
      title: 'Skąd 429?',
      alt: 'Trivy i Maven Central.',
      steps: [{ code: 'pusty ~/.m2', lines: ['nic', 'nie leży obok'], tone: 'host' }, { code: 'Trivy', lines: ['setki pytań', 'na minutę'], tone: 'net' }, { code: 'Central', lines: ['„dość”,', '429'], tone: 'no' }, { code: 'naprawa', lines: ['najpierw', 'mvn resolve'], tone: 'ok' }],
      note: 'W firmie pomoże jeszcze własne proxy repozytorium.' }] },
    { plik: 'laptopy', pytania: [16, 17, 18, 97], svg: ['warstwy', {
      title: 'Kto zbada laptop w hotelu?',
      alt: 'Handlowcy.',
      rows: [{ name: 'skan z biura', desc: 'laptopa tam nie ma', tag: 'nie zbada', tone: 'no' }, { name: 'agent', desc: 'zgłasza się z każdego miejsca', tag: 'zbada', tone: 'ok' }],
      note: 'Porównaj spis laptopów z wynikami skanu.' }] },
    { plik: 'drukarka', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Dlaczego drukarka się zawiesza?',
      alt: 'Skan w południe.',
      rows: [{ name: 'pełny, szybki, w dzień', desc: 'za dużo pytań naraz', tag: 'pada', tone: 'no' }, { name: 'wolny, wieczorem', desc: 'te same pytania po kolei', tag: 'działa', tone: 'ok' }],
      note: 'Pominięcie zostawi ją bez kontroli.' }] },
    { plik: 'konto', pytania: [22, 23, 24, 77, 90], svg: ['warstwy', {
      title: 'Co może konto skanera?',
      alt: 'Po przejęciu skanera.',
      rows: [{ name: 'administrator domeny', desc: 'cała firma', tag: 'za dużo', tone: 'no' }, { name: 'tylko odczyt', desc: 'spis pakietów', tag: 'wystarczy', tone: 'ok' }],
      note: 'Osobne dla Linuksa i Windows, z alarmem.' }] },
    { plik: 'statusy', pytania: [25, 26, 27, 49, 50, 51, 65, 66, 70, 83, 84, 92], svg: ['warstwy', {
      title: 'Co zrobić z 469 wpisami?',
      alt: 'Statusy Debiana.',
      rows: [{ name: 'fixed', desc: 'poprawka czeka, przebuduj obraz', tag: '51', tone: 'ok' }, { name: 'fix_deferred', desc: 'będzie kiedyś', tag: '122', tone: 'host' }, { name: 'affected', desc: 'jeszcze jej nie ma', tag: '282', tone: 'host' }, { name: 'will_not_fix', desc: 'usuń pakiet albo VEX', tag: '14', tone: 'no' }],
      note: '„fixed” nie znaczy, że już ją masz.' }] },
    { plik: 'log4j', pytania: [28, 29, 30, 75], svg: ['warstwy', {
      title: 'Który Log4j jest groźny?',
      alt: 'Log4Shell.',
      rows: [{ name: 'log4j-api', desc: 'tylko przekazuje', tag: 'nie', tone: 'ok' }, { name: 'log4j-core', desc: 'wykonuje, tu był błąd', tag: 'tak', tone: 'no' }],
      note: 'Bez core zapisz w VEX: nie dotyczy, bo…' }] },
    { plik: 'wlasnosc', pytania: [31, 32, 33, 80], svg: ['warstwy', {
      title: 'Czy wolno skanować ten adres?',
      alt: 'Trzy przypadki.',
      rows: [{ name: 'nasz, z właścicielem', desc: 'potwierdzony dziś', tag: 'wolno', tone: 'ok' }, { name: 'cudzy ze zgodą', desc: 'na piśmie', tag: 'wolno', tone: 'ok' }, { name: '„chyba nasz”', desc: 'z dawnego projektu', tag: 'nie wolno', tone: 'no' }],
      note: 'Otwarty port to nie zaproszenie.' }] },
    { plik: 'dowod', pytania: [34, 35, 36, 79, 100], svg: ['przeplyw', {
      title: 'Kiedy zamknąć zgłoszenie?',
      alt: 'Naprawa i dowód.',
      steps: [{ code: 'skan 1', lines: ['jest', 'błąd'], tone: 'no' }, { code: 'naprawa', lines: ['właściciel', '„zrobione”'], tone: 'host' }, { code: 'skan 2', lines: ['nie ma', 'błędu'], tone: 'net' }, { code: 'zamknij', lines: ['dołącz', 'skan 2'], tone: 'ok' }],
      note: '„Zrobione” to obietnica, a nie dowód.' }] },
    { plik: 'nvd', pytania: [37, 38, 39, 76], svg: ['warstwy', {
      title: 'Dlaczego skan trwa godzinami?',
      alt: 'Dependency-Check.',
      rows: [{ name: 'bez klucza', desc: 'dane po łyżeczce', tag: 'godziny', tone: 'no' }, { name: 'z kluczem i cache', desc: 'klucz jest darmowy', tag: 'minuty', tone: 'ok' }],
      note: 'Klucz trzymaj w sejfie CI, a nie w pom.xml.' }] },
    { plik: 'duplikaty', pytania: [40, 41, 42], svg: ['warstwy', {
      title: '300 zgłoszeń czy jedno?',
      alt: 'Ta sama biblioteka.',
      rows: [{ name: 'po wpisach', desc: 'jedno na obraz', tag: '300 zadań', tone: 'no' }, { name: 'po bibliotece i wersji', desc: 'a pod spodem lista obrazów', tag: '1 zadanie', tone: 'ok' }],
      note: 'Listy nie wyrzucaj, bo tam trzeba naprawić.' }] },
    { plik: 'shade', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Dlaczego skaner jej nie poznaje?',
      alt: 'JAR po shade.',
      steps: [{ code: 'budowa', lines: ['tu wiadomo,', 'co wkładasz'], tone: 'ok' }, { code: 'shade', lines: ['zmienia', 'nazwisko'], tone: 'host' }, { code: 'skaner', lines: ['nie zna', 'tej nazwy'], tone: 'no' }, { code: 'SBOM', lines: ['lista', 'z budowy'], tone: 'ok' }],
      note: 'Zapisz listę, zanim nazwy się zmienią.' }] },
    { plik: 'shadow', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Czego nie ma w spisie?',
      alt: 'Skan z internetu.',
      rows: [{ name: 'w obu', desc: 'znane', tag: 'w porządku', tone: 'ok' }, { name: 'tylko w spisie', desc: 'może wyłączone', tag: 'sprawdź', tone: 'host' }, { name: 'tylko w skanie', desc: 'nikt się nie przyznał', tag: 'to jest to', tone: 'no' }],
      note: 'Dostaje właściciela albo znika.' }] },
    { plik: 'scope', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co jedzie na produkcję?',
      alt: 'Maven, scope.',
      rows: [{ name: 'compile, runtime', desc: 'w gotowym JAR', tag: 'jedzie', tone: 'net' }, { name: 'test', desc: 'zostaje u programisty', tag: 'nie jedzie', tone: 'ok' }],
      note: 'Skanuj danie, a nie przepis.' }] },
    { plik: 'zero', pytania: [55, 56, 57, 72, 89, 99], svg: ['warstwy', {
      title: 'Zero podatności. Naprawdę?',
      alt: 'Skan Windows.',
      rows: [{ name: '0, logowanie udane', desc: 'zajrzał do środka', tag: 'dobrze', tone: 'ok' }, { name: '0, logowanie nieudane', desc: 'stał za drzwiami', tag: 'nic nie wiemy', tone: 'no' }],
      note: 'Pierwsza liczba do sprawdzenia: ile razy wszedł.' }] },
    { plik: 'nowe', pytania: [58, 59, 60, 78, 98], svg: ['przeplyw', {
      title: 'Skąd nowe CVE w starym obrazie?',
      alt: 'Nikt nic nie zmieniał.',
      steps: [{ code: 'styczeń', lines: ['obraz', 'zbudowany'], tone: 'net' }, { code: 'skan', lines: ['wtedy', 'czysto'], tone: 'ok' }, { code: 'marzec', lines: ['ktoś odkrył', 'błąd'], tone: 'no' }, { code: 'codziennie', lines: ['skanuj', 'rejestr'], tone: 'ok' }],
      note: 'Zmieniła się wiedza, a nie obraz.' }] },
    { plik: 'pomylki', pytania: [71, 73, 69, 82], svg: ['warstwy', {
      title: 'Dwa sposoby, by się pomylić',
      alt: 'Alarm i pożar.',
      rows: [{ name: 'fałszywy pozytyw', desc: 'alarm, a pożaru nie ma', tag: 'tracisz czas', tone: 'host' }, { name: 'fałszywy negatyw', desc: 'pożar, a alarm milczy', tag: 'groźniejszy', tone: 'no' }, { name: 'skan od środka', desc: 'czyta spis pakietów', tag: 'pewniejszy', tone: 'ok' }],
      note: 'Pierwszy zamknij z dowodem albo wpisem VEX.' }] },
    { plik: 'major', pytania: [87, 88, 91], svg: ['warstwy', {
      title: 'Która aktualizacja boli?',
      alt: 'Moduł raporty.',
      rows: [{ name: 'commons-text', desc: '1.9 → 1.10', tag: 'łagodna', tone: 'ok' }, { name: 'jackson', desc: 'przez BOM, wszystkie części', tag: 'razem', tone: 'net' }, { name: 'snakeyaml', desc: '1.x → 2.x', tag: 'zmiana w kodzie', tone: 'no' }],
      note: 'Pierwsza cyfra w górę: wolno było coś zepsuć.' }] },
  ],
  '07': [
    { plik: 'lejek', pytania: [61, 62, 64, 65, 66, 81, 85], svg: ['warstwy', {
      title: 'Od 26 476 wierszy do 10 napraw',
      alt: 'Lejek z labu.',
      rows: [{ name: 'surowe', desc: 'dwa skanery widzą to samo', tag: '26 476', tone: 'no' }, { name: 'bez powtórzeń', desc: 'zasób, pakiet, CVE', tag: '24 895', tone: 'host' }, { name: 'w użyciu', desc: 'załadowane w pamięci', tag: '228', tone: 'net' }, { name: 'do zrobienia', desc: 'po jednym na pakiet źródłowy', tag: '10', tone: 'ok' }],
      note: '95 ze 120 CRITICAL nikt nie uruchamia.' }] },
    { plik: 'jadro', pytania: [1, 2, 3, 63, 83, 84], svg: ['warstwy', {
      title: 'Czyje jądro działa w kontenerze?',
      alt: 'linux-libc-dev, 92% listy.',
      rows: [{ name: 'nagłówki w obrazie', desc: 'pliki do kompilowania', tag: 'nie działają', tone: 'host' }, { name: 'jądro hosta', desc: 'to ono wykonuje kod', tag: 'działa', tone: 'ok' }],
      note: 'Wyrzuć pakiet. Filtr schowa go tylko do następnego skanu.' }] },
    { plik: 'kupki', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Dlaczego skanery się nie zgadzają?',
      alt: 'Obraz front.',
      rows: [{ name: 'oba', desc: 'najpewniejsze', tag: '74', tone: 'ok' }, { name: 'tylko Grype', desc: 'sprawdź, jak trafił', tag: '131', tone: 'host' }, { name: 'tylko Trivy', desc: 'tu nic', tag: '0', tone: 'net' }],
      note: 'Każda kupka dostaje własną decyzję.' }] },
    { plik: 'pewnosc', pytania: [7, 8, 9, 68, 74, 97], svg: ['warstwy', {
      title: 'Jak pewne jest trafienie?',
      alt: 'Od góry do dołu.',
      rows: [{ name: 'dane dystrybucji', desc: 'zna swoje łatki', tag: 'pewne', tone: 'ok' }, { name: 'oba skanery', desc: 'ta sama odpowiedź', tag: 'dość pewne', tone: 'net' }, { name: 'samo CPE', desc: 'nazwa i numer, 231 par', tag: 'sprawdź', tone: 'no' }],
      note: 'Trzecie nie powinno zatrzymywać builda.' }] },
    { plik: 'python', pytania: [10, 11, 12, 67, 87, 88], svg: ['przeplyw', {
      title: 'Kto widzi Pythona?',
      alt: '/usr/local/bin/python3.10.',
      steps: [{ code: 'obraz', lines: ['skompilowany', 'ręcznie'], tone: 'net' }, { code: 'Trivy', lines: ['pyta spis', 'Debiana'], tone: 'no' }, { code: 'Grype', lines: ['ogląda', 'sam plik'], tone: 'ok' }, { code: 'sprawdź', lines: ['3.10.12', '< 3.10.18'], tone: 'host' }],
      note: 'Jeden skaner przeciw drugiemu też może mieć rację.' }] },
    { plik: 'zrodlo', pytania: [13, 14, 15, 69, 82, 91], svg: ['warstwy', {
      title: 'Ile jest napraw?',
      alt: 'Jedno źródło, kilka paczek.',
      rows: [{ name: 'po paczkach', desc: 'libssl3, libcrypto3, openssl', tag: '115', tone: 'no' }, { name: 'po źródle', desc: 'jeden openssl', tag: '67', tone: 'ok' }],
      note: '(115 - 67) / 115 = 42% mniej zadań.' }] },
    { plik: 'alias', pytania: [16, 17, 18, 73], svg: ['warstwy', {
      title: 'Ile imion ma jedna poprawka?',
      alt: 'Aliasy.',
      rows: [{ name: 'CVE', desc: 'wspólne dla wszystkich', tag: 'numer błędu', tone: 'ok' }, { name: 'DLA', desc: 'Debian LTS', tag: 'ogłoszenie', tone: 'net' }, { name: 'GHSA', desc: 'GitHub', tag: 'ogłoszenie', tone: 'net' }, { name: 'ALAS', desc: 'Amazon Linux', tag: 'ogłoszenie', tone: 'net' }],
      note: 'Jeden wpis, a przy nim wszystkie imiona.' }] },
    { plik: 'minizip', pytania: [19, 20, 21, 93, 94], svg: ['warstwy', {
      title: 'Gdzie siedzi błąd?',
      alt: 'CVE-2023-45853.',
      rows: [{ name: 'zlib, źródło', desc: 'stąd powstają obie paczki', tag: 'wspólne', tone: 'host' }, { name: 'zlib1g', desc: 'sama biblioteka', tag: 'zdrowa', tone: 'ok' }, { name: 'libminizip1', desc: 'tu jest błąd', tag: 'nie ma jej tu', tone: 'no' }],
      note: 'W VEX zapisz component_not_present.' }] },
    { plik: 'rzadkie', pytania: [22, 23, 24, 77, 90], svg: ['przeplyw', {
      title: 'Kiedy zrobić zdjęcie pamięci?',
      alt: '„Niezaładowany”.',
      steps: [{ code: 'start', lines: ['widać', 'część'], tone: 'host' }, { code: 'testy', lines: ['używasz', 'funkcji'], tone: 'net' }, { code: 'pomiar', lines: ['widać', 'więcej'], tone: 'ok' }, { code: 'raz w roku', lines: ['i tak', 'umknie'], tone: 'no' }],
      note: 'Dlatego niżej na liście, ale nie poza nią.' }] },
    { plik: 'waga', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'HIGH czy MEDIUM?',
      alt: '698 par z różną oceną.',
      rows: [{ name: 'NVD', desc: 'ocenia sam błąd', tag: 'HIGH', tone: 'no' }, { name: 'Debian', desc: 'ocenia błąd w swoim pakiecie', tag: 'MEDIUM', tone: 'host' }, { name: 'Ty', desc: 'najpierw wyższa, potem swój przypadek', tag: 'decyzja', tone: 'ok' }],
      note: 'Reguła ma być jedna dla wszystkich.' }] },
    { plik: 'obraz', pytania: [28, 29, 30, 75, 95, 96, 100], svg: ['przeplyw', {
      title: 'Naprawiono, a skaner dalej zgłasza',
      alt: 'Droga poprawki.',
      steps: [{ code: 'repozytorium', lines: ['poprawka', 'jest'], tone: 'ok' }, { code: 'obraz', lines: ['zbuduj', 'od nowa'], tone: 'host' }, { code: 'produkcja', lines: ['wdróż,', 'sprawdź skrót'], tone: 'host' }, { code: 'skan', lines: ['milczy', 'i strona działa'], tone: 'ok' }],
      note: 'Każdy pominięty krok zostawia starą wersję.' }] },
    { plik: 'wlasciciel', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Czyje to jest?',
      alt: '„To nie nasze”.',
      rows: [{ name: 'bez etykiety', desc: 'zgłoszenie krąży', tag: 'tygodnie', tone: 'no' }, { name: 'z etykietą', desc: 'trafia od razu do zespołu', tag: 'dzień', tone: 'ok' }],
      note: 'Wpisz właściciela w metadane obrazu.' }] },
    { plik: 'runtime', pytania: [34, 35, 36, 70, 71, 89], svg: ['warstwy', {
      title: 'Na dysku czy w pamięci?',
      alt: 'Obraz front.',
      rows: [{ name: 'skan obrazu', desc: '23 pakiety z CVE', tag: 'co masz', tone: 'host' }, { name: '/proc/*/maps', desc: '7 z nich załadowanych', tag: 'od czego zacząć', tone: 'ok' }],
      note: 'Trzymaj obie listy. Druga jest tylko krótsza.' }] },
    { plik: 'vex', pytania: [37, 38, 39, 72, 99], svg: ['warstwy', {
      title: 'Gdzie zapisać decyzję?',
      alt: 'Skaner pyta codziennie.',
      rows: [{ name: 'w głowie', desc: 'odejdzie z człowiekiem', tag: 'pyta dalej', tone: 'no' }, { name: 'na wiki', desc: 'skaner jej nie czyta', tag: 'pyta dalej', tone: 'no' }, { name: 'VEX w repozytorium', desc: 'powód i data przeglądu', tag: 'przestaje', tone: 'ok' }],
      note: '„Nie dotyczy, bo…”: najważniejsze jest „bo”.' }] },
    { plik: 'glibc', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czy ten błąd tu zadziała?',
      alt: 'CVE-2023-4911.',
      rows: [{ name: 'trzeba być w środku', desc: 'błąd lokalny', tag: 'warunek 1', tone: 'host' }, { name: 'trzeba programu SUID', desc: 'find / -perm -4000', tag: 'warunek 2', tone: 'host' }, { name: 'tu nie ma SUID', desc: 'zejdzie przy przebudowie', tag: 'niżej', tone: 'ok' }],
      note: 'Jeden program SUID zmienia całą rozmowę.' }] },
    { plik: 'zero', pytania: [43, 44, 45, 76], svg: ['warstwy', {
      title: 'Co znaczy zero?',
      alt: 'Dwa raporty.',
      rows: [{ name: 'zna system', desc: 'porównał i nic nie znalazł', tag: 'dobrze', tone: 'ok' }, { name: 'nie zna systemu', desc: 'nie miał z czym porównać', tag: 'nic nie wiemy', tone: 'no' }],
      note: 'Ostrzeżenie jest w logu, a nie w tabelce.' }] },
    { plik: 'rusztowanie', pytania: [46, 47, 48, 98], svg: ['przeplyw', {
      title: 'Po co pip na produkcji?',
      alt: 'Dwa etapy budowania.',
      steps: [{ code: 'etap 1', lines: ['pip, gcc,', 'nagłówki'], tone: 'host' }, { code: 'wynik', lines: ['gotowa', 'aplikacja'], tone: 'net' }, { code: 'etap 2', lines: ['sam', 'wynik'], tone: 'ok' }, { code: 'raport', lines: ['bez uwag', 'o pip'], tone: 'ok' }],
      note: 'Po budowie rusztowanie się zdejmuje.' }] },
    { plik: 'drzwi', pytania: [49, 50, 51, 86], svg: ['warstwy', {
      title: 'Ten sam zamek, dwoje drzwi',
      alt: 'Jedno CVE.',
      rows: [{ name: 'front', desc: 'drzwi od ulicy', tag: 'najpierw', tone: 'no' }, { name: 'panel', desc: 'najpierw VPN', tag: 'w terminie', tone: 'host' }],
      note: 'W 22/08 dojdzie pytanie, czy ktoś to już atakuje.' }] },
    { plik: 'baza', pytania: [52, 53, 54, 78, 92], svg: ['warstwy', {
      title: '300 zgłoszeń, jeden fundament',
      alt: 'Dwa obrazy.',
      rows: [{ name: 'po wpisach', desc: '300 kart w Jira', tag: '300', tone: 'no' }, { name: 'po obrazie bazowym', desc: 'popraw bazę, przebuduj oba', tag: '1', tone: 'ok' }],
      note: 'W labie trzy obrazy to trzy przebudowy.' }] },
    { plik: 'artefakt', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Przepis czy danie?',
      alt: 'Biblioteka testowa.',
      rows: [{ name: 'pom.xml', desc: 'jest, ze scope test', tag: 'przepis', tone: 'host' }, { name: 'JAR', desc: 'nie ma jej', tag: 'danie', tone: 'ok' }],
      note: 'Skanuj to, co wdrażasz.' }] },
    { plik: 'tydzien', pytania: [58, 59, 60, 79, 80], svg: ['warstwy', {
      title: 'Ile zmieści się w tygodniu?',
      alt: 'Lista na 80 pozycji.',
      rows: [{ name: '80 pozycji', desc: 'każdy wybierze najłatwiejsze', tag: 'życzenie', tone: 'no' }, { name: '10 napraw', desc: 'z powodem i właścicielem', tag: 'plan', tone: 'ok' }, { name: 'reszta', desc: 'z datą, nie skreślona', tag: 'kolejka', tone: 'host' }],
      note: 'Najpierw sprawdź: czy jest, jaka wersja, czy używane.' }] },
  ],
  '08': [
    { plik: 'trzy', pytania: [1, 2, 3, 63, 64, 65], svg: ['warstwy', {
      title: 'Trzy pytania o jeden błąd',
      alt: 'CVSS, EPSS, KEV.',
      rows: [{ name: 'CVSS', desc: 'jak bardzo zaboli', tag: 'siła burzy', tone: 'host' }, { name: 'EPSS', desc: 'czy przyjdzie w 30 dni', tag: 'prognoza', tone: 'net' }, { name: 'KEV', desc: 'już zrywa dachy obok', tag: 'trwa', tone: 'no' }],
      note: 'Zaczynaj od trwającej, a nie od najsilniejszej możliwej.' }] },
    { plik: 'puste', pytania: [4, 5, 6, 70, 71, 83, 84], svg: ['warstwy', {
      title: 'Co zrobić z pustym polem?',
      alt: 'Text4Shell, EPSS 0,9993.',
      rows: [{ name: 'puste jak zero', desc: 'polityka z labu', tag: 'P4', tone: 'no' }, { name: 'puste jak 10', desc: 'do oceny przez człowieka', tag: 'P3', tone: 'host' }, { name: 'EPSS od 0,5 w górę', desc: 'druga poprawka', tag: 'P2', tone: 'ok' }],
      note: 'Puste znaczy „nie wiem”, a nie „mało”.' }] },
    { plik: 'log', pytania: [7, 8, 9, 85, 86, 88, 91], svg: ['przeplyw', {
      title: 'Jak atak dociera do środka?',
      alt: 'Log4Shell, moduł raporty.',
      steps: [{ code: 'internet', lines: ['nazwa', 'w zamówieniu'], tone: 'no' }, { code: 'sklep', lines: ['przyjmuje', 'zamówienie'], tone: 'host' }, { code: 'raporty', lines: ['zapisuje', 'do logu'], tone: 'host' }, { code: 'Log4j', lines: ['wykonuje', 'tekst'], tone: 'no' }],
      note: 'Porty są zamknięte, a tekst i tak dojechał.' }] },
    { plik: 'spadek', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'EPSS spadł. Czy zamknąć?',
      alt: 'Prognoza i dach.',
      rows: [{ name: 'EPSS niższy', desc: 'lepsza pogoda, dach ten sam', tag: 'zostaw', tone: 'no' }, { name: 'nowa wersja', desc: 'dach naprawiony', tag: 'zamknij', tone: 'ok' }, { name: 'VEX z dowodem', desc: 'to nie nasz dach', tag: 'zamknij', tone: 'ok' }],
      note: 'Jutro prognoza może znów pójść w górę.' }] },
    { plik: 'data', pytania: [13, 14, 15, 75, 99], svg: ['warstwy', {
      title: 'Co zapisać przy decyzji?',
      alt: 'EPSS zmienia się codziennie.',
      rows: [{ name: 'samo „P2”', desc: 'za miesiąc nikt nie wie czemu', tag: 'za mało', tone: 'no' }, { name: 'P2, EPSS i KEV z datą', desc: 'da się policzyć od nowa', tag: 'dobrze', tone: 'ok' }],
      note: 'Jak zdjęcie z datą w rogu.' }] },
    { plik: 'skale', pytania: [16, 17, 18, 25, 26, 27, 80], svg: ['warstwy', {
      title: '8,7 i 9,8. Co jest gorsze?',
      alt: 'Najpierw sprawdź dwie rzeczy.',
      rows: [{ name: 'ta sama wersja?', desc: '3.1 i 4.0 to różne linijki', tag: 'nie porównuj', tone: 'no' }, { name: 'to samo źródło?', desc: 'producent, potem NVD', tag: 'zapisz, kto', tone: 'host' }, { name: 'oba „tak”', desc: 'jedna linijka, jedna ręka', tag: 'porównuj', tone: 'ok' }],
      note: 'Wersja stoi na początku wektora.' }] },
    { plik: 'korytarz', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Zepsute drzwi w zamkniętym korytarzu',
      alt: 'Router w KEV.',
      rows: [{ name: 'od ulicy', desc: 'wejdzie każdy', tag: 'P1, 72 h', tone: 'no' }, { name: 'sieć zarządzania', desc: 'tylko administrator', tag: 'P2, 7 dni', tone: 'host' }],
      note: 'Najpierw sprawdź, czy korytarz naprawdę jest zamknięty.' }] },
    { plik: 'spis', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Czy my to w ogóle mamy?',
      alt: 'Stara licencja.',
      rows: [{ name: 'spis', desc: 'jest', tag: 'nieaktualny', tone: 'no' }, { name: 'maszyny', desc: 'nie ma', tag: 'sprawdzone', tone: 'ok' }, { name: 'ruch w sieci', desc: 'nie ma', tag: 'sprawdzone', tone: 'ok' }],
      note: 'Popraw spis, inaczej alarm wróci.' }] },
    { plik: 'bte', pytania: [28, 29, 30, 73, 87, 67], svg: ['warstwy', {
      title: 'Od 8,7 do 4,8',
      alt: 'xz na panelu.',
      rows: [{ name: 'B', desc: 'sam błąd', tag: '8,7', tone: 'no' }, { name: 'BT', desc: 'jest pokaz, nie ma ataków', tag: '7,7', tone: 'host' }, { name: 'BTE', desc: '„tylko z sąsiedniej sieci”', tag: '4,8', tone: 'net' }],
      note: 'Ostatni krok jest prawdziwy tylko, gdy sieć jest taka naprawdę.' }] },
    { plik: 'ransom', pytania: [31, 32, 33, 77], svg: ['przeplyw', {
      title: 'Łatka nie wyprosi gościa',
      alt: 'Brama VPN i ransomware.',
      steps: [{ code: 'KEV', lines: ['flaga', 'ransomware'], tone: 'no' }, { code: 'teraz', lines: ['P1', '72 h'], tone: 'host' }, { code: 'łatka', lines: ['drzwi', 'zamknięte'], tone: 'net' }, { code: 'ślady', lines: ['czy ktoś', 'już wszedł?'], tone: 'ok' }],
      note: 'Ostatni krok najczęściej się pomija.' }] },
    { plik: 'codziennie', pytania: [34, 35, 36, 93, 94], svg: ['przeplyw', {
      title: 'Kto sprawdza KEV?',
      alt: 'Program, codziennie.',
      steps: [{ code: 'pobierz', lines: ['KEV', 'i EPSS'], tone: 'net' }, { code: 'porównaj', lines: ['ze spisem', 'zasobów'], tone: 'host' }, { code: 'zgłoś', lines: ['CVE + zasób', 'i właściciel'], tone: 'ok' }, { code: 'błąd?', lines: ['nic nie', 'zmieniaj, alarm'], tone: 'no' }],
      note: 'Pusta lista po błędzie wygląda jak dobra wiadomość.' }] },
    { plik: 'wczoraj', pytania: [37, 38, 39, 72], svg: ['warstwy', {
      title: 'Prognoza jeszcze nie wie',
      alt: 'PoC opublikowano wczoraj.',
      rows: [{ name: 'none', desc: 'nikt nie pokazał ataku', tag: 'spokojnie', tone: 'ok' }, { name: 'poc', desc: 'ktoś pokazał, jak to zrobić', tag: 'podnieś ręcznie', tone: 'host' }, { name: 'active', desc: 'ktoś już atakuje', tag: 'działaj', tone: 'no' }],
      note: 'EPSS 0,03 policzono, zanim to się stało.' }] },
    { plik: 'srednia', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dlaczego średnia kłamie?',
      alt: 'Raport o CVSS.',
      rows: [{ name: 'średni CVSS', desc: 'sto drobiazgów ją obniży', tag: 'ładny', tone: 'no' }, { name: 'KEV w terminie', desc: 'brama VPN: nie', tag: 'prawdziwy', tone: 'ok' }, { name: 'SLA dla P1 do P4', desc: 'każdy osobno', tag: 'prawdziwy', tone: 'ok' }],
      note: 'Dobre P4 nie może przykryć słabego P1.' }] },
    { plik: 'wyjatek', pytania: [43, 44, 45, 98], svg: ['warstwy', {
      title: 'Łatki nie ma. Co teraz?',
      alt: 'Wyjątek dla P1.',
      rows: [{ name: 'zasłoń', desc: 'odetnij albo WAF', tag: 'dziś', tone: 'ok' }, { name: 'wyznacz', desc: 'osoba i termin', tag: 'dziś', tone: 'ok' }, { name: 'wracaj', desc: 'czy łatka już wyszła', tag: 'co tydzień', tone: 'net' }, { name: 'zostaw', desc: 'wyjątek bez daty', tag: 'nigdy', tone: 'no' }],
      note: 'Łatka może wyjść w środę.' }] },
    { plik: 'dom', pytania: [46, 47, 48, 55, 56, 57, 78], svg: ['warstwy', {
      title: 'Jeden błąd, dwa domy',
      alt: 'To samo CVE.',
      rows: [{ name: 'sklep', desc: 'przy ulicy, ważny', tag: 'P1', tone: 'no' }, { name: 'test w piwnicy', desc: 'za płotem, mało ważny', tag: 'P2', tone: 'host' }],
      note: 'Skaner zna błąd. Dom zna tylko spis zasobów.' }] },
    { plik: 'lokalny', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto może użyć błędu lokalnego?',
      alt: 'glibc w KEV.',
      rows: [{ name: 'obcy z internetu', desc: 'sam nie może', tag: 'nie', tone: 'ok' }, { name: 'ktoś z kontem', desc: 'jest już w środku', tag: 'tak', tone: 'no' }, { name: 'dziurawa aplikacja', desc: 'daje to samo, co konto', tag: 'tak', tone: 'no' }],
      note: 'Dlatego P2 w terminie, a nie nigdy.' }] },
    { plik: 'regula', pytania: [52, 53, 54, 81], svg: ['warstwy', {
      title: 'Reguła z dziurą',
      alt: 'EPSS 0,99 w środku firmy.',
      rows: [{ name: 'EPSS i internet', desc: 'regreSSHion: 0,9951, bastion', tag: 'P2', tone: 'ok' }, { name: 'EPSS, a w środku', desc: 'reguła tego nie widzi', tag: 'P3 lub P4', tone: 'no' }, { name: 'od 0,5 zawsze', desc: 'po poprawce', tag: 'P2', tone: 'ok' }],
      note: 'Wypisz wysokie EPSS z niskim priorytetem.' }] },
    { plik: 'zarzad', pytania: [58, 59, 60], svg: ['warstwy', {
      title: '„Czy jesteśmy bezpieczni?”',
      alt: 'Trzy odpowiedzi.',
      rows: [{ name: '400 wierszy', desc: 'nikt nie przeczyta', tag: 'źle', tone: 'no' }, { name: '„tak”', desc: 'nie da się dotrzymać', tag: 'źle', tone: 'no' }, { name: '3 otwarte, było 8', desc: 'liczba i kierunek', tag: 'dobrze', tone: 'ok' }],
      note: 'Licz tylko to, co ktoś już atakuje.' }] },
    { plik: 'najgorszy', pytania: [66, 68, 69, 89, 90], svg: ['warstwy', {
      title: 'CVSS 4.0 zaczyna od najgorszego',
      alt: 'glibc, litera E.',
      rows: [{ name: 'X, nie wiadomo', desc: 'jak atak', tag: '8,5', tone: 'no' }, { name: 'A, atakują', desc: 'jest w KEV', tag: '8,5', tone: 'no' }, { name: 'U, nikt nic nie wie', desc: 'exploita nie widać', tag: '5,9', tone: 'ok' }],
      note: 'Wiedza może wynik tylko obniżyć.' }] },
    { plik: 'dziesiatki', pytania: [61, 62, 82], svg: ['warstwy', {
      title: 'Dwie listy najważniejszych',
      alt: '25 błędów, 12 w KEV.',
      rows: [{ name: 'wspólne', desc: 'na obu listach', tag: '7', tone: 'net' }, { name: 'tylko polityka', desc: 'wszystkie trzy w KEV', tag: '3', tone: 'ok' }, { name: 'tylko CVSS', desc: 'jeden z trzech w KEV', tag: '3', tone: 'host' }],
      note: 'Sam CVSS przegapił bramę VPN.' }] },
    { plik: 'percentyl', pytania: [74], svg: ['warstwy', {
      title: 'Czym jest percentyl 0,99?',
      alt: 'EPSS.',
      rows: [{ name: 'percentyl 0,99', desc: 'wyżej niż 99 na 100 innych', tag: 'miejsce', tone: 'net' }, { name: 'EPSS 0,99', desc: '99% szans na próbę ataku', tag: 'szansa', tone: 'no' }],
      note: 'Pierwszy to kolejka, a drugi prognoza.' }] },
    { plik: 'ssvc', pytania: [95, 96], svg: ['przeplyw', {
      title: 'Drzewo zamiast liczby',
      alt: 'SSVC w uproszczeniu.',
      steps: [{ code: 'atakują?', lines: ['to pytanie', 'jest pierwsze'], tone: 'no' }, { code: 'samo?', lines: ['da się', 'zautomatyzować'], tone: 'host' }, { code: 'ważne?', lines: ['krytyczny', 'zasób'], tone: 'host' }, { code: 'Act', lines: ['działaj', 'teraz'], tone: 'ok' }],
      note: 'Same „nie” prowadzą do Track, czyli obserwuj.' }] },
    { plik: 'moce', pytania: [97, 100], svg: ['warstwy', {
      title: 'Czy zdążymy?',
      alt: 'P1 i P2 razem.',
      rows: [{ name: 'do zrobienia', desc: '6 + 9', tag: '15', tone: 'no' }, { name: 'na tydzień', desc: 'tyle potrafi zespół', tag: '5', tone: 'host' }, { name: 'wychodzi', desc: '15 / 5', tag: '3 tygodnie', tone: 'no' }],
      note: 'A termin P1 mówi 72 godziny.' }] },
    { plik: 'bod', pytania: [76], svg: ['warstwy', {
      title: 'Która dyrektywa obowiązuje?',
      alt: 'CISA, agencje USA.',
      rows: [{ name: 'BOD 22-01', desc: 'jeden termin dla całego KEV', tag: 'do VI 2026', tone: 'host' }, { name: 'BOD 26-04', desc: 'termin zależy od ryzyka', tag: 'obecnie', tone: 'ok' }],
      note: 'KEV został, ale jest jednym z czterech pytań.' }] },
  ],
  '09': [
    { plik: 'cname', pytania: [1, 2, 3, 64, 83], svg: ['przeplyw', {
      title: 'Jak obcy trafia na Twoją domenę?',
      alt: 'Wiszący CNAME.',
      steps: [{ code: 'klient', lines: ['otwiera', 'cdn.sklep.test'], tone: 'net' }, { code: 'DNS', lines: ['alias', 'do sklep-assets'], tone: 'host' }, { code: 'zasobnik', lines: ['Wasz', 'usunięto'], tone: 'no' }, { code: 'obcy', lines: ['założył taki', 'sam'], tone: 'no' }],
      note: 'Zdejmij alias, a obcy nie dostanie gości.' }] },
    { plik: 'ciastko', pytania: [84], svg: ['warstwy', {
      title: 'Komu przeglądarka wyśle ciasteczko?',
      alt: 'cdn przejął ktoś obcy.',
      rows: [{ name: 'Domain=.sklep.test', desc: 'www, api, a także cdn', tag: 'obcy dostanie', tone: 'no' }, { name: 'bez Domain', desc: 'tylko host, który je ustawił', tag: 'nie dostanie', tone: 'ok' }],
      note: 'Zakres całej domeny obejmuje też przejęte.' }] },
    { plik: 'jenkins', pytania: [4, 5, 6, 79], svg: ['warstwy', {
      title: 'Co ma Jenkins przy ulicy?',
      alt: 'jenkins-ops.sklep.test.',
      rows: [{ name: 'hasła do wdrożeń', desc: 'wejdzie na serwery', tag: 'ma', tone: 'no' }, { name: 'dostęp do kodu', desc: 'przeczyta i zmieni', tag: 'ma', tone: 'no' }, { name: 'wpis w CMDB', desc: 'nikt go nie pilnuje', tag: 'nie ma', tone: 'no' }, { name: 'po zmianie', desc: 'VPN i właściciel', tag: 'schowany', tone: 'ok' }],
      note: 'Przedstawia się sam: tytułem i nagłówkiem.' }] },
    { plik: 'staging', pytania: [7, 8, 9], svg: ['warstwy', {
      title: '„To tylko test”',
      alt: 'Staging przy ulicy.',
      rows: [{ name: 'dostęp', desc: 'z internetu, bez logowania', tag: 'zamknij', tone: 'no' }, { name: 'dane', desc: 'prawdziwi klienci', tag: 'zmyśl nowe', tone: 'no' }, { name: 'debug', desc: 'pokazuje wnętrze', tag: 'wyłącz', tone: 'no' }],
      note: 'Wszystkie trzy, bo każda osobno to za mało.' }] },
    { plik: 'certyfikat', pytania: [10, 11, 12, 74, 88], svg: ['przeplyw', {
      title: 'Co robi wygasły certyfikat?',
      alt: 'Brama VPN.',
      steps: [{ code: '20 X 2026', lines: ['certyfikat', 'wygasł'], tone: 'host' }, { code: 'ludzie', lines: ['klikają', '„dalej”'], tone: 'no' }, { code: 'nawyk', lines: ['po tygodniu', 'nikt nie czyta'], tone: 'no' }, { code: 'oszust', lines: ['też ma', 'ostrzeżenie'], tone: 'no' }],
      note: 'Odnawiaj automatycznie, z alarmem 30 dni wcześniej.' }] },
    { plik: 'adres', pytania: [13, 14, 15, 22, 23, 24, 80], svg: ['warstwy', {
      title: 'Kto dziś mieszka pod tym adresem?',
      alt: 'Wiszący rekord A.',
      rows: [{ name: 'wczoraj', desc: 'nasz serwer poczty', tag: 'my', tone: 'ok' }, { name: 'dziś', desc: 'adres oddany, nikt', tag: 'cisza', tone: 'host' }, { name: 'jutro', desc: 'dostawca da go innym', tag: 'obcy', tone: 'no' }],
      note: 'Zanim zeskanujesz, sprawdź, czy to jeszcze Wasze.' }] },
    { plik: 'nieznane', pytania: [16, 17, 18, 68, 89], svg: ['warstwy', {
      title: 'Ktoś wystawił certyfikat na nas',
      alt: 'Alarm z CT.',
      rows: [{ name: 'kto, co, kiedy', desc: 'przeczytaj wpis', tag: '1', tone: 'net' }, { name: 'czy to my?', desc: 'zapytaj zespoły', tag: '2', tone: 'host' }, { name: 'unieważnij', desc: 'jeśli nikt się nie przyzna', tag: '3', tone: 'no' }, { name: 'CAA', desc: 'kto może następnym razem', tag: '4', tone: 'ok' }],
      note: 'CAA działa tylko na przyszłość.' }] },
    { plik: 'zrodla', pytania: [19, 20, 21, 61, 62, 63, 81, 82], svg: ['warstwy', {
      title: 'Dwie metody, osiem nazw',
      alt: 'Nazwy z rekordem DNS.',
      rows: [{ name: 'tylko CT', desc: 'jenkins-ops, stage-api', tag: '2', tone: 'net' }, { name: 'obie', desc: 'www, api, vpn, cdn, główna', tag: '5', tone: 'ok' }, { name: 'tylko słownik', desc: 'mail, bo bez certyfikatu', tag: '1', tone: 'host' }],
      note: 'Jedna metoda zawsze coś przegapi.' }] },
    { plik: 'ksiega', pytania: [25, 26, 27, 66, 67, 97, 98], svg: ['warstwy', {
      title: 'Co trafia do publicznej księgi?',
      alt: 'Certificate Transparency.',
      rows: [{ name: 'pr-123-funkcja.dev', desc: 'cała nazwa', tag: 'na zawsze', tone: 'no' }, { name: '*.dev', desc: 'sama gwiazdka', tag: 'bez nazw', tone: 'ok' }, { name: 'prywatne CA', desc: 'nic', tag: 'poza księgą', tone: 'ok' }],
      note: 'Można dopisać, nie da się wymazać.' }] },
    { plik: 'shadow', pytania: [28, 29, 30, 77, 90], svg: ['warstwy', {
      title: 'Skąd wiadomo o cichej usłudze?',
      alt: 'Shadow IT.',
      rows: [{ name: 'poczta', desc: '„witamy w usłudze”', tag: 'ślad', tone: 'net' }, { name: 'proxy, CASB', desc: 'kto tam zagląda', tag: 'ślad', tone: 'net' }, { name: 'CT', desc: 'certyfikat na nieznaną nazwę', tag: 'ślad', tone: 'net' }, { name: 'potem', desc: 'spis, SSO, właściciel', tag: 'wciągnij', tone: 'ok' }],
      note: 'Sam zakaz nauczy lepiej się chować.' }] },
    { plik: 'axfr', pytania: [31, 32, 33, 73], svg: ['warstwy', {
      title: 'Kto dostaje całą książkę?',
      alt: 'Transfer strefy.',
      rows: [{ name: 'serwer zastępczy', desc: 'z podpisem TSIG', tag: 'dostaje', tone: 'ok' }, { name: 'obcy z internetu', desc: 'Transfer failed', tag: 'odmowa', tone: 'ok' }, { name: 'obcy, zła konfiguracja', desc: 'wszystkie nazwy naraz', tag: 'dostaje', tone: 'no' }],
      note: 'Sprawdzaj z zewnątrz, a nie z biura.' }] },
    { plik: 'ciagle', pytania: [34, 35, 36, 99, 100], svg: ['przeplyw', {
      title: 'Dlaczego raz w roku to za mało?',
      alt: 'stage-api.',
      steps: [{ code: 'luty', lines: ['roczny', 'przegląd'], tone: 'ok' }, { code: 'marzec', lines: ['powstaje', 'stage-api'], tone: 'no' }, { code: 'rok', lines: ['nikt', 'nie patrzy'], tone: 'no' }, { code: 'co dobę', lines: ['nowa nazwa?', 'alarm'], tone: 'ok' }],
      note: 'Podrzuć coś celowo i zobacz, czy znajdzie.' }] },
    { plik: 'wycofanie', pytania: [37, 38, 39, 75, 91, 92], svg: ['przeplyw', {
      title: 'W jakiej kolejności wycofać?',
      alt: 'Najpierw drogowskaz.',
      steps: [{ code: '1. DNS', lines: ['usuń', 'rekord'], tone: 'ok' }, { code: '2. czekaj', lines: ['co najmniej', 'TTL'], tone: 'host' }, { code: '3. dig', lines: ['ma', 'milczeć'], tone: 'net' }, { code: '4. zasób', lines: ['teraz', 'usuń'], tone: 'ok' }],
      note: 'Odwrotnie zostaje drogowskaz do pustej działki.' }] },
    { plik: 'swagger', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czy Swagger to dziura?',
      alt: 'Produkcja.',
      rows: [{ name: 'sam Swagger', desc: 'mapa wszystkich wejść', tag: 'ułatwia', tone: 'host' }, { name: 'nic nie ustawiono', desc: 'działa domyślnie', tag: 'widoczny', tone: 'no' }, { name: 'api-docs wyłączone', desc: 'w profilu prod', tag: 'schowany', tone: 'ok' }],
      note: 'Dziwny adres zatrzyma tylko uprzejmych.' }] },
    { plik: 'zasobnik', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kto może otworzyć szafę?',
      alt: 'Zasobnik w chmurze.',
      rows: [{ name: 'publiczny', desc: 'każdy, razem ze spisem', tag: 'cała szafa', tone: 'no' }, { name: 'przez CDN', desc: 'link z podpisem, na chwilę', tag: 'jeden plik', tone: 'ok' }],
      note: 'Blokada publicznego dostępu chroni też przed pomyłką.' }] },
    { plik: 'bzdura', pytania: [46, 47, 48, 49, 50, 51, 72], svg: ['warstwy', {
      title: 'Zapytaj o bzdurę',
      alt: 'qx7zk.dev.sklep.test',
      rows: [{ name: 'NXDOMAIN', desc: 'inne odpowiedzi są prawdziwe', tag: 'ufaj', tone: 'ok' }, { name: 'jakiś adres', desc: 'tu wszystko „istnieje”', tag: 'nie ufaj', tone: 'no' }],
      note: 'Gwiazdka w certyfikacie to nie gwiazdka w DNS.' }] },
    { plik: 'port', pytania: [52, 53, 54, 93], svg: ['warstwy', {
      title: 'Dwoje drzwi do Jenkinsa',
      alt: '443 i 8080.',
      rows: [{ name: '443', desc: 'hasło w kopercie', tag: 'TLS', tone: 'ok' }, { name: '8080', desc: 'hasło jawnie', tag: 'bez TLS', tone: 'no' }],
      note: 'Zostaw jedne drzwi.' }] },
    { plik: 'wlasciciel', pytania: [55, 56, 57, 86], svg: ['warstwy', {
      title: 'Czyje to jest?',
      alt: 'Nikt się nie przyznaje.',
      rows: [{ name: 'kod', desc: 'kto pisał', tag: 'repozytorium', tone: 'net' }, { name: 'rachunek', desc: 'kto płaci', tag: 'chmura', tone: 'net' }, { name: 'wdrożenie', desc: 'kto uruchomił', tag: 'logi', tone: 'net' }, { name: 'dalej cisza', desc: 'podaj datę wyłączenia', tag: 'eskalacja', tone: 'host' }],
      note: 'Rzecz bez właściciela nie doczeka się łatki.' }] },
    { plik: 'ctem', pytania: [58, 59, 60, 69, 70, 95, 96], svg: ['przeplyw', {
      title: 'Pięć etapów CTEM',
      alt: 'W kółko, a nie raz w roku.',
      steps: [{ code: 'zakres', lines: ['co jest', 'nasze'], tone: 'net' }, { code: 'odkrywanie', lines: ['co widać', 'z ulicy'], tone: 'net' }, { code: 'kolejność, test', lines: ['co ważne', 'i czy się da'], tone: 'host' }, { code: 'mobilizacja', lines: ['właściciel', 'naprawia'], tone: 'ok' }],
      note: 'Bez ostatniego zostaje tylko ładny raport.' }] },
    { plik: 'terminy', pytania: [65, 87], svg: ['warstwy', {
      title: 'Co naprawić najpierw?',
      alt: '11 ustaleń.',
      rows: [{ name: '24 godziny', desc: 'alias, Jenkins, staging', tag: '5 wysokich', tone: 'no' }, { name: '7 dni', desc: 'VPN, mail, wpisy w spisie', tag: '4 średnie', tone: 'host' }, { name: '30 dni', desc: 'gwiazdka, old-shop', tag: '2 informacje', tone: 'net' }],
      note: 'Pierwszą grupę obcy może wykorzystać już dziś.' }] },
    { plik: 'spis', pytania: [76, 85], svg: ['warstwy', {
      title: 'Spis i rzeczywistość',
      alt: 'CMDB z labu.',
      rows: [{ name: 'działa, brak w spisie', desc: 'jenkins-ops, stage-api', tag: '2', tone: 'no' }, { name: 'wycofane, a w DNS', desc: 'cdn, mail', tag: '2', tone: 'host' }, { name: 'zgadza się', desc: 'www, api, vpn, główna', tag: '4', tone: 'ok' }],
      note: 'Nie obronisz tego, o czym nie wiesz.' }] },
    { plik: 'pasywne', pytania: [71, 78], svg: ['warstwy', {
      title: 'Kto puka do drzwi?',
      alt: 'Sposoby szukania.',
      rows: [{ name: 'CT', desc: 'czyta publiczną księgę', tag: 'nie puka', tone: 'ok' }, { name: 'curl, openssl', desc: 'otwiera połączenie', tag: 'puka', tone: 'host' }, { name: 'nmap', desc: 'sprawdza wszystkie drzwi', tag: 'puka głośno', tone: 'no' }],
      note: 'Pukaj tylko do swoich, za zgodą.' }] },
    { plik: 'webhook', pytania: [94], svg: ['przeplyw', {
      title: 'Jak wpuścić sam webhook?',
      alt: 'Jenkins bez publicznego adresu.',
      steps: [{ code: 'GitHub', lines: ['wysyła', 'webhook'], tone: 'net' }, { code: 'proxy', lines: ['jedna ścieżka', 'i podpis'], tone: 'ok' }, { code: 'Jenkins', lines: ['w sieci', 'wewnętrznej'], tone: 'ok' }, { code: 'panel', lines: ['tylko', 'przez VPN'], tone: 'ok' }],
      note: 'Okienko na paczki zamiast otwartych drzwi.' }] },
  ],
  '10': [
    { plik: 'restart', pytania: [4, 5, 6, 61, 63, 76, 81], svg: ['przeplyw', {
      title: 'Kiedy naprawa się kończy?',
      alt: 'glibc na Debianie 12.',
      steps: [{ code: 'przed', lines: ['test 139,', 'podatny'], tone: 'no' }, { code: 'apt install', lines: ['nowy plik', 'na dysku'], tone: 'host' }, { code: 'usługa', lines: ['w pamięci', 'stara (deleted)'], tone: 'no' }, { code: 'restart', lines: ['w pamięci', 'nowa'], tone: 'ok' }],
      note: 'Karton w magazynie to jeszcze nie zamek w drzwiach.' }] },
    { plik: 'dowod', pytania: [1, 2, 3, 82, 99], svg: ['warstwy', {
      title: 'Co jest dowodem?',
      alt: 'Zamykanie zgłoszenia.',
      rows: [{ name: 'nowy numer pakietu', desc: 'stary kod może działać', tag: 'za mało', tone: 'no' }, { name: 'wpis w Jira', desc: 'opisuje, nie dowodzi', tag: 'za mało', tone: 'no' }, { name: 'test po restarcie', desc: 'maszyna, która działa', tag: 'dowód', tone: 'ok' }],
      note: 'Pytaj działającej maszyny, a nie dysku.' }] },
    { plik: 'log4shell', pytania: [7, 8, 9, 10, 11, 67, 68, 69, 85, 94], svg: ['warstwy', {
      title: 'Która osłona działa?',
      alt: 'Log4j 2.14.1 na JDK 25.',
      rows: [{ name: 'nic', desc: 'w komunikacie i w kontekście', tag: 'oba przechodzą', tone: 'no' }, { name: 'flaga NoLookups', desc: 'kontekst dalej przechodzi', tag: 'połowa', tone: 'host' }, { name: 'bez JndiLookup', desc: 'oba milczą, na chwilę', tag: 'działa', tone: 'net' }, { name: 'wersja 2.26.1', desc: 'oba milczą', tag: 'naprawa', tone: 'ok' }],
      note: 'Nowa Java nie zatrzymała połączenia.' }] },
    { plik: 'egress', pytania: [12, 70, 86], svg: ['przeplyw', {
      title: 'Gdzie jeszcze przerwać atak?',
      alt: 'Log4Shell.',
      steps: [{ code: 'tekst', lines: ['${jndi:…}', 'w logu'], tone: 'no' }, { code: 'Log4j', lines: ['chce dzwonić', 'LDAP, 0x30'], tone: 'host' }, { code: 'zapora', lines: ['serwer nie', 'dzwoni w świat'], tone: 'ok' }, { code: 'obcy', lines: ['nikt', 'nie zadzwonił'], tone: 'ok' }],
      note: 'Ta sama zapora pomoże przy następnym błędzie.' }] },
    { plik: 'okno', pytania: [13, 14, 15], svg: ['warstwy', {
      title: '72 godziny czy trzy tygodnie?',
      alt: 'KEV na zasobie w internecie.',
      rows: [{ name: 'zwykłe okno', desc: 'za 3 tygodnie', tag: 'za późno', tone: 'no' }, { name: 'tryb awaryjny', desc: 'zgoda i droga powrotu', tag: '72 h', tone: 'ok' }],
      note: 'Zapisz wcześniej, kto może się zgodzić.' }] },
    { plik: 'brak', pytania: [16, 17, 18, 80, 93], svg: ['warstwy', {
      title: 'Łatki nie ma. Co zapisać?',
      alt: 'Karta mitygacji.',
      rows: [{ name: 'kto', desc: 'jedna osoba, z nazwiska', tag: 'właściciel', tone: 'net' }, { name: 'do kiedy', desc: 'data, a nie „na razie”', tag: 'termin', tone: 'host' }, { name: 'czy działa', desc: 'sprawdź wszystkie drogi', tag: 'test', tone: 'ok' }],
      note: 'Bez testu to tylko nadzieja.' }] },
    { plik: 'kanarek', pytania: [19, 20, 21, 50, 51, 49], svg: ['przeplyw', {
      title: 'Kto sprawdza pierwszy?',
      alt: 'Fale wdrożenia.',
      steps: [{ code: 'IT', lines: ['my', 'pierwsi'], tone: 'host' }, { code: 'pilot', lines: ['mała', 'grupa'], tone: 'net' }, { code: 'patrz', lines: ['psuje się?', 'wróć w 15 min'], tone: 'no' }, { code: 'reszta', lines: ['w ciągu', '7 dni'], tone: 'ok' }],
      note: 'Bez patrzenia to tylko wolniejsze wdrożenie.' }] },
    { plik: 'srednia', pytania: [22, 23, 24, 71, 74, 87, 88, 97], svg: ['warstwy', {
      title: 'Co kryje jedna średnia?',
      alt: 'MTTR 17,9 dnia.',
      rows: [{ name: 'P1', desc: 'termin 3 dni', tag: '3,4', tone: 'no' }, { name: 'P2', desc: 'termin 7 dni', tag: '9,7', tone: 'no' }, { name: 'P3', desc: 'termin 30 dni', tag: '19,1', tone: 'ok' }, { name: 'P4', desc: 'termin 90 dni', tag: '32,1', tone: 'ok' }],
      note: 'P1 i P2 średnio się spóźniają, a wspólna liczba milczy.' }] },
    { plik: 'pod', pytania: [25, 26, 27, 77, 92], svg: ['przeplyw', {
      title: 'Dlaczego dziura wróciła?',
      alt: 'apt-get upgrade w podzie.',
      steps: [{ code: 'pod', lines: ['apt', 'upgrade'], tone: 'host' }, { code: 'restart', lines: ['pod', 'znika'], tone: 'no' }, { code: 'nowy pod', lines: ['z tego samego', 'obrazu'], tone: 'no' }, { code: 'zamiast tego', lines: ['zbuduj', 'nowy obraz'], tone: 'ok' }],
      note: 'Popraw formę, a nie jedno ciastko.' }] },
    { plik: 'uptime', pytania: [28, 29, 30, 75, 91], svg: ['warstwy', {
      title: '400 dni bez restartu',
      alt: 'Jądro.',
      rows: [{ name: 'na dysku', desc: 'nowe, zainstalowane', tag: 'czeka', tone: 'ok' }, { name: 'działa', desc: 'uname -r pokazuje stare', tag: '400 dni', tone: 'no' }, { name: 'reboot-required', desc: 'plik mówi: trzeba restartu', tag: 'jest', tone: 'host' }],
      note: 'Długi uptime to nie powód do dumy.' }] },
    { plik: 'plaster', pytania: [31, 32, 33, 43, 44, 45, 78], svg: ['warstwy', {
      title: 'Plaster na tydzień',
      alt: 'Reguła WAF, wycięta klasa.',
      rows: [{ name: 'pierwszy tydzień', desc: 'kupuje czas', tag: 'dobrze', tone: 'ok' }, { name: 'po roku', desc: 'nikt nie pamięta', tag: 'źle', tone: 'no' }, { name: 'koniec', desc: 'nowa wersja, plaster zdjęty', tag: 'naprawa', tone: 'ok' }],
      note: 'Data końca ma być na plastrze od początku.' }] },
    { plik: 'unattended', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dlaczego automat nic nie robi?',
      alt: 'unattended-upgrades.',
      rows: [{ name: 'źródła', desc: 'brak repozytorium -security', tag: 'winne', tone: 'no' }, { name: 'log', desc: '„nic do zrobienia”', tag: 'ślad', tone: 'host' }, { name: 'po poprawce', desc: 'codziennie i z raportem', tag: 'działa', tone: 'ok' }],
      note: 'Domyślnie w Debianie to źródło jest wpisane.' }] },
    { plik: 'p4', pytania: [37, 38, 39], svg: ['warstwy', {
      title: '100% z czego?',
      alt: 'P4 w kwartale.',
      rows: [{ name: 'zamknięte na czas', desc: 'tylko te się liczą', tag: '16', tone: 'ok' }, { name: 'otwarte', desc: 'jeszcze przed terminem', tag: '44', tone: 'host' }, { name: 'raport', desc: 'sam procent', tag: '100%', tone: 'no' }],
      note: 'Obok procentu podaj, ile leży i od kiedy.' }] },
    { plik: 'sla', pytania: [40, 41, 42, 72, 73, 89, 90], svg: ['warstwy', {
      title: '83,3% czy 72,7%?',
      alt: 'P3, 48 zamkniętych.',
      rows: [{ name: 'tylko zamknięte', desc: '40 z 48', tag: '83,3%', tone: 'no' }, { name: 'ze spóźnionymi', desc: '40 z 48 + 7', tag: '72,7%', tone: 'ok' }, { name: 'wyjątki', desc: 'stoją obok, nie w ułamku', tag: '6', tone: 'host' }],
      note: 'Pierwszy wzór nagradza za nierobienie.' }] },
    { plik: 'backport', pytania: [46, 47, 48, 62, 65, 66, 83, 84], svg: ['warstwy', {
      title: 'Jak czytać 2.36-9+deb12u5?',
      alt: 'Backport.',
      rows: [{ name: '2.36', desc: 'numer autorów programu', tag: 'bez zmian', tone: 'host' }, { name: '-9', desc: 'wersja pakietu w Debianie', tag: 'bez zmian', tone: 'host' }, { name: '+deb12u5', desc: 'piąta poprawka, tu jest łatka', tag: 'ważne', tone: 'ok' }],
      note: 'Skaner, który widzi tylko 2.36, się pomyli.' }] },
    { plik: 'automerge', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Tydzień czekania na kliknięcie',
      alt: 'PR od Dependabota.',
      steps: [{ code: 'robot', lines: ['otwiera PR', 'dzień 1'], tone: 'ok' }, { code: 'testy', lines: ['zielone', 'dzień 1'], tone: 'ok' }, { code: 'człowiek', lines: ['nie ma', 'czasu'], tone: 'no' }, { code: 'reguła', lines: ['mała zmiana', 'wchodzi sama'], tone: 'ok' }],
      note: 'Bez dobrych testów to byłoby zgadywanie.' }] },
    { plik: 'pdb', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Ile węzłów naraz?',
      alt: 'Nowe jądro.',
      rows: [{ name: 'wszystkie', desc: 'nikt nie obsługuje klientów', tag: 'przestój', tone: 'no' }, { name: 'po jednym', desc: 'następny, gdy poprzedni wstał', tag: 'działa', tone: 'ok' }],
      note: 'PDB mówi, ile podów musi zostać.' }] },
    { plik: 'zarzad', pytania: [58, 59, 60, 98], svg: ['warstwy', {
      title: '„Czy jesteśmy załatani?”',
      alt: 'Trzy odpowiedzi.',
      rows: [{ name: '„tak”', desc: 'skąd wiadomo?', tag: 'nic nie znaczy', tone: 'no' }, { name: '„wysłaliśmy łatkę”', desc: 'a co działa?', tag: 'połowa', tone: 'host' }, { name: '„38 z 40, dwie jutro”', desc: 'sprawdzone na maszynach', tag: 'odpowiedź', tone: 'ok' }],
      note: 'Nieskanowana maszyna też jest odpowiedzią: „nie wiem”.' }] },
    { plik: 'baza', pytania: [95, 96, 100, 64], svg: ['warstwy', {
      title: 'Kod stoi, a obraz się starzeje',
      alt: 'Obraz bazowy.',
      rows: [{ name: 'Twój kod', desc: 'bez zmian od miesiąca', tag: 'ten sam', tone: 'ok' }, { name: 'system pod nim', desc: '49 pakietów w obrazie z 2023', tag: 'stary', tone: 'no' }, { name: 'co tydzień', desc: 'zbuduj, wdróż, sprawdź skrót', tag: 'świeży', tone: 'ok' }],
      note: 'Sprawdzaj skrót w podach, a nie w rejestrze.' }] },
    { plik: 'wtorek', pytania: [79], svg: ['warstwy', {
      title: 'Kiedy wychodzą poprawki Windows?',
      alt: 'Patch Tuesday.',
      rows: [{ name: 'drugi wtorek', desc: 'zwykłe poprawki', tag: 'co miesiąc', tone: 'net' }, { name: 'poza kolejką', desc: 'tylko pilne', tag: 'rzadko', tone: 'host' }],
      note: 'Zaplanuj pilota na środę.' }] },
  ],
  '11': [
    { plik: 'pola', pytania: [1, 2, 3, 40, 41, 42], svg: ['warstwy', {
      title: 'Co ma być w każdym wyjątku?',
      alt: 'Bez tego to nie wyjątek.',
      rows: [{ name: 'do kiedy', desc: 'data, a nie „na razie”', tag: 'termin', tone: 'ok' }, { name: 'kto się zgodził', desc: 'rola z polityki', tag: 'podpis', tone: 'ok' }, { name: 'co chroni', desc: 'osłony, sprawdzone', tag: 'kontrole', tone: 'ok' }, { name: 'kiedy wrócić', desc: 'najpóźniej za 90 dni', tag: 'przegląd', tone: 'ok' }],
      note: 'Jedno puste pole i zgoda trwa latami.' }] },
    { plik: 'podpis', pytania: [4, 5, 6, 64, 65, 81, 87], svg: ['warstwy', {
      title: 'Kto podpisuje i na ile?',
      alt: 'Polityka z labu.',
      rows: [{ name: 'P1', desc: 'CISO lub zarząd', tag: '30 dni', tone: 'no' }, { name: 'P2', desc: 'CISO', tag: '90 dni', tone: 'host' }, { name: 'P3', desc: 'kierownik', tag: '180 dni', tone: 'net' }, { name: 'P4', desc: 'kierownik', tag: '365 dni', tone: 'ok' }],
      note: 'Im groźniejsze, tym wyższy podpis i krótszy czas.' }] },
    { plik: 'sam', pytania: [7, 8, 9, 94], svg: ['warstwy', {
      title: 'Czy wolno podpisać samemu sobie?',
      alt: 'EXC-07, Jenkins.',
      rows: [{ name: 'prosi T. Wójcik', desc: 'podpisuje T. Wójcik', tag: 'nieważne', tone: 'no' }, { name: 'prosi T. Wójcik', desc: 'podpisuje CISO', tag: 'ważne', tone: 'ok' }, { name: 'plik w repozytorium', desc: 'CODEOWNERS: bezpieczeństwo', tag: 'ważne', tone: 'ok' }],
      note: 'Uczeń nie pisze sobie zwolnienia.' }] },
    { plik: 'alert', pytania: [10, 11, 12, 58, 59, 60, 99], svg: ['przeplyw', {
      title: 'Kto przypomni o terminie?',
      alt: 'Automat.',
      steps: [{ code: '30 dni', lines: ['do obu', 'osób'], tone: 'net' }, { code: '7 dni', lines: ['jeszcze', 'raz'], tone: 'host' }, { code: 'termin', lines: ['wyjątek', 'się kończy'], tone: 'no' }, { code: 'po nim', lines: ['idzie', 'wyżej'], tone: 'ok' }],
      note: 'Data w rejestrze sama nie zadzwoni.' }] },
    { plik: 'zasoby', pytania: [13, 14, 15, 67], svg: ['warstwy', {
      title: '„Nie mamy kiedy”',
      alt: 'To nie jest zgoda na ryzyko.',
      rows: [{ name: 'przedłuż po cichu', desc: 'nikt nie zdecydował', tag: 'źle', tone: 'no' }, { name: 'zarząd daje ludzi', desc: 'naprawiamy', tag: 'decyzja', tone: 'ok' }, { name: 'zarząd bierze ryzyko', desc: 'podpis i data', tag: 'decyzja', tone: 'ok' }],
      note: 'Zapytaj wprost, które z dwojga.' }] },
    { plik: 'vex', pytania: [16, 17, 18, 66, 83, 84, 90], svg: ['warstwy', {
      title: 'Wyjątek czy VEX?',
      alt: 'Biblioteka w zależnościach.',
      rows: [{ name: 'dziura działa', desc: 'jest ryzyko, ktoś się zgadza', tag: 'wyjątek', tone: 'host' }, { name: 'nikt nie używa', desc: 'ryzyka nie ma', tag: 'VEX', tone: 'ok' }, { name: 'nikt nie potrzebuje', desc: 'wyrzuć', tag: 'nic', tone: 'ok' }],
      note: 'Auta z garażu nie wysyła się na przegląd.' }] },
    { plik: 'ot', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Co z linią, która staje raz w roku?',
      alt: 'System OT.',
      steps: [{ code: 'dziś', lines: ['nie da się', 'naprawić'], tone: 'no' }, { code: 'osłona', lines: ['osobna', 'sieć'], tone: 'host' }, { code: 'postój', lines: ['linia', 'stoi'], tone: 'net' }, { code: 'naprawa', lines: ['teraz', 'można'], tone: 'ok' }],
      note: 'Limity dla biura nie pasują do fabryki.' }] },
    { plik: 'kev', pytania: [22, 23, 24, 74, 98], svg: ['przeplyw', {
      title: 'Kiedy wrócić przed terminem?',
      alt: 'Wyjątek do grudnia.',
      steps: [{ code: 'lipiec', lines: ['nikt nie', 'atakuje'], tone: 'ok' }, { code: 'zgoda', lines: ['do', 'grudnia'], tone: 'net' }, { code: 'wrzesień', lines: ['jest', 'w KEV'], tone: 'no' }, { code: 'dziś', lines: ['oceń', 'od nowa'], tone: 'host' }],
      note: 'Zgodzono się na inny świat.' }] },
    { plik: 'raport', pytania: [25, 26, 27, 79, 85, 100], svg: ['warstwy', {
      title: 'Dla kogo ten raport?',
      alt: 'Te same dane.',
      rows: [{ name: 'zespół', desc: 'lista, nazwiska, daty', tag: 'co tydzień', tone: 'net' }, { name: 'zarząd', desc: 'kierunek, 5 ryzyk, prośba', tag: 'co miesiąc', tone: 'ok' }, { name: '40 stron dla zarządu', desc: 'nikt nie wie, co zrobić', tag: 'do szuflady', tone: 'no' }],
      note: 'Zacznij od decyzji, o którą prosisz.' }] },
    { plik: 'pokrycie', pytania: [28, 29, 30, 69, 96], svg: ['warstwy', {
      title: 'Czyściej czy tylko ciemniej?',
      alt: 'Pokrycie skanami.',
      rows: [{ name: 'lipiec', desc: '351 z 412', tag: '85,2%', tone: 'host' }, { name: 'sierpień', desc: '377 z 418', tag: '90,2%', tone: 'net' }, { name: 'wrzesień', desc: '409 z 431', tag: '94,9%', tone: 'ok' }],
      note: 'Mniej szukasz, mniej znajdujesz. Podawaj obie liczby.' }] },
    { plik: 'wsla', pytania: [31, 32, 33, 80], svg: ['warstwy', {
      title: 'Czy zgoda to naprawa?',
      alt: 'Wyjątki i SLA.',
      rows: [{ name: 'wyjątki w liczniku', desc: '98%, a dziury otwarte', tag: 'kłamie', tone: 'no' }, { name: 'wyjątki obok', desc: 'ile i do kiedy', tag: 'uczciwe', tone: 'ok' }],
      note: 'Napastnika Twoja zgoda nie obchodzi.' }] },
    { plik: 'ignore', pytania: [34, 35, 36, 72, 73, 93], svg: ['warstwy', {
      title: 'Zgoda, która sama się kończy',
      alt: 'Pliki ignorowania.',
      rows: [{ name: '.trivyignore', desc: 'sam numer CVE', tag: 'na zawsze', tone: 'no' }, { name: 'Trivy, plik yaml', desc: 'expired_at', tag: 'z datą', tone: 'ok' }, { name: 'OSV-Scanner', desc: 'ignoreUntil', tag: 'z datą', tone: 'ok' }, { name: 'Dependency-Check', desc: 'until', tag: 'z datą', tone: 'ok' }],
      note: 'Po dacie build znów się zatrzyma.' }] },
    { plik: 'oslona', pytania: [37, 38, 39, 97], svg: ['warstwy', {
      title: 'Czy osłona jeszcze stoi?',
      alt: 'Reguła WAF po migracji.',
      rows: [{ name: 'czytam opis', desc: '„blokuje spoza listy”', tag: 'zawsze dobrze', tone: 'no' }, { name: 'próbuję wejść', desc: 'z adresu spoza listy', tag: 'prawda', tone: 'ok' }],
      note: 'Hamulce się naciska, a nie ogląda.' }] },
    { plik: 'cztery', pytania: [43, 44, 45, 88], svg: ['przeplyw', {
      title: '„Jeszcze tylko trochę”',
      alt: 'Drukarki.',
      steps: [{ code: '1. raz', lines: ['oceń', 'od nowa'], tone: 'ok' }, { code: '2. raz', lines: ['oceń', 'od nowa'], tone: 'host' }, { code: '3. raz', lines: ['komitet', 'ryzyka'], tone: 'no' }, { code: 'decyzja', lines: ['wymień', 'drukarki'], tone: 'ok' }],
      note: 'Trzy razy to już zwyczaj.' }] },
    { plik: 'nazwisko', pytania: [46, 47, 48, 68, 77], svg: ['warstwy', {
      title: 'Czyje to?',
      alt: 'Lista CVE.',
      rows: [{ name: 'bez nazwiska', desc: 'przeczyta i pójdzie dalej', tag: 'niczyje', tone: 'no' }, { name: '„zespół”', desc: 'każdy myśli o innym', tag: 'niczyje', tone: 'no' }, { name: 'nazwisko i data', desc: 'wie, że to o nim', tag: 'naprawi', tone: 'ok' }],
      note: 'Ryzyko należy do tego, kto straci.' }] },
    { plik: 'polroku', pytania: [49, 50, 51, 75], svg: ['warstwy', {
      title: 'Ile dni ma pół roku?',
      alt: 'Limit 180 dni.',
      rows: [{ name: 'EXC-12', desc: 'od czerwca do listopada', tag: '182', tone: 'no' }, { name: 'EXC-09', desc: 'od sierpnia do lutego', tag: '184', tone: 'no' }, { name: 'formularz', desc: 'sam dodaje 180 dni', tag: '180', tone: 'ok' }],
      note: 'Pisz limit w dniach i nie licz w głowie.' }] },
    { plik: 'dwie', pytania: [52, 53, 54, 82], svg: ['warstwy', {
      title: 'Jedna osłona czy dwie?',
      alt: 'P1 i P2.',
      rows: [{ name: 'reguła w WAF', desc: 'jedna awaria i koniec', tag: 'za mało', tone: 'no' }, { name: 'dwie reguły w WAF', desc: 'padną razem', tag: 'jak jedna', tone: 'no' }, { name: 'WAF i osobna sieć', desc: 'druga zostaje', tag: 'dobrze', tone: 'ok' }],
      note: 'Liczą się niezależne.' }] },
    { plik: 'trend', pytania: [55, 56, 57, 70, 86, 95], svg: ['warstwy', {
      title: 'Rośnie czy tylko lepiej widać?',
      alt: 'Otwarte zgłoszenia.',
      rows: [{ name: 'lipiec', desc: '33 otwarte, 351 zasobów', tag: '9,4 na 100', tone: 'ok' }, { name: 'wrzesień', desc: '86 otwartych, 409 zasobów', tag: '21 na 100', tone: 'no' }],
      note: 'Lepiej widać i naprawdę rośnie.' }] },
    { plik: 'lab', pytania: [61, 62, 63, 78, 89], svg: ['warstwy', {
      title: '12 wyjątków pod lupą',
      alt: 'Rejestr z labu.',
      rows: [{ name: 'poprawne', desc: '01, 02, 10, 11', tag: '4', tone: 'ok' }, { name: 'z błędami', desc: 'razem 19 błędów', tag: '8', tone: 'no' }, { name: 'EXC-05', desc: 'sam jeden', tag: '5 błędów', tone: 'no' }, { name: 'kończy się w 30 dni', desc: 'brama VPN', tag: '1', tone: 'host' }],
      note: 'EXC-05 wygasł miesiąc temu i dalej był „aktywny”.' }] },
    { plik: 'kpi', pytania: [71, 91, 92], svg: ['warstwy', {
      title: 'Dwa zegary',
      alt: 'KPI i KRI.',
      rows: [{ name: 'KPI', desc: 'jak pracujemy', tag: 'SLA, MTTR', tone: 'net' }, { name: 'KRI', desc: 'co się zbliża', tag: 'KEV od ulicy', tone: 'no' }],
      note: 'Prędkościomierz i znak „ostry zakręt”.' }] },
    { plik: 'nis2', pytania: [76], svg: ['warstwy', {
      title: 'Kto odpowiada za ryzyko cyber?',
      alt: 'Prawo w UE.',
      rows: [{ name: 'NIS2', desc: 'zarząd nadzoruje i odpowiada', tag: 'tak', tone: 'ok' }, { name: 'RODO', desc: 'dane osobowe', tag: 'co innego', tone: 'host' }, { name: 'PSD2', desc: 'płatności', tag: 'co innego', tone: 'host' }],
      note: 'Raport dla zarządu jest dowodem nadzoru.' }] },
  ],
  '12': [
    { plik: 'polka', pytania: [1, 2, 3, 100], svg: ['przeplyw', {
      title: 'Droga od raportu do naprawy',
      alt: '8 znalezisk.',
      steps: [{ code: 'raport', lines: ['8', 'znalezisk'], tone: 'net' }, { code: 'zgłoszenie', lines: ['nazwisko', 'i data'], tone: 'host' }, { code: 'naprawa', lines: ['test', 'zostaje'], tone: 'ok' }, { code: 'retest', lines: ['sprawdza', 'ktoś inny'], tone: 'ok' }],
      note: 'Bez drugiego kroku PDF leży na półce.' }] },
    { plik: 'idor', pytania: [4, 5, 6, 69, 78, 87, 88], svg: ['warstwy', {
      title: 'Co naprawia IDOR?',
      alt: 'Klient A prosi o zamówienie B.',
      rows: [{ name: 'reguła WAF', desc: 'blokuje numer z raportu', tag: '1 okno', tone: 'no' }, { name: 'UUID', desc: 'trudniej zgadnąć', tag: 'utrudnia', tone: 'host' }, { name: 'zapytanie po kliencie', desc: 'zamówienie 7 tego klienta', tag: 'naprawia', tone: 'ok' }],
      note: 'A dostaje 403 albo 404.' }] },
    { plik: 'limit', pytania: [7, 8, 9, 70, 81], svg: ['warstwy', {
      title: 'Dlaczego limit na adres nie wystarczy?',
      alt: 'Logowanie.',
      rows: [{ name: '1 adres, 1000 prób', desc: 'limit na adres', tag: 'łapie', tone: 'ok' }, { name: '1000 adresów po 1', desc: 'na jedno konto', tag: 'przechodzi', tone: 'no' }, { name: 'limit na adres i konto', desc: 'liczy z obu stron', tag: 'łapie', tone: 'ok' }],
      note: 'Każdy próbuje raz i nikt się nie wyróżnia.' }] },
    { plik: 'niczyj', pytania: [10, 11, 12, 82], svg: ['warstwy', {
      title: 'Znalezisko bez właściciela',
      alt: 'PT-06, staging.',
      rows: [{ name: 'najpierw', desc: 'kto wdrażał, kto płaci', tag: 'nazwisko', tone: 'net' }, { name: 'zaraz potem', desc: 'zamknij dostęp', tag: 'drzwi', tone: 'no' }, { name: 'na koniec', desc: 'wpis w CMDB', tag: 'spis', tone: 'ok' }],
      note: 'Bez wpisu za miesiąc znów będzie niczyj.' }] },
    { plik: 'kto', pytania: [13, 14, 15, 68, 95, 96], svg: ['warstwy', {
      title: 'Kto co znajduje?',
      alt: '8 znalezisk z labu.',
      rows: [{ name: 'automat wcześniej', desc: 'Jenkins, staging, CNAME, cert', tag: '4', tone: 'net' }, { name: 'dopiero człowiek', desc: 'IDOR, limit i dwa inne', tag: '4', tone: 'ok' }],
      note: 'Napraw to z automatu, zanim przyjdzie tester.' }] },
    { plik: 'badacz', pytania: [16, 17, 18, 93, 94], svg: ['przeplyw', {
      title: 'Ktoś zgłasza dziurę',
      alt: 'Zgłoszenie od badacza.',
      steps: [{ code: '3 dni', lines: ['„mamy,', 'sprawdzamy”'], tone: 'ok' }, { code: '10 dni', lines: ['ocena', 'lub „znane”'], tone: 'net' }, { code: 'naprawa', lines: ['wieści co', '2–4 tygodnie'], tone: 'host' }, { code: 'ok. 90 dni', lines: ['publikacja', 'razem'], tone: 'ok' }],
      note: 'Cisza kończy się wpisem na blogu.' }] },
    { plik: 'harbor', pytania: [19, 20, 21, 74], svg: ['warstwy', {
      title: 'Co usłyszy badacz?',
      alt: 'Otwarte okno.',
      rows: [{ name: '„dziękujemy”', desc: 'następny też powie', tag: 'wiesz pierwszy', tone: 'ok' }, { name: '„pozwiemy”', desc: 'następny sprzeda', tag: 'wiesz ostatni', tone: 'no' }],
      note: 'Safe harbor to obietnica na piśmie.' }] },
    { plik: 'expires', pytania: [22, 23, 24, 25, 26, 27, 63, 99, 62], svg: ['warstwy', {
      title: 'Na ile ustawić Expires?',
      alt: 'security.txt.',
      rows: [{ name: 'wygasł', desc: 'ktoś tam jeszcze jest?', tag: 'źle', tone: 'no' }, { name: 'za 10 lat', desc: 'nikt nie zajrzy przez 10 lat', tag: 'źle', tone: 'no' }, { name: 'poniżej roku', desc: 'alarm 30 dni przed końcem', tag: 'dobrze', tone: 'ok' }],
      note: 'Przy odnawianiu wyślij list na ten adres.' }] },
    { plik: 'plik', pytania: [28, 29, 30, 61, 80, 83, 84], svg: ['warstwy', {
      title: 'Co wpisać do security.txt?',
      alt: 'RFC 9116.',
      rows: [{ name: 'Contact', desc: 'mailto: albo https:', tag: 'wymagane', tone: 'no' }, { name: 'Expires', desc: 'jedna data', tag: 'wymagane', tone: 'no' }, { name: 'Policy', desc: 'co wolno badać', tag: 'warto', tone: 'net' }, { name: 'Canonical, podpis', desc: 'to prawdziwy plik', tag: 'warto', tone: 'net' }],
      note: 'Sam adres bez mailto: to błąd.' }] },
    { plik: 'podmiana', pytania: [58, 59, 60, 64], svg: ['przeplyw', {
      title: 'Dlaczego koniecznie https?',
      alt: 'security.txt po http.',
      steps: [{ code: 'badacz', lines: ['pobiera', 'po http'], tone: 'net' }, { code: 'ktoś w drodze', lines: ['zmienia', 'Contact'], tone: 'no' }, { code: 'badacz', lines: ['wysyła', 'opis dziury'], tone: 'host' }, { code: 'obcy', lines: ['wie', 'pierwszy'], tone: 'no' }],
      note: 'Miejsce: /.well-known/security.txt.' }] },
    { plik: 'red', pytania: [31, 32, 33, 72], svg: ['warstwy', {
      title: 'Dwie osie czasu',
      alt: 'Red team i SOC.',
      rows: [{ name: 'tydzień 1', desc: 'wszedł do sieci', tag: 'cisza', tone: 'no' }, { name: 'tydzień 2', desc: 'przejął konto', tag: 'cisza', tone: 'no' }, { name: 'tydzień 3', desc: 'ma dane', tag: 'cisza', tone: 'no' }, { name: 'potem', desc: 'alarm na każdy krok', tag: 'razem', tone: 'ok' }],
      note: 'Puste miejsca po stronie SOC to lista zadań.' }] },
    { plik: 'waga', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Czy ten XSS jest krytyczny?',
      alt: 'Panel moderatora.',
      rows: [{ name: 'raport', desc: 'ocenia sam błąd', tag: 'krytyczny', tone: 'no' }, { name: 'u Was', desc: 'pięć osób z biura', tag: 'P3', tone: 'host' }],
      note: 'Obniż, ale zapisz dlaczego.' }] },
    { plik: 'roe', pytania: [37, 38, 39, 89, 90], svg: ['warstwy', {
      title: 'Co ustalić przed testem?',
      alt: 'Zasady zaangażowania.',
      rows: [{ name: 'zakres', desc: 'co wolno badać', tag: 'adresy', tone: 'net' }, { name: 'zakazy', desc: 'DoS, trwałe zmiany danych', tag: 'lista', tone: 'no' }, { name: 'telefon', desc: 'ktoś odbierze w nocy', tag: 'kontakt', tone: 'host' }, { name: 'dane klientów', desc: 'umowa powierzenia', tag: 'przed startem', tone: 'ok' }],
      note: 'Krytyczne zgłasza się od razu, a nie w raporcie.' }] },
    { plik: 'cra', pytania: [40, 41, 42, 75, 76, 91, 92], svg: ['przeplyw', {
      title: 'Zegar CRA',
      alt: 'Dziura w produkcie jest atakowana.',
      steps: [{ code: 'wiesz', lines: ['zegar', 'rusza'], tone: 'no' }, { code: '24 h', lines: ['pierwszy', 'sygnał'], tone: 'no' }, { code: '72 h', lines: ['pełniejsze', 'zgłoszenie'], tone: 'host' }, { code: 'po łatce', lines: ['raport', 'końcowy'], tone: 'ok' }],
      note: 'Od 11 IX 2026. Pozostałe obowiązki od 11 XII 2027.' }] },
    { plik: 'duplikaty', pytania: [43, 44, 45], svg: ['warstwy', {
      title: '200 listów o tej samej dziurze',
      alt: 'Bug bounty.',
      rows: [{ name: 'bez listy znanych', desc: 'każdy szuka tego samego', tag: '200 listów', tone: 'no' }, { name: 'lista i odsiew', desc: 'zostaje to, co nowe', tag: 'kilka', tone: 'ok' }],
      note: 'Oszczędzasz czas swój i badaczy.' }] },
    { plik: 'nginx', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Tydzień pracy: na co?',
      alt: 'Dwa znaleziska.',
      rows: [{ name: 'wersja nginx', desc: 'podpowiedź, nie dziura', tag: 'przy okazji', tone: 'host' }, { name: 'IDOR', desc: 'cudze zamówienia', tag: 'dziś', tone: 'no' }],
      note: 'Zostawienie też jest dobre, gdy ktoś to zdecydował.' }] },
    { plik: 'box', pytania: [49, 50, 51, 71], svg: ['warstwy', {
      title: 'Na co tester zużyje 5 dni?',
      alt: 'Ile wie na starcie.',
      rows: [{ name: 'black box', desc: 'nic, szuka wejścia', tag: 'logika: mało', tone: 'no' }, { name: 'grey box', desc: 'ma konta i opis API', tag: 'logika: dużo', tone: 'ok' }, { name: 'white box', desc: 'ma też kod', tag: 'najwięcej', tone: 'net' }],
      note: 'Wybieraj według pytania, a nie według mody.' }] },
    { plik: 'list', pytania: [52, 53, 54, 97, 98], svg: ['warstwy', {
      title: 'Co wysłać klientowi?',
      alt: 'Po reteście.',
      rows: [{ name: 'cały raport', desc: 'instrukcja włamania', tag: 'nie', tone: 'no' }, { name: 'list od wykonawcy', desc: 'zakres, daty, stan po reteście', tag: 'tak', tone: 'ok' }],
      note: 'Klient ma wiedzieć, że jest dobrze, a nie jak było źle.' }] },
    { plik: 'znowu', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Dlaczego IDOR wrócił?',
      alt: 'Nowe API.',
      rows: [{ name: 'naprawiono błąd', desc: 'w jednym miejscu', tag: 'wróci', tone: 'no' }, { name: 'gotowy wzorzec', desc: 'dobrze jest najłatwiej', tag: 'nie wróci', tone: 'ok' }, { name: 'test i reguła SAST', desc: 'złapie, gdy ktoś zapomni', tag: 'nie wróci', tone: 'ok' }],
      note: 'Napraw zwyczaj, a nie tylko błąd.' }] },
    { plik: 'osiem', pytania: [65, 66, 85, 86, 67], svg: ['warstwy', {
      title: 'Osiem prawdziwych plików',
      alt: 'Stan na 9 XII 2026.',
      rows: [{ name: 'bez błędów', desc: 'w tym google z małym „z”', tag: '7', tone: 'ok' }, { name: 'bez Expires', desc: 'cloudflare.com', tag: '1', tone: 'no' }, { name: 'data dalej niż rok', desc: 'google, cert.pl, mozilla', tag: '3', tone: 'host' }, { name: 'z podpisem', desc: 'cert.pl', tag: '1', tone: 'net' }],
      note: 'Najcenniejszy jest ktoś, kto odpisze.' }] },
    { plik: 'normy', pytania: [73, 77, 79], svg: ['warstwy', {
      title: 'Kto i według czego?',
      alt: 'Ujawnianie i testy.',
      rows: [{ name: 'ISO/IEC 29147', desc: 'jak ujawniać', tag: 'norma', tone: 'net' }, { name: 'ISO/IEC 30111', desc: 'jak obsłużyć w firmie', tag: 'norma', tone: 'net' }, { name: 'CERT Polska', desc: 'koordynuje zgłoszenia', tag: 'w Polsce', tone: 'ok' }, { name: 'DORA', desc: 'TLPT dla części firm', tag: 'co 3 lata', tone: 'host' }],
      note: 'UODO zajmuje się danymi, a nie dziurami.' }] },
  ],
  '13': [
    { plik: 'kopia', pytania: [1, 2, 3, 65, 83], svg: ['warstwy', {
      title: 'Dziura bez numeru CVE',
      alt: '/backup/sklep.sql',
      rows: [{ name: 'skaner CVE', desc: 'zna usterki w programach', tag: 'milczy', tone: 'no' }, { name: 'curl z zewnątrz', desc: 'widzi listę plików', tag: 'znajduje', tone: 'ok' }, { name: 'naprawa', desc: '404, usunięty plik, logi', tag: 'minuty', tone: 'ok' }],
      note: 'Najgroźniejsze znalezisko nie miało numeru.' }] },
    { plik: 'zegar', pytania: [34, 35, 36, 77, 87, 88], svg: ['przeplyw', {
      title: 'Kopia była otwarta. Co dalej?',
      alt: 'RODO.',
      steps: [{ code: 'wiesz', lines: ['zegar', 'rusza'], tone: 'no' }, { code: 'logi', lines: ['kto brał', '/backup/'], tone: 'host' }, { code: 'ocena', lines: ['jakie dane,', 'ilu ludzi'], tone: 'net' }, { code: '72 h', lines: ['decyzja', 'i UODO'], tone: 'no' }],
      note: 'Zegar liczy od wiedzy, a nie od wystawienia pliku.' }] },
    { plik: 'jar', pytania: [4, 5, 6, 46, 47, 48, 78], svg: ['warstwy', {
      title: 'Gdzie mieszka log4j?',
      alt: 'Trzy piętra obrazu.',
      rows: [{ name: 'system Alpine', desc: 'skan bazy obrazu', tag: 'nie tu', tone: 'host' }, { name: 'nginx', desc: 'napisany w C', tag: 'nie tu', tone: 'host' }, { name: 'JAR raportów', desc: 'skan zależności aplikacji', tag: 'tutaj', tone: 'no' }],
      note: 'Pomalowany dom, a gaz ulatnia się w kuchni.' }] },
    { plik: 'baza', pytania: [7, 8, 9, 75, 84], svg: ['warstwy', {
      title: 'Dlaczego apk upgrade nie pomoże?',
      alt: 'brotli w KEV.',
      rows: [{ name: 'stary obraz', desc: 'Alpine 3.18, poprawki brak', tag: 'bez wyjścia', tone: 'no' }, { name: 'nowy obraz', desc: 'nowsze Alpine, poprawka jest', tag: 'naprawa', tone: 'ok' }],
      note: 'Sklep z częściami do starego modelu zamknięto.' }] },
    { plik: 'tls', pytania: [10, 11, 12, 70], svg: ['warstwy', {
      title: 'Jedne stare drzwi dla wszystkich',
      alt: 'TLS.',
      rows: [{ name: 'przed', desc: '1.0, 1.1, 1.2, 1.3', tag: 'napastnik: 1.0', tone: 'no' }, { name: 'po', desc: '1.2, 1.3', tag: 'bez starych', tone: 'ok' }],
      note: '„Tylko dla jednego klienta” nie istnieje.' }] },
    { plik: 'zostalo', pytania: [13, 14, 15, 64, 76, 82], svg: ['warstwy', {
      title: 'Dlaczego nie zero?',
      alt: 'Po naprawie.',
      rows: [{ name: 'P1', desc: 'atakowane', tag: '4 → 0', tone: 'ok' }, { name: 'P2', desc: 'prawdopodobne', tag: '20 → 0', tone: 'ok' }, { name: 'P3', desc: 'termin 30 dni', tag: '28 → 20', tone: 'host' }, { name: 'P4', desc: 'bez pośpiechu', tag: '162 → 20', tone: 'net' }],
      note: 'Zero trwałoby do następnego poranka.' }] },
    { plik: 'waga', pytania: [16, 17, 18, 73], svg: ['warstwy', {
      title: 'Ta sama waga przed i po',
      alt: 'Porównanie skanów.',
      rows: [{ name: 'Trivy, a potem Grype', desc: 'dwie różne wagi', tag: 'nic nie wiadomo', tone: 'no' }, { name: 'Grype, a potem Grype', desc: 'ta sama wersja i data bazy', tag: 'porównanie', tone: 'ok' }],
      note: 'Zapisuj wersję i datę obok wyniku.' }] },
    { plik: 'csp', pytania: [19, 20, 21, 69], svg: ['przeplyw', {
      title: 'Drzwi po wymianie zamka',
      alt: 'CSP w sklepie.',
      steps: [{ code: 'CSP', lines: ['nowa', 'reguła'], tone: 'ok' }, { code: 'strona', lines: ['kod 200', 'działa'], tone: 'ok' }, { code: 'płatność', lines: ['skrypt', 'zablokowany'], tone: 'no' }, { code: 'naprawa', lines: ['dopisz', 'dostawcę'], tone: 'ok' }],
      note: 'Testuj cały zakup, a nie stronę główną.' }] },
    { plik: 'gadatliwy', pytania: [22, 23, 24, 25, 26, 27, 71, 72], svg: ['warstwy', {
      title: 'Co serwer mówi obcym?',
      alt: 'Dwie drobne nieszczelności.',
      rows: [{ name: 'stub_status', desc: 'ilu jest gości i kiedy', tag: 'tylko dla siebie', tone: 'host' }, { name: 'nagłówek Server', desc: 'nginx/1.25.3, model zamka', tag: 'zdejmij numer', tone: 'host' }],
      note: 'Zdjęta tabliczka nie wymienia zamka.' }] },
    { plik: 'http', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Co wraca po http?',
      alt: 'Zapytanie na port 80.',
      rows: [{ name: '200', desc: 'strona bez szyfrowania', tag: 'źle', tone: 'no' }, { name: '301', desc: 'idź na https', tag: 'dobrze', tone: 'ok' }, { name: '301 i HSTS', desc: 'następnym razem od razu https', tag: 'najlepiej', tone: 'ok' }],
      note: 'Samo 301 zostawia pierwszą wizytę odkrytą.' }] },
    { plik: 'zarzad', pytania: [31, 32, 33, 81, 92], svg: ['warstwy', {
      title: 'Zielony status?',
      alt: '214 → 40.',
      rows: [{ name: 'liczba CVE', desc: 'spadła o 81%', tag: 'mało mówi', tone: 'host' }, { name: 'KEV i P1', desc: '4 → 0', tag: 'ważne', tone: 'ok' }, { name: 'kopia bazy', desc: 'czy ktoś ją pobrał?', tag: 'otwarte', tone: 'no' }],
      note: 'Policz pożary, a nie karteczki.' }] },
    { plik: 'imiona', pytania: [37, 38, 39, 66], svg: ['warstwy', {
      title: 'Dwa imiona Log4Shell',
      alt: 'Grype.',
      rows: [{ name: 'CVE-2021-44228', desc: 'znane wszystkim', tag: 'to samo', tone: 'ok' }, { name: 'GHSA-jfh8-c2jp-5v3q', desc: 'imię z GitHuba', tag: 'to samo', tone: 'ok' }, { name: 'CVE-2021-45046', desc: 'znaleziona zaraz potem', tag: 'inna', tone: 'no' }],
      note: 'Drugie imię stoi w relatedVulnerabilities.' }] },
    { plik: 'wiersze', pytania: [40, 41, 42, 61, 67, 91], svg: ['warstwy', {
      title: 'Ile było dziur?',
      alt: 'Przed naprawą.',
      rows: [{ name: 'wiersze', desc: 'paczka razy CVE', tag: '214', tone: 'host' }, { name: 'unikalne', desc: 'każda raz', tag: '176', tone: 'ok' }],
      note: 'openssl to dwie paczki, więc dwa wiersze.' }] },
    { plik: 'critical', pytania: [43, 44, 45, 74, 89, 90], svg: ['warstwy', {
      title: 'Critical, a tylko P3',
      alt: 'CVE-2026-4738 w zlib.',
      rows: [{ name: 'waga', desc: 'jak bardzo by bolało', tag: 'Critical', tone: 'no' }, { name: 'KEV', desc: 'czy ktoś atakuje', tag: 'nie', tone: 'ok' }, { name: 'EPSS', desc: 'czy ktoś spróbuje', tag: '0,0038', tone: 'ok' }],
      note: 'Wpis do KEV przesunie ją od razu na P1.' }] },
    { plik: 'ulica', pytania: [49, 50, 51, 63, 95, 96], svg: ['warstwy', {
      title: 'Skąd sprawdzać zamki?',
      alt: 'Testy konfiguracji.',
      rows: [{ name: 'z serwera', desc: 'sam siebie widzi dobrze', tag: 'myli', tone: 'no' }, { name: 'z biura lub VPN', desc: 'to jeszcze przedpokój', tag: 'myli', tone: 'no' }, { name: 'z internetu', desc: 'tam stoi obcy', tag: 'prawda', tone: 'ok' }],
      note: 'Codziennie i po każdym wdrożeniu.' }] },
    { plik: 'slad', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Naprawa bez śladu',
      alt: 'Zmiana „przy okazji”.',
      rows: [{ name: 'nikt nie wie', desc: 'nie ma do czego wrócić', tag: 'źle', tone: 'no' }, { name: 'PR, sprawa, dowód', desc: 'minuta więcej', tag: 'dobrze', tone: 'ok' }],
      note: 'Ludzie pamiętają tydzień, a git zawsze.' }] },
    { plik: 'starzenie', pytania: [55, 56, 57, 86], svg: ['przeplyw', {
      title: 'Obraz się starzeje',
      alt: 'Nikt go nie dotyka.',
      steps: [{ code: 'dzień 0', lines: ['P1 i P2:', 'zero'], tone: 'ok' }, { code: 'miesiąc', lines: ['EPSS', 'w górę'], tone: 'no' }, { code: 'codziennie', lines: ['skan', 'to widzi'], tone: 'net' }, { code: 'co tydzień', lines: ['build', 'z --pull'], tone: 'ok' }],
      note: 'Bez --pull Docker weźmie starą bazę z dysku.' }] },
    { plik: 'granica', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'O co nie zapyta automat?',
      alt: 'IDOR.',
      rows: [{ name: 'skaner', desc: 'czy usterka jest w katalogu?', tag: 'nie ma', tone: 'host' }, { name: 'człowiek', desc: 'czy A zobaczy zamówienie B?', tag: 'zobaczył', tone: 'no' }, { name: 'test regresji', desc: 'pyta o to przy każdym buildzie', tag: 'pilnuje', tone: 'ok' }],
      note: 'Trzeci skaner też będzie milczał.' }] },
    { plik: 'brama', pytania: [85, 68], svg: ['warstwy', {
      title: 'Co ma zatrzymać build?',
      alt: 'Próg w pipeline.',
      rows: [{ name: 'KEV', desc: 'ktoś już atakuje', tag: 'zawsze', tone: 'no' }, { name: 'High z poprawką', desc: 'albo wyjątek z datą', tag: 'tak', tone: 'host' }, { name: 'Low', desc: 'ludzie wyłączą skaner', tag: 'nie', tone: 'ok' }],
      note: 'Grype ma KEV i EPSS we własnej bazie.' }] },
    { plik: 'risk', pytania: [79, 62], svg: ['warstwy', {
      title: 'Trzy liczby, jeden kierunek',
      alt: 'Przed i po.',
      rows: [{ name: 'KEV', desc: 'atakowane', tag: '4 → 0', tone: 'ok' }, { name: 'konfiguracja', desc: 'testy z zewnątrz', tag: '0/9 → 9/9', tone: 'ok' }, { name: 'suma risk', desc: 'wskaźnik Grype, nie CVSS', tag: '1124 → 9,8', tone: 'net' }],
      note: 'Zarządowi pokaż dwie pierwsze.' }] },
    { plik: 'jedno', pytania: [93, 94], svg: ['warstwy', {
      title: '20 wierszy, ile zgłoszeń?',
      alt: 'P3 po naprawie.',
      rows: [{ name: 'po wierszu', desc: 'to samo polecenie 20 razy', tag: '20', tone: 'no' }, { name: 'po działaniu', desc: 'zbuduj obraz od nowa', tag: '1', tone: 'ok' }],
      note: 'Zamyka je skan i testy, a nie podpis.' }] },
    { plik: 'cykl', pytania: [80, 97, 98, 99, 100], svg: ['przeplyw', {
      title: 'Co wnosi każda lekcja?',
      alt: 'Rozdział 22.',
      steps: [{ code: '22/09', lines: ['patrz', 'z ulicy'], tone: 'net' }, { code: '22/06', lines: ['skanuj', 'obraz i JAR'], tone: 'net' }, { code: '22/08', lines: ['ułóż', 'kolejność'], tone: 'host' }, { code: '22/10', lines: ['napraw', 'i sprawdź'], tone: 'ok' }],
      note: 'Pomiń pierwszą, a kopia bazy zostanie w oknie.' }] },
  ],
};
