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
};
