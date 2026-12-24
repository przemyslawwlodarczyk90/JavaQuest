module.exports = {
  '01': [
    { plik: 'drogi', pytania: [1, 2, 3, 65, 73, 81], svg: ['warstwy', {
      title: 'Którędy próbka może wyjść?',
      alt: 'Pięć konfiguracji kontenera.',
      rows: [{ name: 'domyślna sieć', desc: 'internet, host, sąsiad', tag: '3 drogi', tone: 'no' }, { name: '--internal', desc: 'sąsiad', tag: '1 droga', tone: 'host' }, { name: '--network none', desc: 'brak, ale root z 14 prawami', tag: '0 dróg', tone: 'host' }, { name: 'none i zaostrzenia', desc: 'brak, 0 uprawnień', tag: '0 dróg', tone: 'ok' }],
      note: 'Najpierw test izolacji, potem próbka.' }] },
    { plik: 'host', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Usługa tylko u siebie?',
      alt: 'Baza na 127.0.0.1 komputera.',
      steps: [{ code: 'kontener', lines: ['pyta', 'host.docker…'], tone: 'host' }, { code: 'Docker Desktop', lines: ['podaje', 'dalej'], tone: 'net' }, { code: '127.0.0.1', lines: ['baza', 'odpowiada'], tone: 'no' }, { code: 'sieć none', lines: ['nie ma', 'drogi'], tone: 'ok' }],
      note: 'Sprawdź to małą usługą testową na hoście.' }] },
    { plik: 'sasiad', pytania: [7, 8, 9, 66], svg: ['warstwy', {
      title: 'Drzwi na ulicę i drzwi do sąsiada',
      alt: 'Sieć --internal.',
      rows: [{ name: 'internet', desc: 'zamknięte', tag: 'nie', tone: 'ok' }, { name: 'komputer', desc: 'zamknięte', tag: 'nie', tone: 'ok' }, { name: 'sąsiedni kontener', desc: 'otwarte', tag: 'TAK', tone: 'no' }],
      note: 'W tej sieci zostaw tylko udawany internet.' }] },
    { plik: 'pilot', pytania: [10, 11, 12, 69, 82], svg: ['przeplyw', {
      title: 'Pilot do całego komputera',
      alt: 'Gniazdo Dockera w kontenerze.',
      steps: [{ code: 'próbka', lines: ['bez', 'sieci'], tone: 'ok' }, { code: 'docker.sock', lines: ['jest', 'podłączone'], tone: 'no' }, { code: 'Docker', lines: ['nowy', 'kontener'], tone: 'no' }, { code: 'dysk hosta', lines: ['cały', 'otwarty'], tone: 'no' }],
      note: 'Wyłączona sieć tu nie pomaga.' }] },
    { plik: 'kurz', pytania: [13, 14, 15, 85, 86], svg: ['warstwy', {
      title: 'Kurz po robotniku',
      alt: 'Nowe pliki po teście.',
      rows: [{ name: '63 wpisy .pyc', desc: 'robi je sam Python', tag: 'szum', tone: 'net' }, { name: '/tmp/.ukryty', desc: 'tylko leży', tag: 'próbka', tone: 'host' }, { name: 'hourly/aktualizacja', desc: 'system uruchomi co godzinę', tag: 'próbka', tone: 'no' }],
      note: 'Zmierz ten sam kontener bez próbki i odejmij.' }] },
    { plik: 'udawany', pytania: [16, 17, 18, 71, 72, 83, 84], svg: ['przeplyw', {
      title: 'Udawany internet',
      alt: 'Dziennik fałszywych usług.',
      steps: [{ code: 'DNS', lines: ['każda nazwa', 'istnieje'], tone: 'net' }, { code: 'GET', lines: ['/rejestracja', '„jestem”'], tone: 'host' }, { code: 'DNS', lines: ['druga', 'domena'], tone: 'net' }, { code: 'POST', lines: ['/wyslij', 'TEST'], tone: 'no' }],
      note: 'Widać pytania próbki, ale nie prawdziwe rozkazy.' }] },
    { plik: 'odcisk', pytania: [19, 20, 21, 75, 91, 92], svg: ['warstwy', {
      title: 'Odcisk palca zamiast człowieka',
      alt: 'Co wysłać do bazy?',
      rows: [{ name: 'SHA-256', desc: 'treści nie zdradza', tag: 'zawsze', tone: 'ok' }, { name: 'cały dokument', desc: 'widzą go inni', tag: 'wyciek', tone: 'no' }],
      note: 'Duży plik licz kawałkami, nie w całości.' }] },
    { plik: 'biuro', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Laboratorium to nie biuro',
      alt: 'Maszyna po analizie.',
      rows: [{ name: 'poczta firmy', desc: 'resztki próbki ją czytają', tag: 'nigdy', tone: 'no' }, { name: 'czysta migawka', desc: 'po każdej pracy', tag: 'zawsze', tone: 'ok' }, { name: 'konta firmowe', desc: 'nie ma czego ukraść', tag: 'żadnych', tone: 'ok' }],
      note: 'Zapisuj, co na tej maszynie robiono.' }] },
    { plik: 'sciana', pytania: [25, 26, 27, 93, 94], svg: ['warstwy', {
      title: 'Dziury w ścianie, choć sieć wyłączona',
      alt: 'Co łączy maszynę z komputerem?',
      rows: [{ name: 'schowek', desc: 'kopiowane hasła', tag: 'wyłącz', tone: 'no' }, { name: 'wspólny folder', desc: 'dokumenty', tag: 'wyłącz', tone: 'no' }, { name: 'cały $HOME', desc: 'klucze i tokeny', tag: 'nie podłączaj', tone: 'no' }, { name: 'katalog sprawy', desc: 'tylko do odczytu', tag: 'wystarczy', tone: 'ok' }],
      note: 'Brak sieci nie chroni plików.' }] },
    { plik: 'zdjecie', pytania: [28, 29, 30, 74], svg: ['przeplyw', {
      title: 'Zdjęcie zrobione po bałaganie',
      alt: 'Kiedy zrobić migawkę?',
      steps: [{ code: 'instalacja', lines: ['narzędzia', 'gotowe'], tone: 'ok' }, { code: 'migawka', lines: ['czysty', 'stan'], tone: 'ok' }, { code: 'próbka', lines: ['bałagan', 'w pokoju'], tone: 'no' }, { code: 'powrót', lines: ['znowu', 'czysto'], tone: 'ok' }],
      note: 'Migawka nie zastępuje kopii zapasowej.' }] },
    { plik: 'podwojne', pytania: [31, 32, 33, 64], svg: ['przeplyw', {
      title: 'Najpierw kopia, potem kłódka',
      alt: 'Podwójne wymuszenie.',
      steps: [{ code: 'kradzież', lines: ['pliki', 'wychodzą'], tone: 'no' }, { code: 'szyfrowanie', lines: ['pliki', 'zamknięte'], tone: 'no' }, { code: 'kopia', lines: ['odzyskasz', 'pliki'], tone: 'ok' }, { code: 'wyciek', lines: ['nadal', 'grozi'], tone: 'host' }],
      note: 'Sprawdź, co wyszło z sieci przed szyfrowaniem.' }] },
    { plik: 'maly', pytania: [34, 35, 36, 61, 63, 87, 88], svg: ['przeplyw', {
      title: 'Mały otwiera drzwi dużemu',
      alt: 'Loader i infostealer.',
      steps: [{ code: 'loader', lines: ['mały', 'plik'], tone: 'host' }, { code: 'pobiera', lines: ['drugi', 'program'], tone: 'no' }, { code: 'znika', lines: ['sam się', 'usuwa'], tone: 'host' }, { code: 'infostealer', lines: ['hasła', 'i ciasteczka'], tone: 'no' }],
      note: 'Opisz oba etapy i skróty obu plików.' }] },
    { plik: 'sam', pytania: [37, 38, 39, 62], svg: ['warstwy', {
      title: 'Chodzi sam czy jedzie na gapę?',
      alt: 'Robak i wirus.',
      rows: [{ name: 'robak', desc: 'sam szuka następnego', tag: 'sieć', tone: 'no' }, { name: 'wirus', desc: 'czeka na otwarcie pliku', tag: 'człowiek', tone: 'host' }, { name: 'segmentacja', desc: 'stacje się nie widzą', tag: 'stop robaka', tone: 'ok' }],
      note: 'Kolejność zakażeń pokaże, skąd ruszył.' }] },
    { plik: 'budzik', pytania: [40, 41, 42, 95, 96], svg: ['warstwy', {
      title: 'Budzik na 1 stycznia',
      alt: 'Próbka, która nic nie robi.',
      rows: [{ name: 'test dzisiaj', desc: 'przed terminem', tag: 'cisza', tone: 'host' }, { name: 'zegar przestawiony', desc: 'kopia maszyny', tag: 'działa', tone: 'no' }, { name: 'raport', desc: 'podaj warunek', tag: '1 stycznia', tone: 'ok' }],
      note: 'Pisz „nie zaobserwowano”, a nie „bezpieczny”.' }] },
    { plik: 'dowod', pytania: [43, 44, 45, 76, 100], svg: ['warstwy', {
      title: 'Strażnik wyrzucił dowód',
      alt: 'Jak przechowywać próbkę?',
      rows: [{ name: 'luzem w folderze', desc: 'antywirus ją usunie', tag: 'znika', tone: 'no' }, { name: 'archiwum z hasłem', desc: 'nikt nie otworzy przez pomyłkę', tag: 'zostaje', tone: 'ok' }, { name: 'SHA-256 w dzienniku', desc: 'wiadomo, który to plik', tag: 'dowód', tone: 'ok' }],
      note: 'Hasło „infected” znają wszyscy.' }] },
    { plik: 'gradlew', pytania: [46, 47, 48, 97, 98], svg: ['przeplyw', {
      title: 'Program od nieznajomego',
      alt: 'Projekt z rekrutacji.',
      steps: [{ code: 'repozytorium', lines: ['od', 'nieznajomego'], tone: 'host' }, { code: 'gradlew', lines: ['wykonuje', 'build.gradle'], tone: 'no' }, { code: 'laptop', lines: ['są tu', 'klucze'], tone: 'no' }, { code: 'kontener', lines: ['bez', 'sekretów'], tone: 'ok' }],
      note: 'Kod działa, zanim ruszy pierwszy test.' }] },
    { plik: 'czujnik', pytania: [49, 50, 51, 77], svg: ['warstwy', {
      title: 'Przycisk „test” na czujniku dymu',
      alt: 'Czym sprawdzić skaner?',
      rows: [{ name: 'prawdziwe malware', desc: 'podpalasz mieszkanie', tag: 'ryzyko', tone: 'no' }, { name: 'EICAR', desc: 'sam napis, nic nie robi', tag: 'alarm', tone: 'ok' }],
      note: 'Oba pokażą to samo: alarm działa.' }] },
    { plik: 'udaje', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Wie, że ktoś patrzy',
      alt: 'Próbka sprawdza sprzęt.',
      rows: [{ name: 'mały dysk', desc: 'jak w maszynie wirtualnej', tag: 'kończy pracę', tone: 'host' }, { name: 'jeden procesor', desc: 'jak w maszynie wirtualnej', tag: 'kończy pracę', tone: 'host' }, { name: 'zwykły laptop', desc: 'duży dysk, wiele rdzeni', tag: 'działa', tone: 'no' }],
      note: 'Cisza w maszynie nie znaczy, że plik jest niegroźny.' }] },
    { plik: 'nowedrzwi', pytania: [55, 56, 57, 89, 90, 99], svg: ['przeplyw', {
      title: 'Aktualizacja dołożyła drzwi',
      alt: 'Druga karta sieciowa.',
      steps: [{ code: 'wczoraj', lines: ['test:', '4 razy nie'], tone: 'ok' }, { code: 'aktualizacja', lines: ['nowa karta', 'do biura'], tone: 'no' }, { code: 'test', lines: ['sieć biura:', 'TAK'], tone: 'no' }, { code: 'skrypt', lines: ['nie pozwala', 'zacząć'], tone: 'ok' }],
      note: 'Testuj po każdej zmianie, a nie raz na zawsze.' }] },
    { plik: 'jadro', pytania: [58, 59, 60, 67, 68, 70, 78, 79, 80], svg: ['warstwy', {
      title: 'Wspólna ściana',
      alt: 'Kontener i maszyna wirtualna.',
      rows: [{ name: 'kontener', desc: 'jądro wspólne z Dockerem', tag: 'analiza pliku', tone: 'host' }, { name: 'maszyna wirtualna', desc: 'własne jądro', tag: 'uruchamianie', tone: 'ok' }, { name: 'zwykły laptop', desc: 'wszystko wspólne', tag: 'nigdy', tone: 'no' }],
      note: 'Flagi Dockera nie zmienią tego, że jądro jest wspólne.' }] },
  ],
  '02': [
    { plik: 'pokoj', pytania: [1, 2, 3, 70, 81, 82], svg: ['warstwy', {
      title: 'Pusty pokój na meble',
      alt: 'Sekcje po UPX.',
      rows: [{ name: '.text zwykły', desc: '62 464 na dysku i w pamięci', tag: 'tylko X', tone: 'ok' }, { name: 'UPX0', desc: '0 na dysku, 90 112 w pamięci', tag: 'X i W', tone: 'no' }, { name: 'UPX1', desc: 'spakowany kod, entropia 7,81', tag: 'X i W', tone: 'host' }],
      note: 'Nazwę łatwo zmienić, pusty pokój zostaje.' }] },
    { plik: 'schowane', pytania: [4, 5, 6, 71, 72], svg: ['warstwy', {
      title: 'Schowane w środku',
      alt: 'Ten sam uczciwy program.',
      rows: [{ name: 'importy przed UPX', desc: 'cała lista', tag: '122', tone: 'ok' }, { name: 'importy po UPX', desc: 'resztę znajdzie po starcie', tag: '17', tone: 'host' }, { name: 'podpis', desc: 'po spakowaniu znika', tag: 'brak', tone: 'no' }],
      note: '„Nie widać” to nie „nie ma”.' }] },
    { plik: 'srubokret', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Śrubokręt ma też serwisant',
      alt: 'Pojedyncze funkcje.',
      rows: [{ name: 'IsDebuggerPresent', desc: 'ma je narzędzie z JDK', tag: 'to za mało', tone: 'host' }, { name: 'RegSetValueExA', desc: 'ma je narzędzie z JDK', tag: 'to za mało', tone: 'host' }, { name: 'cały zestaw', desc: 'cztery funkcje razem', tag: 'sprawdź', tone: 'no' }],
      note: 'Jedna funkcja nie powinna robić alarmu.' }] },
    { plik: 'zestaw', pytania: [10, 11, 12, 83, 84, 100], svg: ['przeplyw', {
      title: 'Cztery kroki do cudzego procesu',
      alt: 'Zestaw funkcji T1055.',
      steps: [{ code: 'OpenProcess', lines: ['otwórz', 'cudzy proces'], tone: 'host' }, { code: 'VirtualAllocEx', lines: ['zajmij', 'miejsce'], tone: 'host' }, { code: 'WriteProcess…', lines: ['wpisz', 'kod'], tone: 'no' }, { code: 'CreateRemote…', lines: ['uruchom', 'go tam'], tone: 'no' }],
      note: 'W próbce kod ich nie woła: ma tylko 3 bajty.' }] },
    { plik: 'xor', pytania: [13, 14, 15, 73, 74, 85, 86], svg: ['przeplyw', {
      title: 'Każda litera przesunięta tak samo',
      alt: 'XOR kluczem 0x5a.',
      steps: [{ code: '32', lines: ['daje', 'h'], tone: 'net' }, { code: '2e', lines: ['daje', 't'], tone: 'ok' }, { code: '2e', lines: ['znowu', 't'], tone: 'ok' }, { code: '2a', lines: ['daje', 'p'], tone: 'net' }],
      note: 'Kluczy jest 255, komputer sprawdzi wszystkie.' }] },
    { plik: 'blizniaki', pytania: [16, 17, 18, 62, 63, 64, 97], svg: ['warstwy', {
      title: 'Prawie bliźniaki',
      alt: 'Dopisano numer wersji.',
      rows: [{ name: 'SHA-256', desc: 'zmienia go jeden bit', tag: 'inny', tone: 'no' }, { name: 'imphash', desc: 'patrzy na listę funkcji', tag: 'ten sam', tone: 'ok' }, { name: 'ssdeep', desc: 'mierzy podobieństwo', tag: '97 na 100', tone: 'ok' }],
      note: 'Oba pliki należą do jednej sprawy.' }] },
    { plik: 'data', pytania: [19, 20, 21, 79], svg: ['warstwy', {
      title: 'Kalendarz, który kłamie',
      alt: 'Narzędzie z JDK.',
      rows: [{ name: 'nagłówek PE', desc: 'można wpisać cokolwiek', tag: 'styczeń 2022', tone: 'no' }, { name: 'wydanie', desc: 'ze strony wydawcy', tag: 'październik 2025', tone: 'ok' }],
      note: 'Daty z nagłówka nie wpisuj na oś zdarzeń.' }] },
    { plik: 'mebel', pytania: [22, 23, 24, 89, 90], svg: ['warstwy', {
      title: 'Rozłożony i złożony mebel',
      alt: 'Oryginał i plik po UPX -d.',
      rows: [{ name: 'ciągi i rozmiar', desc: '655 i 655', tag: 'takie same', tone: 'ok' }, { name: 'SHA-256 i imphash', desc: 'inny układ bajtów', tag: 'inne', tone: 'no' }, { name: 'podpis', desc: 'nie wraca', tag: 'brak', tone: 'no' }],
      note: 'Kopię czytaj, ale nie podstawiaj jej za oryginał.' }] },
    { plik: 'entropia', pytania: [25, 26, 27, 37, 38, 39, 65, 66, 93, 94], svg: ['warstwy', {
      title: 'Jak bardzo wymieszane?',
      alt: 'Entropia od 0 do 8.',
      rows: [{ name: 'tekst polski', desc: 'litery się powtarzają', tag: '4,18', tone: 'ok' }, { name: 'zwykły kod', desc: 'sekcja .text', tag: '5,73', tone: 'ok' }, { name: 'kod po UPX', desc: 'sekcja UPX1', tag: '7,81', tone: 'host' }, { name: 'ZIP, JAR i PNG', desc: 'spakowane z natury', tag: 'też wysoko', tone: 'net' }],
      note: 'Mierz sekcję kodu, a nie cały plik.' }] },
    { plik: 'podpis', pytania: [28, 29, 30, 78], svg: ['warstwy', {
      title: 'Kto podpisał, a kim jest?',
      alt: 'Ważny podpis nieznanej firmy.',
      rows: [{ name: 'podpis', desc: 'ma klucz firmy', tag: 'wiadomo', tone: 'ok' }, { name: 'uczciwość', desc: 'podpis o niej milczy', tag: 'nie wiadomo', tone: 'host' }, { name: 'skradziony klucz', desc: 'podpis nadal ważny', tag: 'możliwe', tone: 'no' }],
      note: 'Zobacz, co jeszcze podpisano tym kluczem.' }] },
    { plik: 'wagon', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Coś za ostatnim wagonem',
      alt: 'Dane doklejone do pliku.',
      rows: [{ name: 'nagłówek PE', desc: 'opisuje sekcje', tag: 'w spisie', tone: 'ok' }, { name: 'sekcje', desc: 'kod i dane', tag: 'w spisie', tone: 'ok' }, { name: '4 MB na końcu', desc: 'może być drugi plik', tag: 'poza spisem', tone: 'no' }],
      note: 'Ten kawałek dostaje osobny skrót.' }] },
    { plik: 'poslaniec', pytania: [34, 35, 36, 99], svg: ['warstwy', {
      title: 'Fakt czy domysł?',
      alt: 'Plik ma 2560 bajtów.',
      rows: [{ name: 'importuje HTTP', desc: 'widać w pliku', tag: 'fakt', tone: 'ok' }, { name: 'ma ukryty adres', desc: 'odzyskany kluczem 0x5a', tag: 'fakt', tone: 'ok' }, { name: 'pobiera drugi etap', desc: 'nikt go nie widział', tag: 'domysł', tone: 'host' }, { name: 'ukradł hasła', desc: 'brak dowodu', tag: 'nie pisz', tone: 'no' }],
      note: 'Domysł podpisz jako domysł.' }] },
    { plik: 'sciezka', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Ślad z komputera autora',
      alt: 'Ścieżka PDB.',
      rows: [{ name: 'jedna próbka', desc: 'może być podrobiona', tag: 'słaby ślad', tone: 'host' }, { name: 'pięć próbek', desc: 'ta sama ścieżka', tag: 'mocniejszy', tone: 'ok' }],
      note: 'Nazwa konta nie wskazuje człowieka.' }] },
    { plik: 'nazwy', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Jeden plik, trzy nazwy',
      alt: 'Nazwy producentów.',
      rows: [{ name: 'producent A', desc: 'własny słownik', tag: 'Trojan.X', tone: 'net' }, { name: 'producent B', desc: 'własny słownik', tag: 'Loader.Y', tone: 'net' }, { name: 'SHA-256', desc: 'ten sam u wszystkich', tag: 'jeden', tone: 'ok' }],
      note: 'W raporcie rządzi skrót.' }] },
    { plik: 'utf16', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Litera na dwóch bajtach',
      alt: 'Słowo „OK” w pliku.',
      rows: [{ name: 'ASCII', desc: '4f 4b', tag: 'strings widzi', tone: 'ok' }, { name: 'UTF-16LE', desc: '4f 00 4b 00', tag: 'strings pomija', tone: 'no' }],
      note: 'Szukaj dwa razy: strings i strings -e l.' }] },
    { plik: 'ikona', pytania: [49, 50, 51, 67, 68, 69], svg: ['warstwy', {
      title: 'Ikona, która zaczyna się od MZ',
      alt: 'Pierwsze bajty zdradzają typ.',
      rows: [{ name: 'MZ', desc: 'program Windows', tag: 'EXE lub DLL', tone: 'no' }, { name: 'PK', desc: 'archiwum', tag: 'ZIP lub JAR', tone: 'net' }, { name: 'CAFEBABE', desc: 'bajty 0xCAFEBABE', tag: 'klasa Javy', tone: 'net' }, { name: '%PDF', desc: 'dokument', tag: 'PDF', tone: 'net' }],
      note: 'Etykietę zasobu autor wpisał sam.' }] },
    { plik: 'nasze', pytania: [52, 53, 54, 95, 96], svg: ['warstwy', {
      title: '„To nasze” trzeba umieć sprawdzić',
      alt: 'Plik bez podpisu.',
      rows: [{ name: 'brak podpisu', desc: 'nie wiadomo, kto zrobił', tag: 'zapytaj', tone: 'host' }, { name: 'skrót jak w wydaniu', desc: 'ten sam plik', tag: 'dobrze', tone: 'ok' }, { name: 'inny skrót', desc: 'ta sama wersja', tag: 'ktoś zmienił', tone: 'no' }],
      note: 'Nie ładuj DLL, żeby ją sprawdzić.' }] },
    { plik: 'buty', pytania: [55, 56, 57, 98], svg: ['warstwy', {
      title: 'Złodziej, który miał buty',
      alt: 'Reguła YARA.',
      rows: [{ name: 'explorer.exe', desc: 'setki zwykłych programów', tag: 'za szeroko', tone: 'no' }, { name: 'rzadki mutex', desc: 'LAB-TEST-32', tag: 'dobry ślad', tone: 'host' }, { name: 'trzy cechy razem', desc: 'mutex, importy, rozmiar', tag: 'trafia celnie', tone: 'ok' }],
      note: 'Zawsze sprawdź regułę na czystych plikach.' }] },
    { plik: 'wycieraczka', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Klucz pod wycieraczką',
      alt: 'Sekret w aplikacji.',
      rows: [{ name: 'XOR w programie', desc: 'klucz leży obok', tag: 'sekundy', tone: 'no' }, { name: 'sekret na serwerze', desc: 'w pliku go nie ma', tag: 'bezpieczny', tone: 'ok' }],
      note: 'Czego nie ma w pliku, tego nikt z niego nie wyjmie.' }] },
    { plik: 'rozrzut', pytania: [87, 88, 91, 92], svg: ['warstwy', {
      title: 'Ile niespodzianek w bajtach?',
      alt: 'Entropia krótkich danych.',
      rows: [{ name: 'A A A A', desc: 'zawsze to samo', tag: '0', tone: 'net' }, { name: 'A A B B', desc: 'jedno z dwóch', tag: '1', tone: 'net' }, { name: 'A B C D', desc: 'jedno z czterech', tag: '2', tone: 'net' }, { name: '256 różnych', desc: 'każda wartość raz', tag: '8', tone: 'host' }],
      note: 'Krótki szyfr nie pokaże wysokiego wyniku.' }] },
  ],
};
