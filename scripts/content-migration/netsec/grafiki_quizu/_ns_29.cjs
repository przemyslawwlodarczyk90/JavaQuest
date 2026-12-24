module.exports = {
  '01': [
    { plik: 'osiedle', pytania: [1, 2, 3, 81], svg: ['warstwy', {
      title: 'Jeden lokator, całe osiedle',
      alt: 'Ucinanie nazwy do dwóch etykiet.',
      rows: [{ name: 'sklep.pages.dev', desc: 'ten jest zły', tag: 'zamknij', tone: 'ok' }, { name: 'pages.dev', desc: 'i wszyscy sąsiedzi', tag: '4240 alertów', tone: 'no' }],
      note: 'Zamykaj mieszkanie, a nie osiedle.' }] },
    { plik: 'rodzice', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Pokój w domu z listy',
      alt: 'Sprawdź nazwę i jej rodziców.',
      steps: [{ code: 'logowanie', lines: ['.zla.example', 'nie ma'], tone: 'net' }, { code: 'zla.example', lines: ['jest', 'na liście'], tone: 'no' }, { code: 'example', lines: ['tu już', 'nie szukaj'], tone: 'host' }, { code: 'alert', lines: ['trafienie', 'po rodzicu'], tone: 'ok' }],
      note: 'Listy subdomen nigdy nie dopiszesz do końca.' }] },
    { plik: 'kropka', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Ten sam dom, inny napis',
      alt: 'ZLA.EXAMPLE. i zla.example',
      rows: [{ name: 'bez normalizacji', desc: 'dwa różne napisy', tag: 'cisza', tone: 'no' }, { name: 'po normalizacji', desc: 'jeden napis', tag: 'alert', tone: 'ok' }],
      note: 'Lista jest dobra. Zepsute jest porównanie.' }] },
    { plik: 'kierunek', pytania: [10, 11, 12, 16, 17, 18, 88], svg: ['warstwy', {
      title: 'Kto do kogo dzwoni?',
      alt: 'Ten sam adres z listy.',
      rows: [{ name: 'z listy do nas', desc: 'klamka zamknięta, 404', tag: 'raport dzienny', tone: 'host' }, { name: 'od nas na listę', desc: 'nasz serwer sam dzwoni', tag: 'odetnij', tone: 'no' }],
      note: 'Kierunek zmienia szum w incydent.' }] },
    { plik: 'hotel', pytania: [13, 14, 15, 63, 89, 90], svg: ['warstwy', {
      title: 'Pokój w hotelu ma nowego gościa',
      alt: 'Jak długo wskaźnik jest ważny?',
      rows: [{ name: 'IP w chmurze', desc: 'gość zmienia się szybko', tag: 'dni', tone: 'no' }, { name: 'domena', desc: 'trochę dłużej', tag: '30–90 dni', tone: 'host' }, { name: 'hash', desc: 'zawsze ten sam plik', tag: 'bez terminu', tone: 'ok' }],
      note: 'Stary wpis zostaw do przeglądania starych logów.' }] },
    { plik: 'kaptur', pytania: [19, 20, 21, 80, 100], svg: ['warstwy', {
      title: 'Przyszedł w kapturze i zapłacił',
      alt: 'Klient z sieci Tor.',
      rows: [{ name: 'kaptur', desc: 'sam niczego nie dowodzi', tag: 'trochę ryzyka', tone: 'host' }, { name: 'kaptur i pięć kart', desc: 'patrz na zachowanie', tag: 'sprawdź', tone: 'no' }],
      note: 'Zakaz dla kapturów odeśle dobrych klientów.' }] },
    { plik: 'pusta', pytania: [22, 23, 24, 95, 96], svg: ['warstwy', {
      title: 'Przyszła pusta kartka',
      alt: 'Import listy.',
      rows: [{ name: 'zdjąć blokady', desc: '„złodziei już nie ma”', tag: 'bez ochrony', tone: 'no' }, { name: 'zostawić wczorajszą', desc: 'i zawołać człowieka', tag: 'chroni dalej', tone: 'ok' }],
      note: 'Sprawdź kod, format i liczbę wpisów.' }] },
    { plik: 'klucz', pytania: [25, 26, 27], svg: ['warstwy', {
      title: '„Już tu nie mieszkamy”',
      alt: 'URLhaus i kod 410.',
      rows: [{ name: '404', desc: 'może jeszcze będzie', tag: 'sprawdź adres', tone: 'host' }, { name: '410', desc: 'nie wróci', tag: 'czytaj zasady', tone: 'no' }],
      note: 'Darmowy klucz schowaj w sejfie, a nie w kodzie.' }] },
    { plik: 'tlp', pytania: [28, 29, 30, 72, 73, 74, 75, 93, 94], svg: ['warstwy', {
      title: 'Komu wolno powtórzyć?',
      alt: 'TLP 2.0.',
      rows: [{ name: 'RED', desc: 'nikt poza rozmową', tag: 'pokój', tone: 'no' }, { name: 'AMBER+STRICT', desc: 'nie klienci', tag: 'firma', tone: 'host' }, { name: 'AMBER', desc: 'gdy to potrzebne', tag: 'firma i klienci', tone: 'host' }, { name: 'GREEN', desc: 'nie publiczny Internet', tag: 'społeczność', tone: 'ok' }, { name: 'CLEAR', desc: 'można publikować', tag: 'wszyscy', tone: 'net' }],
      note: 'To mówi, komu powiedzieć, a nie jak jest groźnie.' }] },
    { plik: 'kapitan', pytania: [31, 32, 33, 61, 62], svg: ['warstwy', {
      title: 'Kapitan pyta, czy wypływać',
      alt: 'Dane i wywiad.',
      rows: [{ name: 'wykaz termometrów', desc: '5000 hashy dla zarządu', tag: 'bez odpowiedzi', tone: 'no' }, { name: '„nie wypływaj jutro”', desc: 'pół strony i propozycja', tag: 'decyzja', tone: 'ok' }],
      note: 'Hashe daj systemom, a decyzje ludziom.' }] },
    { plik: 'gazety', pytania: [34, 35, 36, 79, 99], svg: ['warstwy', {
      title: 'Czterdzieści gazet',
      alt: 'Która kiedyś pomogła?',
      rows: [{ name: 'CERT Polska', desc: 'prawdziwe trafienia', tag: '3', tone: 'ok' }, { name: 'grupa branżowa', desc: 'prawdziwe trafienia', tag: '1', tone: 'ok' }, { name: 'pozostałe listy', desc: 'tysiące wpisów', tag: '0', tone: 'no' }],
      note: 'Licz trafienia, a nie strony.' }] },
    { plik: 'model', pytania: [37, 38, 39, 76, 97, 98], svg: ['przeplyw', {
      title: 'Wada w tym modelu',
      alt: 'CVE Tomcata w katalogu KEV.',
      steps: [{ code: 'KEV', lines: ['ktoś już', 'tędy wszedł'], tone: 'no' }, { code: 'SBOM', lines: ['jaka jest', 'wersja?'], tone: 'net' }, { code: 'warunki', lines: ['włączona', 'funkcja?'], tone: 'net' }, { code: 'decyzja', lines: ['łatka albo', 'powód'], tone: 'ok' }],
      note: '„Mamy Tomcata” to jeszcze nie odpowiedź.' }] },
    { plik: 'plotka', pytania: [40, 41, 42, 92], svg: ['warstwy', {
      title: 'Dwie gazety, jedna sąsiadka',
      alt: 'Dwa wpisy z jednego źródła.',
      rows: [{ name: 'kopia kopii', desc: 'ten sam świadek', tag: 'bez zmian', tone: 'no' }, { name: 'własne logi', desc: 'widzisz to sam', tag: 'pewność rośnie', tone: 'ok' }],
      note: 'Zapytaj, skąd oni to wiedzą.' }] },
    { plik: 'okna', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Balkon i piwnica',
      alt: 'Wspólne adresy w czterech listach.',
      rows: [{ name: 'wszystkie adresy', desc: 'z czterech źródeł', tag: '50 801', tone: 'net' }, { name: 'w co najmniej dwóch', desc: 'tyle się powtarza', tag: '408', tone: 'host' }],
      note: 'Każdy widzi inny kawałek ulicy. Żaden nie kłamie.' }] },
    { plik: 'wiezowiec', pytania: [46, 47, 48, 77], svg: ['warstwy', {
      title: 'Oszust wynajął pokój w wieżowcu',
      alt: 'Adres dostawcy CDN.',
      rows: [{ name: 'blokada adresu', desc: 'cały wieżowiec', tag: 'awaria stron', tone: 'no' }, { name: 'blokada domeny', desc: 'jeden pokój', tag: 'spokój', tone: 'ok' }],
      note: 'Listę wieżowców mają warninglists.' }] },
    { plik: 'jaskinia', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Zajrzał do jaskini w mundurze',
      alt: 'Otwarcie adresu phishingu.',
      rows: [{ name: 'firmowy laptop', desc: 'konto, sieć i pliki firmy', tag: 'ryzyko', tone: 'no' }, { name: 'osobna maszyna', desc: 'bez kont i sieci firmy', tag: 'za szybą', tone: 'ok' }],
      note: 'Jeśli już wszedł, sprawdź, czy podał hasło.' }] },
    { plik: 'admiral', pytania: [52, 53, 54, 70, 71, 91], svg: ['warstwy', {
      title: 'Kto mówi i co mówi',
      alt: 'Skala Admiralicji.',
      rows: [{ name: 'B2', desc: 'zwykle ma rację, brzmi dobrze', tag: 'raczej tak', tone: 'ok' }, { name: 'F6', desc: 'nie znam go, nie sprawdzę', tag: 'nie wiem', tone: 'host' }, { name: 'E5', desc: 'kłamał i brzmi źle', tag: 'raczej nie', tone: 'no' }],
      note: '„Nie wiem” to nie to samo co „fałsz”.' }] },
    { plik: 'cisza', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Nikt z listy nie przyszedł',
      alt: 'Miesiąc bez trafień.',
      rows: [{ name: '„brak włamań”', desc: 'tego nie wiesz', tag: 'za dużo', tone: 'no' }, { name: '„brak trafień”', desc: 'test kontrolną twarzą działa', tag: 'uczciwie', tone: 'ok' }],
      note: 'Najpierw sprawdź, czy kamery nagrywają.' }] },
    { plik: 'kartka', pytania: [58, 59, 60, 64, 65, 83, 84], svg: ['warstwy', {
      title: 'Kartka bez podpisu',
      alt: 'Co musi mieć wskaźnik?',
      rows: [{ name: 'kto', desc: 'źródło', tag: 'CERT Polska', tone: 'ok' }, { name: 'kiedy', desc: 'data i termin', tag: 'do 90 dni', tone: 'ok' }, { name: 'dlaczego', desc: 'powód wpisu', tag: 'phishing', tone: 'ok' }],
      note: 'Pokaż to od razu w alercie.' }] },
    { plik: 'trzy', pytania: [78, 85, 86, 87], svg: ['warstwy', {
      title: 'Trzy sita na te same listy',
      alt: 'Alerty i znalezione zdarzenia z czterech.',
      rows: [{ name: 'ucinanie nazw', desc: 'zespół zdąży 300 dziennie', tag: '4667, ma 3', tone: 'no' }, { name: 'dokładny napis', desc: 'gubi subdomeny', tag: '428, ma 1', tone: 'no' }, { name: 'rodzice i kierunek', desc: 'cztery i wszystkie dobre', tag: '4, ma 4', tone: 'ok' }],
      note: 'W firmie nikt nie poda Ci liczby ukrytych jajek.' }] },
  ],
  '02': [
    { plik: 'wytrych', pytania: [1, 2, 3, 4, 5, 6, 67, 80, 81, 96, 97], svg: ['warstwy', {
      title: 'Rzadki wytrych i zwykły zamek',
      alt: 'Co łączy dwie sprawy?',
      rows: [{ name: 'DynoWiper', desc: 'nikt go wcześniej nie widział', tag: 'mocny sznurek', tone: 'ok' }, { name: 'Impacket', desc: 'narzędzie z każdego sklepu', tag: 'słaby', tone: 'host' }, { name: 'FortiGate', desc: 'zamek ma go pół miasta', tag: 'prawie nic', tone: 'no' }],
      note: 'FortiGate był u wszystkich czterech i dalej niewiele znaczy.' }] },
    { plik: 'remont', pytania: [7, 8, 9, 10, 11, 12, 76], svg: ['warstwy', {
      title: '„Bo tam trwał remont”',
      alt: 'Pierwsza myśl w elektrociepłowni 2.',
      rows: [{ name: 'trwały prace', desc: 'pasuje do każdej wersji', tag: 'odłóż', tone: 'host' }, { name: 'turbina stanęła', desc: 'pasuje do każdej wersji', tag: 'odłóż', tone: 'host' }, { name: 'skan w logach', desc: 'przeczy dwóm wersjom', tag: 'licz', tone: 'ok' }],
      note: 'Fakt, który pasuje do wszystkiego, nic nie wybiera.' }] },
    { plik: 'ciasto', pytania: [13, 14, 15, 16, 17, 18, 74], svg: ['warstwy', {
      title: 'Ten sam przepis, nowe pieczenie',
      alt: 'Dwa pliki schtask.exe.',
      rows: [{ name: 'hash', desc: '53 minuty później był inny', tag: 'ucieka', tone: 'no' }, { name: 'zachowanie', desc: 'nadpisuje setki plików', tag: 'widać oba', tone: 'ok' }],
      note: 'EDR zatrzymał program, którego nikt wcześniej nie znał.' }] },
    { plik: 'klucz', pytania: [19, 20, 21, 91, 92], svg: ['warstwy', {
      title: 'Wszedł z kluczem',
      alt: 'Kill Chain i skradzione hasło.',
      rows: [{ name: 'dostarczenie', desc: 'nic nie dostarczono', tag: 'puste', tone: 'host' }, { name: 'exploit', desc: 'drzwi nie wyłamano', tag: 'puste', tone: 'host' }, { name: 'prawdziwe konto', desc: 'technika T1078', tag: 'pasuje', tone: 'ok' }],
      note: 'Puste kroki są w porządku. Nie wciskaj ich na siłę.' }] },
    { plik: 'diament', pytania: [22, 23, 24, 64, 65, 66, 83, 84], svg: ['warstwy', {
      title: 'Cztery pytania detektywa',
      alt: 'Diamond Model.',
      rows: [{ name: 'kto?', desc: 'przeciwnik', tag: 'może być puste', tone: 'host' }, { name: 'czym?', desc: 'zdolność', tag: 'DynoWiper', tone: 'no' }, { name: 'skąd?', desc: 'infrastruktura', tag: 'przejęty serwer', tone: 'no' }, { name: 'kogo?', desc: 'ofiara', tag: 'ciepłownia', tone: 'net' }],
      note: 'Zamki założysz bez odpowiedzi na pierwsze.' }] },
    { plik: 'wiezowiec', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Cztery tysiące sąsiadów',
      alt: 'Pivot po adresie CDN.',
      rows: [{ name: 'wspólny adres', desc: '4000 obcych domen', tag: 'to nie rodzina', tone: 'no' }, { name: 'rzadki szczegół', desc: 'ta sama próbka', tag: 'to trop', tone: 'ok' }],
      note: 'Skreśl wieżowiec, bo wróci przy każdej sprawie.' }] },
    { plik: 'horoskop', pytania: [28, 29, 30, 77], svg: ['warstwy', {
      title: 'Horoskop też się zgadza',
      alt: 'Błąd potwierdzania.',
      rows: [{ name: 'dziesięć dowodów za', desc: 'bo tylko takich szukał', tag: 'mało warte', tone: 'no' }, { name: 'jeden dowód przeciw', desc: 'może obalić teorię', tag: 'cenny', tone: 'ok' }],
      note: 'Zapytaj: co musiałbym zobaczyć, żeby się mylić?' }] },
    { plik: 'tablica', pytania: [31, 32, 33, 88], svg: ['przeplyw', {
      title: 'Ogłoszenie na tablicy',
      alt: 'Polityka domeny i zadanie.',
      steps: [{ code: 'napastnik', lines: ['wiesza', 'ogłoszenie'], tone: 'no' }, { code: 'polityka', lines: ['trafia do', 'wszystkich'], tone: 'host' }, { code: 'stacje', lines: ['wykonują', 'zadanie'], tone: 'no' }, { code: 'alarm', lines: ['przy nowym', 'ogłoszeniu'], tone: 'ok' }],
      note: 'Pilnuj tablicy, a nie wyglądu kartki.' }] },
    { plik: 'srubokret', pytania: [34, 35, 36, 98], svg: ['warstwy', {
      title: 'Dwaj z tym samym śrubokrętem',
      alt: 'Co wolno napisać w raporcie?',
      rows: [{ name: '„ta sama grupa”', desc: 'śrubokręt jest z każdego sklepu', tag: 'za dużo', tone: 'no' }, { name: '„działają podobnie”', desc: 'i podana pewność', tag: 'uczciwie', tone: 'ok' }],
      note: 'Oddziel to, co widziałeś, od tego, co myślisz.' }] },
    { plik: 'macierz', pytania: [37, 38, 39, 71, 72, 73, 78], svg: ['warstwy', {
      title: 'Kto ma najgorsze alibi?',
      alt: 'Dowody przeciw każdej hipotezie.',
      rows: [{ name: 'błąd ekipy', desc: 'dowody przeciw', tag: '5', tone: 'no' }, { name: 'widać z Internetu', desc: 'dowody przeciw', tag: '3', tone: 'host' }, { name: 'prywatny APN', desc: 'dowody przeciw', tag: '0', tone: 'ok' }],
      note: 'To kolejność, a nie procenty.' }] },
    { plik: 'kolko', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Żaden klucz nie pasuje',
      alt: 'Wszystkie hipotezy mają dużo przeciw.',
      rows: [{ name: 'najmniej zła', desc: 'nadal może być zła', tag: 'nie wybieraj', tone: 'no' }, { name: 'coś innego', desc: 'brakuje klucza na kółku', tag: 'dopisz', tone: 'ok' }],
      note: 'Potem przejrzyj wszystkie fakty od nowa.' }] },
    { plik: 'gwozdz', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Dom na jednym gwoździu',
      alt: 'Jeden dowód zmienia wynik.',
      rows: [{ name: 'zrzut ekranu', desc: 'każdy go zrobi w minutę', tag: 'słaby gwóźdź', tone: 'no' }, { name: 'oryginał', desc: 'i drugie, niezależne źródło', tag: 'mocny', tone: 'ok' }],
      note: 'Do sprawdzenia pisz „mniej pewne”.' }] },
    { plik: 'kartka', pytania: [46, 47, 48, 61, 62, 63], svg: ['przeplyw', {
      title: 'Jedna kartka dla zarządu',
      alt: 'Gdzie można było go zatrzymać?',
      steps: [{ code: 'wejście', lines: ['VPN bez', 'MFA'], tone: 'no' }, { code: 'obchód', lines: ['skan', 'sieci'], tone: 'host' }, { code: 'sterowanie', lines: ['tunel', 'na zewnątrz'], tone: 'host' }, { code: 'cel', lines: ['nadpisane', 'dyski'], tone: 'no' }],
      note: 'Im wcześniejszy krok, tym mniejsza szkoda.' }] },
    { plik: 'obchod', pytania: [49, 50, 51, 89, 90], svg: ['warstwy', {
      title: 'Obchodził dom przez jedenaście dni',
      alt: 'Od skanu do ataku.',
      rows: [{ name: '18 grudnia', desc: 'skan sieci APN', tag: 'można zauważyć', tone: 'ok' }, { name: '29 grudnia', desc: 'sterowniki stają', tag: 'za późno', tone: 'no' }],
      note: 'Obcy zagadujący wszystkich w małej sieci się wyróżnia.' }] },
    { plik: 'schowek', pytania: [52, 53, 54, 100], svg: ['warstwy', {
      title: 'Automat w ścianie',
      alt: 'Skrypt zostawiony na zaporze.',
      rows: [{ name: 'nowe hasła', desc: 'schowek działa dalej', tag: 'za mało', tone: 'no' }, { name: 'kopia sprzed włamania', desc: 'wgrana od nowa', tag: 'czysto', tone: 'ok' }, { name: 'logi gdzie indziej', desc: 'reset ich nie skasuje', tag: 'zostają', tone: 'ok' }],
      note: 'Kopia zrobiona po włamaniu może mieć schowek w środku.' }] },
    { plik: 'piwnice', pytania: [55, 56, 57, 75, 99], svg: ['warstwy', {
      title: 'Jeden klucz do stu piwnic',
      alt: 'Hasła na farmach.',
      rows: [{ name: 'jedno hasło', desc: 'zgubione raz', tag: 'wszystko stoi', tone: 'no' }, { name: 'osobne hasła i MFA', desc: 'zgubione raz', tag: 'jedna piwnica', tone: 'ok' }],
      note: 'Zamknij też przejścia między piwnicami.' }] },
    { plik: 'kurtka', pytania: [58, 59, 60, 68, 69, 70, 87], svg: ['warstwy', {
      title: 'Kurtka i nawyki',
      alt: 'Pyramid of Pain.',
      rows: [{ name: 'sposób działania', desc: 'miesiące nauki', tag: 'bardzo boli', tone: 'ok' }, { name: 'narzędzie', desc: 'napisać i sprawdzić', tag: 'boli', tone: 'ok' }, { name: 'adres, domena', desc: 'wynająć nowe', tag: 'drobiazg', tone: 'host' }, { name: 'hash', desc: 'skompilować jeszcze raz', tag: 'wcale nie boli', tone: 'no' }],
      note: 'Chodzi o ból złodzieja, a nie ofiary.' }] },
    { plik: 'polnoc', pytania: [85, 86], svg: ['warstwy', {
      title: 'Dlaczego o 12:00 jest wolno?',
      alt: 'Trzy hipotezy awarii.',
      rows: [{ name: 'ruch klientów', desc: 'żądań jest tyle samo', tag: 'odpada', tone: 'no' }, { name: 'odśmiecanie pamięci', desc: 'pauzy poniżej 20 ms', tag: 'odpada', tone: 'no' }, { name: 'raport w bazie', desc: 'przesuń na 13:00 i patrz', tag: 'sprawdź', tone: 'ok' }],
      note: 'Jeśli kłopot pójdzie za raportem, masz winnego.' }] },
    { plik: 'remis', pytania: [93, 94], svg: ['warstwy', {
      title: 'Dwóch podejrzanych, ten sam wynik',
      alt: 'Hipotezy 2, 2 i 6.',
      rows: [{ name: 'rzut monetą', desc: 'to nie jest wiedza', tag: 'nie rób', tone: 'no' }, { name: 'co ich rozróżni?', desc: 'log, osoba i termin', tag: 'zapisz', tone: 'ok' }, { name: 'co pomoże zawsze?', desc: 'hasła i dostęp', tag: 'zrób dziś', tone: 'ok' }],
      note: 'Na działanie nie trzeba czekać do rozstrzygnięcia.' }] },
    { plik: 'polka', pytania: [79, 82], svg: ['warstwy', {
      title: 'Od czego zacząć czytanie raportu?',
      alt: 'Fakty przed nazwą grupy.',
      rows: [{ name: 'fakty i strony', desc: 'potem modele', tag: 'dobrze', tone: 'ok' }, { name: 'najpierw nazwa grupy', desc: 'fakty same się ułożą', tag: 'źle', tone: 'no' }],
      note: 'MITRE ATTACK to półka z narzędziami, a nie przepis.' }] },
  ],
  '03': [
    { plik: 'wydanie', pytania: [1, 2, 3, 73, 74, 97, 98], svg: ['warstwy', {
      title: 'Numer wydania to nie adres',
      alt: 'Cztery liczby z kropkami.',
      rows: [{ name: 'firmware 13.5.3.0', desc: 'przeczytaj całe zdanie', tag: 'wersja', tone: 'host' }, { name: '127.0.0.1', desc: 'własny komputer', tag: 'nie wskaźnik', tone: 'host' }, { name: '185.200.177[.]10', desc: 'jest w tabeli raportu', tag: 'adres', tone: 'no' }],
      note: 'Prosty wzorzec: 6 trafień i ani jednego dobrego.' }] },
    { plik: 'nawias', pytania: [4, 5, 6, 78], svg: ['przeplyw', {
      title: 'Kropka w nawiasie',
      alt: 'Od raportu do reguły.',
      steps: [{ code: 'raport', lines: ['1.2.3[.]4', 'nie klikniesz'], tone: 'ok' }, { code: 'program', lines: ['zdejmuje', 'nawiasy'], tone: 'net' }, { code: 'kontrola', lines: ['czy adres', 'jest globalny'], tone: 'net' }, { code: 'reguła', lines: ['1.2.3.4', 'zwykły zapis'], tone: 'ok' }],
      note: 'Są też zapisy (.) i hxxp.' }] },
    { plik: 'polowki', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Hash przecięty na pół',
      alt: 'SHA-256 w wąskiej tabeli.',
      rows: [{ name: '32 znaki', desc: 'pierwszy wiersz', tag: 'udaje MD5', tone: 'no' }, { name: '32 znaki', desc: 'drugi wiersz', tag: 'udaje MD5', tone: 'no' }, { name: '64 znaki', desc: 'po sklejeniu', tag: 'SHA-256', tone: 'ok' }],
      note: '16 połówek to 8 prawdziwych hashy.' }] },
    { plik: 'numer', pytania: [10, 11, 12, 68, 69, 82, 90], svg: ['warstwy', {
      title: 'Ta sama paczka, ten sam numer',
      alt: 'Poprawka wskaźnika.',
      rows: [{ name: 'nowe id', desc: 'magazyn widzi nową paczkę', tag: '17 i zaraz 34', tone: 'no' }, { name: 'to samo id', desc: 'nowsze modified', tag: 'dalej 17', tone: 'ok' }],
      note: 'Tylko wtedy da się ją później anulować.' }] },
    { plik: 'skrzynki', pytania: [13, 14, 15, 72, 81], svg: ['przeplyw', {
      title: '„Jest jeszcze jedna skrzynka”',
      alt: '33 obiekty po 10.',
      steps: [{ code: '10', lines: ['more:', 'true'], tone: 'net' }, { code: '10', lines: ['more:', 'true'], tone: 'net' }, { code: '10', lines: ['more:', 'true'], tone: 'net' }, { code: '3', lines: ['more:', 'false'], tone: 'ok' }],
      note: 'Kto weźmie tylko pierwszą, ma 10 z 33.' }] },
    { plik: 'okienko', pytania: [16, 17, 18, 34, 35, 36, 80, 91], svg: ['warstwy', {
      title: 'Co mówi okienko?',
      alt: 'Kody serwera TAXII.',
      rows: [{ name: '401', desc: 'nie znam Cię', tag: 'popraw hasło', tone: 'no' }, { name: '403', desc: 'znam, ale tu nie wolno', tag: 'inna kolekcja', tone: 'no' }, { name: '406', desc: 'w tym formacie nie wydaję', tag: 'popraw Accept', tone: 'no' }, { name: '429', desc: 'za szybko', tag: 'poczekaj', tone: 'host' }],
      note: 'Tylko przy ostatnim warto po prostu ponowić.' }] },
    { plik: 'anuluj', pytania: [19, 20, 21, 89], svg: ['warstwy', {
      title: '„Anuluj tamtą paczkę”',
      alt: 'Odwołany adres.',
      rows: [{ name: 'patrzy tylko na id', desc: '„już ją mam”', tag: 'alarmuje dalej', tone: 'no' }, { name: 'patrzy na modified', desc: 'nowsza wersja: revoked', tag: 'milknie', tone: 'ok' }],
      note: 'Spóźniona stara wersja nie może nadpisać nowej.' }] },
    { plik: 'mleko', pytania: [22, 23, 24, 79, 83, 84], svg: ['warstwy', {
      title: 'Mleko z datą na marzec',
      alt: 'Ważność liczona od dnia zdarzenia.',
      rows: [{ name: 'adres, 12.2025', desc: 'jeszcze ważny', tag: 'alert', tone: 'no' }, { name: 'adres, 12.2026', desc: 'po terminie', tag: 'historia', tone: 'host' }, { name: 'ten sam plik', desc: 'hash się nie starzeje', tag: 'alert', tone: 'no' }],
      note: 'Patrz na datę w logu, a nie na dzisiejszą.' }] },
    { plik: 'poczatek', pytania: [25, 26, 27, 87, 88], svg: ['warstwy', {
      title: 'Był tu już wcześniej',
      alt: 'Od kiedy szukać?',
      rows: [{ name: 'od 29 grudnia', desc: 'dzień szkody', tag: 'gubi 20.12', tone: 'no' }, { name: 'od listopada', desc: 'pierwsza znana wizyta', tag: 'widzi wszystko', tone: 'ok' }],
      note: 'Nie znasz dnia? Weź początek miesiąca i napisz to.' }] },
    { plik: 'formularz', pytania: [28, 29, 30, 46, 47, 48, 75], svg: ['warstwy', {
      title: 'Formularz wypełniony pięknie',
      alt: 'Co sprawdza walidator?',
      rows: [{ name: 'brak pattern_type', desc: 'puste pole', tag: 'odrzuci', tone: 'ok' }, { name: 'google.com jako zły', desc: 'pola są pełne', tag: 'przepuści', tone: 'no' }],
      note: 'Czy to prawda, musisz sprawdzić sam.' }] },
    { plik: 'ulica', pytania: [31, 32, 33, 77, 93, 94], svg: ['warstwy', {
      title: 'Ulica zmieniła nazwę',
      alt: 'Technika odwołana w ATTACK 20.1.',
      rows: [{ name: 'T1562.013', desc: 'tak jest w raporcie', tag: 'zapisz', tone: 'host' }, { name: 'revoked-by', desc: 'strzałka w danych', tag: 'idź za nią', tone: 'net' }, { name: 'T1686.002', desc: 'nowy numer', tag: 'zapisz też', tone: 'ok' }],
      note: 'Ktoś z raportem w ręku będzie szukał starego.' }] },
    { plik: 'zegar', pytania: [37, 38, 39, 71], svg: ['warstwy', {
      title: 'Czyj zegar się liczy?',
      alt: 'Pytanie „co nowego?”.',
      rows: [{ name: 'zegar klienta', desc: 'spieszy 10 minut', tag: 'gubi paczki', tone: 'no' }, { name: 'zegar serwera', desc: 'Date-Added-Last', tag: 'ma wszystkie', tone: 'ok' }],
      note: 'Liczy się dzień dodania, a nie data raportu.' }] },
    { plik: 'odbior', pytania: [40, 41, 42, 92], svg: ['warstwy', {
      title: '„Wezmę, zobaczę”',
      alt: 'Odpowiedź 202.',
      rows: [{ name: '202', desc: 'paczka przyjęta', tag: 'nie wiadomo', tone: 'host' }, { name: 'status', desc: 'ile weszło, ile odrzucono', tag: '33 z 33', tone: 'ok' }],
      note: 'Ponowne wysyłanie tylko wydłuży kolejkę.' }] },
    { plik: 'list', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'List od obcego',
      alt: 'Opis wskaźnika ze skryptem.',
      rows: [{ name: 'pokazany jako HTML', desc: 'panel wykonuje polecenie', tag: 'groźne', tone: 'no' }, { name: 'pokazany jako tekst', desc: 'widać dziwny napis', tag: 'nieszkodliwe', tone: 'ok' }],
      note: 'Nazwa i opis też przychodzą z Internetu.' }] },
    { plik: 'kolejnosc', pytania: [49, 50, 51], svg: ['warstwy', {
      title: '„Najpierw A, potem B”',
      alt: 'FOLLOWEDBY i okno czasu.',
      rows: [{ name: 'split po apostrofie', desc: 'zostaje samo A', tag: 'alarm u każdego', tone: 'no' }, { name: 'parser', desc: 'rozumie albo mówi „nie umiem”', tag: 'uczciwie', tone: 'ok' }],
      note: 'Policz wzorce, których nie obsługujesz.' }] },
    { plik: 'rzeka', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Odhaczona i upuszczona do rzeki',
      alt: 'Kursor i dane.',
      rows: [{ name: 'najpierw kursor', desc: 'awaria: danych nie ma', tag: 'zguba', tone: 'no' }, { name: 'najpierw dane', desc: 'awaria: pobierze drugi raz', tag: 'powtórka', tone: 'host' }, { name: 'oba w transakcji', desc: 'albo wszystko, albo nic', tag: 'porządek', tone: 'ok' }],
      note: 'Powtórkę da się znieść, zguby nikt nie zauważy.' }] },
    { plik: 'sznurki', pytania: [55, 56, 57, 61, 64, 65, 67], svg: ['warstwy', {
      title: 'Sznurki między kartkami',
      alt: 'Obiekty i relacje STIX.',
      rows: [{ name: 'ipv4-addr', desc: 'sam adres', tag: 'rzecz', tone: 'net' }, { name: 'indicator', desc: '„to jest złe, bo…”', tag: 'wniosek', tone: 'host' }, { name: 'relationship', desc: 'wskazuje na DynoWiper', tag: 'sznurek', tone: 'ok' }],
      note: 'Bez sznurków zostaje goła lista adresów.' }] },
    { plik: 'naklejka', pytania: [58, 59, 60, 95, 96, 99], svg: ['warstwy', {
      title: 'Nikt nie czytał naklejki',
      alt: 'TLP przy wysyłce.',
      rows: [{ name: 'AMBER publicznie', desc: 'ma się odbić', tag: 'stop', tone: 'ok' }, { name: 'jeden adres', desc: 'od A GREEN, od B AMBER', tag: 'dwa wpisy', tone: 'ok' }],
      note: 'Scalony wpis nie powie, komu wolno go pokazać.' }] },
    { plik: 'magazyn', pytania: [62, 63, 66, 70, 76], svg: ['warstwy', {
      title: 'List, koperta i magazyn',
      alt: 'STIX, bundle i TAXII.',
      rows: [{ name: 'STIX', desc: 'formularz', tag: 'co jest w paczce', tone: 'net' }, { name: 'bundle', desc: 'koperta', tag: 'tylko niesie', tone: 'host' }, { name: 'TAXII', desc: 'magazyn z okienkiem', tag: 'jak odebrać', tone: 'ok' }],
      note: 'confidence to ocena wydawcy, a nie prawda.' }] },
    { plik: 'telefon', pytania: [85, 86, 100], svg: ['warstwy', {
      title: 'Jeden telefon czy dwa?',
      alt: 'Wzorzec z adresem i portem.',
      rows: [{ name: '[adres AND port]', desc: 'ta sama rozmowa', tag: 'dobrze', tone: 'ok' }, { name: '[adres] AND [port]', desc: 'mogą być dwie różne', tag: 'za szeroko', tone: 'no' }, { name: 'zla.example', desc: 'a www.zla.example?', tag: 'nie obejmie', tone: 'host' }],
      note: 'Wpis próbny rób na 192.0.2.0/24.' }] },
  ],
  '04': [
    { plik: 'autobus', pytania: [1, 2, 3, 64, 70, 71, 82, 87, 88], svg: ['warstwy', {
      title: 'Autobus na liście poszukiwanych',
      alt: 'Alerty Suricaty.',
      rows: [{ name: '8.8.8.8 na liście', desc: '2 prawdziwe i 40 fałszywych', tag: 'trafność 4,8%', tone: 'no' }, { name: 'po liście ostrzeżeń', desc: 'zostają same prawdziwe', tag: '2 alerty', tone: 'ok' }],
      note: 'Jedna reguła z dziesięciu robiła prawie cały hałas.' }] },
    { plik: 'szkic', pytania: [4, 5, 6, 63, 69], svg: ['przeplyw', {
      title: 'Szkic nie trafia na patrol',
      alt: 'Od atrybutu do reguły.',
      steps: [{ code: 'to_ids', lines: ['12 kartek', 'z gwiazdką'], tone: 'net' }, { code: 'szkic', lines: ['eksport', 'daje 0'], tone: 'no' }, { code: 'sprawdza', lines: ['druga', 'osoba'], tone: 'host' }, { code: 'published', lines: ['eksport', 'daje 10'], tone: 'ok' }],
      note: 'Gwiazdka bez zatwierdzenia nic nie wyśle.' }] },
    { plik: 'okladka', pytania: [7, 8, 9, 66, 67, 85, 86], svg: ['warstwy', {
      title: 'Co stoi na okładce teczki?',
      alt: 'Poziomy distribution.',
      rows: [{ name: '0', desc: 'nasza organizacja', tag: 'szkic klienta', tone: 'ok' }, { name: '1', desc: 'ten serwer', tag: 'społeczność', tone: 'net' }, { name: '2', desc: 'i sąsiednie serwery', tag: 'połączone', tone: 'host' }, { name: '3', desc: 'podają dalej bez końca', tag: 'wszyscy', tone: 'no' }, { name: '4', desc: 'lista gości', tag: 'trzy firmy', tone: 'ok' }],
      note: 'Czwórka nie znaczy „najszerzej”.' }] },
    { plik: 'sznurek', pytania: [10, 11, 12, 13, 14, 15, 93], svg: ['warstwy', {
      title: 'Ile waży sznurek?',
      alt: 'Korelacja w MISP.',
      rows: [{ name: 'adres z raportu CERT', desc: 'logował się do naszego VPN', tag: 'sprawdź zaraz', tone: 'no' }, { name: 'publiczny DNS', desc: 'wsiada tam całe miasto', tag: 'odetnij sznurek', tone: 'host' }],
      note: 'Sznurek każe otworzyć teczkę, a nie wydać wyrok.' }] },
    { plik: 'drzwi', pytania: [16, 17, 18, 72, 83], svg: ['warstwy', {
      title: 'Przy których drzwiach stoi patrol?',
      alt: 'Kierunek atrybutu.',
      rows: [{ name: 'ip-src', desc: 'przyszedł do nas', tag: 'pilnuj wejścia', tone: 'net' }, { name: 'ip-dst', desc: 'wyniósł tam dane', tag: 'pilnuj wyjścia', tone: 'no' }],
      note: 'Pomyłka daje regułę, która nigdy nie zadzwoni.' }] },
    { plik: 'ksiazka', pytania: [19, 20, 21, 73, 81, 95, 96], svg: ['warstwy', {
      title: 'Książka telefoniczna w kartotece',
      alt: 'Feed z 27 tysiącami adresów.',
      rows: [{ name: 'każdy jako zdarzenie', desc: 'nikt nic nie znajdzie', tag: 'bałagan', tone: 'no' }, { name: 'pamięć podręczna', desc: 'leży obok, można sprawdzić', tag: 'porządek', tone: 'ok' }, { name: 'opisana kampania', desc: 'kto, czym i po co', tag: 'importuj', tone: 'ok' }],
      note: 'Importuj historie, a nie gołe numery.' }] },
    { plik: 'klient', pytania: [22, 23, 24, 79], svg: ['warstwy', {
      title: 'Klient czeka w drzwiach',
      alt: 'Logowanie pyta MISP.',
      rows: [{ name: 'pytanie do MISP', desc: 'MISP ma zator', tag: '30 sekund', tone: 'no' }, { name: 'spis u siebie', desc: 'odświeżany w tle', tag: 'od razu', tone: 'ok' }],
      note: 'Gdy MISP nie działa, bierz ostatni spis.' }] },
    { plik: 'klucze', pytania: [25, 26, 27, 80, 97, 98], svg: ['warstwy', {
      title: 'Klucz do całego budynku',
      alt: 'Konta i klucze API.',
      rows: [{ name: 'jeden klucz admina', desc: 'zgubi go jeden system', tag: 'wszystko otwarte', tone: 'no' }, { name: 'każdy ma swój', desc: 'tylko do czytania', tag: 'jeden pokój', tone: 'ok' }],
      note: 'W logu widać wtedy, kto go użył.' }] },
    { plik: 'kregi', pytania: [28, 29, 30, 68], svg: ['przeplyw', {
      title: 'Krąg zmniejsza się z każdym krokiem',
      alt: 'Synchronizacja zdarzenia z poziomem 2.',
      steps: [{ code: 'u nas', lines: ['poziom', '2'], tone: 'host' }, { code: 'partner', lines: ['poziom', '1'], tone: 'net' }, { code: 'dalszy', lines: ['poziom', '0'], tone: 'ok' }, { code: 'dalej', lines: ['już nie', 'idzie'], tone: 'ok' }],
      note: 'Poziom 3 nie maleje i wędruje bez końca.' }] },
    { plik: 'naklejka', pytania: [31, 32, 33, 78, 90], svg: ['warstwy', {
      title: 'Naklejka i zamek',
      alt: 'TLP i distribution.',
      rows: [{ name: 'TLP:RED', desc: 'naklejka dla ludzi', tag: 'jeden pokój', tone: 'host' }, { name: 'distribution 3', desc: 'zamek dla serwera', tag: 'wysyła wszystkim', tone: 'no' }, { name: 'kontrola pary', desc: 'przed publikacją', tag: 'stop', tone: 'ok' }],
      note: 'Serwer naklejek nie czyta.' }] },
    { plik: 'kartki', pytania: [34, 35, 36, 65], svg: ['warstwy', {
      title: 'Dwadzieścia kartek „to autobus”',
      alt: 'Zgłoszenia fałszywych alarmów.',
      rows: [{ name: 'nikt nie czyta', desc: 'reguła dzwoni dalej', tag: '20 zgłoszeń', tone: 'no' }, { name: 'przegląd co tydzień', desc: 'ktoś zdejmuje gwiazdkę', tag: 'cisza', tone: 'ok' }],
      note: 'Po co zgłaszać, jeśli nic się nie zmienia?' }] },
    { plik: 'spis', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Spis autobusów sprzed trzech lat',
      alt: 'Stare warninglisty.',
      rows: [{ name: 'nowe linie', desc: 'na starym spisie ich nie ma', tag: 'fałszywy alarm', tone: 'no' }, { name: 'spis z dziś', desc: 'odświeża się sam', tag: 'dobrze', tone: 'ok' }],
      note: 'Niech woła, gdy odświeżenie się nie uda.' }] },
    { plik: 'garaz', pytania: [40, 41, 42, 91, 92], svg: ['warstwy', {
      title: 'Ciężarówka i garaż na rower',
      alt: 'Którą platformę wybrać?',
      rows: [{ name: 'jedna lista domen', desc: 'zwykłe pobranie z kontrolą', tag: 'skrypt', tone: 'ok' }, { name: 'wymiana z ISAC', desc: 'teczki i udostępnianie', tag: 'MISP', tone: 'ok' }, { name: 'mapa powiązań', desc: '8 GB na samą aplikację', tag: 'OpenCTI', tone: 'host' }],
      note: 'Policz też Elasticsearch, Redis i RabbitMQ.' }] },
    { plik: 'mapa', pytania: [43, 44, 45, 74, 75, 76], svg: ['przeplyw', {
      title: 'Mapa ze sznurkami',
      alt: 'Graf w OpenCTI.',
      steps: [{ code: 'wskaźnik', lines: ['wskazuje', 'na program'], tone: 'net' }, { code: 'program', lines: ['używa', 'techniki'], tone: 'host' }, { code: 'grupa', lines: ['używa', 'programu'], tone: 'no' }, { code: 'źródło', lines: ['przy każdej', 'strzałce'], tone: 'ok' }],
      note: 'Bez źródeł to tylko ładny obrazek.' }] },
    { plik: 'odcisk', pytania: [46, 47, 48, 99], svg: ['warstwy', {
      title: 'Odcisk palca i numer telefonu',
      alt: 'Dlaczego 10 reguł, a nie 12?',
      rows: [{ name: '10 adresów', desc: 'zapora patrzy na drogę', tag: 'Suricata', tone: 'ok' }, { name: '2 hashe', desc: 'trzeba dotknąć pliku', tag: 'EDR', tone: 'host' }, { name: '1 tekst', desc: 'bez gwiazdki to_ids', tag: 'tylko opis', tone: 'net' }],
      note: 'Razem 13 atrybutów.' }] },
    { plik: 'chodnik', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kartoteka na chodniku',
      alt: 'MISP dostępny z Internetu.',
      rows: [{ name: 'inny numer portu', desc: 'ten sam zamek', tag: 'to nic nie daje', tone: 'no' }, { name: 'VPN, MFA, łatki', desc: 'za furtką', tag: 'bezpieczniej', tone: 'ok' }],
      note: 'W środku są też tajemnice partnerów.' }] },
    { plik: 'notatka', pytania: [52, 53, 54, 84, 89], svg: ['warstwy', {
      title: 'Numer bez notatki',
      alt: 'Kontrola przed publikacją.',
      rows: [{ name: 'brak komentarza', desc: 'złodziej czy listonosz?', tag: 'odrzuć', tone: 'no' }, { name: '192.168.1.10', desc: 'u partnera to drukarka', tag: 'odrzuć', tone: 'no' }, { name: 'adres ofiary', desc: 'ofiary się nie ściga', tag: 'bez to_ids', tone: 'host' }],
      note: 'Puste pole ma blokować przycisk „publikuj”.' }] },
    { plik: 'strony', pytania: [55, 56, 57, 100], svg: ['warstwy', {
      title: 'Zmieniły się trzy strony',
      alt: 'Synchronizacja co minutę.',
      rows: [{ name: 'cała książka', desc: 'co minutę od nowa', tag: 'męczy oboje', tone: 'no' }, { name: 'co się zmieniło?', desc: 'filtr czasu', tag: 'trzy strony', tone: 'ok' }],
      note: 'Potem policz, czy wszystko doszło.' }] },
    { plik: 'pozar', pytania: [58, 59, 60, 94], svg: ['warstwy', {
      title: 'Jedyny egzemplarz',
      alt: 'Kopia zapasowa MISP.',
      rows: [{ name: 'RAID', desc: 'zepsuty dysk tak, pożar nie', tag: 'to nie kopia', tone: 'no' }, { name: 'baza, pliki, klucze', desc: 'w innym miejscu', tag: 'kopia', tone: 'ok' }, { name: 'próba odtworzenia', desc: 'otwórz ją naprawdę', tag: 'pewność', tone: 'ok' }],
      note: 'Nieotwierana kopia to tylko nadzieja.' }] },
    { plik: 'teczka', pytania: [61, 62, 77], svg: ['warstwy', {
      title: 'Kartka, teczka, sprawa',
      alt: 'Co jest czym?',
      rows: [{ name: 'atrybut', desc: 'jeden adres albo hash', tag: 'kartka', tone: 'net' }, { name: 'zdarzenie', desc: 'cały raport', tag: 'teczka', tone: 'net' }, { name: 'TheHive', desc: 'kto, co i do kiedy', tag: 'sprawa', tone: 'ok' }],
      note: 'Wiedza jest w MISP, a zadania w systemie spraw.' }] },
  ],
  '05': [
    { plik: 'warsztat', pytania: [1, 2, 3, 43, 44, 45], svg: ['warstwy', {
      title: 'Warsztat z drzwiami na ulicę',
      alt: 'Panel jenkins w Internecie.',
      rows: [{ name: 'inna nazwa', desc: 'krzak przed tymi samymi drzwiami', tag: 'nic nie daje', tone: 'no' }, { name: 'VPN i MFA', desc: 'drzwi za furtką', tag: 'naprawione', tone: 'ok' }],
      note: 'Naciśnij klamkę z zewnątrz i sprawdź.' }] },
    { plik: 'lokal', pytania: [4, 5, 6, 73, 91, 92], svg: ['przeplyw', {
      title: 'Tabliczka na pusty lokal',
      alt: 'promo2023 i usunięta usługa.',
      steps: [{ code: 'CNAME', lines: ['„sklep', 'za rogiem”'], tone: 'net' }, { code: 'lokal', lines: ['stoi', 'pusty'], tone: 'host' }, { code: 'ktoś obcy', lines: ['wynajmuje', 'go'], tone: 'no' }, { code: 'klienci', lines: ['idą prosto', 'do niego'], tone: 'no' }],
      note: 'Oddajesz lokal, to zdejmij tabliczkę.' }] },
    { plik: 'zeszyt', pytania: [7, 8, 9, 55, 56, 57, 68, 81], svg: ['warstwy', {
      title: 'Skreślone w zeszycie',
      alt: 'Hasło w historii Gita.',
      rows: [{ name: 'obecny plik', desc: 'wygląda czysto', tag: '0 haseł', tone: 'host' }, { name: 'poprzednie strony', desc: 'nadal czytelne', tag: '1 hasło', tone: 'no' }, { name: 'nowe hasło', desc: 'kopie tracą znaczenie', tag: 'zrób najpierw', tone: 'ok' }],
      note: 'Kserokopii nie odzyskasz. Zamek możesz wymienić.' }] },
    { plik: 'szyld', pytania: [10, 11, 12, 83, 84], svg: ['warstwy', {
      title: 'Szyld, klucz i warsztat',
      alt: 'Wpływ razy łatwość.',
      rows: [{ name: 'klucz chmury', desc: 'leży na chodniku', tag: '5 × 5 = 25', tone: 'no' }, { name: 'Jenkins z MFA', desc: 'groźny, ale zamknięty', tag: '5 × 2 = 10', tone: 'host' }, { name: 'nazwa api w CT', desc: 'ma być widoczna', tag: '1 × 1 = 1', tone: 'ok' }],
      note: 'Najpierw podnieś klucz z chodnika.' }] },
    { plik: 'odwrot', pytania: [13, 14, 15, 97, 98], svg: ['warstwy', {
      title: 'Podpis na odwrocie kartki',
      alt: 'Dokument na stronie firmy.',
      rows: [{ name: 'metadane', desc: 'login, domena, serwer plików', tag: 'zdejmie automat', tone: 'ok' }, { name: 'obrazek w środku', desc: 'nazwa hosta na zrzucie', tag: 'zobaczy człowiek', tone: 'host' }],
      note: 'DOCX to ZIP. Autor jest w docProps/core.xml.' }] },
    { plik: 'klucze', pytania: [16, 17, 18, 77, 89, 90], svg: ['warstwy', {
      title: 'Obcy serwis zgubił klucze',
      alt: '14 adresów w wyciekach.',
      rows: [{ name: 'tej osobie', desc: 'co wyciekło i co zrobić', tag: 'po cichu', tone: 'ok' }, { name: 'całej firmie', desc: 'lista nazwisk na ścianie', tag: 'wstyd', tone: 'no' }, { name: 'hasło w mailu', desc: 'drugi wyciek', tag: 'nigdy', tone: 'no' }],
      note: 'Kogo ukarzesz, ten następnym razem nic nie powie.' }] },
    { plik: 'zero', pytania: [19, 20, 21, 78], svg: ['warstwy', {
      title: 'Zero to nie „silne”',
      alt: 'Pwned Passwords.',
      rows: [{ name: 'Haslo123!', desc: 'wystąpiło już', tag: '21 620 razy', tone: 'no' }, { name: 'Polska2026!', desc: 'jeszcze nie, ale łatwo zgadnąć', tag: '0 razy', tone: 'host' }],
      note: 'Zakaż nazwy firmy, miasta i roku.' }] },
    { plik: 'nazwisko', pytania: [22, 23, 24, 71, 72, 85, 86], svg: ['warstwy', {
      title: 'Oszust podaje całe nazwisko',
      alt: 'Fałszywe domeny z „allegro”.',
      rows: [{ name: 'pełna marka', desc: 'allegro i dopisek', tag: '11 892', tone: 'no' }, { name: 'literówka', desc: 'jedna zmieniona litera', tag: '6', tone: 'host' }],
      note: 'Szukaj całej nazwy marki, a literówki dodaj obok.' }] },
    { plik: 'przeprowadzka', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Książka sprzed przeprowadzki',
      alt: 'Obcy serwer w Shodanie.',
      rows: [{ name: 'data skanu', desc: 'po oddaniu adresu', tag: 'to już nie nasze', tone: 'ok' }, { name: 'data skanu', desc: 'przed oddaniem adresu', tag: 'to było nasze', tone: 'host' }],
      note: 'Skreśl i napisz dlaczego, bo wróci.' }] },
    { plik: 'plot', pytania: [28, 29, 30, 61, 62, 76, 95, 96], svg: ['warstwy', {
      title: 'Patrz z ulicy',
      alt: 'Granice przeglądu.',
      rows: [{ name: 'czytanie spisów', desc: 'CT, wyszukiwarki, archiwa', tag: 'wolno', tone: 'ok' }, { name: 'znaleziony klucz', desc: 'nie wkładaj go do zamka', tag: 'powiedz komu', tone: 'host' }, { name: 'dom sąsiada', desc: 'spoza listy', tag: 'stój i zapytaj', tone: 'no' }],
      note: 'Otwarte drzwi zgłoś od razu, nie na koniec miesiąca.' }] },
    { plik: 'zdjecia', pytania: [31, 32, 33, 75], svg: ['warstwy', {
      title: 'Zdjęcia z urodzin',
      alt: 'Dane zebrane ponad cel.',
      rows: [{ name: 'adresy służbowe', desc: 'potrzebne do naprawy', tag: 'zostają', tone: 'ok' }, { name: 'prywatne zdjęcia', desc: 'niepotrzebne do niczego', tag: 'usuń', tone: 'no' }],
      note: 'Publiczne dane człowieka nadal są danymi człowieka.' }] },
    { plik: 'dwiescie', pytania: [34, 35, 36, 69, 70, 99, 100], svg: ['warstwy', {
      title: 'Dwieście zdjęć domu',
      alt: 'Lista i plan.',
      rows: [{ name: '200 subdomen', desc: 'nie wiadomo, co i kto', tag: 'nikt nie zrobi', tone: 'no' }, { name: '6 pilnych z 12', desc: 'osoba i termin', tag: 'zrobione', tone: 'ok' }],
      note: 'Mierz, jak szybko zamykacie drzwi.' }] },
    { plik: 'zabki', pytania: [37, 38, 39, 65, 66, 67], svg: ['przeplyw', {
      title: 'Pięć pierwszych ząbków',
      alt: 'Sprawdzanie hasła bez wysyłania.',
      steps: [{ code: 'u Ciebie', lines: ['skrót', '40 znaków'], tone: 'ok' }, { code: 'wysyłasz', lines: ['tylko', '5 znaków'], tone: 'net' }, { code: 'serwer', lines: ['oddaje około', '2000 końcówek'], tone: 'net' }, { code: 'u Ciebie', lines: ['porównujesz', 'resztę'], tone: 'ok' }],
      note: 'Serwer nie wie, o który klucz pytasz.' }] },
    { plik: 'portier', pytania: [40, 41, 42, 93, 94], svg: ['warstwy', {
      title: 'Portier z zepsutym telefonem',
      alt: 'Pwned Passwords nie odpowiada.',
      rows: [{ name: 'czeka bez końca', desc: 'klienci stoją', tag: 'rejestracja stoi', tone: 'no' }, { name: '2 sekundy i lista', desc: 'długość i zakazane słowa', tag: 'wpuszcza', tone: 'ok' }, { name: 'hasło do kolejki', desc: 'dysk, kopie, logi', tag: 'nigdy', tone: 'no' }],
      note: 'Licznik pokaże, ilu nie sprawdzono.' }] },
    { plik: 'dowod', pytania: [46, 47, 48, 63, 79], svg: ['warstwy', {
      title: 'Dowód na cudze nazwisko',
      alt: 'Certyfikat z nieznanego urzędu.',
      rows: [{ name: 'CT', desc: 'kto i kiedy go wydał', tag: 'zobacz', tone: 'net' }, { name: 'CAA', desc: 'które urzędy mogą', tag: 'ogranicz', tone: 'ok' }, { name: 'konto DNS', desc: 'tędy to potwierdził', tag: 'sprawdź', tone: 'no' }],
      note: 'Samo unieważnienie nie zabierze mu kluczy do DNS.' }] },
    { plik: 'ogloszenie', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Marka i rocznik zamka',
      alt: 'Ogłoszenie o pracę.',
      rows: [{ name: 'dokładne wersje', desc: 'wie, jaki wytrych zabrać', tag: 'zbędne', tone: 'no' }, { name: 'Java i Spring', desc: 'kandydatowi wystarczy', tag: 'dobrze', tone: 'ok' }],
      note: 'I wymień zamek, jeśli jest stary.' }] },
    { plik: 'skrzynka', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Skrzynka jest, sklepu nie ma',
      alt: 'Podobna domena z rekordem MX.',
      rows: [{ name: 'brak strony', desc: 'to nie znaczy, że jest cicho', tag: 'nie uspokaja', tone: 'host' }, { name: 'rekord MX', desc: 'może wysyłać i odbierać listy', tag: 'blokuj w poczcie', tone: 'no' }],
      note: 'Poczekasz na sklep, a pierwszy ruch będzie jego.' }] },
    { plik: 'plan', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Plan pokojów na płocie',
      alt: 'Publiczne OpenAPI.',
      rows: [{ name: 'API dla klientów', desc: 'ma być znane', tag: 'na płot', tone: 'ok' }, { name: 'usługi wewnętrzne', desc: 'adresy hostów', tag: 'do środka', tone: 'no' }],
      note: 'To nie włamanie, ale gotowa mapa.' }] },
    { plik: 'rodzina', pytania: [64, 87, 88], svg: ['warstwy', {
      title: 'Co zdradza spis certyfikatów?',
      alt: 'Certificate Transparency.',
      rows: [{ name: 'jenkins', desc: 'imię i nazwisko', tag: 'widać', tone: 'host' }, { name: '*.k8s', desc: '„cała rodzina”', tag: 'bez imion', tone: 'ok' }, { name: 'sklep-lab-dostawa', desc: 'oszust też jest w spisie', tag: 'alarm', tone: 'no' }],
      note: 'Własne domeny wyklucz, a resztę sprawdzaj.' }] },
    { plik: 'uczciwie', pytania: [74, 80, 82], svg: ['warstwy', {
      title: 'Czego nie sprawdzono?',
      alt: 'Zdanie w raporcie.',
      rows: [{ name: '„nikt go nie użył”', desc: 'skąd wiesz?', tag: 'zgadywanie', tone: 'no' }, { name: '„było włamanie”', desc: 'skąd wiesz?', tag: 'zgadywanie', tone: 'no' }, { name: '„nie sprawdzaliśmy”', desc: 'i kto może to zrobić', tag: 'prawda', tone: 'ok' }],
      note: 'Obejście domu powtórz za kwartał.' }] },
  ],
  '06': [
    { plik: 'meta', pytania: [1, 2, 3, 63, 64, 65, 99, 100], svg: ['warstwy', {
      title: 'Kto wygrał o włos?',
      alt: 'Ranking podobieństwa technik.',
      rows: [{ name: '1. Medusa Group', desc: 'znana z okupu, tu nie pasuje', tag: '0,312', tone: 'no' }, { name: '2. Chimera', desc: 'różnica bez znaczenia', tag: '0,306', tone: 'host' }, { name: '22. Dragonfly', desc: 'tego wskazała infrastruktura', tag: 'daleko', tone: 'ok' }],
      note: 'Na liście zawsze ktoś jest pierwszy.' }] },
    { plik: 'dlugopis', pytania: [4, 5, 6, 67, 84, 87, 88], svg: ['warstwy', {
      title: 'Niebieski długopis',
      alt: 'Ile grup używa tej techniki?',
      rows: [{ name: 'T1078', desc: 'prawdziwe konto, robi to tłum', tag: '70 ze 178', tone: 'no' }, { name: 'T1484', desc: 'polityka domeny, już rzadziej', tag: '6 ze 178', tone: 'host' }, { name: 'T1602', desc: 'kopia ustawień, prawie podpis', tag: '1 ze 178', tone: 'ok' }],
      note: 'Rzadkie może być też tylko rzadko opisane.' }] },
    { plik: 'pseudonim', pytania: [7, 8, 9, 71, 72], svg: ['warstwy', {
      title: 'Jeden człowiek, trzy pseudonimy',
      alt: 'Nazwy tej samej grupy.',
      rows: [{ name: 'MITRE', desc: 'numer i nazwa', tag: 'Dragonfly', tone: 'net' }, { name: 'Microsoft', desc: 'pogoda', tag: 'Ghost Blizzard', tone: 'net' }, { name: 'CrowdStrike', desc: 'zwierzę', tag: 'Berserk Bear', tone: 'net' }],
      note: 'Policzeni osobno robią z jednej sprawy trzy.' }] },
    { plik: 'dwoch', pytania: [10, 11, 12, 95, 96], svg: ['warstwy', {
      title: 'Dwóch ludzi, jeden pseudonim',
      alt: 'Alias UAC-0056.',
      rows: [{ name: 'pierwszy z brzegu', desc: 'Ember Bear', tag: 'udaje wiedzę', tone: 'no' }, { name: 'oba wyniki', desc: 'Ember Bear i Saint Bear', tag: 'uczciwie', tone: 'ok' }],
      note: 'Zapisz też, kto i kiedy nadał nazwę.' }] },
    { plik: 'poczta', pytania: [13, 14, 15, 85], svg: ['warstwy', {
      title: 'Znaczek pocztowy to nie nadawca',
      alt: 'Kraj adresu IP.',
      rows: [{ name: '„adres jest w X”', desc: 'tak mówi baza', tag: 'fakt', tone: 'ok' }, { name: '„sprawca jest z X”', desc: 'Tor, VPN, cudzy serwer', tag: 'domysł', tone: 'no' }],
      note: 'List z tej poczty mógł nadać każdy.' }] },
    { plik: 'wytrych', pytania: [16, 17, 18, 58, 59, 60, 68, 69, 70], svg: ['przeplyw', {
      title: 'Wytrych z wypożyczalni',
      alt: 'Ransomware jako usługa.',
      steps: [{ code: 'pośrednik', lines: ['sprzedaje', 'klucze'], tone: 'host' }, { code: 'afiliant', lines: ['wchodzi', 'i kradnie'], tone: 'no' }, { code: 'operator', lines: ['daje', 'wytrych'], tone: 'net' }, { code: 'okup', lines: ['podział', 'zysku'], tone: 'no' }],
      note: 'Marka wytrycha nie powie, kto nim otwierał.' }] },
    { plik: 'telewizja', pytania: [19, 20, 21, 97, 98], svg: ['warstwy', {
      title: 'Nazwisko po dwóch godzinach',
      alt: 'Kiedy pytać, kto to był?',
      rows: [{ name: 'teraz', desc: 'zamknij sesję, wymień hasło', tag: 'bez nazwiska', tone: 'ok' }, { name: 'później', desc: 'sankcje, ubezpieczenie, sąd', tag: 'przyda się', tone: 'host' }],
      note: 'Czy zrobisz coś inaczej, gdy poznasz nazwę?' }] },
    { plik: 'artykuly', pytania: [22, 23, 24, 43, 44, 45], svg: ['warstwy', {
      title: 'O kim więcej napisano?',
      alt: '115 i 64 techniki.',
      rows: [{ name: '115 technik', desc: 'więcej raportów o grupie', tag: 'to nie siła', tone: 'host' }, { name: 'brak T1557', desc: 'nikt tego nie opisał', tag: 'nie „nie umie”', tone: 'no' }],
      note: 'Pytaj, czy interesuje go taka firma jak Twoja.' }] },
    { plik: 'portret', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Portret sprzed trzech lat',
      alt: 'Stary profil grupy.',
      rows: [{ name: 'wtedy', desc: 'bez ataków na chmurę', tag: 'nieaktualny', tone: 'no' }, { name: 'przegląd co kwartał', desc: 'osoba i data w kalendarzu', tag: 'świeży', tone: 'ok' }],
      note: '„W razie potrzeby” znaczy nigdy.' }] },
    { plik: 'telefon', pytania: [28, 29, 30, 77, 81, 91, 92], svg: ['przeplyw', {
      title: '„Dzień dobry, tu Jan z księgowości”',
      alt: 'Reset MFA przez telefon.',
      steps: [{ code: 'dzwoni', lines: ['zna datę', 'urodzenia'], tone: 'no' }, { code: 'rozłącz się', lines: ['weź numer', 'z systemu'], tone: 'ok' }, { code: 'oddzwoń', lines: ['czy to', 'naprawdę on?'], tone: 'ok' }, { code: 'po resecie', lines: ['zamknij', 'stare sesje'], tone: 'ok' }],
      note: 'Data urodzenia sprawdza tylko, czy ktoś ją zna.' }] },
    { plik: 'dzwonek', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Czterdzieści dzwonków w nocy',
      alt: 'Nękanie prośbami MFA.',
      rows: [{ name: 'prośba „zatwierdź”', desc: 'zaspany w końcu kliknie', tag: 'wpuszcza', tone: 'no' }, { name: 'passkey', desc: 'działa tylko u właściwych drzwi', tag: 'nie da się', tone: 'ok' }],
      note: 'Skoro prosi o MFA, hasło już zna.' }] },
    { plik: 'plecak', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Zadanie domowe z niespodzianką',
      alt: 'Fałszywa rekrutacja.',
      rows: [{ name: 'firmowy laptop', desc: 'klucze i dostęp do sieci', tag: 'wszystko naraz', tone: 'no' }, { name: 'osobna maszyna', desc: 'bez kont i kluczy', tag: 'pusty pokój', tone: 'ok' }],
      note: 'Uruchomić projekt to uruchomić cudzy kod.' }] },
    { plik: 'zloto', pytania: [37, 38, 39, 75, 76, 89, 90], svg: ['warstwy', {
      title: 'Szpieg czy fałszywe złoto?',
      alt: 'Dane CSIRT KNF za 2025 rok.',
      rows: [{ name: 'fałszywe inwestycje', desc: '40 225 z 41 751 domen', tag: 'codziennie', tone: 'no' }, { name: 'ataki DDoS', desc: 'na cały sektor', tag: '787', tone: 'host' }],
      note: 'Zacznij od tego, kto już puka do drzwi.' }] },
    { plik: 'gazeta', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Gazeta zostawiona na stole',
      alt: 'Komentarze po rosyjsku w kodzie.',
      rows: [{ name: 'gazeta', desc: 'kupisz w każdym kiosku', tag: 'łatwo podrobić', tone: 'no' }, { name: 'serwery i klucze', desc: 'drogie i własne', tag: 'trudniej', tone: 'ok' }],
      note: 'Zapisz gazetę, ale nie buduj na niej.' }] },
    { plik: 'noc', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Ten sam wytrych i ta sama noc',
      alt: 'Dwa hosty, jedna sprawa.',
      rows: [{ name: 'to jedna sprawa', desc: 'rzadki program, serwer, czas', tag: 'wysoka pewność', tone: 'ok' }, { name: 'to ta grupa', desc: 'osobne pytanie', tag: 'jeszcze nie', tone: 'host' }],
      note: 'Sprawdź, czy adres serwera nie siedzi w programie.' }] },
    { plik: 'maszyna', pytania: [49, 50, 51, 73, 74], svg: ['warstwy', {
      title: 'List pisany na maszynie',
      alt: 'Co CERT zrobił ze śladami?',
      rows: [{ name: 'infrastruktura', desc: 'w dużej części wspólna', tag: 'łączy', tone: 'ok' }, { name: 'DynoWiper', desc: 'podobny za mało', tag: 'bez nazwiska', tone: 'host' }, { name: 'LazyWiper', desc: 'prawdopodobnie pisał model', tag: 'nie nadaje się', tone: 'no' }],
      note: '„Nie wiadomo” to też porządny wynik.' }] },
    { plik: 'okna', pytania: [52, 53, 54, 80, 82, 93, 94], svg: ['warstwy', {
      title: 'Które okno zamknąć najpierw?',
      alt: 'Brak czujki razy znaczenie.',
      rows: [{ name: 'A: brak czujki', desc: '3 × (2 aktorów + 2 za wczesny)', tag: '12', tone: 'no' }, { name: 'E: brak czujki', desc: '3 × (1 + 2)', tag: '9', tone: 'host' }, { name: 'C: czujka częściowa', desc: '2 × (2 + 2)', tag: '8', tone: 'host' }],
      note: 'Dolicz też, jak bardzo by zabolało.' }] },
    { plik: 'naklejka', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Naklejka „działa”',
      alt: 'Niesprawdzona detekcja.',
      rows: [{ name: 'otwórz okno', desc: 'ma zadzwonić', tag: 'próba 1', tone: 'ok' }, { name: 'przewietrz normalnie', desc: 'ma milczeć', tag: 'próba 2', tone: 'ok' }, { name: 'bez prób', desc: 'wpisz „nie wiadomo”', tag: 'sama naklejka', tone: 'no' }],
      note: 'Dopiero obie próby dają prawo do naklejki.' }] },
    { plik: 'koszyki', pytania: [66, 83], svg: ['warstwy', {
      title: 'Dwa koszyki',
      alt: 'Miara Jaccarda.',
      rows: [{ name: 'wspólne', desc: 'T1078, T1021, T1003', tag: '3', tone: 'ok' }, { name: 'wszystkie różne', desc: '4 + 6 − 3', tag: '7', tone: 'net' }, { name: 'wynik', desc: '3 / 7', tag: '0,43', tone: 'host' }],
      note: 'Dzielisz przez oba koszyki razem.' }] },
    { plik: 'wiedza', pytania: [61, 62, 78, 79, 86], svg: ['warstwy', {
      title: 'Czego naprawdę potrzebuje SOC?',
      alt: 'Dopasowana nazwa i fakty.',
      rows: [{ name: '„to grupa Z”', desc: 'wynik z pierwszego miejsca', tag: 'zgadywanie', tone: 'no' }, { name: '„przejęto konto B”', desc: 'z logu, z godziną', tag: 'fakt', tone: 'ok' }, { name: '„brakuje logu VPN”', desc: 'kto go przyniesie?', tag: 'następny krok', tone: 'net' }],
      note: 'Broń konta i hosta, a nie nagłówka w gazecie.' }] },
  ],
  '07': [
    { plik: 'pilot', pytania: [1, 2, 3, 61], svg: ['warstwy', {
      title: 'Najpierw „lądujemy w Poznaniu”',
      alt: 'Kolejność w raporcie.',
      rows: [{ name: '1. wniosek', desc: 'co się dzieje i co robić', tag: 'minuta', tone: 'ok' }, { name: '2. fakty i ocena', desc: 'skąd to wiemy', tag: 'dla ciekawych', tone: 'net' }, { name: '3. historia', desc: 'jak działa silnik', tag: 'na koniec', tone: 'host' }],
      note: 'Po trzech zdaniach czytelnik ma znać decyzję.' }] },
    { plik: 'schody', pytania: [4, 5, 6, 68, 69, 91, 92], svg: ['warstwy', {
      title: 'Zdjęcie od połowy schodów',
      alt: 'Nowe domeny z nazwą Allegro na tydzień.',
      rows: [{ name: 'wcześniej', desc: 'średnia z 20 tygodni', tag: '389', tone: 'net' }, { name: 'szczyt w czerwcu', desc: 'pominięty w nagłówku', tag: '855', tone: 'no' }, { name: 'ostatnie 6 tygodni', desc: 'średnia', tag: '684', tone: 'host' }],
      note: 'Wzrost jest prawdziwy, a rekord nie.' }] },
    { plik: 'jednostka', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Sklepy to nie klienci',
      alt: 'Co znaczy 11 893?',
      rows: [{ name: 'domeny', desc: 'tyle jest wierszy na liście', tag: 'fakt', tone: 'ok' }, { name: 'oszukani ludzie', desc: 'jeden sklep: stu albo nikt', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Najpierw zapytaj, co stoi w jednym wierszu.' }] },
    { plik: 'nauczyciel', pytania: [10, 11, 12, 71], svg: ['warstwy', {
      title: 'Sam pytał i sam odpowiadał',
      alt: 'Skąd wzięło się 100%?',
      rows: [{ name: 'reguła wybrała grupę', desc: 'i ta sama ją sprawdza', tag: 'zawsze 100%', tone: 'no' }, { name: 'nowsze domeny', desc: 'których wcześniej nie widziała', tag: 'sprawdzian', tone: 'ok' }],
      note: 'Napisz, czym jest to 100%.' }] },
    { plik: 'brat', pytania: [13, 14, 15, 72, 73, 89, 90], svg: ['warstwy', {
      title: 'Brat właściciela pod drzwiami',
      alt: 'Siedem pomyłek R1.',
      rows: [{ name: 'vinted.co.uk', desc: 'prawdziwy, ale nie ma go na liście', tag: 'wpuść', tone: 'ok' }, { name: 'w teście', desc: '100 tysięcy popularnych witryn', tag: '7 pomyłek', tone: 'host' }, { name: 'w firmie', desc: '20 000 domen dziennie × 0,00007', tag: '1,4 dziennie', tone: 'host' }],
      note: 'Najpierw alert, a blokada po uzupełnieniu listy.' }] },
    { plik: 'mgla', pytania: [16, 17, 18, 63, 64, 65, 83, 84], svg: ['warstwy', {
      title: '„Chyba być może kiedyś”',
      alt: 'Słowo i liczba.',
      rows: [{ name: 'prawdopodobne', desc: 'częściej tak niż nie', tag: '55–80%', tone: 'net' }, { name: 'bardzo prawdopodobne', desc: 'rzadko się nie zdarzy', tag: '80–95%', tone: 'net' }, { name: 'niemal pewne', desc: 'prawie zawsze', tag: '95–99%', tone: 'net' }],
      note: 'Dodaj, co ma się stać i do kiedy.' }] },
    { plik: 'grunt', pytania: [19, 20, 21, 66, 67, 82], svg: ['warstwy', {
      title: 'Szansa i grunt pod nogami',
      alt: 'Dwie różne miary.',
      rows: [{ name: 'szansa', desc: 'jak często to się zdarzy', tag: '80–95%', tone: 'net' }, { name: 'pewność', desc: 'na ilu nogach stoi ocena', tag: 'jedno źródło', tone: 'host' }],
      note: 'Pisz je w dwóch osobnych zdaniach.' }] },
    { plik: 'klamka', pytania: [22, 23, 24, 96], svg: ['warstwy', {
      title: 'Drzwi bez klamki',
      alt: 'Adresy w raporcie.',
      rows: [{ name: 'hxxp i [.]', desc: 'widać, ale nie da się wejść', tag: 'zły adres', tone: 'ok' }, { name: 'zwykły link', desc: 'jedno kliknięcie', tag: 'tylko źródła', tone: 'host' }],
      note: 'Sprawdź też załączniki i przypisy.' }] },
    { plik: 'mechanik', pytania: [25, 26, 27, 79], svg: ['warstwy', {
      title: 'Pasażer i mechanik',
      alt: 'Dwa raporty z tych samych faktów.',
      rows: [{ name: 'zarząd', desc: 'ile, jak długo, jaka zgoda', tag: 'pół strony', tone: 'net' }, { name: 'SOC', desc: 'reguła, test, jak cofnąć', tag: 'strona', tone: 'net' }, { name: 'obsługa klienta', desc: 'co powiedzieć dzwoniącemu', tag: '5 zdań', tone: 'net' }],
      note: 'Jeden raport dla wszystkich nie pomoże nikomu.' }] },
    { plik: 'uwazajcie', pytania: [28, 29, 30, 74], svg: ['warstwy', {
      title: '„Uważajcie” znaczy nikt',
      alt: 'Zalecenie w raporcie.',
      rows: [{ name: 'wzmocnić czujność', desc: 'kto? co? do kiedy?', tag: 'nie do zrobienia', tone: 'no' }, { name: 'SOC włączy R1', desc: 'do 18 grudnia', tag: 'odhaczysz', tone: 'ok' }],
      note: 'Jeśli nie da się odhaczyć, to nie jest zadanie.' }] },
    { plik: 'grzyby', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Więcej grzybów czy grzybiarzy?',
      alt: 'Dlaczego przybyło domen?',
      rows: [{ name: 'więcej oszustów', desc: 'groźniej', tag: 'może', tone: 'host' }, { name: 'lepsze wykrywanie', desc: 'tak samo, tylko widać', tag: 'może', tone: 'host' }],
      note: 'Napisz o obu i obniż pewność.' }] },
    { plik: 'strona', pytania: [34, 35, 36, 77], svg: ['warstwy', {
      title: 'Wyrwana strona',
      alt: 'Błąd w raporcie.',
      rows: [{ name: 'usunięty po cichu', desc: 'ktoś ma kopię w folderze', tag: 'brak zaufania', tone: 'no' }, { name: 'korekta', desc: 'było, jest i dlaczego', tag: 'nauka', tone: 'ok' }],
      note: 'Stara wersja zostaje, tylko z dopiskiem.' }] },
    { plik: 'plotka', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Pięciu plotkarzy, jeden świadek',
      alt: 'Źródła, które cytują to samo.',
      steps: [{ code: 'blog', lines: ['jeden', 'wpis'], tone: 'net' }, { code: '5 stron', lines: ['cytuje', 'ten wpis'], tone: 'host' }, { code: 'raport', lines: ['„pięć', 'źródeł”'], tone: 'no' }, { code: 'prawda', lines: ['jest', 'jedno'], tone: 'ok' }],
      note: 'Idź po nitce do pierwszego wpisu.' }] },
    { plik: 'model', pytania: [40, 41, 42, 95], svg: ['warstwy', {
      title: 'Ładnie napisane i zmyślone',
      alt: 'Numer CVE od modelu.',
      rows: [{ name: 'automat', desc: 'jest data, TLP i termin', tag: 'sprawdzi formę', tone: 'ok' }, { name: 'człowiek', desc: 'czy ten numer jest w źródle', tag: 'sprawdzi prawdę', tone: 'ok' }, { name: '„czy na pewno?”', desc: 'pytanie do modelu', tag: 'nic nie sprawdzi', tone: 'no' }],
      note: 'Czego nie ma w źródle, tego nie ma w raporcie.' }] },
    { plik: 'bochenki', pytania: [43, 44, 45, 78, 97, 98], svg: ['warstwy', {
      title: 'Kto zjadł te bochenki?',
      alt: 'Kwartał zespołu CTI.',
      rows: [{ name: 'raporty', desc: 'ile upieczono', tag: '12', tone: 'host' }, { name: 'wykonane działania', desc: '24 z 30', tag: '80%', tone: 'ok' }, { name: 'detekcje z trafieniem', desc: '3 z 9, reszta jeszcze czeka', tag: '33%', tone: 'net' }],
      note: 'Gdy liczysz bochenki, robią się mniejsze.' }] },
    { plik: 'sita', pytania: [46, 47, 48, 70], svg: ['warstwy', {
      title: 'Duże i małe sito',
      alt: 'Reguły R1 i R3.',
      rows: [{ name: 'R1', desc: 'marka jako cała etykieta', tag: '98,5%, błędów 7', tone: 'ok' }, { name: 'R3', desc: '„pl-” i cyfry', tag: '24,8%, 0 błędów', tone: 'host' }],
      note: 'Małe sito warto trzymać tylko za dużym.' }] },
    { plik: 'adnotacja', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Komu wolno to pokazać?',
      alt: 'Raport bez TLP.',
      rows: [{ name: 'brak oznaczenia', desc: 'partner zgaduje', tag: 'ryzyko', tone: 'no' }, { name: 'tylko w nazwie pliku', desc: 'zostaje w folderze', tag: 'ginie', tone: 'host' }, { name: 'na każdej stronie', desc: 'także na wyrwanej', tag: 'widać', tone: 'ok' }],
      note: 'O oznaczeniu decyduje autor.' }] },
    { plik: 'kaluza', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kałuża zmierzona co do milimetra',
      alt: '73,42% z dwóch przypadków.',
      rows: [{ name: '73,42%', desc: 'kalkulator lubi cyfry', tag: 'udawane', tone: 'no' }, { name: '55–80%', desc: 'i pewność niska', tag: 'uczciwie', tone: 'ok' }],
      note: 'Dwa stare przypadki nie dają setnych części.' }] },
    { plik: 'parasol', pytania: [55, 56, 57, 58, 59, 60, 80], svg: ['warstwy', {
      title: '60% na deszcz',
      alt: 'Decyzja bez pewności.',
      rows: [{ name: 'parasol', desc: 'tani i można go odłożyć', tag: 'weź', tone: 'ok' }, { name: 'przemoczony garnitur', desc: 'drogi i już się stało', tag: 'unikaj', tone: 'no' }],
      note: 'Podaj też godzinę prognozy, bo szybko się starzeje.' }] },
    { plik: 'brier', pytania: [75, 76, 85, 86, 87, 88, 99, 100], svg: ['warstwy', {
      title: 'Punkty karne za prognozy',
      alt: 'Wynik Briera.',
      rows: [{ name: '80% i zaszło', desc: '0,2 × 0,2', tag: '0,04', tone: 'ok' }, { name: '60% i nie zaszło', desc: '0,6 × 0,6', tag: '0,36', tone: 'no' }, { name: '10% i nie zaszło', desc: '0,1 × 0,1', tag: '0,01', tone: 'ok' }, { name: 'średnia', desc: '0,41 / 3', tag: '0,137', tone: 'net' }],
      note: 'Jedna albo dziesięć prognoz to jeszcze za mało.' }] },
  ],
  '08': [
    { plik: 'bus', pytania: [1, 2, 3, 61, 62, 76, 82], svg: ['warstwy', {
      title: 'Biały bus czy sposób włamania?',
      alt: 'Co znalazło atak w 25 900 zdarzeniach?',
      rows: [{ name: 'adresy i hashe', desc: '2 nieudane logowania', tag: '0 z ataku', tone: 'no' }, { name: 'nazwy z raportu', desc: 'Microsoft Update i inne', tag: '0 trafień', tone: 'no' }, { name: 'reguły technik', desc: 'to samo działanie', tag: '7 prawdziwych', tone: 'ok' }],
      note: 'Busa zmienia się w godzinę, a planu nie.' }] },
    { plik: 'vpn', pytania: [4, 5, 6, 72, 99], svg: ['warstwy', {
      title: 'Dwa konta bez MFA',
      alt: 'Które logowanie jest groźne?',
      rows: [{ name: 'serwis-klima', desc: 'stały adres, dwa razy dziennie', tag: 'znane', tone: 'host' }, { name: 'serwis-hmi', desc: 'nowy adres, 02:06 w nocy', tag: 'sprawdź teraz', tone: 'no' }, { name: 'MFA dla obu', desc: 'zamyka pierwszy krok ataku', tag: 'cel', tone: 'ok' }],
      note: 'Sama zmiana hasła nie zamyka otwartej sesji.' }] },
    { plik: 'partner', pytania: [7, 8, 9, 75], svg: ['warstwy', {
      title: 'Jak szeroki wyjątek?',
      alt: 'Partner bez MFA.',
      rows: [{ name: 'wszystkie konta', desc: 'ukryje też serwis-hmi', tag: 'za szeroki', tone: 'no' }, { name: 'jedno konto i adres', desc: 'z terminem, reszta alarmuje', tag: 'dobry', tone: 'ok' }],
      note: 'Wyjątek ma właściciela i datę końca.' }] },
    { plik: 'vss', pytania: [10, 11, 12, 13, 14, 15, 70], svg: ['warstwy', {
      title: 'To samo polecenie, trzy znaczenia',
      alt: 'vssadmin na trzech serwerach.',
      rows: [{ name: 'SRV-BACKUP', desc: 'svc_backup, codziennie 01:30', tag: 'kopia', tone: 'ok' }, { name: 'SRV-DC-2', desc: 'adm.ola, 14:00', tag: 'zapytaj', tone: 'host' }, { name: 'SRV-DC-1', desc: 'adm.zdalny, noc, potem reg save', tag: 'atak', tone: 'no' }],
      note: 'Rozstrzygają konto, host, godzina i następny krok.' }] },
    { plik: 'hasla', pytania: [16, 17, 18, 71, 85, 86], svg: ['przeplyw', {
      title: 'Jak wynosi się hasła domeny?',
      alt: 'Kopia bazy z kontrolera.',
      steps: [{ code: 'vssadmin', lines: ['migawka', 'dysku'], tone: 'no' }, { code: 'ntds.dit', lines: ['baza skrótów', 'haseł'], tone: 'no' }, { code: 'SYSTEM', lines: ['klucz do', 'odczytania'], tone: 'no' }, { code: 'krbtgt', lines: ['zmień hasło', 'dwa razy'], tone: 'ok' }],
      note: 'Trzeba zmienić hasła, a nie tylko zablokować jedno konto.' }] },
    { plik: 'polityka', pytania: [19, 20, 21, 66, 92], svg: ['przeplyw', {
      title: 'Jedna zmiana, 37 stacji',
      alt: 'Masowe zadanie z domeny.',
      steps: [{ code: 'adm.zdalny', lines: ['zmienia', 'politykę'], tone: 'no' }, { code: 'SYSVOL', lines: ['trzyma', 'jej pliki'], tone: 'host' }, { code: 'stacje', lines: ['pobierają', 'zadanie'], tone: 'no' }, { code: 'naprawa', lines: ['wycofaj', 'politykę'], tone: 'ok' }],
      note: 'Zadanie skasowane na stacji wróci z polityki.' }] },
    { plik: 'stroj', pytania: [22, 23, 24, 25, 26, 27, 40, 41, 42, 97], svg: ['warstwy', {
      title: 'Strój ekipy i cudza legitymacja',
      alt: 'Nazwa zadania i autor.',
      rows: [{ name: 'nazwa i autor', desc: 'Firma i svc_wdrozenia', tag: 'wdrożenie', tone: 'ok' }, { name: 'tylko nazwa', desc: 'Firma, ale inny autor', tag: 'alarm', tone: 'no' }],
      note: 'Nazwę może wpisać każdy.' }] },
    { plik: 'diag', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Te same polecenia, inna pora',
      alt: 'tasklist, netstat i arp do pliku.',
      rows: [{ name: 'adm.jan', desc: '11:00, własny laptop', tag: 'diagnostyka', tone: 'ok' }, { name: 'SRV-JUMP', desc: '02:36, pół godziny po VPN', tag: 'atak', tone: 'no' }],
      note: 'Zdradza dopiero to, co dzieje się potem.' }] },
    { plik: 'port', pytania: [31, 32, 33, 73, 98], svg: ['warstwy', {
      title: 'Numer portu czy zachowanie?',
      alt: 'Dwie reguły Suricaty.',
      rows: [{ name: '2908002: port', desc: '12 z 13 to synchronizacja', tag: '13 alertów', tone: 'host' }, { name: '2908001: zachowanie', desc: 'POST, PowerShell i ZIP', tag: '1 alert', tone: 'ok' }],
      note: 'Pierwsza pomaga szukać, druga może budzić.' }] },
    { plik: 'zip', pytania: [34, 35, 36, 37, 38, 39, 74, 96], svg: ['warstwy', {
      title: 'Dokąd idzie ta paczka?',
      alt: 'PowerShell wysyła ZIP.',
      rows: [{ name: 'artefakty.wew', desc: 'własny magazyn', tag: 'w porządku', tone: 'ok' }, { name: '192.0.2.77', desc: 'zaraz po kopii bazy haseł', tag: 'wyciek?', tone: 'no' }, { name: 'po HTTPS', desc: 'treści nie widać', tag: 'log z hosta', tone: 'host' }],
      note: 'Blokada nie cofnie tego, co już wyszło.' }] },
    { plik: 'oddzial', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Cisza z oddziału',
      alt: 'Brak zdarzeń 4698.',
      rows: [{ name: 'centrala', desc: 'log jest, zadań brak', tag: 'spokojnie', tone: 'ok' }, { name: 'oddział', desc: 'nie wysyła żadnych logów', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Porównaj listę komputerów z listą nadawców.' }] },
    { plik: 'wolno', pytania: [46, 47, 48, 67, 87, 88], svg: ['warstwy', {
      title: 'Napastnik zwolnił',
      alt: '5 stacji co 15 minut.',
      rows: [{ name: 'okno 10 minut', desc: 'najwyżej 5, próg 10', tag: 'cisza', tone: 'no' }, { name: 'po 30 minutach', desc: '5 + 5 + 5', tag: '15 stacji', tone: 'host' }, { name: 'okno doby', desc: 'próg 15, nowa nazwa', tag: 'alarm', tone: 'ok' }],
      note: 'Zostaw szybką regułę i dołóż wolną.' }] },
    { plik: 'podpis', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Podobny sposób to nie podpis',
      alt: 'Czy to Dragonfly?',
      rows: [{ name: 'te same techniki', desc: 'używa ich wiele grup', tag: 'za mało', tone: 'no' }, { name: 'wspólne serwery', desc: 'i klucze, rzadko przypadkiem', tag: 'mocny ślad', tone: 'ok' }],
      note: 'Pisz: techniki podobne do opisanych w raporcie.' }] },
    { plik: 'sciaga', pytania: [52, 53, 54, 80, 95], svg: ['warstwy', {
      title: 'Sprawdzian ze ściągą',
      alt: 'Co znaczy „działa”?',
      rows: [{ name: 'próbka autora', desc: 'z niej powstała reguła', tag: 'zawsze zda', tone: 'host' }, { name: 'inne próbki', desc: 'ta sama technika inaczej', tag: 'sprawdzian', tone: 'ok' }],
      note: 'Jeden wykryty sposób to pokrycie częściowe.' }] },
    { plik: 'os-ataku', pytania: [55, 56, 57, 63, 69, 79, 81], svg: ['przeplyw', {
      title: 'Osiem dni przed finałem',
      alt: 'Oś czasu ataku.',
      steps: [{ code: '06.12', lines: ['VPN', 'bez MFA'], tone: 'no' }, { code: '08.12', lines: ['zapora', 'port 445'], tone: 'no' }, { code: '11.12', lines: ['kopia', 'haseł'], tone: 'no' }, { code: '14.12', lines: ['zadanie na', '37 stacjach'], tone: 'no' }],
      note: 'Potwierdzony ciąg kończy hunt i otwiera incydent.' }] },
    { plik: 'repo', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Reguła, która zniknęła',
      alt: 'Skąd ma pochodzić reguła?',
      steps: [{ code: 'repozytorium', lines: ['wersja', 'i autor'], tone: 'net' }, { code: 'CI', lines: ['test', 'próbek'], tone: 'ok' }, { code: 'SIEM', lines: ['tylko', 'kopia'], tone: 'host' }, { code: 'aktualizacja', lines: ['CI wgra', 'ponownie'], tone: 'ok' }],
      note: 'Brakująca reguła nie krzyczy, tylko milczy.' }] },
    { plik: 'szum', pytania: [64, 65, 83, 84], svg: ['warstwy', {
      title: 'Ubyło szumu, nie prawdy',
      alt: 'Sigma przed wyjątkami i po nich.',
      rows: [{ name: 'przed', desc: '7 prawdziwych z 53', tag: '13%', tone: 'no' }, { name: 'po', desc: '7 prawdziwych z 9', tag: '78%', tone: 'ok' }],
      note: 'Liczba prawdziwych ma zostać taka sama.' }] },
    { plik: 'wyjatek', pytania: [89, 90], svg: ['warstwy', {
      title: 'Wyjątek, który wyłączył alarm',
      alt: 'Zespół kopii skarżył się na szum.',
      rows: [{ name: 'każdy vssadmin', desc: 'cichnie też kontroler domeny', tag: 'ślepota', tone: 'no' }, { name: 'konto i host kopii', desc: 'cichnie tylko SRV-BACKUP', tag: 'dobry', tone: 'ok' }],
      note: 'Po każdej zmianie sprawdź, czy SRV-DC-1 nadal dzwoni.' }] },
    { plik: 'harmonogram', pytania: [68, 78, 91], svg: ['warstwy', {
      title: 'Zapisane czy uruchomione?',
      alt: 'Zdarzenie 4698.',
      rows: [{ name: '4698', desc: 'zadanie wpisano', tag: 'zapis', tone: 'host' }, { name: 'Sysmon 1 lub 4688', desc: 'program naprawdę ruszył', tag: 'uruchomienie', tone: 'no' }],
      note: 'Bez logu procesów nie pisz, że program zadziałał.' }] },
    { plik: 'sprawa', pytania: [93, 94, 100], svg: ['warstwy', {
      title: 'Co łączy alerty w sprawę?',
      alt: 'Konto, host i okno czasu.',
      rows: [{ name: 'to samo konto', desc: 'ten sam człowiek lub złodziej', tag: 'łączy', tone: 'ok' }, { name: 'FGT-1', desc: 'przechodzą tędy wszyscy', tag: 'nie łączy', tone: 'no' }, { name: 'okno 24 godzin', desc: 'atak trwał ponad 8 dni', tag: 'za krótkie', tone: 'host' }],
      note: 'Bramka zlepiłaby obcych ludzi.' }] },
  ],
};
