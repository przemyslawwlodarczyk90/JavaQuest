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
};
