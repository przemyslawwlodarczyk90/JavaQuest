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
};
