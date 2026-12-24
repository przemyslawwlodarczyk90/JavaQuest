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
  '03': [
    { plik: 'przebiegi', pytania: [1, 2, 3, 61, 62, 81, 82], svg: ['warstwy', {
      title: 'Trzy razy nic, a za czwartym wszystko',
      alt: 'Cztery uruchomienia jednej próbki.',
      rows: [{ name: 'zwykły kontener', desc: 'znalazła /.dockerenv', tag: 'wyszła', tone: 'host' }, { name: 'DNS zna wszystko', desc: 'zmyślona nazwa istnieje', tag: 'wyszła', tone: 'host' }, { name: 'limit 12 sekund', desc: 'chciała spać 120', tag: 'przerwana', tone: 'host' }, { name: 'sen pominięty', desc: 'pliki, cron, 4 zgłoszenia', tag: 'działa', tone: 'no' }],
      note: 'Za każdym razem zmień tylko jedną rzecz.' }] },
    { plik: 'pulapka', pytania: [4, 5, 6, 63, 64, 68, 89, 90], svg: ['przeplyw', {
      title: 'Podchwytliwe pytanie',
      alt: 'Domena, której nie ma.',
      steps: [{ code: 'próbka', lines: ['pyta o', 'zmyśloną nazwę'], tone: 'host' }, { code: 'zły lab', lines: ['„jest,', 'oto adres”'], tone: 'no' }, { code: 'dobry lab', lines: ['„nie ma', 'takiej nazwy”'], tone: 'ok' }, { code: 'próbka', lines: ['czuje się', 'bezpiecznie'], tone: 'host' }],
      note: 'Udawany DNS musi umieć powiedzieć „nie ma”.' }] },
    { plik: 'sen', pytania: [7, 8, 9, 65, 66, 67, 86, 99], svg: ['warstwy', {
      title: 'Widownia wyszła przed filmem',
      alt: 'Sen i limit analizy.',
      rows: [{ name: 'próbka chce spać', desc: 'najpierw czeka', tag: '120 s', tone: 'host' }, { name: 'limit analizy', desc: 'kod 143: zatrzymano', tag: '12 s', tone: 'no' }, { name: 'strace pomija sen', desc: 'film leci od razu', tag: '0 s', tone: 'ok' }],
      note: 'Zapisz, ile naprawdę chciała spać.' }] },
    { plik: 'czytanie', pytania: [10, 11, 12, 69, 84, 95, 96], svg: ['warstwy', {
      title: 'Czytanie listu nie zmienia listu',
      alt: 'Kto widzi co?',
      rows: [{ name: 'docker diff', desc: 'nowy plik i zmiana crontaba', tag: 'bez odczytów', tone: 'host' }, { name: 'strace', desc: 'także odczyt credentials', tag: 'widzi', tone: 'ok' }, { name: 'log sieci', desc: 'treść wysłana: TEST', tag: 'bez plików', tone: 'host' }],
      note: 'Odczytała klucze. Wysłania nikt nie widział.' }] },
    { plik: 'kworker', pytania: [13, 14, 15, 87, 88], svg: ['warstwy', {
      title: 'Przebrany za wątek jądra',
      alt: 'Prawdziwy i udawany kworker.',
      rows: [{ name: 'prawdziwy', desc: 'bez pliku, bez polecenia', tag: 'jądro', tone: 'ok' }, { name: 'udawany', desc: '/root/.cache/fontconfig/', tag: 'zwykły program', tone: 'no' }],
      note: 'Nazwa to plakietka, a nie dowód.' }] },
    { plik: 'budzik', pytania: [16, 17, 18, 70], svg: ['przeplyw', {
      title: 'Budzik co 15 minut',
      alt: 'Wpis w crontabie.',
      steps: [{ code: 'crontab', lines: ['co', '15 minut'], tone: 'no' }, { code: 'kill', lines: ['proces', 'znika'], tone: 'host' }, { code: 'kwadrans', lines: ['cron budzi', 'go znowu'], tone: 'no' }, { code: 'usuń', lines: ['wpis', 'i plik'], tone: 'ok' }],
      note: 'Najpierw zrób kopię jako dowód.' }] },
    { plik: 'meldunek', pytania: [19, 20, 21, 71, 80], svg: ['przeplyw', {
      title: 'Czcionki, które meldują',
      alt: 'Zgłoszenia co minutę.',
      steps: [{ code: 'n=0', lines: ['początek', 'TEST'], tone: 'no' }, { code: 'n=1', lines: ['60 s', 'później'], tone: 'no' }, { code: 'n=2', lines: ['60 s', 'później'], tone: 'no' }, { code: 'n=3', lines: ['60 s', 'później'], tone: 'no' }],
      note: 'Podpis zmieni łatwo, rytm trudniej.' }] },
    { plik: 'kulisy', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Kroki aktorów za kulisami',
      alt: 'Pliki otwarte w teście.',
      rows: [{ name: 'pusty program', desc: 'biblioteki Pythona', tag: 'szum', tone: 'net' }, { name: 'próbka', desc: 'biblioteki i coś jeszcze', tag: 'całość', tone: 'host' }, { name: 'różnica', desc: 'tylko robota próbki', tag: 'raport', tone: 'ok' }],
      note: 'Zawsze zmierz też pusty program.' }] },
    { plik: 'cel', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Plan jednego banku',
      alt: 'Próbka szuka konkretnej firmy.',
      rows: [{ name: 'komputer z labu', desc: 'bez domeny', tag: 'nie działa', tone: 'host' }, { name: 'udawana domena', desc: 'bez prawdziwych kont', tag: 'działa', tone: 'ok' }, { name: 'domena firmy', desc: 'prawdziwe konta', tag: 'nigdy', tone: 'no' }],
      note: 'W kodzie jest napisane, kogo szuka.' }] },
    { plik: 'zdjecia', pytania: [28, 29, 30, 72, 73], svg: ['przeplyw', {
      title: 'Dwa zdjęcia, a między nimi gość',
      alt: 'Regshot i Procmon.',
      steps: [{ code: 'zdjęcie 1', lines: ['pliku', 'nie ma'], tone: 'net' }, { code: '+2 s', lines: ['plik', 'powstaje'], tone: 'no' }, { code: '+5 s', lines: ['plik', 'znika'], tone: 'no' }, { code: 'zdjęcie 2', lines: ['pliku', 'nie ma'], tone: 'net' }],
      note: 'Kamera (Procmon) nagrałaby to, co pomiędzy.' }] },
    { plik: 'system', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto naprawdę pytał?',
      alt: 'Ruch w czasie analizy.',
      rows: [{ name: 'usługa Windows', desc: 'pyta o aktualizacje', tag: 'szum', tone: 'net' }, { name: 'próbka', desc: 'pyta o cdn-czcionki', tag: 'wskaźnik', tone: 'no' }],
      note: 'Pytaj o proces, a nie tylko o adres.' }] },
    { plik: 'leki', pytania: [34, 35, 36, 76], svg: ['warstwy', {
      title: 'Trzy leki naraz',
      alt: 'Który warunek pomógł?',
      rows: [{ name: 'próba 1', desc: 'tylko dłuższy czas', tag: 'nic', tone: 'net' }, { name: 'próba 2', desc: 'tylko język polski', tag: 'działa', tone: 'ok' }, { name: 'próba 3', desc: 'tylko administrator', tag: 'nic', tone: 'net' }],
      note: 'Tak wiadomo, że chodziło o język.' }] },
    { plik: 'publiczny', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Oszust też to czyta',
      alt: 'Gdzie badać próbkę?',
      rows: [{ name: 'publiczny sandbox', desc: 'wynik widzą wszyscy', tag: 'ostrzega oszusta', tone: 'no' }, { name: 'własny lab', desc: 'widzi tylko zespół', tag: 'cisza', tone: 'ok' }],
      note: 'Po godzinie serwer oszusta zniknął.' }] },
    { plik: 'koperta', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Zaklejona koperta',
      alt: 'Ruch przez TLS.',
      rows: [{ name: 'nazwa serwera', desc: 'na kopercie', tag: 'widać', tone: 'ok' }, { name: 'treść', desc: 'w środku', tag: 'nie widać', tone: 'no' }, { name: 'pamięć programu', desc: 'przed zaklejeniem', tag: 'widać', tone: 'ok' }],
      note: 'W raporcie oddziel adres od treści.' }] },
    { plik: 'pamiec', pytania: [43, 44, 45, 78], svg: ['warstwy', {
      title: 'Rozpakował się dopiero w pamięci',
      alt: 'Gdzie jest adres?',
      rows: [{ name: 'plik na dysku', desc: 'spakowany', tag: 'nie widać', tone: 'host' }, { name: 'żywy proces', desc: 'adres odszyfrowany', tag: 'widać', tone: 'ok' }, { name: 'po zatrzymaniu', desc: 'pamięć znika', tag: 'za późno', tone: 'no' }],
      note: 'Zrzut zrób, zanim zatrzymasz program.' }] },
    { plik: 'gra', pytania: [46, 47, 48, 49, 50, 51, 79], svg: ['warstwy', {
      title: 'Gra też sprawdza maszynę',
      alt: 'Czy to już dowód?',
      rows: [{ name: 'gra', desc: 'sprawdza i nic więcej', tag: 'zwyczajne', tone: 'ok' }, { name: 'próbka', desc: 'sprawdza, cron, ukryty plik', tag: 'podejrzane', tone: 'no' }],
      note: 'Liczy się kilka śladów, a nie jeden.' }] },
    { plik: 'biblioteka', pytania: [52, 53, 54, 91], svg: ['przeplyw', {
      title: 'Miała liczyć, a dzwoni',
      alt: 'Nowa wersja zależności.',
      steps: [{ code: 'test', lines: ['nowa', 'wersja'], tone: 'net' }, { code: 'biblioteka', lines: ['dzwoni do', 'obcej domeny'], tone: 'no' }, { code: 'sieć labu', lines: ['bez', 'wyjścia'], tone: 'ok' }, { code: 'budowa', lines: ['zatrzymana', 'na czerwono'], tone: 'ok' }],
      note: 'Stos wywołań pokaże klasę, która dzwoniła.' }] },
    { plik: 'jfr', pytania: [55, 56, 57, 77, 92], svg: ['warstwy', {
      title: '2000 zapisów, a ile widać?',
      alt: 'Próba w JDK 25.',
      rows: [{ name: 'domyślnie', desc: 'próg 1 ms', tag: '0', tone: 'no' }, { name: 'threshold=0ms', desc: 'zostaje limit na sekundę', tag: '40', tone: 'host' }, { name: 'i throttle=off', desc: 'bez progu i bez limitu', tag: '2000', tone: 'ok' }],
      note: 'Zanim zaufasz nagraniu, zrób próbny zapis.' }] },
    { plik: 'wyrok', pytania: [58, 59, 60, 75, 93, 94], svg: ['warstwy', {
      title: '„Nie widziałem” to nie „nie zrobił”',
      alt: 'Jak zakończyć raport?',
      rows: [{ name: 'kod 143', desc: 'przerwano w połowie', tag: 'nie wiemy', tone: 'host' }, { name: 'kod 0 po sekundzie', desc: 'coś sprawdziła i wyszła', tag: 'nie wiemy', tone: 'host' }, { name: 'cron i meldunki', desc: 'widać w zapisie', tag: 'złośliwa', tone: 'no' }],
      note: 'Sandbox nigdy nie dowiedzie, że plik jest czysty.' }] },
    { plik: 'zgloszenia', pytania: [85], svg: ['warstwy', {
      title: 'Czwarte na samej granicy',
      alt: 'Limit 300 sekund.',
      rows: [{ name: '120 s', desc: 'pierwsze', tag: 'widać', tone: 'ok' }, { name: '180 s', desc: 'drugie', tag: 'widać', tone: 'ok' }, { name: '240 s', desc: 'trzecie', tag: 'widać', tone: 'ok' }, { name: '300 s', desc: 'czwarte, równo z limitem', tag: 'niepewne', tone: 'host' }],
      note: 'Na pewno zobaczysz trzy.' }] },
  ],
  '04': [
    { plik: 'cebula', pytania: [1, 2, 3, 77, 81, 82], svg: ['przeplyw', {
      title: 'Papierek po papierku',
      alt: 'Makro Faktura.',
      steps: [{ code: 'StrReverse', lines: ['wychodzi', 'powershell'], tone: 'host' }, { code: 'Chr(101)', lines: ['litera e', 'daje -enc'], tone: 'host' }, { code: 'base64', lines: ['cztery', 'kawałki'], tone: 'host' }, { code: 'Run', lines: ['tu się', 'wykonuje'], tone: 'no' }],
      note: 'Czytaj od końca: co trafia do Run?' }] },
    { plik: 'spacje', pytania: [7, 8, 9, 64, 83, 84], svg: ['warstwy', {
      title: 'Polecenie za 260 spacjami',
      alt: 'Skrót Faktura 12/2026.',
      rows: [{ name: 'widać w oknie', desc: 'cmd.exe /c', tag: 'początek', tone: 'ok' }, { name: 'puste miejsce', desc: '260 spacji', tag: 'ślad', tone: 'host' }, { name: 'poza oknem', desc: 'polecenie i adres', tag: 'ukryte', tone: 'no' }],
      note: 'Parser LNK pokaże całe pole.' }] },
    { plik: 'maska', pytania: [10, 11, 12, 65], svg: ['warstwy', {
      title: 'Skrót w masce PDF-a',
      alt: 'Ikona i prawda.',
      rows: [{ name: 'ikona', desc: 'wybiera ją autor', tag: 'PDF', tone: 'host' }, { name: 'nazwa', desc: 'Windows chowa .lnk', tag: 'Faktura', tone: 'host' }, { name: 'pierwsze bajty', desc: 'typ pliku', tag: 'skrót LNK', tone: 'ok' }, { name: 'pole celu', desc: 'co się uruchomi', tag: 'cmd.exe', tone: 'no' }],
      note: 'Bramka powinna patrzeć do środka.' }] },
    { plik: 'krzyzyk', pytania: [13, 14, 15, 66, 85, 86], svg: ['przeplyw', {
      title: 'Litera zapisana inaczej',
      alt: 'Nazwa w PDF.',
      steps: [{ code: '/Open#41ction', lines: ['w pliku', 'nieczytelne'], tone: 'host' }, { code: 'grep', lines: ['szuka', 'OpenAction: 0'], tone: 'no' }, { code: '#41', lines: ['to litera', 'A'], tone: 'net' }, { code: '/OpenAction', lines: ['po zamianie', 'znalezione'], tone: 'ok' }],
      note: 'Najpierw zamień kody, potem szukaj.' }] },
    { plik: 'strumien', pytania: [16, 17, 18, 67, 68, 99, 100], svg: ['przeplyw', {
      title: 'Skrypt spakowany w środku',
      alt: 'Dokument PDF.',
      steps: [{ code: '/OpenAction', lines: ['rusza przy', 'otwarciu'], tone: 'no' }, { code: '/JS 4 0 R', lines: ['pokazuje', 'obiekt 4'], tone: 'net' }, { code: 'FlateDecode', lines: ['rozpakuj', 'obiekt'], tone: 'host' }, { code: 'launchURL', lines: ['otwiera', 'adres'], tone: 'no' }],
      note: 'Co jest pod adresem, tego nie wiadomo.' }] },
    { plik: 'liczby', pytania: [19, 20, 21, 69, 87, 88], svg: ['przeplyw', {
      title: 'Od liczby do litery',
      alt: 'Dwie warstwy skryptu.',
      steps: [{ code: '44 60 62', lines: ['trzy', 'liczby'], tone: 'host' }, { code: 'odejmij 7', lines: ['37 53 55', 'to znaki'], tone: 'net' }, { code: '%57', lines: ['zapis', 'procentowy'], tone: 'host' }, { code: 'W', lines: ['pierwsza', 'litera'], tone: 'ok' }],
      note: 'Nie potrzeba tu żadnego klucza.' }] },
    { plik: 'karteczka', pytania: [22, 23, 24, 71, 72, 73, 89, 90], svg: ['warstwy', {
      title: 'Kto zgubił karteczkę „z internetu”?',
      alt: 'Wyniki z labu.',
      rows: [{ name: 'Copy-Item', desc: 'kopiuje razem z nią', tag: 'została', tone: 'ok' }, { name: 'Expand-Archive 5.1', desc: 'rozpakował', tag: 'zgubiona', tone: 'no' }, { name: 'jar xf', desc: 'rozpakował', tag: 'zgubiona', tone: 'no' }, { name: 'Python zipfile', desc: 'rozpakował', tag: 'zgubiona', tone: 'no' }],
      note: 'Karteczka mówi skąd, a nie czy bezpieczny.' }] },
    { plik: 'pudelko', pytania: [25, 26, 27, 76], svg: ['przeplyw', {
      title: 'Pudełko w pudełku',
      alt: 'Obraz ISO z poczty.',
      steps: [{ code: 'poczta', lines: ['plik', 'ISO'], tone: 'host' }, { code: 'Windows', lines: ['otwiera', 'jak folder'], tone: 'net' }, { code: 'skrót', lines: ['może nie mieć', 'karteczki'], tone: 'no' }, { code: 'klik', lines: ['brak', 'ostrzeżenia'], tone: 'no' }],
      note: 'ISO z zewnątrz lepiej zatrzymać na bramce.' }] },
    { plik: 'przycisk', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Przycisk, którego nie ma',
      alt: 'Notatka OneNote.',
      rows: [{ name: 'na wierzchu', desc: 'obrazek „Pokaż dokument”', tag: 'widać', tone: 'net' }, { name: 'pod spodem', desc: 'plik .cmd', tag: 'uruchamia się', tone: 'no' }],
      note: 'Wypisz osadzone pliki zamiast klikać.' }] },
    { plik: 'rozkaz', pytania: [31, 32, 33, 70], svg: ['warstwy', {
      title: 'Przeczytać rozkaz czy go wykonać?',
      alt: 'Dwa sposoby rozpakowania.',
      rows: [{ name: 'eval', desc: 'rozpakuje i wykona', tag: 'lab zarażony', tone: 'no' }, { name: 'własny kod', desc: 'rozpakuje i pokaże', tag: 'sam tekst', tone: 'ok' }],
      note: 'Sprawdź, czy narzędzie tylko czyta.' }] },
    { plik: 'dwabajty', pytania: [34, 35, 36, 63, 91, 92], svg: ['warstwy', {
      title: 'TEST na ośmiu bajtach',
      alt: 'Tekst po base64.',
      rows: [{ name: 'bajty', desc: '54 00 45 00 53 00 54 00', tag: '8 bajtów', tone: 'net' }, { name: 'jako ASCII', desc: 'T, zero, E, zero…', tag: 'dziury', tone: 'no' }, { name: 'jako UTF-16LE', desc: 'po dwa bajty na literę', tag: 'TEST', tone: 'ok' }],
      note: 'To inny zapis, a nie szyfr.' }] },
    { plik: 'przepisz', pytania: [37, 38, 39, 74, 93, 94], svg: ['przeplyw', {
      title: 'Przepisz list, zamiast go podawać',
      alt: 'Droga CV do rekrutera.',
      steps: [{ code: 'oryginał', lines: ['może mieć', 'makro'], tone: 'host' }, { code: 'pudełko', lines: ['osobny', 'proces'], tone: 'net' }, { code: 'nowy PDF', lines: ['sama', 'treść'], tone: 'ok' }, { code: 'rekruter', lines: ['czyta', 'kopię'], tone: 'ok' }],
      note: 'Błąd po drodze oznacza odmowę.' }] },
    { plik: 'bomba', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Mały z wierzchu, ogromny w środku',
      alt: 'Parser dokumentów.',
      rows: [{ name: 'w serwerze', desc: 'zabiera całą pamięć', tag: 'wszystko stoi', tone: 'no' }, { name: 'osobny proces', desc: 'limit 512 MB i 20 s', tag: 'pada sam', tone: 'ok' }],
      note: 'Mierz rozmiar po rozpakowaniu.' }] },
    { plik: 'slowo', pytania: [4, 5, 6, 43, 44, 45], svg: ['warstwy', {
      title: 'Jedno słowo to za mało',
      alt: 'Kiedy alarm ma sens?',
      rows: [{ name: 'samo base64', desc: 'także obrazki w raportach', tag: 'fałszywe alarmy', tone: 'no' }, { name: 'samo CreateObject', desc: 'także firmowe makra', tag: 'fałszywe alarmy', tone: 'no' }, { name: 'start i Run', desc: 'rusza samo i uruchamia', tag: 'alarm', tone: 'ok' }],
      note: 'Sprawdź też podpis i właściciela.' }] },
    { plik: 'arkusz', pytania: [46, 47, 48, 49, 50, 51], svg: ['warstwy', {
      title: 'Adres mieszka w ukrytym arkuszu',
      alt: 'Skoroszyt Excela.',
      rows: [{ name: 'arkusz Faktura', desc: 'zwykły', tag: 'widać', tone: 'ok' }, { name: 'arkusz veryHidden', desc: 'menu o nim milczy', tag: 'adres', tone: 'no' }, { name: 'makro', desc: 'czyta komórkę', tag: 'bez adresu', tone: 'host' }],
      note: 'Czytaj budowę pliku, a nie menu Excela.' }] },
    { plik: 'notatnik', pytania: [52, 53, 54, 75], svg: ['warstwy', {
      title: 'Co zrobi podwójne kliknięcie?',
      alt: 'Pliki .js, .vbs i .hta.',
      rows: [{ name: 'domyślnie', desc: 'Windows Script Host', tag: 'uruchamia', tone: 'no' }, { name: 'po zmianie', desc: 'notatnik', tag: 'pokazuje tekst', tone: 'ok' }],
      note: 'Zmień wszystkie trzy, a nie tylko .js.' }] },
    { plik: 'dom', pytania: [55, 56, 57, 79], svg: ['warstwy', {
      title: 'Dziś pusty dom',
      alt: 'Adres drugiego etapu.',
      rows: [{ name: 'tydzień temu', desc: 'serwer działał', tag: 'szukaj tu', tone: 'no' }, { name: 'dziś', desc: 'brak odpowiedzi', tag: 'nic nie mówi', tone: 'net' }],
      note: 'Zobacz w proxy, kto był tam wtedy.' }] },
    { plik: 'paczka', pytania: [58, 59, 60, 80, 95, 96], svg: ['warstwy', {
      title: 'Wziął paczkę czy ją otworzył?',
      alt: 'Trzy różne liczby.',
      rows: [{ name: 'pobrał', desc: 'plik ZIP na dysku', tag: 'posprzątaj', tone: 'net' }, { name: 'rozpakował', desc: 'skrót na dysku', tag: 'posprzątaj', tone: 'host' }, { name: 'uruchomił', desc: 'explorer.exe uruchomił cmd.exe', tag: 'śledztwo', tone: 'no' }],
      note: 'Najmocniejszy ślad: proces i połączenie.' }] },
    { plik: 'dzieci', pytania: [61, 97, 98], svg: ['warstwy', {
      title: 'Kogo Word może uruchomić?',
      alt: 'Procesy potomne Worda.',
      rows: [{ name: 'splwow64.exe', desc: 'drukowanie', tag: 'zwyczajne', tone: 'ok' }, { name: 'powershell.exe', desc: 'polecenie z makra', tag: 'alarm', tone: 'no' }, { name: 'przez WMI', desc: 'rodzicem nie jest Word', tag: 'druga reguła', tone: 'host' }],
      note: 'Jedna reguła nie zobaczy wszystkiego.' }] },
    { plik: 'narzedzia', pytania: [62, 78], svg: ['warstwy', {
      title: 'Czym czytać bez otwierania?',
      alt: 'Narzędzia do dokumentów.',
      rows: [{ name: 'olevba', desc: 'makra Office', tag: 'Python', tone: 'net' }, { name: 'Apache POI', desc: 'makra Office', tag: 'Java', tone: 'ok' }, { name: 'PDFBox', desc: 'akcje i skrypty PDF', tag: 'Java', tone: 'ok' }],
      note: 'Żadne z nich nie uruchamia makra.' }] },
  ],
  '05': [
    { plik: 'naklejka', pytania: [1, 2, 3, 61, 62, 63], svg: ['warstwy', {
      title: 'Naklejka się zgadza',
      alt: 'Oryginał i podmieniony JAR.',
      rows: [{ name: 'nazwa i wersja', desc: 'commons-lang3-3.20.0', tag: 'takie same', tone: 'host' }, { name: 'MANIFEST.MF', desc: 'identyczny', tag: 'taki sam', tone: 'host' }, { name: 'rozmiar', desc: '713 862 i 709 252', tag: 'mniejszy', tone: 'host' }, { name: 'SHA-1', desc: 'porównany z Maven Central', tag: 'inny', tone: 'no' }],
      note: 'Tylko skrót powiedział prawdę.' }] },
    { plik: 'dzwoni', pytania: [4, 5, 6, 66, 82, 85], svg: ['przeplyw', {
      title: 'Biblioteka od tekstu, która dzwoni',
      alt: 'Droga do dodanej klasy.',
      steps: [{ code: 'jdeps', lines: ['stary', 'bez sieci'], tone: 'ok' }, { code: 'jdeps', lines: ['nowy:', 'java.net'], tone: 'no' }, { code: 'lista klas', lines: ['jedna', 'dodana'], tone: 'host' }, { code: 'PoolMonitor', lines: ['to ona', 'dzwoni'], tone: 'no' }],
      note: 'Do sprawdzenia litery nie trzeba internetu.' }] },
    { plik: 'clinit', pytania: [7, 8, 9, 64, 81, 99], svg: ['przeplyw', {
      title: 'Wystarczy raz dotknąć klasy',
      alt: 'Kto uruchamia PoolMonitor?',
      steps: [{ code: 'aplikacja', lines: ['isAsciiAlpha', '(x)'], tone: 'ok' }, { code: 'CharUtils', lines: ['budzi się', 'klasa'], tone: 'host' }, { code: 'static { }', lines: ['woła', 'PoolMonitor'], tone: 'no' }, { code: 'wątek', lines: ['dzwoni', 'do serwera'], tone: 'no' }],
      note: 'W metodach publicznych nic się nie zmieniło.' }] },
    { plik: 'junit', pytania: [10, 11, 12, 67, 86], svg: ['warstwy', {
      title: 'Grzeczna, gdy widzi junit',
      alt: 'Trzy uruchomienia.',
      rows: [{ name: 'oryginał', desc: 'wynik true', tag: 'cisza', tone: 'ok' }, { name: 'podmieniony i junit', desc: 'wynik true', tag: 'cisza', tone: 'host' }, { name: 'podmieniony', desc: 'wynik true', tag: 'dzwoni', tone: 'no' }],
      note: 'Wynik metody za każdym razem był dobry.' }] },
    { plik: 'pudelko', pytania: [13, 14, 15, 68, 69], svg: ['warstwy', {
      title: 'YARA oglądała pudełko',
      alt: 'Ta sama reguła, dwa miejsca.',
      rows: [{ name: 'cały JAR', desc: 'klasy skompresowane, PK', tag: '0 trafień', tone: 'no' }, { name: 'rozpakowane klasy', desc: 'CAFEBABE', tag: 'trafienie', tone: 'ok' }],
      note: 'Ogranicz rozmiar po rozpakowaniu.' }] },
    { plik: 'reguly', pytania: [16, 17, 18, 70, 87, 88], svg: ['warstwy', {
      title: 'Jedna cecha czy zestaw?',
      alt: 'Test na 716 uczciwych JAR-ach.',
      rows: [{ name: 'samo HTTP', desc: 'co trzynasta biblioteka', tag: '53 pomyłki', tone: 'no' }, { name: 'XOR, HTTP, wątek', desc: 'wszystkie razem', tag: '0 pomyłek', tone: 'ok' }],
      note: '0 na tym zbiorze to nie 0 na świecie.' }] },
    { plik: 'literki', pytania: [19, 20, 21, 71], svg: ['warstwy', {
      title: 'Trzy litery różnicy',
      alt: 'Grupa Maven.',
      rows: [{ name: 'com.fasterxml', desc: 'z dokumentacji', tag: 'prawdziwa', tone: 'ok' }, { name: 'org.fasterxml', desc: 'grudzień 2025', tag: 'fałszywa', tone: 'no' }],
      note: 'Lista dozwolonych grup nie przeoczy.' }] },
    { plik: 'agent', pytania: [22, 23, 24, 72, 89, 90], svg: ['przeplyw', {
      title: 'Kto wstaje pierwszy?',
      alt: 'Kolejność startu JVM.',
      steps: [{ code: 'agent', lines: ['może zmieniać', 'inne klasy'], tone: 'no' }, { code: 'static', lines: ['klasy', 'głównej'], tone: 'host' }, { code: 'main', lines: ['Twój', 'program'], tone: 'ok' }, { code: 'hook', lines: ['przy', 'zamykaniu'], tone: 'net' }],
      note: 'JAVA_TOOL_OPTIONS może dopisać agenta po cichu.' }] },
    { plik: 'wtyczka', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Wtyczka z kluczami pod ręką',
      alt: 'Budowa w CI.',
      steps: [{ code: 'gradle build', lines: ['czyta', 'ustawienia'], tone: 'net' }, { code: 'wtyczka', lines: ['bierze', 'token'], tone: 'no' }, { code: 'kompilacja', lines: ['jeszcze', 'nie ruszyła'], tone: 'net' }, { code: 'gotowy JAR', lines: ['jest', 'dobry'], tone: 'ok' }],
      note: 'Szukaj w ruchu budowy, a nie w JAR-ze.' }] },
    { plik: 'dekoder', pytania: [28, 29, 30, 77, 83, 84], svg: ['warstwy', {
      title: 'Nie proś oszusta o pomoc',
      alt: 'Jak odczytać ukryty napis?',
      rows: [{ name: 'metoda z próbki', desc: 'najpierw rusza static { }', tag: 'uruchomiona', tone: 'no' }, { name: 'Class.forName', desc: 'też rusza static { }', tag: 'uruchomiona', tone: 'no' }, { name: 'własny kod', desc: '67 XOR 43 = 104, czyli h', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Skopiuj same liczby.' }] },
    { plik: 'tlumacz', pytania: [31, 32, 33, 65, 80], svg: ['warstwy', {
      title: 'Tłumacz może się pomylić',
      alt: 'Pusta metoda?',
      rows: [{ name: 'dekompilator', desc: 'pokazuje pustą metodę', tag: 'tłumaczenie', tone: 'host' }, { name: 'javap -c', desc: 'dużo instrukcji', tag: 'oryginał', tone: 'ok' }],
      note: 'JVM wykona bajtkod, a nie tłumaczenie.' }] },
    { plik: 'suma', pytania: [34, 35, 36, 74, 75], svg: ['warstwy', {
      title: 'Złodziej podał sumę',
      alt: 'Skąd wziąć skrót?',
      rows: [{ name: 'ten sam serwer', desc: 'da zły plik i jego sumę', tag: 'zgadza się', tone: 'no' }, { name: 'Maven Central', desc: 'inne źródło', tag: 'nie zgadza się', tone: 'ok' }, { name: 'podpis autora', desc: 'klucz znany wcześniej', tag: 'nie zgadza się', tone: 'ok' }],
      note: 'Gradle zapisze dobre skróty w swoim pliku.' }] },
    { plik: 'klucze', pytania: [37, 38, 39, 78, 95, 96], svg: ['warstwy', {
      title: 'Gość miał klucze przez miesiąc',
      alt: 'Po usunięciu biblioteki.',
      rows: [{ name: 'usunięty JAR', desc: 'nie zadziała więcej', tag: 'za mało', tone: 'host' }, { name: 'ruch', desc: 'dokąd dzwoniła?', tag: 'sprawdź', tone: 'net' }, { name: 'klucze i hasła', desc: 'mogły wyjść', tag: 'wymień', tone: 'no' }, { name: 'budowa', desc: 'czysta maszyna i cache', tag: 'od zera', tone: 'ok' }],
      note: 'Nie pisz „wyciekły”, gdy tylko mogły wyciec.' }] },
    { plik: 'kurier', pytania: [40, 41, 42, 97, 98], svg: ['warstwy', {
      title: 'Kurier z pizzą w sejfie',
      alt: 'User-Agent Apache-Maven/3.9.',
      rows: [{ name: 'serwer CI', desc: 'buduje, pobiera przez GET', tag: 'zwyczajne', tone: 'ok' }, { name: 'produkcja', desc: 'nic nie buduje, a wysyła', tag: 'alarm', tone: 'no' }],
      note: 'Podpis zmieni łatwo, cel spoza listy zostanie.' }] },
    { plik: 'jndi', pytania: [43, 44, 45, 76], svg: ['przeplyw', {
      title: 'Zapytał, a czy ktoś wszedł?',
      alt: 'Log4Shell krok po kroku.',
      steps: [{ code: 'zapytanie', lines: ['LDAP', 'jest w logu'], tone: 'ok' }, { code: 'odpowiedź', lines: ['przyszła?', 'sprawdź'], tone: 'host' }, { code: 'klasa', lines: ['pobrana?', 'sprawdź'], tone: 'host' }, { code: 'proces', lines: ['ruszył?', 'sprawdź'], tone: 'no' }],
      note: 'Każdy krok potrzebuje własnego dowodu.' }] },
    { plik: 'usluga', pytania: [46, 47, 48, 73], svg: ['przeplyw', {
      title: 'Nikt nie wołał, a działa',
      alt: 'ServiceLoader.',
      steps: [{ code: 'META-INF', lines: ['services:', 'lista klas'], tone: 'net' }, { code: 'nowa linia', lines: ['dopisana', 'klasa'], tone: 'no' }, { code: 'ServiceLoader', lines: ['czyta', 'listę'], tone: 'host' }, { code: 'klasa', lines: ['tworzona', 'sama'], tone: 'no' }],
      note: 'Porównaj te listy w obu wersjach.' }] },
    { plik: 'matrioszka', pytania: [49, 50, 51, 91, 92], svg: ['warstwy', {
      title: 'Pudełko w pudełku',
      alt: 'Co jest w JAR-ze?',
      rows: [{ name: 'klasy', desc: 'skaner je widzi', tag: 'sprawdzone', tone: 'ok' }, { name: 'drugi JAR', desc: 'skaner pominął', tag: 'otwórz', tone: 'no' }, { name: 'biblioteka DLL', desc: 'skaner pominął', tag: 'sprawdź skrót', tone: 'no' }, { name: 'dwa takie same wpisy', desc: 'który się uruchomi?', tag: 'podejrzane', tone: 'host' }],
      note: 'Ustal, jak głęboko i ile bajtów.' }] },
    { plik: 'wzor', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Nie ma z czym porównać',
      alt: 'Stary artefakt firmy.',
      rows: [{ name: 'Maven Central', desc: 'nigdy tam nie był', tag: 'brak', tone: 'host' }, { name: 'kod i tag', desc: 'zbuduj jeszcze raz', tag: 'wzór', tone: 'ok' }],
      note: 'Na przyszłość zapisz pochodzenie i podpis.' }] },
    { plik: 'autor', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: 'Kto trzymał klucz autora?',
      alt: 'Dwa sygnały ostrzegawcze.',
      rows: [{ name: 'podpis jest dobry', desc: 'a w kodzie obca klasa', tag: 'zapytaj autora', tone: 'host' }, { name: 'ta sama wersja', desc: 'a plik ma inny skrót', tag: 'zatrzymaj', tone: 'no' }, { name: 'nowa wersja', desc: 'i nowy skrót', tag: 'zwyczajne', tone: 'ok' }],
      note: 'Zmianę skrótu czyta człowiek, a nie automat.' }] },
    { plik: 'linia', pytania: [58, 59, 60, 79, 100], svg: ['przeplyw', {
      title: 'Zadzwoniła, ale linia odcięta',
      alt: 'Ruch wychodzący.',
      steps: [{ code: 'PoolMonitor', lines: ['chce', 'zadzwonić'], tone: 'no' }, { code: 'firewall', lines: ['zna bazę', 'i płatności'], tone: 'net' }, { code: 'odmowa', lines: ['nie ma', 'na liście'], tone: 'ok' }, { code: 'alarm', lines: ['proces', 'java'], tone: 'ok' }],
      note: 'Kod nadal siedzi w środku: usuń go.' }] },
  ],
  '06': [
    { plik: 'szesc', pytania: [1, 2, 3, 61, 65, 80, 81, 82, 99], svg: ['warstwy', {
      title: 'Sześć alarmów, zero wirusów',
      alt: 'Malfind na czystym Windows.',
      rows: [{ name: 'MsMpEng.exe', desc: 'antywirus pisze sobie kod', tag: '5 trafień', tone: 'host' }, { name: 'WindowsAzureGu', desc: 'agent Azure', tag: '1 trafienie', tone: 'host' }, { name: 'infekcja', desc: 'brak innych śladów', tag: '0', tone: 'ok' }],
      note: 'Trafienie znaczy „sprawdź”, a nie „zakażony”.' }] },
    { plik: 'talerz', pytania: [4, 5, 6, 62, 63, 64, 83, 84], svg: ['przeplyw', {
      title: 'Talerz po gościu, który wyszedł',
      alt: 'PID 408 MpCmdRun.exe.',
      steps: [{ code: '17:59:20', lines: ['start', 'procesu'], tone: 'net' }, { code: '17:59:20', lines: ['koniec', 'procesu'], tone: 'net' }, { code: 'pslist', lines: ['skreślony', 'z listy'], tone: 'ok' }, { code: 'psscan', lines: ['ślad', 'w pamięci'], tone: 'host' }],
      note: 'Ukryty byłby ten, który nadal pracuje.' }] },
    { plik: 'jit', pytania: [7, 8, 9, 66, 79, 86], svg: ['warstwy', {
      title: 'Java pisze własny kod',
      alt: 'Kod bez pliku.',
      rows: [{ name: 'java', desc: '3 obszary, bez nagłówka', tag: 'JIT', tone: 'ok' }, { name: 'python z labu', desc: '1 obszar z nagłówkiem ELF', tag: 'podejrzany', tone: 'no' }, { name: 'zwykły python', desc: 'brak takich obszarów', tag: '0', tone: 'ok' }],
      note: 'Reguła na sam kod bez pliku zabije produkcję.' }] },
    { plik: 'elf', pytania: [10, 11, 12, 67], svg: ['warstwy', {
      title: 'Cztery bajty, które zdradzają',
      alt: 'Początek obszaru w pamięci.',
      rows: [{ name: '7f', desc: 'znak początku', tag: 'ELF', tone: 'host' }, { name: '45 4c 46', desc: 'litery E, L, F', tag: 'ELF', tone: 'host' }, { name: 'plik na dysku', desc: 'nie ma go', tag: 'brak', tone: 'no' }],
      note: 'Zapisz obszar przed restartem.' }] },
    { plik: 'memfd', pytania: [13, 14, 15, 68, 85], svg: ['przeplyw', {
      title: 'Program, którego nie było na dysku',
      alt: 'Uruchomienie z memfd.',
      steps: [{ code: 'memfd', lines: ['plik tylko', 'w pamięci'], tone: 'no' }, { code: 'proces', lines: ['link exe:', '/memfd:'], tone: 'host' }, { code: 'kopia', lines: ['/proc/PID/exe', 'na nośnik'], tone: 'ok' }, { code: 'stop', lines: ['dopiero', 'teraz'], tone: 'ok' }],
      note: 'Po zatrzymaniu procesu nie ma czego kopiować.' }] },
    { plik: 'deleted', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Dwa razy (deleted)',
      alt: 'Link exe procesu.',
      rows: [{ name: '/usr/sbin/nginx', desc: 'pakiet zmieniono godzinę temu', tag: 'uruchom ponownie', tone: 'ok' }, { name: '/memfd:', desc: 'na dysku nigdy nie był', tag: 'zbadaj', tone: 'no' }],
      note: 'Bez restartu działa stara, dziurawa wersja.' }] },
    { plik: 'rodzic', pytania: [19, 20, 21, 71], svg: ['warstwy', {
      title: 'Zapytaj o rodzica',
      alt: 'Dwa procesy svchost.exe.',
      rows: [{ name: '29 prawdziwych', desc: 'rodzic: services.exe', tag: 'System32', tone: 'ok' }, { name: 'podszywający się', desc: 'rodzic: explorer.exe', tag: 'katalog Pobrane', tone: 'no' }],
      note: 'Nazwa jest dobra u obu.' }] },
    { plik: 'ksero', pytania: [22, 23, 24, 75, 76], svg: ['przeplyw', {
      title: 'Zamazana kartka i jej ksero',
      alt: 'Hasło w pamięci JVM.',
      steps: [{ code: 'String', lines: ['hasło', 'powstaje'], tone: 'host' }, { code: 'char[]', lines: ['jego', 'kopia'], tone: 'host' }, { code: 'zerowanie', lines: ['char[]', 'czyste'], tone: 'ok' }, { code: 'String', lines: ['nadal', 'w pamięci'], tone: 'no' }],
      note: 'Hasło ma żyć krótko i dać się odwołać.' }] },
    { plik: 'smieci', pytania: [25, 26, 27, 74, 89], svg: ['warstwy', {
      title: 'Zdjęcie ze śmieciami czy bez?',
      alt: 'Dwa zrzuty sterty.',
      rows: [{ name: 'GC.heap_dump', desc: 'najpierw sprząta', tag: '8,7 MB', tone: 'net' }, { name: 'GC.heap_dump -all', desc: 'razem z odrzuconymi', tag: '50 MB', tone: 'host' }, { name: 'odrzucony String', desc: 'tylko w pełnym zrzucie', tag: 'TAK', tone: 'no' }],
      note: 'Zapisz w raporcie, który to był zrzut.' }] },
    { plik: 'heapdump', pytania: [28, 29, 30, 77, 78, 90, 97, 98], svg: ['przeplyw', {
      title: 'Pobierz sobie naszą pamięć',
      alt: '/actuator/heapdump.',
      steps: [{ code: 'GET', lines: ['bez', 'logowania'], tone: 'no' }, { code: '200', lines: ['duży', 'plik'], tone: 'no' }, { code: 'hasło bazy', lines: ['w środku', 'jest'], tone: 'no' }, { code: 'naprawa', lines: ['zamknij', 'i wymień hasła'], tone: 'ok' }],
      note: 'Sprawdź w logach, kto już pobrał.' }] },
    { plik: 'mapa', pytania: [31, 32, 33, 69], svg: ['warstwy', {
      title: 'Mapa innego miasta',
      alt: 'Symbole jądra.',
      rows: [{ name: 'inna wersja', desc: 'struktury są gdzie indziej', tag: 'bzdury', tone: 'no' }, { name: 'podobna wersja', desc: 'wygląda dobrze', tag: 'bywa błędna', tone: 'host' }, { name: 'ta sama', desc: 'PDB albo banner się zgadza', tag: 'procesy', tone: 'ok' }],
      note: '„Windows 10” to za mało, żeby wybrać mapę.' }] },
    { plik: 'znika', pytania: [34, 35, 36, 70, 73, 93, 94], svg: ['warstwy', {
      title: 'Co zniknie najpierw?',
      alt: 'Kolejność zbierania.',
      rows: [{ name: 'RAM', desc: 'do wyłączenia komputera', tag: 'najpierw', tone: 'no' }, { name: 'dysk', desc: 'zostaje po wyłączeniu', tag: 'potem', tone: 'ok' }, { name: 'logi w SIEM', desc: 'są w innym miejscu', tag: 'potem', tone: 'ok' }, { name: 'trwa szyfrowanie', desc: 'ratuj dane', tag: 'odetnij od razu', tone: 'host' }],
      note: 'Nie wyłączaj komputera z odruchu.' }] },
    { plik: 'buty', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'W butach po śladach',
      alt: 'Gdzie zapisać zrzut?',
      rows: [{ name: 'badany dysk C:', desc: 'nadpisuje usunięte pliki', tag: 'niszczy ślady', tone: 'no' }, { name: 'zewnętrzny nośnik', desc: 'zaszyfrowany', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Inny folder na C: to nadal ten sam dysk.' }] },
    { plik: 'dwiescie', pytania: [40, 41, 42], svg: ['warstwy', {
      title: '200 osób czyta hasła',
      alt: 'Zrzut w zgłoszeniu.',
      rows: [{ name: 'w zgłoszeniu', desc: 'hasła i cudze listy', tag: '200 osób', tone: 'no' }, { name: 'w magazynie sprawy', desc: 'w zgłoszeniu tylko numer', tag: 'kilka osób', tone: 'ok' }],
      note: 'Sprawdź, kto już pobrał plik.' }] },
    { plik: 'wnetrze', pytania: [43, 44, 45, 72], svg: ['warstwy', {
      title: 'Notatnik z obcym wnętrzem',
      alt: 'Process hollowing.',
      rows: [{ name: 'nazwa', desc: 'notepad.exe', tag: 'prawdziwa', tone: 'ok' }, { name: 'plik na dysku', desc: 'podpisany', tag: 'prawdziwy', tone: 'ok' }, { name: 'kod w pamięci', desc: 'inny niż w pliku', tag: 'podmieniony', tone: 'no' }],
      note: 'Skan pliku nic tu nie znajdzie.' }] },
    { plik: 'kartka', pytania: [46, 47, 48, 87, 88], svg: ['warstwy', {
      title: 'Kartka z numerem po rozmowie',
      alt: 'Wynik netscan.',
      rows: [{ name: 'CLOSED', desc: 'rozmowa się skończyła', tag: 'ślad', tone: 'net' }, { name: 'ESTABLISHED', desc: 'trwała w chwili zrzutu', tag: 'sprawdź', tone: 'host' }, { name: '168.63.129.16', desc: 'usługi Azure', tag: 'zwyczajne', tone: 'ok' }],
      note: 'Podaj stan i godzinę, a nie sam adres.' }] },
    { plik: 'uciete', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Nazwa się nie zmieściła',
      alt: 'Jeden program, dwa zapisy.',
      rows: [{ name: 'nazwa w pamięci', desc: '14 znaków', tag: 'WindowsAzureGu', tone: 'host' }, { name: 'pełna ścieżka', desc: '…GuestAgent.exe', tag: 'całość', tone: 'ok' }],
      note: 'W regule użyj pełnej ścieżki.' }] },
    { plik: 'swiadek', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Zabity jedyny świadek',
      alt: 'Program tylko w pamięci.',
      steps: [{ code: 'alarm', lines: ['obcy', 'proces'], tone: 'host' }, { code: 'kill', lines: ['proces', 'znika'], tone: 'no' }, { code: 'plik', lines: ['też', 'zniknął'], tone: 'no' }, { code: 'raport', lines: ['nie ma', 'czego badać'], tone: 'no' }],
      note: 'Najpierw kopia, potem zatrzymanie.' }] },
    { plik: 'papier', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Zawinięty w papier',
      alt: 'YARA na dysku i w pamięci.',
      rows: [{ name: 'plik na dysku', desc: 'spakowany', tag: '0 trafień', tone: 'host' }, { name: 'pamięć procesu', desc: 'rozpakowany', tag: 'trafienie', tone: 'ok' }],
      note: 'Zapisz regułę, adres i proces.' }] },
    { plik: 'zewnatrz', pytania: [58, 59, 60, 100], svg: ['warstwy', {
      title: 'Zdjęcie przez okno',
      alt: 'Dwa sposoby na kopię pamięci.',
      rows: [{ name: 'program w środku', desc: 'sam zmienia pamięć', tag: 'coś przesunie', tone: 'host' }, { name: 'migawka maszyny', desc: 'robiona z zewnątrz', tag: 'nic nie rusza', tone: 'ok' }],
      note: 'Od razu zapisz skrót, godzinę i wersję.' }] },
    { plik: 'punkty', pytania: [95, 96], svg: ['warstwy', {
      title: 'Kto przekroczył próg 3?',
      alt: 'Punkty za ślady.',
      rows: [{ name: 'A: Java', desc: '1 za kod, 2 za wątek, -1 za JIT', tag: '2', tone: 'ok' }, { name: 'B: Python', desc: '1 za kod, 3 za nagłówek', tag: '4', tone: 'no' }],
      note: 'Progi ustal na własnych serwerach.' }] },
    { plik: 'drzwi', pytania: [91, 92], svg: ['warstwy', {
      title: 'Do ilu drzwi nie zajrzałeś?',
      alt: 'Przegląd /proc.',
      rows: [{ name: 'sprawdzone', desc: 'link exe odczytany', tag: 'wiemy', tone: 'ok' }, { name: 'zakończone w trakcie', desc: 'proces już wyszedł', tag: 'pomiń', tone: 'net' }, { name: 'brak uprawnień', desc: 'link niedostępny', tag: 'policz i podaj', tone: 'host' }],
      note: 'Bez tej liczby wynik uspokaja za bardzo.' }] },
  ],
  '07': [
    { plik: 'zamek', pytania: [1, 2, 3, 65, 66, 100], svg: ['przeplyw', {
      title: 'Zamek, klucz i hasło LAB1',
      alt: 'Skąd wziął się adres?',
      steps: [{ code: '64 bajty', lines: ['zamknięte', 'na szyfr'], tone: 'host' }, { code: 'pętla XOR', lines: ['zdejmuje', 'szyfr'], tone: 'net' }, { code: 'LAB1', lines: ['zamek', 'puścił'], tone: 'ok' }, { code: 'serwer', lines: ['adres', 'i port'], tone: 'ok' }],
      note: 'Znacznik mówi, że wynik nie jest przypadkiem.' }] },
    { plik: 'skorowidz', pytania: [4, 5, 6, 62, 64, 81, 82], svg: ['przeplyw', {
      title: 'Od znanego słowa do sedna',
      alt: 'Droga przez 37 funkcji.',
      steps: [{ code: 'TEST', lines: ['widać go', 'w pliku'], tone: 'ok' }, { code: '001012c8', lines: ['funkcja', 'główna'], tone: 'net' }, { code: '00101290', lines: ['czyta', 'dane'], tone: 'host' }, { code: '00101200', lines: ['zdejmuje', 'szyfr'], tone: 'no' }],
      note: 'Pozostałe 33 funkcje możesz pominąć.' }] },
    { plik: 'ptrace', pytania: [7, 8, 9, 89, 90], svg: ['przeplyw', {
      title: '„Czy ktoś mnie śledzi?”',
      alt: 'Sprawdzenie debuggera.',
      steps: [{ code: 'ptrace', lines: ['zajmij', 'miejsce'], tone: 'net' }, { code: 'wynik 0', lines: ['nikt nie', 'patrzy'], tone: 'ok' }, { code: 'wynik -1', lines: ['ktoś już', 'patrzy'], tone: 'no' }, { code: 'kod 3', lines: ['program', 'wychodzi'], tone: 'no' }],
      note: 'Obserwuj z zewnątrz, bez debuggera.' }] },
    { plik: 'haslo', pytania: [10, 11, 12, 46, 47, 48], svg: ['przeplyw', {
      title: 'Najpierw hasło, potem rozmowa',
      alt: 'Sprawdzenie danych.',
      steps: [{ code: 'blok', lines: ['64', 'bajty'], tone: 'net' }, { code: 'LAB1?', lines: ['cztery', 'bajty'], tone: 'host' }, { code: 'port?', lines: ['czy jest', 'możliwy'], tone: 'host' }, { code: 'błąd', lines: ['gdy coś', 'nie pasuje'], tone: 'ok' }],
      note: 'Bez tego bełkot zamieni się w „adres”.' }] },
    { plik: 'znak', pytania: [13, 14, 15, 77], svg: ['warstwy', {
      title: 'Ta sama liczba, dwa odczyty',
      alt: 'Bajty ff ff ff ff.',
      rows: [{ name: 'jako int', desc: 'JG i JL', tag: '-1', tone: 'no' }, { name: 'jako uint', desc: 'JA i JB', tag: '4 294 967 295', tone: 'ok' }],
      note: 'Skok w asemblerze zdradza prawdziwy typ.' }] },
    { plik: 'strzalki', pytania: [16, 17, 18, 73], svg: ['warstwy', {
      title: 'Dwie strzałki czy trzy?',
      alt: 'Przesunięcie liczby ujemnej.',
      rows: [{ name: '80 00 00 00 >> 24', desc: 'z lewej jedynki', tag: 'ff ff ff 80', tone: 'no' }, { name: '80 00 00 00 >>> 24', desc: 'z lewej zera', tag: '00 00 00 80', tone: 'ok' }],
      note: 'SHR w asemblerze to >>> w Javie.' }] },
    { plik: 'stale', pytania: [19, 20, 21, 37, 38, 39, 74, 79, 80], svg: ['warstwy', {
      title: 'Liczby, które zdradzają algorytm',
      alt: 'Stałe w kodzie.',
      rows: [{ name: '0x67452301, 64 rundy', desc: 'ta sama stała', tag: 'MD5', tone: 'net' }, { name: '0x67452301, 80 rund', desc: 'ta sama stała', tag: 'SHA-1', tone: 'net' }, { name: '0x6a09e667', desc: 'inna stała', tag: 'SHA-256', tone: 'net' }, { name: '63 7c 77 7b', desc: 'początek tablicy', tag: 'AES', tone: 'net' }],
      note: 'Potem i tak zrób test na znanych danych.' }] },
    { plik: 'szukacz', pytania: [22, 23, 24, 75], svg: ['przeplyw', {
      title: 'Numer zamiast nazwy',
      alt: 'Funkcje szukane po starcie.',
      steps: [{ code: 'importy', lines: ['lista', 'milczy'], tone: 'host' }, { code: 'dlopen', lines: ['otwiera', 'bibliotekę'], tone: 'net' }, { code: 'skrót', lines: ['numer', 'funkcji'], tone: 'no' }, { code: 'connect', lines: ['po', 'rozwiązaniu'], tone: 'ok' }],
      note: 'Policz ten sam skrót dla znanych nazw.' }] },
    { plik: 'paczka', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Zdjęcie w dobrej chwili',
      alt: 'Program rozpakowuje się sam.',
      steps: [{ code: 'szyfr', lines: ['kod', 'nieczytelny'], tone: 'host' }, { code: 'rozpakowanie', lines: ['kod', 'w pamięci'], tone: 'net' }, { code: 'mprotect', lines: ['wolno', 'uruchamiać'], tone: 'no' }, { code: 'zrzut', lines: ['teraz', 'zapisz'], tone: 'ok' }],
      note: 'Badaj zawartość, a nie opakowanie.' }] },
    { plik: 'numery', pytania: [28, 29, 30, 93, 94], svg: ['warstwy', {
      title: 'Trzy numery w zapasie',
      alt: 'Lista serwerów w kodzie.',
      rows: [{ name: 'serwer 1', desc: 'odebrał w sandboxie', tag: 'widać', tone: 'host' }, { name: 'serwery 2, 3 i 4', desc: 'czekają, aż pierwszy zamilknie', tag: 'tylko w kodzie', tone: 'no' }],
      note: 'Najpierw blokuj znane, potem szukaj reszty.' }] },
    { plik: 'podpis', pytania: [31, 32, 33, 63], svg: ['warstwy', {
      title: 'Funkcja bez podpisu',
      alt: 'Nadawanie nazw.',
      rows: [{ name: 'FUN_00401000', desc: 'sam adres', tag: 'nic nie mówi', tone: 'host' }, { name: 'woła send', desc: 'ma gniazdo i bufor', tag: 'wysyła', tone: 'net' }, { name: 'wyslij_dane', desc: 'prawie pewne', tag: 'czytelne', tone: 'ok' }],
      note: 'Dopisz, na ile jesteś pewien.' }] },
    { plik: 'schowek', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Ctrl+V to też wysyłka',
      alt: 'Kod wklejony do modelu.',
      rows: [{ name: 'obcy serwis', desc: 'dane klienta w środku', tag: 'wyciek', tone: 'no' }, { name: 'narzędzie firmowe', desc: 'zasady są ustalone', tag: 'wolno', tone: 'ok' }],
      note: 'Zajrzyj do fragmentu, zanim go wkleisz.' }] },
    { plik: 'odtylu', pytania: [40, 41, 42, 67, 68, 78, 87, 88], svg: ['warstwy', {
      title: 'Czytaj od tyłu',
      alt: 'Bajty po znaczniku LAB1.',
      rows: [{ name: 'fb 20', desc: '0x20fb', tag: 'port 8443', tone: 'ok' }, { name: '2c 01', desc: '0x012c', tag: '300 sekund', tone: 'ok' }, { name: 'fb 20 po kolei', desc: '0xfb20', tag: '64288', tone: 'no' }],
      note: 'Najmniejszy bajt stoi pierwszy.' }] },
    { plik: 'strona', pytania: [43, 44, 45, 95, 96], svg: ['warstwy', {
      title: 'Numer strony w nowym wydaniu',
      alt: 'Na czym oprzeć regułę?',
      rows: [{ name: 'adres funkcji', desc: 'zmieni się po kompilacji', tag: 'nie', tone: 'no' }, { name: 'stałe algorytmu', desc: 'zostają', tag: 'tak', tone: 'ok' }, { name: 'kolejność kroków', desc: 'mnożenie, dodawanie, XOR', tag: 'tak', tone: 'ok' }],
      note: 'Sprawdź regułę na uczciwych plikach.' }] },
    { plik: 'klucz', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Klucz leży u użytkownika',
      alt: 'Sekret w pliku .so.',
      rows: [{ name: 'klucz w aplikacji', desc: 'każdy ma ten plik', tag: 'do wyjęcia', tone: 'no' }, { name: 'decyzja na serwerze', desc: 'klucz nic nie otwiera', tag: 'bezpieczniej', tone: 'ok' }],
      note: 'Brak nazw tylko spowolni szukanie.' }] },
    { plik: 'kartka', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Kartka zamazana po przeczytaniu',
      alt: 'Życie adresu w pamięci.',
      steps: [{ code: 'szyfr', lines: ['leży', 'w pliku'], tone: 'host' }, { code: 'tekst', lines: ['przez', 'chwilę'], tone: 'ok' }, { code: 'zera', lines: ['zamazany', 'od razu'], tone: 'no' }, { code: 'zrzut', lines: ['zrobiony', 'za późno'], tone: 'no' }],
      note: 'Odszyfruj dane z pliku własnym kodem.' }] },
    { plik: 'naklejka', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Straszna naklejka',
      alt: 'Plik nazwany ransomware.',
      rows: [{ name: 'nazwa pliku', desc: 'wpisał ją ktoś', tag: 'nic nie znaczy', tone: 'host' }, { name: 'otwiera pliki?', desc: 'sprawdź w kodzie', tag: 'nie', tone: 'ok' }, { name: 'szyfruje?', desc: 'sprawdź w kodzie', tag: 'nie', tone: 'ok' }],
      note: 'Opisz to, co program naprawdę umie.' }] },
    { plik: 'pudelko', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Kawałki w pudełku z numerkami',
      alt: 'Spłaszczony kod.',
      steps: [{ code: 'stan = 7', lines: ['kawałek', '7'], tone: 'host' }, { code: 'stan = 2', lines: ['kawałek', '2'], tone: 'host' }, { code: 'stan = 9', lines: ['kawałek', '9'], tone: 'host' }, { code: 'koniec', lines: ['prawdziwa', 'kolejność'], tone: 'ok' }],
      note: 'Śledź numerek, a nie linie z góry na dół.' }] },
    { plik: 'rejestry', pytania: [69, 70, 83, 84], svg: ['warstwy', {
      title: 'Kto co niesie?',
      alt: 'Linux na x64.',
      rows: [{ name: 'RDI', desc: 'dokąd zapisać', tag: '1. argument', tone: 'net' }, { name: 'RSI', desc: 'skąd czytać', tag: '2. argument', tone: 'net' }, { name: 'RDX', desc: 'ile bajtów', tag: '3. argument', tone: 'net' }, { name: 'RAX', desc: 'co wyszło', tag: 'wynik', tone: 'ok' }],
      note: 'W Windows pierwszy jest RCX.' }] },
    { plik: 'xor', pytania: [71, 72, 85, 86, 91, 92], svg: ['przeplyw', {
      title: 'XOR działa w obie strony',
      alt: 'Pierwszy bajt konfiguracji.',
      steps: [{ code: '0f', lines: ['bajt', 'w pliku'], tone: 'host' }, { code: '4c', lines: ['litera', 'L'], tone: 'ok' }, { code: '43', lines: ['0f XOR 4c', 'to klucz'], tone: 'net' }, { code: '0f', lines: ['43 XOR 4c', 'z powrotem'], tone: 'host' }],
      note: 'Liczba XOR ona sama daje zero.' }] },
    { plik: 'sasiad', pytania: [97, 98], svg: ['warstwy', {
      title: 'Pod 1024 mieszka ktoś inny',
      alt: 'Bufor na 1024 bajty.',
      rows: [{ name: 'indeks 0', desc: 'pierwszy', tag: 'dobry', tone: 'ok' }, { name: 'indeks 1023', desc: 'ostatni', tag: 'dobry', tone: 'ok' }, { name: 'indeks 1024', desc: 'za końcem', tag: 'cudze miejsce', tone: 'no' }],
      note: 'Czytaj najwyżej 1023 bajty.' }] },
  ],
  '08': [
    { plik: 'szanse', pytania: [61, 62, 63, 68, 81, 82], svg: ['warstwy', {
      title: 'Ile czasu zostało do pożaru?',
      alt: 'Szyfrowanie zaczęło się o 03:52.',
      rows: [{ name: 'czwartek 22:10', desc: 'obce logowanie przez VPN', tag: '2 dni i 5 h', tone: 'ok' }, { name: 'niedziela 00:20', desc: 'wysyłka 64 GB', tag: '3 h 32 min', tone: 'net' }, { name: 'niedziela 02:10', desc: 'ochrona wyłączona', tag: '1 h 41 min', tone: 'host' }, { name: 'niedziela 03:40', desc: 'kopie skasowane', tag: '12 min', tone: 'no' }],
      note: 'Wczesny alarm dla człowieka, późny dla automatu.' }] },
    { plik: 'skaner', pytania: [1, 2, 3, 87, 98], svg: ['warstwy', {
      title: 'Skaner dzwoni z domu',
      alt: 'Konto svc_skan.',
      rows: [{ name: 'co powinno robić', desc: 'skanować dokumenty w biurze', tag: 'zwyczajne', tone: 'ok' }, { name: '22:10', desc: 'VPN', tag: 'obcy człowiek', tone: 'no' }, { name: 'w nocy', desc: 'wysłało 64 GB', tag: 'obcy człowiek', tone: 'no' }],
      note: 'Konto urządzenia nie potrzebuje VPN.' }] },
    { plik: 'pytania', pytania: [4, 5, 6, 25, 26, 27, 78, 88], svg: ['warstwy', {
      title: 'Szybki i cierpliwy',
      alt: 'Siedem poleceń rozpoznania.',
      rows: [{ name: 'co minutę', desc: 'reguła: 5 w 10 minut', tag: 'alarm', tone: 'ok' }, { name: 'co 47 minut', desc: 'reguła: 5 w 10 minut', tag: 'cisza', tone: 'no' }, { name: 'co 47 minut', desc: 'druga: 5 w ciągu doby', tag: 'notatka', tone: 'host' }],
      note: 'Dwie reguły: jedna budzi, druga zostawia zadanie.' }] },
    { plik: 'boczne', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Boczne drzwi',
      alt: 'Nieznane zdalne sterowanie.',
      steps: [{ code: 'VPN', lines: ['główne', 'wejście'], tone: 'host' }, { code: '01:20', lines: ['boczne', 'drzwi'], tone: 'no' }, { code: 'VPN', lines: ['zamknięty', 'przez Was'], tone: 'ok' }, { code: 'oszust', lines: ['wchodzi', 'bokiem'], tone: 'no' }],
      note: 'Program spoza listy nie powinien ruszyć.' }] },
    { plik: 'ciezarowka', pytania: [10, 11, 12, 64, 65, 75], svg: ['warstwy', {
      title: 'Najpierw wywozi, potem podpala',
      alt: 'Dwa kłopoty naraz.',
      rows: [{ name: 'zaszyfrowane pliki', desc: 'kopia je odda', tag: 'da się', tone: 'ok' }, { name: '64 GB u oszusta', desc: 'kopia tego nie cofnie', tag: 'nie da się', tone: 'no' }],
      note: 'Ustal, co wyszło, bo trzeba kogoś zawiadomić.' }] },
    { plik: 'cisza', pytania: [13, 14, 15, 55, 56, 57], svg: ['przeplyw', {
      title: 'Strażnicy milkną po kolei',
      alt: 'EDR wyłączany co 9 sekund.',
      steps: [{ code: '02:10:00', lines: ['host 1', 'milczy'], tone: 'no' }, { code: '02:10:09', lines: ['host 2', 'milczy'], tone: 'no' }, { code: '02:10:18', lines: ['host 3', 'milczy'], tone: 'no' }, { code: 'centrala', lines: ['dzwoni do', 'dyżurnego'], tone: 'ok' }],
      note: 'Ping odpowiada, choć strażnika już nie ma.' }] },
    { plik: 'jednoslowo', pytania: [16, 17, 18, 19, 20, 21, 66, 67, 69, 70], svg: ['warstwy', {
      title: 'Jedno słowo różnicy',
      alt: 'Polecenie vssadmin delete shadows.',
      rows: [{ name: '/oldest', desc: 'co środę, jedna kopia', tag: 'porządki', tone: 'ok' }, { name: '/all', desc: 'wszystkie, na 22 hostach', tag: 'atak', tone: 'no' }],
      note: 'Reguła na samo vssadmin myli te dwa.' }] },
    { plik: 'noz', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Nóż w kuchni',
      alt: 'To samo rclone.',
      rows: [{ name: 'laptop programisty', desc: '3 GB dla klienta, za zgodą', tag: 'praca', tone: 'ok' }, { name: 'SRV-02 w nocy', desc: '64 GB do nowego celu', tag: 'alarm', tone: 'no' }],
      note: 'Pytaj kto, dokąd i ile, a nie czym.' }] },
    { plik: 'nasz', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Program nasz, ręce obce',
      alt: 'Narzędzie pomocy zdalnej.',
      rows: [{ name: 'dział pomocy', desc: 'laptop i zgłoszenie', tag: 'zwyczajne', tone: 'ok' }, { name: 'svc_skan', desc: 'serwer, bez zgłoszenia', tag: 'alarm', tone: 'no' }],
      note: 'Lista programów nie mówi, kto ich używa.' }] },
    { plik: 'pierwszy', pytania: [31, 32, 33, 97], svg: ['warstwy', {
      title: 'Pierwszego dnia wszyscy są nowi',
      alt: 'Reguła szukająca nowych celów.',
      rows: [{ name: 'dzień 1', desc: 'kopia zapasowa: 187 GB', tag: 'fałszywy alarm', tone: 'host' }, { name: 'po 14 dniach', desc: 'kopia jest znana', tag: 'cisza', tone: 'ok' }, { name: 'SRV-02', desc: 'inne konto, inny host', tag: 'alarm', tone: 'no' }],
      note: 'Wyjątek opisz w całości, nie samym adresem.' }] },
    { plik: 'dom', pytania: [34, 35, 36, 71, 80, 90], svg: ['warstwy', {
      title: 'Zapasowy klucz w tym samym domu',
      alt: 'Kto może skasować kopie?',
      rows: [{ name: 'ta sama domena', desc: 'administrator domeny', tag: 'skasuje', tone: 'no' }, { name: 'osobne konto', desc: 'inne hasło', tag: 'trudniej', tone: 'host' }, { name: 'niezmienna', desc: 'nikt przed terminem', tag: 'zostaje', tone: 'ok' }],
      note: 'Serwer niech tylko dokłada, bez kasowania.' }] },
    { plik: 'zielone', pytania: [37, 38, 39, 72, 100], svg: ['warstwy', {
      title: 'Zielone światło na pustym pudełku',
      alt: 'Czy kopia działa?',
      rows: [{ name: 'zadanie wykonane', desc: 'plik zapisany', tag: 'nie wiadomo', tone: 'host' }, { name: 'odtworzona baza', desc: 'wiersze się zgadzają', tag: 'działa', tone: 'ok' }],
      note: 'Odtwarzaj co tydzień, a nie raz na zawsze.' }] },
    { plik: 'wrocil', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Posprzątane, a klucz ma złodziej',
      alt: 'Druga runda szyfrowania.',
      steps: [{ code: 'niedziela', lines: ['serwery', 'odtworzone'], tone: 'ok' }, { code: 'konto', lines: ['oszust', 'nadal ma'], tone: 'no' }, { code: 'GPO', lines: ['zadanie', 'zostało'], tone: 'no' }, { code: 'poniedziałek', lines: ['znowu', 'zaszyfrowane'], tone: 'no' }],
      note: 'Najpierw zamknij wejścia, potem odtwarzaj.' }] },
    { plik: 'straszy', pytania: [43, 44, 45, 95, 96], svg: ['warstwy', {
      title: 'Niczego nie zepsuł, tylko ukradł',
      alt: 'Wymuszenie bez szyfrowania.',
      rows: [{ name: 'systemy', desc: 'działają', tag: 'całe', tone: 'ok' }, { name: 'trzy dokumenty', desc: 'prawdziwe', tag: 'wyciekły', tone: 'no' }, { name: 'hasła w plikach', desc: 'unieważnij', tag: 'wymień', tone: 'host' }],
      note: 'Zawiadom prawnika, klientów i urząd.' }] },
    { plik: 'telefon', pytania: [46, 47, 48, 77, 83, 84], svg: ['warstwy', {
      title: 'Telefon odebrany za późno',
      alt: '22 hosty, 40 plików na sekundę.',
      rows: [{ name: 'automat po 30 s', desc: '26 400 plików', tag: '13,3%', tone: 'ok' }, { name: 'po 60 s', desc: '52 800 plików', tag: '26,7%', tone: 'host' }, { name: 'po 225 s', desc: 'wszystkie', tag: '100%', tone: 'no' }, { name: 'człowiek po 10 min', desc: 'już po wszystkim', tag: '100%', tone: 'no' }],
      note: 'Na końcu zdąży tylko automat.' }] },
    { plik: 'granice', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Automat też potrzebuje granic',
      alt: 'Kogo wolno odciąć?',
      rows: [{ name: 'zwykły komputer', desc: 'od razu', tag: 'odetnij', tone: 'ok' }, { name: 'kontroler domeny', desc: 'zatrzyma całą firmę', tag: 'zadzwoń', tone: 'host' }, { name: 'ponad 50 naraz', desc: 'coś jest nie tak', tag: 'zadzwoń', tone: 'host' }],
      note: 'Zostaw przycisk do cofnięcia.' }] },
    { plik: 'kanarek', pytania: [52, 53, 54, 79, 91, 92], svg: ['warstwy', {
      title: 'Kto ruszył pułapkę?',
      alt: 'Zmiany w ciągu minuty.',
      rows: [{ name: 'kanarek i 1 plik', desc: 'ktoś zajrzał', tag: 'sprawdź', tone: 'net' }, { name: 'budowanie projektu', desc: 'setki plików, znany proces', tag: 'zwyczajne', tone: 'ok' }, { name: 'kanarek i 500', desc: 'różne pliki, jedno konto', tag: 'rozłącz', tone: 'no' }],
      note: 'Licz różne pliki, a nie zapisy.' }] },
    { plik: 'wtyczka', pytania: [58, 59, 60, 76], svg: ['warstwy', {
      title: 'Kabel sieciowy czy zasilanie?',
      alt: 'Zaszyfrowany komputer.',
      rows: [{ name: 'odetnij sieć', desc: 'pamięć zostaje', tag: 'najlepiej', tone: 'ok' }, { name: 'wyłącz prąd', desc: 'klucz i ślady znikają', tag: 'ostateczność', tone: 'host' }, { name: 'sformatuj', desc: 'dowody znikają', tag: 'nie teraz', tone: 'no' }],
      note: 'W pamięci może być klucz do plików.' }] },
    { plik: 'dwalata', pytania: [73, 74, 89], svg: ['warstwy', {
      title: 'Ile stracisz, a ile postoisz?',
      alt: 'RPO i RTO.',
      rows: [{ name: 'RPO', desc: 'ile danych przepadnie', tag: 'wstecz', tone: 'net' }, { name: 'RTO', desc: 'ile firma będzie stała', tag: 'do przodu', tone: 'net' }, { name: 'WAL na bieżąco', desc: 'przepada kilka minut', tag: 'RPO 1 h', tone: 'ok' }, { name: 'kopia nocna', desc: 'przepada do 24 godzin', tag: 'za dużo', tone: 'no' }],
      note: 'RAID nie chroni przed skasowaniem.' }] },
    { plik: 'celnosc', pytania: [85, 86], svg: ['warstwy', {
      title: '22 dobre, 12 na darmo',
      alt: '34 trafienia reguły vssadmin.',
      rows: [{ name: 'z ataku', desc: 'jeden dzień', tag: '22', tone: 'ok' }, { name: 'zwykła praca', desc: 'przez 14 dni', tag: '12', tone: 'host' }, { name: 'celność', desc: '22 z 34', tag: '64,7%', tone: 'net' }],
      note: 'W spokojnym miesiącu zostaną same pomyłki.' }] },
    { plik: 'dwanascie', pytania: [93, 94, 99], svg: ['przeplyw', {
      title: 'Dwanaście minut',
      alt: 'Od 03:40 do 03:52.',
      steps: [{ code: '03:40', lines: ['odetnij', 'hosty'], tone: 'no' }, { code: '03:41', lines: ['zablokuj', 'adm_domeny'], tone: 'no' }, { code: '03:42', lines: ['odetnij', 'kopie'], tone: 'host' }, { code: '03:43', lines: ['telefon', 'do dyżurnego'], tone: 'net' }],
      note: 'Opis próbki poczeka. Ćwicz to na hoście testowym.' }] },
  ],
  '09': [
    { plik: 'trzechswiadkow', pytania: [1, 2, 3, 61, 77, 82, 91], svg: ['warstwy', {
      title: 'Adres, pod który nikt nie dzwoni',
      alt: 'producent.example u trzech świadków.',
      rows: [{ name: 'tekst w pliku', desc: 'jest', tag: 'widać', tone: 'host' }, { name: 'kod', desc: 'nikt go nie używa', tag: 'nie', tone: 'ok' }, { name: 'ruch w sieci', desc: 'ani razu', tag: 'nie', tone: 'ok' }],
      note: 'Zapisz „nie blokować” i powód.' }] },
    { plik: 'zapas', pytania: [4, 5, 6, 62, 63, 72, 81], svg: ['przeplyw', {
      title: 'Drugi numer w kieszeni',
      alt: 'Serwer zapasowy.',
      steps: [{ code: 'statystyka-…', lines: ['numer', 'pierwszy'], tone: 'no' }, { code: 'sandbox', lines: ['odebrał', 'od razu'], tone: 'host' }, { code: 'zapas-…', lines: ['nikt nie', 'wybrał'], tone: 'host' }, { code: 'blokada', lines: ['oba', 'numery'], tone: 'ok' }],
      note: 'Wyłącz pierwszy, a zobaczysz drugi.' }] },
    { plik: 'dwazrodla', pytania: [7, 8, 9, 79, 85, 86], svg: ['warstwy', {
      title: 'Dwa źródła, te same słowa',
      alt: 'Konfiguracja programu.',
      rows: [{ name: 'w pliku', desc: 'zaszyfrowana', tag: 'nieczytelna', tone: 'host' }, { name: 'własny ekstraktor', desc: 'statystyka-libcache, port 80', tag: 'zgadza się', tone: 'ok' }, { name: 'pamięć procesu', desc: 'statystyka-libcache, port 80', tag: 'zgadza się', tone: 'ok' }],
      note: 'Gdy pola nie mają sensu, zwróć „nie rozpoznano”.' }] },
    { plik: 'dwazdania', pytania: [10, 11, 12, 65, 66, 84, 96], svg: ['warstwy', {
      title: 'Dwa zdania, jeden dowód',
      alt: 'Hasło z pliku .pgpass.',
      rows: [{ name: 'odczytał hasło', desc: 'linijka w strace', tag: 'wiadomo', tone: 'no' }, { name: 'wysłał hasło', desc: 'w ruchu tylko TEST', tag: 'nie wiadomo', tone: 'host' }, { name: 'co robić?', desc: 'obcy miał je w ręku', tag: 'wymień', tone: 'ok' }],
      note: 'Nie pisz „ukradł”, jeśli widać tylko odczyt.' }] },
    { plik: 'koszula', pytania: [13, 14, 15, 67, 75, 87], svg: ['warstwy', {
      title: 'Nowa koszula, ten sam człowiek',
      alt: 'Odmiana programu.',
      rows: [{ name: 'SHA-256', desc: 'zmienił się plik', tag: 'nie trafia', tone: 'no' }, { name: 'domena', desc: 'kupiono nową', tag: 'nie trafia', tone: 'no' }, { name: 'YARA', desc: 'algorytm i ścieżki', tag: 'trafia', tone: 'ok' }, { name: 'zachowanie', desc: 'cron i plik w .cache', tag: 'trafia', tone: 'ok' }],
      note: 'Skrót na dziś, zachowanie na dłużej.' }] },
    { plik: 'pospolite', pytania: [16, 17, 18, 25, 26, 27, 68, 69], svg: ['warstwy', {
      title: 'Jedno słowo i cały zestaw',
      alt: 'Test na 177 czystych plikach.',
      rows: [{ name: 'samo „crontabs”', desc: 'ma je też uczciwy program', tag: '1 pomyłka', tone: 'no' }, { name: 'cztery cechy', desc: 'dwie stałe, crontab i .cache', tag: '0 pomyłek', tone: 'ok' }],
      note: 'Stałe to kolor włosów, a nie odcisk palca.' }] },
    { plik: 'klasa', pytania: [19, 20, 21, 89, 90], svg: ['warstwy', {
      title: 'Jedna klasa to nie cały kraj',
      alt: 'Ta sama słaba reguła.',
      rows: [{ name: 'obraz Alpine', desc: '177 plików', tag: '1 pomyłka', tone: 'ok' }, { name: 'procent', desc: '1 ze 177', tag: '0,56%', tone: 'net' }, { name: '200 000 plików', desc: 'gdyby były podobne', tag: 'ok. 1130', tone: 'no' }],
      note: 'Sprawdź na własnych programach.' }] },
    { plik: 'zima', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'ZIMA to słowo, a nie grupa',
      alt: 'Kto napisał program?',
      rows: [{ name: 'napis ZIMA-2026', desc: 'wpisze go każdy', tag: 'słaby ślad', tone: 'host' }, { name: 'adres IP', desc: 'wynajęty serwer', tag: 'słaby ślad', tone: 'host' }, { name: 'serwery i kod', desc: 'wspólne z inną sprawą', tag: 'mocniejszy', tone: 'ok' }],
      note: 'Napisz „oznaczenie ZIMA-2026” i nic więcej.' }] },
    { plik: 'dzwonek', pytania: [28, 29, 30, 64], svg: ['warstwy', {
      title: 'Z jednego dzwonka nie poznasz rytmu',
      alt: 'Ile trzeba patrzeć?',
      rows: [{ name: 'krótko', desc: 'jedno żądanie', tag: 'brak rytmu', tone: 'no' }, { name: 'dłużej', desc: '3 żądania co 2 sekundy', tag: 'jest rytm', tone: 'ok' }, { name: 'crontab', desc: '*/20', tag: 'co 20 minut', tone: 'net' }],
      note: 'Podaj, co widziałeś, i co było w konfiguracji.' }] },
    { plik: 'numer', pytania: [31, 32, 33, 73, 76, 83], svg: ['warstwy', {
      title: 'Numer musi mieć dowód',
      alt: 'Techniki ATTACK z tej próbki.',
      rows: [{ name: 'T1552.001', desc: 'odczyt .pgpass', tag: 'strace', tone: 'ok' }, { name: 'T1053.003', desc: 'wpis w crontab', tag: 'strace', tone: 'ok' }, { name: 'T1071.001', desc: '3 razy POST', tag: 'log HTTP', tone: 'ok' }, { name: 'T1003', desc: 'haseł z systemu nie brał', tag: 'brak dowodu', tone: 'no' }],
      note: 'Przeczytaj opis techniki, a nie samą nazwę.' }] },
    { plik: 'kruche', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Wystarczył jeden bajt',
      alt: 'Blokada samego skrótu.',
      steps: [{ code: 'dzień 1', lines: ['blokada', 'SHA-256'], tone: 'ok' }, { code: 'dzień 2', lines: ['zmieniony', 'bajt'], tone: 'host' }, { code: 'dzień 2', lines: ['skrót', 'nie pasuje'], tone: 'no' }, { code: 'YARA', lines: ['nadal', 'trafia'], tone: 'ok' }],
      note: 'Każdą regułę sprawdź na odmianie.' }] },
    { plik: 'polecenie', pytania: [37, 38, 39, 80, 95], svg: ['warstwy', {
      title: '„Uważajcie” to nie polecenie',
      alt: 'Zalecenie w raporcie.',
      rows: [{ name: 'zachować ostrożność', desc: 'nikt nic nie zrobi', tag: 'źle', tone: 'no' }, { name: 'co?', desc: 'odebrać zapis do crontab', tag: 'czynność', tone: 'ok' }, { name: 'kto i kiedy?', desc: 'administrator, do piątku', tag: 'termin', tone: 'ok' }, { name: 'jak sprawdzić?', desc: 'próba zapisu się nie uda', tag: 'test', tone: 'ok' }],
      note: 'Kierownika poproś o jedną decyzję.' }] },
    { plik: 'klucze', pytania: [40, 41, 42, 78, 97, 98], svg: ['warstwy', {
      title: 'Klucze do całego domu',
      alt: 'Ta sama próbka, dwa konta.',
      rows: [{ name: 'jako root', desc: 'zapisuje /etc/crontabs', tag: 'udaje się', tone: 'no' }, { name: 'zwykły użytkownik', desc: 'zapisuje /etc/crontabs', tag: 'odmowa', tone: 'ok' }, { name: 'zamówienie w sklepie', desc: 'nadal działa', tag: 'sprawdź', tone: 'net' }],
      note: 'Najtańsza ochrona: nie dawaj root.' }] },
    { plik: 'klik', pytania: [43, 44, 45, 99, 100], svg: ['warstwy', {
      title: 'Raport, który zaprowadził do oszusta',
      alt: 'Adres w raporcie.',
      rows: [{ name: 'http://zly.example', desc: 'ktoś kliknie', tag: 'groźny', tone: 'no' }, { name: 'hxxp://zly[.]example', desc: 'można tylko przeczytać', tag: 'bezpieczny', tone: 'ok' }],
      note: 'Sprawdź też tabele i załączniki.' }] },
    { plik: 'mail', pytania: [46, 47, 48, 74], svg: ['warstwy', {
      title: 'Malware to nie zdjęcie z wakacji',
      alt: 'Jak przekazać próbkę?',
      rows: [{ name: 'w załączniku', desc: 'kopie u nieznanych osób', tag: 'źle', tone: 'no' }, { name: 'w magazynie', desc: 'lista osób z dostępem', tag: 'dobrze', tone: 'ok' }, { name: 'w wiadomości', desc: 'tylko SHA-256', tag: 'dobrze', tone: 'ok' }],
      note: 'TLP mówi, komu wolno pokazać raport.' }] },
    { plik: 'zegary', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Dwa zegarki, godzina różnicy',
      alt: 'To samo zdarzenie.',
      rows: [{ name: 'narzędzie A', desc: 'czas UTC', tag: '09:30', tone: 'net' }, { name: 'narzędzie B', desc: 'czas polski, zimą', tag: '10:30', tone: 'net' }, { name: 'raport', desc: 'UTC i czas lokalny', tag: 'oba', tone: 'ok' }],
      note: 'Bez tego skutek wyprzedzi przyczynę.' }] },
    { plik: 'kuzyn', pytania: [52, 53, 54, 88], svg: ['warstwy', {
      title: 'Bliźniak czy kuzyn?',
      alt: 'Jak trudny był test?',
      rows: [{ name: 'ten sam kod', desc: 'inne adresy i ziarno', tag: 'łatwy', tone: 'host' }, { name: 'inny kompilator', desc: 'inne instrukcje', tag: 'trudny', tone: 'ok' }, { name: 'inny algorytm', desc: 'inne stałe', tag: 'najtrudniejszy', tone: 'ok' }],
      note: 'W raporcie napisz, czego nie sprawdzono.' }] },
    { plik: 'budzik', pytania: [55, 56, 57, 92, 93, 94], svg: ['warstwy', {
      title: 'Budzik po złodzieju',
      alt: 'Czterdzieści serwerów.',
      rows: [{ name: 'S1', desc: 'próbka i ruch', tag: 'potwierdzony', tone: 'no' }, { name: 'S2', desc: 'sam wpis cron', tag: 'sprawdź całość', tone: 'host' }, { name: 'S3', desc: 'dawne pytanie do DNS', tag: 'sprawdź', tone: 'host' }, { name: 'pozostałe 37', desc: 'czy był tam agent?', tag: 'podaj, ile', tone: 'net' }],
      note: 'Bez agenta nie pisz, że serwer jest czysty.' }] },
    { plik: 'instalator', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Instalator robi to samo',
      alt: 'Zadanie i plik w .cache.',
      rows: [{ name: 'instalator', desc: 'podpis i znany pakiet', tag: 'wyjątek', tone: 'ok' }, { name: 'próbka', desc: 'bez podpisu, nieznany rodzic', tag: 'alarm', tone: 'no' }],
      note: 'Wyjątek na jeden program, a nie na cały .cache.' }] },
    { plik: 'zdolnosc', pytania: [70, 71], svg: ['warstwy', {
      title: 'Zrobił czy tylko umie?',
      alt: 'Zdanie w raporcie.',
      rows: [{ name: 'zapis do crontab', desc: 'widziano w strace', tag: 'zrobił', tone: 'no' }, { name: 'serwer zapasowy', desc: 'jest w kodzie', tag: 'umie', tone: 'host' }, { name: 'ten sam autor', desc: 'nikt nie sprawdził', tag: 'domysł', tone: 'net' }],
      note: 'Te trzy słowa trzymaj osobno.' }] },
  ],
};
