module.exports = {
  '01': [
    { plik: 'ramy', pytania: [34, 35, 36, 73, 74, 75, 97, 98], svg: ['warstwy', {
      title: 'Przepis, dziennik i podglądanie sąsiadów',
      alt: 'Trzy dokumenty.',
      rows: [{ name: 'SSDF (NIST)', desc: 'co robić, 19 praktyk', tag: 'lista', tone: 'ok' }, { name: 'SAMM (OWASP)', desc: 'jak dobrze to robimy i co dalej', tag: 'droga', tone: 'ok' }, { name: 'BSIMM', desc: 'co robią inne firmy', tag: 'porównanie', tone: 'net' }],
      note: 'Plan buduj na własnym ryzyku, a nie na cudzych nawykach.' }] },
    { plik: 'triaz', pytania: [1, 2, 3], svg: ['przeplyw', {
      title: 'Skaner i próżnia',
      alt: 'Od wyniku do poprawki.',
      steps: [{ code: 'skaner', lines: ['300', 'wyników'], tone: 'host' }, { code: 'nikt', lines: ['żółto od', 'ośmiu miesięcy'], tone: 'no' }, { code: 'Ola, wtorek', lines: ['czyta', 'i wybiera'], tone: 'ok' }, { code: 'termin', lines: ['groźne', 'w 7 dni'], tone: 'ok' }],
      note: 'Drugi skaner dołożyłby drugą próżnię.' }] },
    { plik: 'dowod', pytania: [4, 5, 6, 79, 95, 96], svg: ['warstwy', {
      title: '„Tak” czy tak?',
      alt: 'Jedna odpowiedź w SAMM.',
      rows: [{ name: '„mamy szkolenia”', desc: 'bez dowodu', tag: '0', tone: 'no' }, { name: '„mamy szkolenia”', desc: 'program i lista obecności', tag: 'punkty', tone: 'ok' }],
      note: 'Każde pytanie ma własną listę warunków.' }] },
    { plik: 'plan', pytania: [7, 8, 9, 77, 82], svg: ['warstwy', {
      title: 'Dwanaście czy trzy?',
      alt: 'Koniec kwartału.',
      rows: [{ name: '12 inicjatyw', desc: 'każda zaczęta', tag: '0 skończonych', tone: 'no' }, { name: '3 inicjatywy', desc: 'każda ma właściciela i miarę', tag: '3 skończone', tone: 'ok' }],
      note: 'Dziewięć pozostałych poczeka na następny kwartał.' }] },
    { plik: 'champion', pytania: [10, 11, 12, 58, 59, 60, 76, 87, 88], svg: ['warstwy', {
      title: 'Pomaga czy odpowiada?',
      alt: 'Security champion.',
      rows: [{ name: 'po godzinach', desc: 'zapał bez czasu', tag: 'odejdzie', tone: 'no' }, { name: 'jedyny winny', desc: 'reszta przestaje myśleć', tag: 'przeciążony', tone: 'no' }, { name: '10–20% czasu', desc: 'pomaga, a odpowiada zespół', tag: 'działa', tone: 'ok' }],
      note: 'Gdy odpowiada jeden człowiek, wystarczy jego urlop.' }] },
    { plik: 'proznosc', pytania: [13, 14, 15, 91, 92], svg: ['warstwy', {
      title: 'Co zrobimy, gdy liczba spadnie?',
      alt: 'Dwa rodzaje miar.',
      rows: [{ name: '4213 skanów', desc: 'rośnie od samego klikania', tag: 'nic', tone: 'no' }, { name: 'czas naprawy', desc: 'dni od wykrycia', tag: 'przyspieszamy', tone: 'ok' }, { name: 'przed produkcją', desc: 'ile złapano u siebie', tag: 'więcej testów', tone: 'ok' }],
      note: 'Jeśli nic nie zrobimy, wybierzmy inną miarę.' }] },
    { plik: 'fazy', pytania: [16, 17, 18, 19, 20, 21, 37, 38, 39, 90], svg: ['przeplyw', {
      title: 'Im później, tym drożej',
      alt: 'Błąd w pomyśle.',
      steps: [{ code: 'kartka', lines: ['godzina', 'przy tablicy'], tone: 'ok' }, { code: 'kod', lines: ['dzień', 'pracy'], tone: 'ok' }, { code: 'test', lines: ['tydzień', 'poprawek'], tone: 'host' }, { code: 'po roku', lines: ['przebudowa', 'całości'], tone: 'no' }],
      note: 'Pytanie „a co, jeśli?” najtaniej zadać na początku.' }] },
    { plik: 'list', pytania: [22, 23, 24, 94], svg: ['przeplyw', {
      title: 'Dokąd trafia list o dziurze?',
      alt: 'Zgłoszenie od klienta.',
      steps: [{ code: 'security.txt', lines: ['tu', 'piszcie'], tone: 'ok' }, { code: 'osoba', lines: ['odpisuje', 'w 2 dni'], tone: 'ok' }, { code: 'ocena', lines: ['czy groźne', 'i komu'], tone: 'net' }, { code: 'poprawka', lines: ['i informacja', 'dla klientów'], tone: 'ok' }],
      note: 'Support odpowiada na pytania o faktury.' }] },
    { plik: 'przyczyna', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Dlaczego one wracają?',
      alt: 'Co kwartał SQLi.',
      steps: [{ code: 'SQLi', lines: ['poprawka', 'jednego miejsca'], tone: 'host' }, { code: 'wspólne', lines: ['każdy klei', 'zapytania'], tone: 'no' }, { code: 'reguła', lines: ['CI łapie', 'klejenie'], tone: 'ok' }, { code: 'zespół', lines: ['zna', 'parametry'], tone: 'ok' }],
      note: 'Sama poprawka usuwa jeden błąd z serii.' }] },
    { plik: 'podpis', pytania: [28, 29, 30, 80, 85, 86], svg: ['warstwy', {
      title: 'Podpis i to, co za nim stoi',
      alt: 'Kilka praktyk SSDF.',
      rows: [{ name: 'PS.2 integralność', desc: 'podpis wydania', tag: 'link', tone: 'ok' }, { name: 'PS.3 archiwum', desc: 'SBOM do wydania', tag: 'link', tone: 'ok' }, { name: 'PW.7 analiza kodu', desc: 'wynik SAST', tag: 'link', tone: 'ok' }, { name: 'RV.3 przyczyny', desc: '„robimy to”', tag: 'brak dowodu', tone: 'no' }],
      note: 'Podpis bez dowodu to kłopot z prawnikami.' }] },
    { plik: 'cel', pytania: [31, 32, 33, 93], svg: ['warstwy', {
      title: 'Trójka wszędzie?',
      alt: 'Cel na 12 miesięcy.',
      rows: [{ name: '3 wszędzie', desc: 'ładnie i bardzo drogo', tag: 'nie', tone: 'no' }, { name: '1 wszędzie', desc: 'tanio, ale słabo tam, gdzie boli', tag: 'nie', tone: 'no' }, { name: 'według ryzyka', desc: 'Implementation 2, Governance 1', tag: 'tak', tone: 'ok' }],
      note: 'Więcej tam, gdzie zaboli, a mniej tam, gdzie nie.' }] },
    { plik: 'klucz', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Jeden klucz do dwóch domów',
      alt: 'Test i produkcja.',
      rows: [{ name: 'wspólny klucz', desc: 'laptop otwiera produkcję', tag: 'źle', tone: 'no' }, { name: 'osobne', desc: 'laptop otwiera tylko test', tag: 'dobrze', tone: 'ok' }],
      note: 'Częstsza wymiana wspólnego dalej otwiera oba.' }] },
    { plik: 'sklad', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Czy w środku jest log4j?',
      alt: 'Pytanie o wydanie sprzed roku.',
      rows: [{ name: 'bez SBOM', desc: 'rozbieraj każde wydanie', tag: 'tygodnie', tone: 'no' }, { name: 'SBOM do wydania', desc: 'wyszukaj nazwę', tag: 'minuta', tone: 'ok' }],
      note: 'Dzisiejszy pom.xml opisuje dzisiejszą wersję.' }] },
    { plik: 'dod', pytania: [46, 47, 48, 89], svg: ['warstwy', {
      title: 'Co u Was znaczy „zrobione”?',
      alt: 'Definicja ukończenia.',
      rows: [{ name: '„kod jest bezpieczny”', desc: 'nie da się sprawdzić', tag: 'życzenie', tone: 'no' }, { name: 'zmiana uprawnień', desc: 'ma test: komu nie wolno', tag: 'punkt', tone: 'ok' }, { name: 'bramka', desc: 'zero nowych groźnych', tag: 'punkt', tone: 'ok' }],
      note: 'Zespół robi to, co jest na liście.' }] },
    { plik: 'nauka', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co zostaje po szkoleniu?',
      alt: 'Dwie formy.',
      rows: [{ name: 'film raz w roku', desc: 'ogólny przykład, quiz', tag: 'kod bez zmian', tone: 'no' }, { name: 'godzina na Springu', desc: 'Wasz błąd z zeszłego miesiąca', tag: 'nawyk', tone: 'ok' }],
      note: 'Uczy to, co dotyczy codziennej pracy.' }] },
    { plik: 'cykl', pytania: [52, 53, 54, 100], svg: ['przeplyw', {
      title: 'Zmierz drugi raz',
      alt: 'Ocena SAMM.',
      steps: [{ code: 'styczeń', lines: ['wynik', '0,583'], tone: 'net' }, { code: 'praca', lines: ['trzy', 'usprawnienia'], tone: 'ok' }, { code: 'lipiec', lines: ['ta sama', 'miarka'], tone: 'net' }, { code: 'różnica', lines: ['widać,', 'co dało'], tone: 'ok' }],
      note: 'Bez drugiego pomiaru nie wiadomo, czy było warto.' }] },
    { plik: 'profil', pytania: [55, 56, 57, 69, 70, 81, 99], svg: ['warstwy', {
      title: 'Średnia chowa dziury',
      alt: 'Zespół Sklep, skala 0–3.',
      rows: [{ name: 'Governance', desc: 'zasady i szkolenia', tag: '0,292', tone: 'no' }, { name: 'Design', desc: 'projekt i zagrożenia', tag: '0,458', tone: 'no' }, { name: 'Implementation', desc: 'build i wdrożenie', tag: '1,167', tone: 'ok' }, { name: 'Verification', desc: 'testy', tag: '0,625', tone: 'host' }, { name: 'Operations', desc: 'incydenty i utrzymanie', tag: '0,375', tone: 'no' }],
      note: 'Kolejny skaner podniesie to, co już jest najwyżej.' }] },
    { plik: 'liczby', pytania: [61, 62, 63, 64, 65, 68], svg: ['warstwy', {
      title: 'SAMM czy SSDF?',
      alt: 'Liczby, które się mylą.',
      rows: [{ name: 'SAMM', desc: '5 funkcji po 3 praktyki', tag: '15 praktyk', tone: 'ok' }, { name: 'SAMM', desc: '15 praktyk, 2 strumienie, 3 poziomy', tag: '90 pytań', tone: 'ok' }, { name: 'SSDF', desc: 'grupy PO, PS, PW, RV', tag: '19 praktyk', tone: 'net' }],
      note: '15 i 19 praktyk łatwo ze sobą pomylić.' }] },
    { plik: 'wynik', pytania: [66, 67, 71, 83, 84], svg: ['warstwy', {
      title: 'Policz praktykę',
      alt: 'Trzy poziomy, dwa strumienie.',
      rows: [{ name: 'strumień A', desc: '0,5 + 0,25 + 0', tag: '0,75', tone: 'net' }, { name: 'strumień B', desc: '1 + 0 + 0', tag: '1', tone: 'net' }, { name: 'praktyka', desc: '(0,75 + 1) / 2', tag: '0,875', tone: 'ok' }],
      note: 'Strumień się sumuje, praktyka to średnia.' }] },
    { plik: 'ranking', pytania: [72, 78], svg: ['warstwy', {
      title: 'Co robić najpierw?',
      alt: 'ryzyko × luka / koszt',
      rows: [{ name: 'analiza zagrożeń', desc: '3 × 0,875 / 1', tag: '2,625', tone: 'ok' }, { name: 'wymagania', desc: '3 × 0,5 / 1', tag: '1,5', tone: 'ok' }, { name: 'przegląd projektu', desc: '2 × 0,875 / 2', tag: '0,875', tone: 'host' }],
      note: 'Drogie rzeczy spadają w kolejce, bo koszt dzieli.' }] },
  ],
  '02': [
    { plik: 'sloik', pytania: [1, 2, 3, 93, 94, 100], svg: ['warstwy', {
      title: 'Czy mamy w środku X?',
      alt: 'Nowe CVE, godzina na odpowiedź.',
      rows: [{ name: 'bez SBOM', desc: 'otwieraj wydanie po wydaniu', tag: 'tygodnie', tone: 'no' }, { name: 'SBOM aplikacji', desc: 'wyszukaj nazwę', tag: 'minuta', tone: 'ok' }, { name: 'SBOM obrazu', desc: 'system i Java', tag: 'minuta', tone: 'ok' }],
      note: '„Sprawdzamy” to też uczciwa odpowiedź.' }] },
    { plik: 'grupy', pytania: [4, 5, 6, 65, 66, 67, 68, 83], svg: ['warstwy', {
      title: '308 wierszy, kilka bibliotek',
      alt: 'Wynik Grype.',
      rows: [{ name: 'Tomcat', desc: 'podnieś raz', tag: '89', tone: 'no' }, { name: 'Netty', desc: 'podnieś raz', tag: '18', tone: 'no' }, { name: 'Spring MVC i WebFlux', desc: 'podnieś raz', tag: '28', tone: 'no' }, { name: 'reszta', desc: 'po nowym Boocie policz znowu', tag: '173', tone: 'host' }],
      note: 'Bramkę zatrzymało 140, bo były groźne i miały poprawkę.' }] },
    { plik: 'rodzic', pytania: [7, 8, 9, 82, 84], svg: ['przeplyw', {
      title: 'Jeden numer rządzi resztą',
      alt: 'spring-boot-starter-parent.',
      steps: [{ code: 'parent', lines: ['nowy', 'numer'], tone: 'ok' }, { code: 'Tomcat', lines: ['idzie', 'za nim'], tone: 'ok' }, { code: 'Jackson', lines: ['idzie', 'za nim'], tone: 'ok' }, { code: 'Spring Cloud', lines: ['dobierz', 'do Boota'], tone: 'host' }],
      note: 'Wersje rodzica były sprawdzone razem.' }] },
    { plik: 'literowka', pytania: [10, 11, 12, 85, 86], svg: ['warstwy', {
      title: 'Przeczytaj litera po literze',
      alt: 'Nazwy z labu.',
      rows: [{ name: 'jackson-databind', desc: 'prawdziwa', tag: '0 różnic', tone: 'ok' }, { name: 'jackson-databnid', desc: 'zamienione litery', tag: '2 różnice', tone: 'no' }, { name: 'postgresq1', desc: 'jedynka zamiast l', tag: '1 różnica', tone: 'no' }],
      note: 'Podróbka też się kompiluje.' }] },
    { plik: 'dwie', pytania: [13, 14, 15, 76, 87, 88], svg: ['warstwy', {
      title: 'Dwie paczki o jednej nazwie',
      alt: 'com.sklep:platnosci-core',
      rows: [{ name: 'Wasz magazyn', desc: 'prawdziwa', tag: '1.4', tone: 'ok' }, { name: 'publiczny', desc: 'podłożona, wyższy numer', tag: '99.0', tone: 'no' }, { name: 'proxy z regułą', desc: 'com.sklep tylko z magazynu', tag: '1.4', tone: 'ok' }],
      note: 'Bez reguły build mógłby wybrać 99.0.' }] },
    { plik: 'czekaj', pytania: [16, 17, 18, 80, 91], svg: ['przeplyw', {
      title: 'Niech to nie będziesz Ty',
      alt: 'Przejęte konto autora.',
      steps: [{ code: 'poniedziałek', lines: ['zła wersja', 'w sieci'], tone: 'no' }, { code: 'środa', lines: ['ktoś', 'zauważa'], tone: 'host' }, { code: 'środa', lines: ['wersja', 'znika'], tone: 'ok' }, { code: 'czwartek', lines: ['Renovate', 'dopiero patrzy'], tone: 'ok' }],
      note: 'Trzy dni czekania ominęły cały kłopot.' }] },
    { plik: 'obraz', pytania: [19, 20, 21, 22, 23, 24], svg: ['warstwy', {
      title: 'Co powinno być na liście?',
      alt: 'SBOM.',
      rows: [{ name: 'biblioteki aplikacji', desc: 'jadą na produkcję', tag: 'tak', tone: 'ok' }, { name: 'system i Java', desc: 'jadą w obrazie', tag: 'tak, z obrazu', tone: 'ok' }, { name: 'JUnit', desc: 'zostaje w domu', tag: 'nie', tone: 'no' }],
      note: 'Skaner nie znajdzie tego, czego mu nie pokazano.' }] },
    { plik: 'vex', pytania: [25, 26, 27, 72], svg: ['warstwy', {
      title: 'Jest, ale czy dotyczy?',
      alt: 'Odpowiedź dla klienta.',
      rows: [{ name: 'skaner', desc: 'biblioteka na liście', tag: 'alarm', tone: 'host' }, { name: 'kod', desc: 'podatnej funkcji nikt nie woła', tag: 'nieosiągalna', tone: 'ok' }, { name: 'VEX', desc: 'nie dotyczy, bo…', tag: 'z powodem', tone: 'ok' }],
      note: 'Bez powodu to tylko prośba o zaufanie.' }] },
    { plik: 'plaster', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Plaster, który przyrósł',
      alt: 'tomcat.version',
      steps: [{ code: '2023', lines: ['wpis ręczny:', 'nowszy Tomcat'], tone: 'ok' }, { code: '2024', lines: ['Boot', 'ma już nowszy'], tone: 'host' }, { code: '2026', lines: ['wpis nadal', 'trzyma stary'], tone: 'no' }, { code: 'usuń', lines: ['rodzic znów', 'decyduje'], tone: 'ok' }],
      note: 'Ręczny wpis wygrywa i nic przy tym nie mówi.' }] },
    { plik: 'zakres', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Co zbudujesz jutro?',
      alt: 'Wersja commons-text.',
      rows: [{ name: '[1.0,)', desc: 'dziś 1.14, jutro coś innego', tag: 'loteria', tone: 'no' }, { name: '[1.10,1.15)', desc: 'węższa loteria', tag: 'loteria', tone: 'no' }, { name: '1.15.0', desc: 'dziś i za rok to samo', tag: 'pewne', tone: 'ok' }],
      note: 'Kod się nie zmienił, a wynik tak.' }] },
    { plik: 'droga', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dwie różne kontrole',
      alt: 'Pobieranie paczki.',
      rows: [{ name: 'http', desc: 'każdy po drodze może podmienić', tag: 'otwarte', tone: 'no' }, { name: 'https', desc: 'nikt po drodze nie podmieni', tag: 'droga', tone: 'ok' }, { name: 'suma', desc: 'czy doszło to samo', tag: 'zawartość', tone: 'ok' }],
      note: 'HTTPS pilnuje drogi, a suma zawartości.' }] },
    { plik: 'grupy-pr', pytania: [37, 38, 39, 92, 99], svg: ['warstwy', {
      title: 'Ile PR-ów w poniedziałek?',
      alt: 'Renovate.',
      rows: [{ name: 'bez grup', desc: 'każda biblioteka osobno', tag: '30', tone: 'no' }, { name: 'z grupami', desc: 'Spring razem, Jackson razem', tag: '4', tone: 'ok' }, { name: 'drobne poprawki', desc: 'testy zielone, scala się samo', tag: '0 pracy', tone: 'ok' }, { name: 'duża wersja', desc: 'ogląda człowiek', tag: '1', tone: 'host' }],
      note: 'Zmęczony zespół wyłącza posłańca.' }] },
    { plik: 'licencje', pytania: [40, 41, 42, 97, 98], svg: ['warstwy', {
      title: 'Kto zapyta o kod?',
      alt: 'Licencje.',
      rows: [{ name: 'Apache, MIT', desc: 'podaj autora', tag: 'wpuść', tone: 'ok' }, { name: 'LGPL', desc: 'zależy, jak używasz', tag: 'zapytaj', tone: 'host' }, { name: 'AGPL', desc: 'prosi o kod, nawet w SaaS', tag: 'zatrzymaj', tone: 'no' }, { name: 'brak licencji', desc: 'nikt nie pozwolił', tag: 'zapytaj', tone: 'host' }],
      note: 'Brak licencji to nie zgoda.' }] },
    { plik: 'mapa', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Lista dla kogo?',
      alt: '/actuator/sbom',
      rows: [{ name: 'dla każdego', desc: 'obcy porówna numery z CVE', tag: 'mapa ataku', tone: 'no' }, { name: 'po zalogowaniu', desc: 'czyta zespół i skaner', tag: 'pomoc', tone: 'ok' }],
      note: 'Sam plik w jarze nikomu nie szkodzi.' }] },
    { plik: 'kolega', pytania: [46, 47, 48, 61, 62, 63, 64, 78, 95, 96], svg: ['przeplyw', {
      title: 'Kolega kolegi',
      alt: 'Zależności JavaQuest.',
      steps: [{ code: 'pom.xml', lines: ['86', 'wybranych'], tone: 'ok' }, { code: 'ich koledzy', lines: ['357', 'niewybranych'], tone: 'host' }, { code: 'najdalszy', lines: ['7 kroków', 'dalej'], tone: 'no' }, { code: 'trafienia', lines: ['24 w Twoich,', '284 w cudzych'], tone: 'no' }],
      note: 'Mniej starterów to mniej nieznanych gości.' }] },
    { plik: 'data', pytania: [49, 50, 51, 79], svg: ['przeplyw', {
      title: 'Zielony wynik ma datę',
      alt: 'To samo wydanie.',
      steps: [{ code: '1 marca', lines: ['skan', 'czysty'], tone: 'ok' }, { code: '20 marca', lines: ['świat odkrywa', 'dziurę'], tone: 'no' }, { code: 'bez skanu', lines: ['nadal wygląda', 'na czyste'], tone: 'no' }, { code: 'codziennie', lines: ['21 marca', 'wiesz'], tone: 'ok' }],
      note: 'Nie trzeba niczego budować od nowa.' }] },
    { plik: 'dom', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czy ktoś tam mieszka?',
      alt: 'Biblioteka, którą chcesz dodać.',
      rows: [{ name: 'ostatnie wydanie', desc: '3 lata temu', tag: 'źle', tone: 'no' }, { name: 'zgłoszenia', desc: 'nikt nie odpisuje', tag: 'źle', tone: 'no' }, { name: 'gwiazdki', desc: '20 000', tag: 'bez znaczenia', tone: 'host' }],
      note: 'Zmień na żywą albo sam zajmij się kopią.' }] },
    { plik: 'pomiedzy', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Kod czysty, paczka nie',
      alt: 'Atak na build.',
      steps: [{ code: 'kod', lines: ['sprawdzony', 'w przeglądzie'], tone: 'ok' }, { code: 'serwer CI', lines: ['ktoś', 'dokłada swoje'], tone: 'no' }, { code: 'paczka', lines: ['inna', 'niż kod'], tone: 'no' }, { code: 'podpis', lines: ['skąd i z czego', 'powstała'], tone: 'ok' }],
      note: 'Przegląd kodu niczego tu nie pokaże.' }] },
    { plik: 'formaty', pytania: [58, 59, 60, 69, 70, 73, 74, 89, 90], svg: ['warstwy', {
      title: 'Ta sama lista w dwóch językach',
      alt: 'Dwa formaty SBOM.',
      rows: [{ name: 'CycloneDX 1.6', desc: 'OWASP, ECMA-424', tag: '443 wpisy', tone: 'ok' }, { name: 'syft convert', desc: 'tłumaczy jeden na drugi', tag: 'ta sama treść', tone: 'net' }, { name: 'SPDX 2.3', desc: 'Linux Foundation, ISO 5962', tag: '445 wpisów', tone: 'ok' }],
      note: 'Dwa osobne generatory kiedyś zaczną się różnić.' }] },
    { plik: 'purl', pytania: [71], svg: ['warstwy', {
      title: 'Adres paczki',
      alt: 'pkg:maven/org.postgresql/postgresql@42.7.5',
      rows: [{ name: 'pkg:maven', desc: 'skąd', tag: 'rodzaj', tone: 'net' }, { name: 'org.postgresql', desc: 'czyja', tag: 'grupa', tone: 'net' }, { name: 'postgresql', desc: 'co', tag: 'nazwa', tone: 'net' }, { name: '42.7.5', desc: 'która', tag: 'wersja', tone: 'net' }],
      note: 'Po takim adresie skaner szuka w bazie dziur.' }] },
    { plik: 'opcje', pytania: [77, 81], svg: ['warstwy', {
      title: 'Dwie opcje Grype',
      alt: 'Cztery znaleziska.',
      rows: [{ name: 'Critical z poprawką', desc: '--fail-on high --only-fixed', tag: 'blokuje', tone: 'no' }, { name: 'High z poprawką', desc: '--fail-on high --only-fixed', tag: 'blokuje', tone: 'no' }, { name: 'High bez poprawki', desc: 'pominie ją --only-fixed', tag: 'przejdzie', tone: 'host' }, { name: 'Medium z poprawką', desc: 'poniżej progu high', tag: 'przejdzie', tone: 'ok' }],
      note: 'Przepuszczone nadal widać w raporcie, jeśli zdejmiesz filtr.' }] },
    { plik: 'a03', pytania: [75], svg: ['warstwy', {
      title: 'Co się zmieniło w A03?',
      alt: 'OWASP.',
      rows: [{ name: '2021: A06', desc: 'stare i podatne składniki', tag: 'wąsko', tone: 'host' }, { name: '2025: A03', desc: 'także autor, build i dostawa', tag: 'szeroko', tone: 'ok' }],
      note: 'Nowa nazwa obejmuje całą drogę paczki.' }] },
  ],
  '03': [
    { plik: 'gosc', pytania: [1, 2, 3, 61, 66, 78], svg: ['przeplyw', {
      title: 'Gość ze znajomymi',
      alt: 'Jedna linijka w pom.xml.',
      steps: [{ code: 'Twój projekt', lines: ['jedna', 'linijka'], tone: 'ok' }, { code: 'configuration2', lines: ['przyprowadza', 'trzech'], tone: 'host' }, { code: 'commons-text 1.8', lines: ['ma', 'Text4Shell'], tone: 'no' }, { code: 'drzewo', lines: ['powie, kto', 'z kim przyszedł'], tone: 'ok' }],
      note: 'W pom.xml tej nazwy nie znajdziesz.' }] },
    { plik: 'cztery', pytania: [4, 5, 6, 7, 8, 9, 62, 63, 64, 65, 81, 100], svg: ['warstwy', {
      title: 'Która poprawka wystarczyła?',
      alt: 'Liczba podatności z OSV.',
      rows: [{ name: 'configuration2 2.7', desc: 'nic nie zmieniono', tag: '6', tone: 'no' }, { name: 'hotfix commons-text', desc: 'znajomy wymieniony, gość nie', tag: '5', tone: 'no' }, { name: '2.11.0', desc: 'nowsza, ale nie dość', tag: '2', tone: 'host' }, { name: '2.15.1', desc: 'wszystko naprawione', tag: '0', tone: 'ok' }],
      note: 'O wyniku mówi skan, a nie numer wersji.' }] },
    { plik: 'metoda', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Gdzie jest ta metoda?',
      alt: 'NoSuchMethodError.',
      steps: [{ code: 'biblioteka', lines: ['zna', 'wersję 2'], tone: 'ok' }, { code: 'wymuszono', lines: ['wersję', '3'], tone: 'host' }, { code: 'metoda', lines: ['w wersji 3', 'jej nie ma'], tone: 'no' }, { code: 'test', lines: ['wykryje to', 'przed klientem'], tone: 'ok' }],
      note: 'Kompilator milczy, bo to nie Twój kod.' }] },
    { plik: 'dziewiec', pytania: [13, 14, 15, 49, 50, 51, 67, 85, 86], svg: ['warstwy', {
      title: 'Kto da więcej?',
      alt: 'com.sklep:platnosci-core',
      rows: [{ name: '[1.0,)', desc: '1.0.0 wasza, 99.0.0 obca', tag: '99.0.0', tone: 'no' }, { name: '1.0.0, dwa źródła', desc: 'obca też może mieć 1.0.0', tag: 'zależy', tone: 'host' }, { name: '1.0.0, jedno proxy', desc: 'com.sklep tylko z magazynu', tag: 'wasza', tone: 'ok' }],
      note: 'Numer nie mówi, skąd przyszła paczka.' }] },
    { plik: 'plomba', pytania: [16, 17, 18, 68, 69, 88, 99], svg: ['warstwy', {
      title: 'Zerwana plomba',
      alt: 'Zła suma kontrolna.',
      rows: [{ name: 'Maven 3', desc: 'ostrzeżenie w logu, kod 0', tag: 'przyjęta', tone: 'no' }, { name: 'Maven 3 z -C', desc: 'build zatrzymany, kod 1', tag: 'odesłana', tone: 'ok' }, { name: 'Maven 4', desc: 'zatrzymuje sam z siebie', tag: 'odesłana', tone: 'ok' }],
      note: 'CI patrzy na kod wyjścia, a nie na ostrzeżenia.' }] },
    { plik: 'lista', pytania: [19, 20, 21, 22, 23, 24, 70, 71, 72, 82, 89, 90], svg: ['przeplyw', {
      title: 'Strażnik z listą gości',
      alt: 'Gradle verification-metadata.xml',
      steps: [{ code: 'gson', lines: ['nie ma go', 'na liście'], tone: 'host' }, { code: 'strażnik', lines: ['stop:', '6 plików'], tone: 'no' }, { code: 'PR', lines: ['ktoś ogląda', 'nowe sumy'], tone: 'ok' }, { code: 'build', lines: ['wpuszcza', 'znajomych'], tone: 'ok' }],
      note: 'Gdy CI samo dopisuje do listy, wejdzie każdy.' }] },
    { plik: 'kopia', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Klasa w przebraniu',
      alt: 'Shading.',
      rows: [{ name: 'commons-text.jar', desc: 'org.apache.commons.text', tag: 'skaner widzi', tone: 'ok' }, { name: 'inna.jar', desc: 'inna.shaded.text, ta sama klasa', tag: 'nie po nazwie', tone: 'no' }, { name: 'skan zawartości', desc: 'zagląda do środka', tag: 'znajdzie', tone: 'ok' }],
      note: 'Podnieś tę paczkę, która nosi kopię.' }] },
    { plik: 'sklepy', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Dwa komputery, dwa sklepy',
      alt: 'Ten sam pom.xml.',
      rows: [{ name: 'laptop', desc: 'najpierw magazyn, potem świat', tag: 'paczka A', tone: 'host' }, { name: 'CI', desc: 'najpierw świat, potem magazyn', tag: 'paczka B', tone: 'no' }, { name: 'oba przez proxy', desc: 'jedno okienko', tag: 'ta sama', tone: 'ok' }],
      note: 'Różnica siedzi w settings.xml.' }] },
    { plik: 'schowek', pytania: [31, 32, 33, 79], svg: ['przeplyw', {
      title: 'Raz wpuszczona',
      alt: '~/.m2',
      steps: [{ code: 'poniedziałek', lines: ['zła paczka', 'weszła'], tone: 'no' }, { code: 'wtorek', lines: ['schowek:', '„mam już”'], tone: 'host' }, { code: 'środa', lines: ['nadal', 'zła'], tone: 'no' }, { code: 'czysty start', lines: ['pobierz', 'i sprawdź'], tone: 'ok' }],
      note: 'Maven nie sprawdza drugi raz tego, co ma u siebie.' }] },
    { plik: 'blisko', pytania: [34, 35, 36, 73, 74, 75, 83, 84], svg: ['warstwy', {
      title: 'Bliższa czy nowsza?',
      alt: 'Dwie wersje tej samej biblioteki.',
      rows: [{ name: '1.0', desc: 'jeden krok od projektu', tag: 'bliższa', tone: 'host' }, { name: '2.0', desc: 'trzy kroki od projektu', tag: 'nowsza', tone: 'host' }, { name: 'Maven wybierze', desc: 'najbliższą', tag: '1.0', tone: 'no' }, { name: 'Gradle wybierze', desc: 'najwyższą', tag: '2.0', tone: 'ok' }],
      note: 'requireUpperBoundDeps krzyknie, gdy wygra starsza.' }] },
    { plik: 'zbedne', pytania: [37, 38, 39, 97, 98], svg: ['warstwy', {
      title: 'Kto tu nic nie robi?',
      alt: 'dependency:analyze',
      rows: [{ name: 'wpisana, nieużywana', desc: 'może mieć dziurę', tag: 'usuń', tone: 'no' }, { name: 'używana, niewpisana', desc: 'zniknie razem z pośrednikiem', tag: 'dopisz', tone: 'host' }, { name: 'sterownik JDBC', desc: 'narzędzie go nie widzi', tag: 'zostaw', tone: 'ok' }],
      note: 'Po każdym usunięciu puść testy.' }] },
    { plik: 'baza', pytania: [40, 41, 42, 80, 93, 94], svg: ['warstwy', {
      title: 'Po czym skaner szuka?',
      alt: 'Dwa sposoby.',
      rows: [{ name: 'OSV', desc: 'org.apache.commons:commons-text', tag: 'dokładnie', tone: 'ok' }, { name: 'CPE', desc: 'apache, commons text', tag: 'zgaduje', tone: 'host' }],
      note: 'Pomyłkę opisz i wycisz tylko ją.' }] },
    { plik: 'latest', pytania: [43, 44, 45, 91, 92], svg: ['warstwy', {
      title: 'Co zatrzyma enforcer?',
      alt: 'Reguły Mavena.',
      rows: [{ name: 'LATEST, [1.0,)', desc: 'banDynamicVersions', tag: 'stop', tone: 'ok' }, { name: 'commons-text 1.8', desc: 'bannedDependencies', tag: 'stop', tone: 'ok' }, { name: '1.0-SNAPSHOT', desc: 'requireReleaseDeps', tag: 'stop', tone: 'ok' }],
      note: 'Umowa w zespole działa do pierwszego pośpiechu.' }] },
    { plik: 'bot', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Kto Ci powie o dziurze?',
      alt: 'Dzień po ogłoszeniu.',
      rows: [{ name: 'nikt', desc: 'dowiesz się przy okazji', tag: 'miesiące', tone: 'no' }, { name: 'przegląd co kwartał', desc: 'czeka na termin', tag: 'do 3 miesięcy', tone: 'host' }, { name: 'bot', desc: 'gotowy PR', tag: 'następny dzień', tone: 'ok' }],
      note: 'Sam alarm łatwo odłożyć na jutro.' }] },
    { plik: 'suma', pytania: [52, 53, 54, 87], svg: ['warstwy', {
      title: 'Cała czy prawdziwa?',
      alt: 'Obcy przejął repozytorium.',
      rows: [{ name: 'suma obok pliku', desc: 'podmienił oba', tag: 'pasuje', tone: 'no' }, { name: 'suma w projekcie', desc: 'jego plik ma inną', tag: 'stop', tone: 'ok' }, { name: 'podpis', desc: 'nie ma klucza autora', tag: 'stop', tone: 'ok' }],
      note: 'Suma obok pliku chroni tylko przed uszkodzeniem.' }] },
    { plik: 'dwalata', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Miało być na tydzień',
      alt: 'commons-text.version',
      steps: [{ code: '2024', lines: ['wpis', 'na chwilę'], tone: 'ok' }, { code: '2025', lines: ['BOM ma', 'już nowszą'], tone: 'host' }, { code: '2026', lines: ['wpis nadal', 'trzyma starą'], tone: 'no' }, { code: 'usuń', lines: ['BOM znów', 'decyduje'], tone: 'ok' }],
      note: 'Przy każdym takim wpisie zostaw datę.' }] },
    { plik: 'xz', pytania: [58, 59, 60, 95, 96], svg: ['przeplyw', {
      title: 'Najnowsza i zła',
      alt: 'xz-utils, 2024',
      steps: [{ code: 'lata', lines: ['miły', 'pomocnik'], tone: 'ok' }, { code: 'zaufanie', lines: ['może', 'wydawać'], tone: 'host' }, { code: 'wydanie', lines: ['furtka', 'w paczce'], tone: 'no' }, { code: 'skan CVE', lines: ['nic,', 'bo nikt nie wie'], tone: 'no' }],
      note: 'Odczekaj, sprawdź rodowód i patrz, co robi.' }] },
    { plik: 'numery', pytania: [76, 77], svg: ['warstwy', {
      title: 'Tekst, który się wykonuje',
      alt: 'Trzy numery.',
      rows: [{ name: 'CVE-2022-42889', desc: 'commons-text, Text4Shell', tag: 'tu', tone: 'no' }, { name: 'CVE-2022-33980', desc: 'commons-configuration2', tag: 'tu', tone: 'no' }, { name: 'CVE-2021-44228', desc: 'log4j-core, Log4Shell', tag: 'nie tu', tone: 'net' }],
      note: 'Wszystkie trzy traktowały zwykły napis jak polecenie.' }] },
  ],
  '04': [
    { plik: 'szuflada', pytania: [1, 2, 3, 66, 67, 81, 82], svg: ['warstwy', {
      title: 'Leży w szufladzie, nikt nie sięga',
      alt: 'commons-text 1.9 w aplikacji.',
      rows: [{ name: 'WordUtils', desc: 'aplikacja jej używa', tag: 'sięga', tone: 'ok' }, { name: 'StringSubstitutor', desc: 'nikt do niej nie dochodzi', tag: 'nie sięga', tone: 'net' }, { name: 'skaner', desc: 'widzi całą szufladę', tag: 'alarm', tone: 'host' }],
      note: 'jdeps pokazuje, po co kod naprawdę sięga.' }] },
    { plik: 'przelacznik', pytania: [4, 5, 6, 34, 35, 36, 68, 84], svg: ['warstwy', {
      title: 'Kto włączył przełącznik?',
      alt: 'UNWRAP_SINGLE_VALUE_ARRAYS',
      rows: [{ name: 'domyślnie', desc: 'wyłączony', tag: 'nie dotyczy', tone: 'ok' }, { name: 'w kodzie', desc: 'enable(…), widać w javap', tag: 'dotyczy', tone: 'no' }, { name: 'w properties', desc: 'unwrap-single-value-arrays=true', tag: 'dotyczy', tone: 'no' }],
      note: 'Sprawdź oba miejsca, bo Spring czyta plik ustawień.' }] },
    { plik: 'yaml', pytania: [7, 8, 9, 69, 70, 85, 86], svg: ['przeplyw', {
      title: 'Dokument wybrał klasę',
      alt: 'SnakeYAML.',
      steps: [{ code: '!!java.io.File', lines: ['napis', 'w pliku'], tone: 'no' }, { code: '1.33', lines: ['tworzy', 'obiekt File'], tone: 'no' }, { code: '2.7', lines: ['odmawia:', 'not allowed'], tone: 'ok' }, { code: 'zwykły YAML', lines: ['nadal', 'działa'], tone: 'ok' }],
      note: 'Dziś File, jutro klasa, która coś uruchamia.' }] },
    { plik: 'dowod', pytania: [10, 11, 12, 58, 59, 60, 99], svg: ['warstwy', {
      title: 'Co musi stać obok „nie dotyczy”?',
      alt: 'Wpis w VEX.',
      rows: [{ name: 'samo „nie dotyczy”', desc: 'uwierz mi', tag: 'słowo', tone: 'no' }, { name: 'powód', desc: 'code_not_reachable', tag: 'z listy', tone: 'ok' }, { name: 'dowód', desc: 'wynik jdeps', tag: 'do powtórzenia', tone: 'ok' }, { name: 'kto i kiedy', desc: 'Ola, 24 grudnia', tag: 'nazwisko', tone: 'ok' }],
      note: 'Za rok ktoś o to zapyta.' }] },
    { plik: 'zpudelka', pytania: [13, 14, 15, 79, 83], svg: ['warstwy', {
      title: 'Działa od razu czy po włączeniu?',
      alt: 'Dwie dziury w Jacksonie.',
      rows: [{ name: 'CVE-2022-42003', desc: 'potrzebny przełącznik', tag: 'nie dotyczy', tone: 'ok' }, { name: 'CVE-2020-36518', desc: 'wystarczy bardzo głęboki JSON', tag: 'sprawdzamy', tone: 'no' }],
      note: 'Czytaj, kiedy dziura działa, a nie tylko jaką ma ocenę.' }] },
    { plik: 'wczoraj', pytania: [16, 17, 18, 97, 98], svg: ['przeplyw', {
      title: 'Prawda z wczoraj',
      alt: 'VEX i nowy kod.',
      steps: [{ code: 'marzec', lines: ['tylko', 'WordUtils'], tone: 'ok' }, { code: 'VEX', lines: ['nie', 'dotyczy'], tone: 'ok' }, { code: 'maj', lines: ['ktoś dodaje', 'Substitutor'], tone: 'no' }, { code: 'reguła', lines: ['krzyczy', 'w PR'], tone: 'ok' }],
      note: 'Bez reguły oświadczenie kłamałoby po cichu.' }] },
    { plik: 'nikt', pytania: [19, 20, 21, 77, 89, 90], svg: ['warstwy', {
      title: '3000 spraw bez nazwiska',
      alt: 'Dependency-Track.',
      rows: [{ name: 'bez właściciela', desc: 'czeka na kogoś innego', tag: 'rośnie', tone: 'no' }, { name: 'właściciel i termin', desc: 'groźne bez odpowiedzi: alarm', tag: 'maleje', tone: 'ok' }, { name: 'jedna aktualizacja', desc: 'zamyka wiele wierszy naraz', tag: 'maleje', tone: 'ok' }],
      note: 'Projektem jest aplikacja w jednej wersji.' }] },
    { plik: 'serial', pytania: [22, 23, 24, 74], svg: ['warstwy', {
      title: 'Klucz do innego domu',
      alt: 'BOM-Link.',
      rows: [{ name: 'SBOM wydania 1.0', desc: 'urn:cdx:6192…/1', tag: 'dom', tone: 'net' }, { name: 'VEX', desc: 'urn:cdx:6192…/1#commons-text', tag: 'pasuje', tone: 'ok' }, { name: 'VEX z innego buildu', desc: 'urn:cdx:a81f…/1#commons-text', tag: 'nie pasuje', tone: 'no' }],
      note: 'Nazwa biblioteki jest ta sama, a numer listy nie.' }] },
    { plik: 'jezyki', pytania: [25, 26, 27, 71, 72, 73, 78, 87, 88], svg: ['warstwy', {
      title: 'Ta sama odpowiedź, trzy formaty',
      alt: 'VEX.',
      rows: [{ name: 'CycloneDX', desc: 'in_triage, exploitable', tag: 'razem z SBOM', tone: 'net' }, { name: 'OpenVEX', desc: 'under_investigation, affected', tag: 'mały, do repo', tone: 'net' }, { name: 'CSAF 2.0', desc: 'cały komunikat producenta', tag: 'duży klient', tone: 'net' }],
      note: 'Analizę robisz raz, a potem tylko tłumaczysz.' }] },
    { plik: 'vexflag', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Plik leży, Grype nie wie',
      alt: '--vex',
      steps: [{ code: 'grype sbom', lines: ['21', 'pozycji'], tone: 'host' }, { code: 'openvex', lines: ['4 razy', '„nie dotyczy”'], tone: 'ok' }, { code: '--vex', lines: ['podaj', 'ten plik'], tone: 'ok' }, { code: 'wynik', lines: ['17', 'do pracy'], tone: 'ok' }],
      note: 'Sam go nie znajdzie, nawet w tym samym katalogu.' }] },
    { plik: 'napis', pytania: [31, 32, 33, 75, 76, 91, 92], svg: ['warstwy', {
      title: 'Czego jdeps nie zobaczy?',
      alt: 'Dwa sposoby użycia klasy.',
      rows: [{ name: 'new WordUtils()', desc: 'odwołanie w kodzie', tag: 'widać', tone: 'ok' }, { name: 'Class.forName(napis)', desc: 'nazwa przychodzi z tekstu', tag: 'nie widać', tone: 'no' }, { name: 'test z atakiem', desc: 'sprawdza działaniem', tag: 'widać', tone: 'ok' }],
      note: '„Nic nie widać” to jeszcze nie dowód.' }] },
    { plik: 'adres', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Adres czy domysł?',
      alt: 'Komponent w SBOM.',
      rows: [{ name: 'commons-text.jar', desc: 'sama nazwa pliku', tag: 'zgaduje', tone: 'no' }, { name: 'purl i suma', desc: 'pkg:maven/…/commons-text@1.9', tag: 'pewne', tone: 'ok' }],
      note: 'Build wie, co pobrał, więc niech on robi listę.' }] },
    { plik: 'drzwi', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Strażnik przy innych drzwiach',
      alt: '„Mamy WAF”.',
      rows: [{ name: 'żądanie HTTP', desc: 'przechodzi przez WAF', tag: 'widzi', tone: 'ok' }, { name: 'YAML w pliku', desc: 'WAF go nie rozumie', tag: 'nie widzi', tone: 'no' }, { name: 'plik z FTP', desc: 'WAF tam nie stoi', tag: 'nie widzi', tone: 'no' }],
      note: 'Ochronę wpisz dopiero wtedy, gdy pokażesz, że działa.' }] },
    { plik: 'godziny', pytania: [43, 44, 45, 61, 62, 80, 95, 96], svg: ['warstwy', {
      title: 'Tydzień czy godzina?',
      alt: '21 podatności.',
      rows: [{ name: '21 wyjaśnień', desc: 'po 20–30 minut', tag: '7–10 godzin', tone: 'no' }, { name: '3 nowe wersje', desc: 'build i testy', tag: '0 podatności', tone: 'ok' }, { name: 'produkt u klienta', desc: 'nie da się podnieść od razu', tag: 'tu pisz VEX', tone: 'net' }],
      note: 'Oświadczenie kupuje czas, a nie naprawia.' }] },
    { plik: 'komunikat', pytania: [46, 47, 48, 93, 94], svg: ['warstwy', {
      title: 'Co napisać klientowi?',
      alt: 'SnakeYAML w wersji 1.0.0.',
      rows: [{ name: 'co grozi', desc: 'plik może uruchomić kod', tag: 'napisz', tone: 'ok' }, { name: 'obejście', desc: 'wyłącz import YAML', tag: 'napisz', tone: 'ok' }, { name: 'kiedy poprawka', desc: 'wersja 1.0.1', tag: 'napisz', tone: 'ok' }, { name: 'gotowy plik ataku', desc: 'czytają nie tylko klienci', tag: 'pomiń', tone: 'no' }],
      note: 'Przeczytaj go oczami złodzieja.' }] },
    { plik: 'trzy', pytania: [49, 50, 51, 52, 53, 54], svg: ['warstwy', {
      title: 'Nie ma, nie sięga, sięga',
      alt: 'Ta sama biblioteka w trzech produktach.',
      rows: [{ name: 'produkt A', desc: 'klasę wycięto z paczki', tag: 'nie ma kodu', tone: 'ok' }, { name: 'produkt B', desc: 'klasa jest, nikt nie woła', tag: 'nie sięga', tone: 'ok' }, { name: 'produkt C', desc: 'woła ją z danymi klienta', tag: 'dotyczy', tone: 'no' }],
      note: 'Dlatego oświadczenie dotyczy produktu, a nie biblioteki.' }] },
    { plik: 'dwielisty', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Gdzie kończy się pom?',
      alt: 'Obraz aplikacji.',
      rows: [{ name: 'biblioteki Javy', desc: 'zna je pom.xml', tag: 'SBOM z buildu', tone: 'ok' }, { name: 'Java', desc: 'pom.xml jej nie zna', tag: 'SBOM obrazu', tone: 'host' }, { name: 'openssl, glibc', desc: 'pom.xml ich nie zna', tag: 'SBOM obrazu', tone: 'host' }],
      note: 'Pusty wynik może znaczyć „nie pytano”.' }] },
    { plik: 'suma', pytania: [63, 64, 65, 100], svg: ['warstwy', {
      title: 'Z 21 zostaje 17',
      alt: 'Wynik analizy.',
      rows: [{ name: 'nie dotyczy', desc: 'każde z dowodem', tag: '4', tone: 'ok' }, { name: 'dotyczy', desc: 'potwierdzone uruchomieniem', tag: '1', tone: 'no' }, { name: 'sprawdzamy', desc: 'jeszcze bez odpowiedzi', tag: '16', tone: 'host' }],
      note: '4 + 1 + 16 = 21, a do pracy zostaje 1 + 16 = 17.' }] },
  ],
  '05': [
    { plik: 'zasada', pytania: [1, 2, 3, 67, 81, 98], svg: ['warstwy', {
      title: 'Zasada, którą znacie tylko Wy',
      alt: 'findAllUnscoped() w kontrolerze.',
      rows: [{ name: 'CodeQL', desc: 'nazwa jak każda inna', tag: 'cisza', tone: 'no' }, { name: 'Semgrep p/java', desc: 'nazwa jak każda inna', tag: 'cisza', tone: 'no' }, { name: 'ZAP', desc: 'odpowiedź 200, wszystko gra', tag: 'cisza', tone: 'no' }, { name: 'Wasza reguła', desc: 'w kontrolerze tak nie wolno', tag: 'alarm', tone: 'ok' }],
      note: 'Zapytanie było poprawne, tylko pokazało wszystkich klientów.' }] },
    { plik: 'linki', pytania: [4, 5, 6, 43, 44, 45, 80, 85, 86, 100], svg: ['warstwy', {
      title: 'Do których drzwi zapukał?',
      alt: 'ZAP z pająkiem i ze spisem.',
      rows: [{ name: '/search', desc: 'jest link', tag: 'zapukał', tone: 'ok' }, { name: '/fetch', desc: 'nie ma linku', tag: 'nie był', tone: 'no' }, { name: '/import', desc: 'nie ma linku', tag: 'nie był', tone: 'no' }, { name: 'wszystkie z OpenAPI', desc: 'dostał spis', tag: 'zapuka', tone: 'ok' }],
      note: 'Brak alertu znaczy coś tylko tam, gdzie był.' }] },
    { plik: 'md5', pytania: [7, 8, 9, 74, 89, 90], svg: ['warstwy', {
      title: 'To samo słowo, dwa zadania',
      alt: 'MD5 w kodzie.',
      rows: [{ name: 'skrót hasła', desc: 'da się szybko zgadywać', tag: 'błąd', tone: 'no' }, { name: 'znacznik strony', desc: 'treść i tak jest publiczna', tag: 'w porządku', tone: 'ok' }],
      note: 'Reguła zna słowo „MD5”, ale nie wie, po co ono tu jest.' }] },
    { plik: 'lista', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Czujnik nie zna listy',
      alt: 'Sortowanie po kolumnie.',
      steps: [{ code: 'żądanie', lines: ['col=', 'price'], tone: 'net' }, { code: 'lista', lines: ['name, price:', 'wolno'], tone: 'ok' }, { code: 'SQL', lines: ['ORDER BY', 'price'], tone: 'ok' }, { code: 'czujnik', lines: ['„tekst', 'z żądania!”'], tone: 'host' }],
      note: 'Powiedz mu, że lista oczyszcza.' }] },
    { plik: 'ochroniarz', pytania: [13, 14, 15, 69, 76, 95], svg: ['przeplyw', {
      title: 'Zamek nadal zepsuty',
      alt: 'RASP i błąd w kodzie.',
      steps: [{ code: 'atak', lines: ['UNION', 'w wyszukiwarce'], tone: 'no' }, { code: 'RASP', lines: ['zatrzymuje', '2 z 2'], tone: 'ok' }, { code: 'kod', lines: ['dalej', 'sklejany'], tone: 'no' }, { code: 'naprawa', lines: ['parametr', 'i test'], tone: 'ok' }],
      note: 'Ochroniarz pomaga, ale zamka nie wymieni.' }] },
    { plik: 'klucz', pytania: [16, 17, 18, 66, 68, 97], svg: ['warstwy', {
      title: 'Kto szuka czego?',
      alt: 'Klucz API wpisany w kodzie.',
      rows: [{ name: 'CodeQL', desc: 'dokąd płyną dane', tag: 'klucz nie płynie', tone: 'no' }, { name: 'ZAP', desc: 'co odpowiada strona', tag: 'nie widzi', tone: 'no' }, { name: 'gitleaks', desc: 'napisy podobne do kluczy', tag: 'znajdzie', tone: 'ok' }],
      note: 'Znaleziony klucz unieważnij, a nie tylko usuń.' }] },
    { plik: 'kiedy', pytania: [19, 20, 21, 71, 72, 91, 92], svg: ['warstwy', {
      title: 'Kiedy który?',
      alt: 'Czas skanów.',
      rows: [{ name: 'Semgrep, gitleaks', desc: 'sekundy', tag: 'każdy PR', tone: 'ok' }, { name: 'CodeQL', desc: '99 s w labie', tag: 'PR albo noc', tone: 'ok' }, { name: 'ZAP pełny', desc: '4 min na 16 adresów', tag: 'noc', tone: 'net' }, { name: 'RASP', desc: 'najpierw tylko patrzy', tag: 'na końcu', tone: 'host' }],
      note: 'Szybkie od razu, wolne bez czekania człowieka.' }] },
    { plik: 'zgadl', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'ZAP zgadł, że to SQL',
      alt: 'Alarm na przekierowaniu.',
      rows: [{ name: 'co zobaczył', desc: 'inną odpowiedź niż zwykle', tag: 'podejrzane', tone: 'host' }, { name: 'co tam jest', desc: 'przekierowanie, bez bazy', tag: 'nie SQL', tone: 'ok' }, { name: 'co zrobić', desc: 'powtórz ręcznie, potem IGNORE', tag: 'z powodem', tone: 'ok' }],
      note: 'Wysoka ocena alertu to jeszcze nie dowód.' }] },
    { plik: 'dlug', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Wszystko czy tylko nowe?',
      alt: 'Pierwszy dzień z Semgrepem.',
      rows: [{ name: 'blokuj wszystko', desc: '300 starych naraz', tag: 'wyłączą go', tone: 'no' }, { name: 'blokuj nowe', desc: '2 z tej zmiany', tag: 'naprawią', tone: 'ok' }, { name: 'stare', desc: 'spis i termin', tag: 'po trochu', tone: 'net' }],
      note: 'Podniesienie progu ukryłoby też groźne nowości.' }] },
    { plik: 'spacer', pytania: [28, 29, 30, 73, 77], svg: ['warstwy', {
      title: 'Czujnik idzie za testem',
      alt: 'IAST.',
      rows: [{ name: 'wyszukiwanie', desc: 'jest test', tag: 'widzi', tone: 'ok' }, { name: 'zamówienie', desc: 'jest test', tag: 'widzi', tone: 'ok' }, { name: 'płatność', desc: 'nikt tam nie chodzi', tag: 'nic nie wie', tone: 'no' }],
      note: 'Cisza z miejsca, którego nikt nie odwiedził, nic nie znaczy.' }] },
    { plik: 'miejsce', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Gdzie wolno mu szaleć?',
      alt: 'Aktywny skan.',
      rows: [{ name: 'wspólny test', desc: 'rano nikt się nie zaloguje', tag: 'nie', tone: 'no' }, { name: 'produkcja', desc: 'prawdziwe zamówienia', tag: 'nigdy', tone: 'no' }, { name: 'własne, na godzinę', desc: 'zmyślone konta', tag: 'tak', tone: 'ok' }],
      note: 'Skaner zrobił to, co do niego należy.' }] },
    { plik: 'orderby', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Apostrof tu i tam',
      alt: 'Dwa miejsca w zapytaniu.',
      rows: [{ name: 'LIKE ’%kubek’%’', desc: 'zapytanie się wywraca', tag: 'widać', tone: 'ok' }, { name: 'ORDER BY nazwa’', desc: 'różnica bywa mała', tag: 'trudno zauważyć', tone: 'host' }, { name: 'kod', desc: 'widać całą drogę danych', tag: 'pewne', tone: 'ok' }],
      note: 'Od środka nie trzeba zgadywać.' }] },
    { plik: 'gluchy', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Reguła ogłuchła po cichu',
      alt: 'Zmiana nazwy.',
      steps: [{ code: 'marzec', lines: ['szuka', 'findAll…'], tone: 'ok' }, { code: 'maj', lines: ['nazwa', 'się zmienia'], tone: 'host' }, { code: 'czerwiec', lines: ['cisza,', 'jak sukces'], tone: 'no' }, { code: 'z testem', lines: ['czerwono', 'tego dnia'], tone: 'ok' }],
      note: 'Przykład zły ma złapać, a dobry przepuścić.' }] },
    { plik: 'glosny', pytania: [40, 41, 42, 63, 64, 65, 78, 83, 84, 99], svg: ['warstwy', {
      title: 'Kto ma rację, a kto krzyczy?',
      alt: 'Wynik na 12 błędach.',
      rows: [{ name: 'CodeQL', desc: '8 trafień, 2 pomyłki', tag: '8/10 = 80%', tone: 'ok' }, { name: 'SpotBugs', desc: '6 trafień, 3 pomyłki', tag: '6/9 = 67%', tone: 'host' }, { name: 'Semgrep', desc: '4 trafienia, 2 pomyłki', tag: '4/6 = 67%', tone: 'host' }, { name: 'ZAP', desc: '5 trafień, 4 pomyłki', tag: '5/9 = 56%', tone: 'no' }],
      note: 'Drugą miarą jest pokrycie: CodeQL znalazł 8 z 12, czyli 67%.' }] },
    { plik: 'droga', pytania: [46, 47, 48, 75], svg: ['przeplyw', {
      title: 'Kształt czy droga?',
      alt: 'XSS w kilku krokach.',
      steps: [{ code: 'żądanie', lines: ['name', 'od klienta'], tone: 'net' }, { code: 'zmienna', lines: ['wygląda', 'niewinnie'], tone: 'host' }, { code: 'strona', lines: ['wstawia', 'do HTML'], tone: 'no' }, { code: 'CodeQL', lines: ['przeszedł', 'całą drogę'], tone: 'ok' }],
      note: 'Reguła na wzorzec widziała tylko pojedyncze kroki.' }] },
    { plik: 'zestawy', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto pamiętał o Random?',
      alt: 'Przewidywalny token.',
      rows: [{ name: 'SpotBugs', desc: 'ma taką regułę', tag: 'znalazł', tone: 'ok' }, { name: 'CodeQL', desc: 'nie ma jej w tym zestawie', tag: 'cisza', tone: 'no' }, { name: 'Semgrep p/java', desc: 'nie ma jej w tym zestawie', tag: 'cisza', tone: 'no' }],
      note: 'Narzędzie nie powie, czego nie szuka.' }] },
    { plik: 'obrien', pytania: [52, 53, 54, 87, 88, 96], svg: ['warstwy', {
      title: 'O’Brien to nie włamywacz',
      alt: 'Liczba kawałków zapytania.',
      rows: [{ name: 'kubek', desc: 'x zamiast niego: tyle samo', tag: 'przepuść', tone: 'ok' }, { name: 'x’ UNION SELECT…', desc: 'x zamiast niego: mniej', tag: 'zatrzymaj', tone: 'ok' }, { name: 'O’Brien', desc: 'x zamiast niego: mniej', tag: 'pomyłka', tone: 'no' }, { name: 'z parametrem', desc: 'SQL zawsze ten sam', tag: 'bez problemu', tone: 'ok' }],
      note: 'Popraw zapytanie, a nie nazwisko klienta.' }] },
    { plik: 'gdzie', pytania: [55, 56, 57, 82], svg: ['warstwy', {
      title: 'Gdzie programista to zobaczy?',
      alt: 'Wyniki skanu.',
      rows: [{ name: 'osobny portal', desc: 'inne hasło, inna karta', tag: 'nikt', tone: 'no' }, { name: 'mail co tydzień', desc: 'trafi do folderu', tag: 'mało kto', tone: 'host' }, { name: 'SARIF w PR', desc: 'przy tej linijce', tag: 'autor', tone: 'ok' }],
      note: 'Uwaga działa tam, gdzie ktoś akurat patrzy.' }] },
    { plik: 'papier', pytania: [58, 59, 60, 93, 94], svg: ['warstwy', {
      title: 'Zasada na papierze',
      alt: '„Każda zmiana danych ma @PreAuthorize”.',
      rows: [{ name: 'dokument', desc: 'działa dobra wola', tag: 'do piątku', tone: 'no' }, { name: 'Semgrep', desc: 'PostMapping bez adnotacji', tag: 'stop w PR', tone: 'ok' }, { name: 'ArchUnit', desc: 'ten sam warunek w teście Javy', tag: 'stop w buildzie', tone: 'ok' }],
      note: 'Reguła pamięta także w piątek o siedemnastej.' }] },
    { plik: 'pulapki', pytania: [61, 62, 70, 79], svg: ['warstwy', {
      title: '12 błędów i 5 pułapek',
      alt: 'Aplikacja z labu.',
      rows: [{ name: 'V1–V12', desc: 'naprawdę groźne', tag: 'ma zadzwonić', tone: 'no' }, { name: 'S1–S5', desc: 'tylko tak wyglądają', tag: 'ma milczeć', tone: 'ok' }, { name: 'zwykły ruch', desc: 'kubek, sortowanie', tag: '200', tone: 'ok' }],
      note: 'Wiadomo, co ukryto, więc da się policzyć wynik.' }] },
  ],
  '06': [
    { plik: 'autobus', pytania: [1, 2, 3, 68, 82, 91], svg: ['przeplyw', {
      title: 'Klucz zgubiony w autobusie',
      alt: 'Wyciek i naprawa.',
      steps: [{ code: 'commit 2', lines: ['klucz', 'w .env'], tone: 'no' }, { code: 'commit 3', lines: ['plik', 'skasowany'], tone: 'host' }, { code: 'tydzień później', lines: ['klucz', 'nadal działa'], tone: 'no' }, { code: 'wymiana', lines: ['stary', 'nie otwiera'], tone: 'ok' }],
      note: 'Najpierw zamek, a sprzątanie dopiero potem.' }] },
    { plik: 'ile', pytania: [4, 5, 6, 61, 62, 63, 81, 83, 84, 99], svg: ['warstwy', {
      title: 'Ile widzi skaner?',
      alt: 'Jedno repozytorium, trzy skany.',
      rows: [{ name: 'bieżące pliki', desc: 'tylko to, co leży dziś', tag: '2', tone: 'no' }, { name: 'klon CI, 1 commit', desc: 'prawie to samo', tag: '2', tone: 'no' }, { name: 'cała historia', desc: 'wszystkie gałęzie', tag: '7', tone: 'ok' }],
      note: 'fetch-depth: 0 znaczy „wszystko”.' }] },
    { plik: 'kopie', pytania: [7, 8, 9, 52, 53, 54, 64, 65, 69, 80, 97, 98], svg: ['warstwy', {
      title: 'Kto jeszcze ma zdjęcie?',
      alt: 'Po git filter-repo.',
      rows: [{ name: 'Twoje repozytorium', desc: 'przepisane, 10 → 4 commity', tag: '0', tone: 'ok' }, { name: 'klon kolegi', desc: 'sprzed przepisania', tag: '7', tone: 'no' }, { name: 'fork', desc: 'sprzed przepisania', tag: '7', tone: 'no' }, { name: 'kopia z piątku', desc: 'jest po to, żeby pamiętać', tag: '7', tone: 'no' }],
      note: 'Po wymianie klucza te kopie są bezwartościowe.' }] },
    { plik: 'wzor', pytania: [10, 11, 12, 85, 86], svg: ['warstwy', {
      title: 'Czy skaner zna Wasz klucz?',
      alt: 'Reguły gitleaks.',
      rows: [{ name: 'AKIA…', desc: 'reguła gotowa', tag: 'rozpozna', tone: 'ok' }, { name: 'ghp_…', desc: 'reguła gotowa', tag: 'rozpozna', tone: 'ok' }, { name: 'SKLEP-…', desc: 'potrzebna Wasza reguła', tag: 'bez niej zgaduje', tone: 'host' }, { name: 'changeme', desc: 'zbyt proste na klucz', tag: 'pominie', tone: 'net' }],
      note: 'Tokeny z przedrostkiem łatwiej znaleźć.' }] },
    { plik: 'alfabet', pytania: [13, 14, 15, 77, 78, 92], svg: ['warstwy', {
      title: 'Inny alfabet to nie szyfr',
      alt: 'Ten sam klucz.',
      rows: [{ name: 'sk_live_…', desc: 'zwykły napis', tag: 'czyta każdy', tone: 'no' }, { name: 'c2tfbGl2ZV8…', desc: 'base64, jedno polecenie', tag: 'czyta każdy', tone: 'no' }, { name: 'w menedżerze', desc: 'trzeba mieć zgodę', tag: 'czyta aplikacja', tone: 'ok' }],
      note: 'Klucz leżał na gałęzi, więc skan main by go ominął.' }] },
    { plik: 'allow', pytania: [16, 17, 18, 66, 67, 70, 93, 94], svg: ['warstwy', {
      title: 'Prośba o zamknięcie oczu',
      alt: 'Hook przed commitem.',
      rows: [{ name: 'sk_live_…', desc: 'strażnik patrzy', tag: 'stop, kod 1', tone: 'ok' }, { name: '${STRIPE_API_KEY}', desc: 'nie ma tu klucza', tag: 'wolno, kod 0', tone: 'ok' }, { name: 'sk_live_… allow', desc: 'strażnik odwraca wzrok', tag: 'wolno, kod 0', tone: 'no' }],
      note: 'W CI użyj --ignore-gitleaks-allow albo wymagaj zgody.' }] },
    { plik: 'nachwile', pytania: [19, 20, 21, 58, 59, 60], svg: ['warstwy', {
      title: 'Pliki „na chwilę”',
      alt: 'Gdzie jeszcze trafiają sekrety?',
      rows: [{ name: 'log z CI', desc: 'webhook w środku', tag: 'w historii', tone: 'no' }, { name: 'zgłoszenie Jira', desc: 'wklejone ustawienia', tag: 'widzi firma', tone: 'no' }, { name: 'wiki, czat', desc: '„masz, użyj tego”', tag: 'widzi firma', tone: 'no' }],
      note: 'Skaner gita do Jiry nigdy nie zajrzy.' }] },
    { plik: 'para', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Co jest jawne, a co nie?',
      alt: 'Para do mTLS.',
      rows: [{ name: 'certyfikat', desc: 'może go zobaczyć każdy', tag: 'jawny', tone: 'ok' }, { name: 'klucz prywatny', desc: 'kto ma, ten się podszyje', tag: 'tajny', tone: 'no' }, { name: 'po wycieku', desc: 'unieważnij i zrób nową parę', tag: 'od razu', tone: 'host' }],
      note: 'Hasło na starym pliku przychodzi za późno.' }] },
    { plik: 'domy', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Jeden klucz, dwa domy',
      alt: 'Zgubiony laptop.',
      rows: [{ name: 'wspólne hasło', desc: 'otwiera test i produkcję', tag: 'dwa włamania', tone: 'no' }, { name: 'osobne hasła', desc: 'otwiera tylko test', tag: 'jedna wymiana', tone: 'ok' }],
      note: 'Dłuższe, ale nadal wspólne, zgubisz tak samo.' }] },
    { plik: 'obraz', pytania: [28, 29, 30, 74], svg: ['warstwy', {
      title: 'Co zostaje w obrazie?',
      alt: 'Sekret przy budowaniu.',
      rows: [{ name: 'ENV HASLO=…', desc: 'widać w docker history', tag: 'zostaje', tone: 'no' }, { name: 'ARG HASLO', desc: 'też widać, gdy użyte w RUN', tag: 'zostaje', tone: 'no' }, { name: 'COPY .env', desc: 'leży w warstwie', tag: 'zostaje', tone: 'no' }, { name: 'RUN --mount=secret', desc: 'tylko na czas tej linii', tag: 'znika', tone: 'ok' }],
      note: 'Kasowanie w następnej linii nie czyści poprzedniej.' }] },
    { plik: 'brama', pytania: [31, 32, 33, 71, 73, 90], svg: ['przeplyw', {
      title: 'Trzy bramki po drodze',
      alt: 'Gdzie zatrzymać klucz?',
      steps: [{ code: 'pre-commit', lines: ['laptop,', 'można pominąć'], tone: 'host' }, { code: 'push protection', lines: ['serwer', 'odmawia'], tone: 'ok' }, { code: 'CI', lines: ['klucz już', 'wszedł'], tone: 'no' }, { code: 'po bramce', lines: ['zostaje', 'tylko wymiana'], tone: 'no' }],
      note: 'Im wcześniej, tym mniej pracy.' }] },
    { plik: 'env', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Hasło bez gita',
      alt: '/actuator/env',
      rows: [{ name: 'repozytorium', desc: '${DB_PASSWORD}', tag: 'czyste', tone: 'ok' }, { name: 'działająca aplikacja', desc: 'zna prawdziwe hasło', tag: 'musi', tone: 'net' }, { name: '/actuator/env', desc: 'może je pokazać każdemu', tag: 'zamknij', tone: 'no' }],
      note: 'Hasło, które było widoczne, wymień.' }] },
    { plik: 'partner', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'GitHub dzwoni do AWS',
      alt: 'Klucz w publicznym repozytorium.',
      steps: [{ code: 'push', lines: ['klucz', 'AWS'], tone: 'no' }, { code: 'GitHub', lines: ['poznaje', 'i dzwoni'], tone: 'ok' }, { code: 'AWS', lines: ['przycina', 'uprawnienia'], tone: 'ok' }, { code: 'Ty', lines: ['wymień', 'i sprawdź ślady'], tone: 'host' }],
      note: 'Nie zakładaj, że ktoś dokończył za Ciebie.' }] },
    { plik: 'przyklad', pytania: [40, 41, 42, 79], svg: ['warstwy', {
      title: 'Klucz z podręcznika',
      alt: 'Co pomija skaner?',
      rows: [{ name: 'AKIAIOSF…EXAMPLE', desc: 'z dokumentacji AWS', tag: 'nic nie otwiera', tone: 'ok' }, { name: 'AKIA… inny', desc: 'może być prawdziwy', tag: 'sprawdź', tone: 'no' }],
      note: 'Wymieniać nie ma czego, bo to konto nie istnieje.' }] },
    { plik: 'spis', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Czyj to klucz?',
      alt: 'Spis sekretów.',
      rows: [{ name: 'klucz 1', desc: 'płatności, Ola', tag: 'wymiana w maju', tone: 'ok' }, { name: 'klucz 2', desc: 'nie wiadomo co, nie wiadomo czyj', tag: 'nikt nie ruszy', tone: 'no' }],
      note: 'Menedżer bez nazwisk to tylko ładniejsza szuflada.' }] },
    { plik: 'glos', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Powłoka powtarza na głos',
      alt: 'set -x',
      rows: [{ name: 'skrypt', desc: 'curl -H „Token: $T”', tag: 'bezpiecznie', tone: 'ok' }, { name: 'log z set -x', desc: 'curl -H „Token: abc123”', tag: 'widać', tone: 'no' }, { name: 'log bez set -x', desc: 'nic', tag: 'cisza', tone: 'ok' }],
      note: 'Skasowany log mógł już ktoś pobrać.' }] },
    { plik: 'dziala', pytania: [49, 50, 51, 72, 89, 100], svg: ['warstwy', {
      title: 'Wygląda czy działa?',
      alt: 'Dwa narzędzia.',
      rows: [{ name: 'gitleaks', desc: 'wygląda jak klucz', tag: 'sprawdź', tone: 'host' }, { name: 'TruffleHog', desc: 'dostawca odpowiedział „tak”', tag: 'wymień teraz', tone: 'no' }],
      note: 'Boty czytają publiczne repozytoria w kilka minut.' }] },
    { plik: 'bilet', pytania: [55, 56, 57, 75, 88], svg: ['przeplyw', {
      title: 'Bilet na wczorajszy pociąg',
      alt: 'Hasło z Vault, TTL 1 h.',
      steps: [{ code: '9:00', lines: ['aplikacja', 'dostaje hasło'], tone: 'ok' }, { code: '9:20', lines: ['ktoś', 'je kradnie'], tone: 'no' }, { code: '10:00', lines: ['hasło', 'wygasa'], tone: 'ok' }, { code: '10:01', lines: ['złodziej', 'stoi na peronie'], tone: 'ok' }],
      note: 'Długie TTL „na wszelki wypadek” psuje cały pomysł.' }] },
    { plik: 'bezklucza', pytania: [76, 87, 95, 96], svg: ['warstwy', {
      title: 'Pokaż dokument, zamiast nosić klucz',
      alt: 'Dostęp bez stałego sekretu.',
      rows: [{ name: 'GitHub i AWS', desc: 'repozytorium i środowisko', tag: 'OIDC', tone: 'ok' }, { name: 'pod i Vault', desc: 'konto usługi w Kubernetesie', tag: 'Kubernetes auth', tone: 'ok' }, { name: 'Vault i Secret', desc: 'External Secrets przenosi', tag: 'operator', tone: 'net' }],
      note: 'Nie ma stałego klucza, więc nie ma czego zgubić.' }] },
  ],
  '07': [
    { plik: 'ppe', pytania: [1, 2, 3, 66, 72, 75], svg: ['warstwy', {
      title: 'Czyj kod, czyje klucze?',
      alt: 'PR od obcego.',
      rows: [{ name: 'pull_request', desc: 'cudzy kod, bez kluczy', tag: 'bezpiecznie', tone: 'ok' }, { name: '…_target bez checkoutu', desc: 'Wasz kod, Wasze klucze', tag: 'ostrożnie', tone: 'host' }, { name: '…_target z checkoutem', desc: 'cudzy kod, Wasze klucze', tag: 'dziura', tone: 'no' }],
      note: 'checkout od v7 sam odmawia trzeciej kombinacji.' }] },
    { plik: 'tytul', pytania: [4, 5, 6, 64, 67, 83, 84, 100], svg: ['przeplyw', {
      title: 'Tytuł, który stał się poleceniem',
      alt: 'Podstawianie w run:',
      steps: [{ code: 'tytuł PR', lines: ['x”; echo 42;', 'echo „'], tone: 'no' }, { code: 'GitHub', lines: ['wkleja go', 'do skryptu'], tone: 'host' }, { code: 'bash', lines: ['widzi trzy', 'polecenia'], tone: 'no' }, { code: 'przez env', lines: ['widzi', 'zwykły tekst'], tone: 'ok' }],
      note: 'Cudzysłów w skrypcie nie pomoże, bo tytuł przynosi własny.' }] },
    { plik: 'karteczka', pytania: [7, 8, 9, 69, 73, 98], svg: ['przeplyw', {
      title: 'Przeklejona karteczka',
      alt: 'Tag i numer commita.',
      steps: [{ code: 'poniedziałek', lines: ['@v35 to', 'commit a1b2'], tone: 'ok' }, { code: 'wtorek', lines: ['ktoś przekleja', 'v35 na e666'], tone: 'no' }, { code: '@v35', lines: ['bierze', 'e666'], tone: 'no' }, { code: '@a1b2…', lines: ['bierze', 'a1b2'], tone: 'ok' }],
      note: 'Numeru commita nie da się przekleić.' }] },
    { plik: 'kropka', pytania: [10, 11, 12, 65, 68, 71], svg: ['warstwy', {
      title: 'Co spakowała kropka?',
      alt: 'upload-artifact',
      rows: [{ name: 'path: .', desc: 'jar, kod i .git/config z tokenem', tag: 'token w paczce', tone: 'no' }, { name: 'path: target/*.jar', desc: 'sam jar', tag: 'czysto', tone: 'ok' }, { name: 'checkout od v6', desc: 'token leży poza .git/config', tag: 'mniejsze ryzyko', tone: 'host' }],
      note: 'I tak ustaw persist-credentials: false.' }] },
    { plik: 'ekran', pytania: [13, 14, 15, 74], svg: ['warstwy', {
      title: 'Kto mówi do runnera?',
      alt: 'Dwa sposoby na zmienną.',
      rows: [{ name: '::set-env:: na ekranie', desc: 'napisać to może każdy program', tag: 'groźne', tone: 'no' }, { name: 'plik GITHUB_ENV', desc: 'trzeba świadomie do niego pisać', tag: 'dobrze', tone: 'ok' }],
      note: 'Stary sposób wraca, gdy ustawisz ALLOW_UNSECURE_COMMANDS.' }] },
    { plik: 'prawa', pytania: [16, 17, 18, 52, 53, 54, 70, 89, 99], svg: ['warstwy', {
      title: 'Komu ile wolno?',
      alt: 'permissions w workflow wydania.',
      rows: [{ name: 'góra pliku', desc: 'contents: read', tag: 'czyta', tone: 'ok' }, { name: 'job testów', desc: 'nic ponad to', tag: 'czyta', tone: 'ok' }, { name: 'job wydania', desc: 'id-token: write', tag: 'bierze bilet', tone: 'ok' }, { name: 'write-all', desc: 'testy mogą pisać w repo', tag: 'za dużo', tone: 'no' }],
      note: 'Brak bloku oddaje decyzję ustawieniom organizacji.' }] },
    { plik: 'mieszkanie', pytania: [19, 20, 21, 91, 92], svg: ['przeplyw', {
      title: 'Mieszkanie po poprzednim gościu',
      alt: 'Trwały runner.',
      steps: [{ code: 'job 1', lines: ['obcy PR', 'zostawia proces'], tone: 'no' }, { code: 'job 2', lines: ['wydanie', 'z kluczami'], tone: 'net' }, { code: 'proces', lines: ['czyta', 'klucze'], tone: 'no' }, { code: 'nowa maszyna', lines: ['każdy job', 'ma czystą'], tone: 'ok' }],
      note: 'Restart raz na dobę to cała doba dla gościa.' }] },
    { plik: 'przepustka', pytania: [22, 23, 24, 82, 87, 88], svg: ['przeplyw', {
      title: 'Przepustka zamiast klucza',
      alt: 'OIDC.',
      steps: [{ code: 'job', lines: ['prosi', 'GitHuba'], tone: 'net' }, { code: 'GitHub', lines: ['repo sklep,', 'production'], tone: 'ok' }, { code: 'AWS', lines: ['sprawdza', 'warunki'], tone: 'ok' }, { code: 'bilet', lines: ['jeden bucket,', 'godzina'], tone: 'ok' }],
      note: 'Bez warunków w AWS o bilet poprosi każdy.' }] },
    { plik: 'robot', pytania: [25, 26, 27, 77, 90], svg: ['warstwy', {
      title: 'Kto zmienia instrukcję robota?',
      alt: '.github/workflows',
      rows: [{ name: 'push na main', desc: 'robot zmieniony od razu', tag: 'bez pytania', tone: 'no' }, { name: 'sam CODEOWNERS', desc: 'podpowiada, kogo spytać', tag: 'można pominąć', tone: 'host' }, { name: 'i ochrona gałęzi', desc: 'bez zgody nie wejdzie', tag: 'pilnowane', tone: 'ok' }],
      note: 'Ten robot ma klucze do produkcji.' }] },
    { plik: 'pom', pytania: [28, 29, 30, 85, 86], svg: ['warstwy', {
      title: 'Budowanie to też uruchamianie',
      alt: 'PR zmienia pom.xml.',
      rows: [{ name: 'workflow', desc: 'nietknięty', tag: 'wygląda dobrze', tone: 'ok' }, { name: 'pom.xml', desc: 'nowa wtyczka uruchamia polecenie', tag: 'cudzy kod', tone: 'no' }, { name: 'bez kluczy w jobie', desc: 'nie ma czego ukraść', tag: 'spokój', tone: 'ok' }],
      note: 'Lista zakazanych wtyczek zawsze będzie za krótka.' }] },
    { plik: 'zgoda', pytania: [31, 32, 33, 76], svg: ['przeplyw', {
      title: 'Kto powiedział „tak”?',
      alt: 'Wydanie z tagu.',
      steps: [{ code: 'tag v1.4', lines: ['wypchnął', 'ktokolwiek'], tone: 'host' }, { code: 'production', lines: ['czeka', 'na zgodę'], tone: 'ok' }, { code: 'Ola', lines: ['ogląda', 'i klika'], tone: 'ok' }, { code: 'wydanie', lines: ['idzie', 'w świat'], tone: 'ok' }],
      note: 'Dobre testy to jeszcze nie zgoda na wydanie.' }] },
    { plik: 'spizarnia', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Wspólna spiżarnia',
      alt: 'Cache między PR a main.',
      steps: [{ code: 'PR', lines: ['wkłada', 'zepsute'], tone: 'no' }, { code: 'cache', lines: ['jeden klucz', 'dla wszystkich'], tone: 'host' }, { code: 'main', lines: ['bierze', 'zepsute'], tone: 'no' }, { code: 'osobny klucz', lines: ['main ma', 'swoją'], tone: 'ok' }],
      note: 'Kod na main był przez cały czas czysty.' }] },
    { plik: 'echo', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Co zasłoni GitHub?',
      alt: 'Sekret w logu.',
      rows: [{ name: 'secrets.HASLO', desc: 'zna tę wartość', tag: '***', tone: 'ok' }, { name: 'hasło w base64', desc: 'to już inny napis', tag: 'widać', tone: 'no' }, { name: 'token z polecenia', desc: 'nie wie o nim', tag: 'widać', tone: 'no' }],
      note: 'Dopisz go przez ::add-mask:: i nie włączaj set -x.' }] },
    { plik: 'sklepik', pytania: [40, 41, 42, 96], svg: ['warstwy', {
      title: 'Skąd wolno brać akcje?',
      alt: 'Lista organizacji.',
      rows: [{ name: 'actions/*', desc: 'na liście', tag: 'wolno', tone: 'ok' }, { name: 'aws-actions/*', desc: 'na liście', tag: 'wolno', tone: 'ok' }, { name: 'ktos/ladny-raport', desc: 'nikt nie sprawdził', tag: 'stop', tone: 'no' }],
      note: 'Akcja dostaje Wasz kod i token.' }] },
    { plik: 'telefon', pytania: [43, 44, 45, 78], svg: ['warstwy', {
      title: 'Do kogo dzwoni build?',
      alt: 'Połączenia z runnera.',
      rows: [{ name: 'repo.maven.apache.org', desc: 'biblioteki', tag: 'znany', tone: 'ok' }, { name: 'api.github.com', desc: 'GitHub', tag: 'znany', tone: 'ok' }, { name: 'x7.example', desc: 'nowy od wtorku', tag: 'alarm', tone: 'no' }],
      note: 'zizmor czyta plik, a Harden-Runner patrzy w czasie działania.' }] },
    { plik: 'pola', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co wpisuje obcy?',
      alt: 'Pola w PR.',
      rows: [{ name: 'tytuł i opis', desc: 'autor PR', tag: 'przez env', tone: 'no' }, { name: 'nazwa gałęzi', desc: 'autor PR', tag: 'przez env', tone: 'no' }, { name: 'nazwa pliku', desc: 'autor PR', tag: 'przez env', tone: 'no' }, { name: 'numer PR', desc: 'nadaje GitHub', tag: 'może zostać', tone: 'ok' }],
      note: 'Naprawione jedno pole zostawia drzwi obok.' }] },
    { plik: 'starynumer', pytania: [49, 50, 51, 93, 94], svg: ['warstwy', {
      title: 'Pewny i stary',
      alt: 'Numer sprzed dwóch lat.',
      rows: [{ name: 'tag', desc: 'świeży, ale można go podmienić', tag: 'niepewny', tone: 'no' }, { name: 'SHA bez aktualizacji', desc: 'nie zmieni się, dziury też nie', tag: 'stary', tone: 'host' }, { name: 'SHA i Dependabot', desc: 'bot podsuwa nowy, testy sprawdzają', tag: 'dobrze', tone: 'ok' }],
      note: 'W dependabot.yml dopisz github-actions.' }] },
    { plik: 'curl', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Czy to ten sam plik?',
      alt: 'curl … | bash',
      rows: [{ name: 'prosto do powłoki', desc: 'jutro może być inny', tag: 'loteria', tone: 'no' }, { name: 'HTTPS', desc: 'wiadomo, z jakiego serwera', tag: 'za mało', tone: 'host' }, { name: 'wersja i suma', desc: 'wiadomo, że to ten sam', tag: 'pewne', tone: 'ok' }],
      note: 'Przeczytanie skryptu raz pomoże tylko raz.' }] },
    { plik: 'uwagi', pytania: [58, 59, 60, 61, 62, 63, 79, 81], svg: ['warstwy', {
      title: '10 czy 20 uwag?',
      alt: 'zizmor na tych samych plikach.',
      rows: [{ name: 'tryb zwykły', desc: 'przed poprawkami', tag: '10', tone: 'no' }, { name: 'tryb audytora', desc: 'przed, razem z drobiazgami', tag: '20', tone: 'host' }, { name: 'oba tryby', desc: 'po poprawkach', tag: '0', tone: 'ok' }],
      note: 'Drobiazg popraw albo zapisz, czemu zostaje.' }] },
    { plik: 'zmienne', pytania: [80], svg: ['przeplyw', {
      title: 'Kto dostaje zmienną?',
      alt: 'GitLab CI.',
      steps: [{ code: 'maskowana', lines: ['zasłonięta', 'w logu'], tone: 'host' }, { code: 'gałąź obca', lines: ['i tak ją', 'dostaje'], tone: 'no' }, { code: 'chroniona', lines: ['tylko main', 'i tagi'], tone: 'ok' }, { code: 'obie', lines: ['najlepiej', 'razem'], tone: 'ok' }],
      note: 'Zasłonięcie w logu nie jest zakazem użycia.' }] },
    { plik: 'poprzejeciu', pytania: [95, 97], svg: ['warstwy', {
      title: 'Co mogła zobaczyć przejęta akcja?',
      alt: 'Po incydencie.',
      rows: [{ name: 'sekrety tego joba', desc: 'mogła je skopiować', tag: 'wymień', tone: 'no' }, { name: 'GITHUB_TOKEN', desc: 'wygasł po jobie, sprawdź ślady', tag: 'sprawdź', tone: 'host' }, { name: 'sekrety innych repo', desc: 'nie miała do nich dostępu', tag: 'zostaw', tone: 'ok' }],
      note: 'Trudno udowodnić, że czegoś nie skopiowała.' }] },
  ],
  '08': [
    { plik: 'stos', pytania: [1, 2, 3, 68, 87, 88], svg: ['warstwy', {
      title: 'Karteczka „nie ma”',
      alt: 'COPY .env, potem RUN rm .env.',
      rows: [{ name: 'warstwa 3: RUN rm', desc: 'karteczka „nie ma .env”', tag: 'na wierzchu', tone: 'host' }, { name: 'warstwa 2: COPY .env', desc: 'plik z kluczem', tag: 'nadal leży', tone: 'no' }, { name: 'warstwa 1: Ubuntu', desc: 'system', tag: 'bez zmian', tone: 'net' }],
      note: 'Kto ma obraz, zajrzy pod karteczkę.' }] },
    { plik: 'kiedy', pytania: [4, 5, 6, 69, 78], svg: ['warstwy', {
      title: 'Kiedy podać hasło?',
      alt: 'Trzy chwile.',
      rows: [{ name: 'ENV w Dockerfile', desc: 'docker inspect', tag: 'widzi każdy', tone: 'no' }, { name: 'ARG przy budowaniu', desc: 'docker history', tag: 'widzi każdy', tone: 'no' }, { name: '--mount=type=secret', desc: 'znika po jednej linii', tag: 'nie zostaje', tone: 'ok' }, { name: 'przy starcie', desc: 'daje je klaster', tag: 'nie w obrazie', tone: 'ok' }],
      note: 'Hasło w obrazie byłoby też takie samo dla testu i produkcji.' }] },
    { plik: 'szuflada', pytania: [7, 8, 9, 10, 11, 12, 65, 67, 84], svg: ['warstwy', {
      title: 'Co leży w szufladzie?',
      alt: 'Pakiety systemowe w labie.',
      rows: [{ name: 'Ubuntu z JDK', desc: 'bash, apt, curl', tag: '115', tone: 'no' }, { name: 'Alpine', desc: 'sh, apk', tag: '44', tone: 'host' }, { name: 'distroless', desc: 'bez powłoki', tag: '11', tone: 'ok' }],
      note: 'Aplikacja potrzebuje Javy, a nie narzędzi włamywacza.' }] },
    { plik: 'naklejka', pytania: [13, 14, 15, 70, 71, 72, 89, 90, 97], svg: ['przeplyw', {
      title: 'Naklejka i plomba',
      alt: 'Podmiana tagu 1.0.',
      steps: [{ code: '1.0', lines: ['obraz A,', 'z podpisem'], tone: 'ok' }, { code: 'ktoś', lines: ['przekleja 1.0', 'na obraz B'], tone: 'no' }, { code: 'verify :1.0', lines: ['brak podpisu,', 'kod 10'], tone: 'no' }, { code: 'verify @sha256', lines: ['obraz A,', 'kod 0'], tone: 'ok' }],
      note: 'Podpis trzyma się plomby, a nie naklejki.' }] },
    { plik: 'kto', pytania: [16, 17, 18, 66, 80], svg: ['warstwy', {
      title: 'Kim jest aplikacja?',
      alt: 'USER w obrazie.',
      rows: [{ name: 'brak wpisu', desc: 'root, UID 0', tag: 'za dużo', tone: 'no' }, { name: 'USER app', desc: 'zwykły użytkownik', tag: 'dobrze', tone: 'ok' }, { name: 'distroless :nonroot', desc: 'UID 65532', tag: 'dobrze', tone: 'ok' }],
      note: 'runAsNonRoot w klastrze zatrzyma tych, którzy zapomnieli.' }] },
    { plik: 'dysk', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Gdzie można pisać?',
      alt: '--read-only i --tmpfs /tmp',
      rows: [{ name: '/app', desc: 'tu leży aplikacja', tag: 'tylko odczyt', tone: 'ok' }, { name: '/usr', desc: 'tu leży system', tag: 'tylko odczyt', tone: 'ok' }, { name: '/tmp', desc: 'pliki robocze, znikają', tag: 'można pisać', tone: 'host' }],
      note: 'Bez /tmp Spring Boot może nie ruszyć.' }] },
    { plik: 'metryczka', pytania: [22, 23, 24, 99, 100], svg: ['przeplyw', {
      title: 'Java bez metryczki',
      alt: 'jlink i skaner.',
      steps: [{ code: 'etap 1', lines: ['JDK 25', 'ma metryczkę'], tone: 'ok' }, { code: 'jlink', lines: ['składa', 'małe JRE'], tone: 'net' }, { code: 'COPY /jre', lines: ['metryczka', 'nie jedzie'], tone: 'no' }, { code: 'skaner', lines: ['nie poznaje,', 'milczy'], tone: 'host' }],
      note: 'Zero znaczy tu „nie poznałem”, a nie „bezpieczna”.' }] },
    { plik: 'libc', pytania: [25, 26, 27, 95], svg: ['warstwy', {
      title: 'Inna biblioteka C',
      alt: 'musl i glibc.',
      rows: [{ name: 'Alpine', desc: 'musl', tag: 'sprawdź testami', tone: 'host' }, { name: 'Debian slim, Ubuntu', desc: 'glibc', tag: 'zwykle działa', tone: 'ok' }, { name: 'distroless cc', desc: 'glibc', tag: 'zwykle działa', tone: 'ok' }],
      note: 'Czysta Java zwykle nic nie zauważy, kod w C czasem tak.' }] },
    { plik: 'polka', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Co dziś leży na półce?',
      alt: 'Pierwsza linia Dockerfile.',
      rows: [{ name: 'FROM …:latest', desc: 'za miesiąc coś innego', tag: 'niepewne', tone: 'no' }, { name: 'FROM …@sha256', desc: 'zawsze to samo, także dziury', tag: 'stare', tone: 'host' }, { name: '@sha256 i Renovate', desc: 'bot podsuwa nowszy', tag: 'dobrze', tone: 'ok' }],
      note: 'Reszta przepisu mogła się przez miesiąc nie zmienić.' }] },
    { plik: 'portier', pytania: [31, 32, 33, 79, 91, 98], svg: ['przeplyw', {
      title: 'Portier w klastrze',
      alt: 'Sprawdzanie podpisu przy wejściu.',
      steps: [{ code: 'kubectl', lines: ['prosi', 'o nowy pod'], tone: 'net' }, { code: 'Kyverno', lines: ['ma podpis?', 'pyta'], tone: 'host' }, { code: 'tak', lines: ['pod', 'rusza'], tone: 'ok' }, { code: 'nie', lines: ['pod', 'odrzucony'], tone: 'no' }],
      note: 'CI sprawdzi tylko to, co przez CI przeszło.' }] },
    { plik: 'pieczatka', pytania: [34, 35, 36, 73, 74], svg: ['warstwy', {
      title: 'Gdzie trzymać pieczątkę?',
      alt: 'Klucz do podpisu.',
      rows: [{ name: 'w repozytorium', desc: 'podpisze każdy, kto je czyta', tag: 'źle', tone: 'no' }, { name: 'KMS lub HSM', desc: 'podpisuje, klucza nie oddaje', tag: 'dobrze', tone: 'ok' }, { name: 'keyless', desc: 'certyfikat na kilka minut', tag: 'dobrze', tone: 'ok' }],
      note: 'Czego nie ma, tego nie da się zgubić.' }] },
    { plik: 'papiery', pytania: [37, 38, 39, 52, 53, 54, 75], svg: ['warstwy', {
      title: 'Papiery przy obrazie',
      alt: 'Co sprawdza klaster?',
      rows: [{ name: 'podpis', desc: 'od nas', tag: 'kto?', tone: 'ok' }, { name: 'SBOM', desc: '47 składników', tag: 'z czego?', tone: 'ok' }, { name: 'proweniencja', desc: 'commit i workflow', tag: 'skąd?', tone: 'ok' }],
      note: 'Papier, o który nikt nie pyta, niczego nie chroni.' }] },
    { plik: 'lekarz', pytania: [40, 41, 42, 96], svg: ['warstwy', {
      title: 'Lekarz z własną torbą',
      alt: 'Jak zajrzeć do distroless?',
      rows: [{ name: 'bash na stałe', desc: 'dla Ciebie i dla obcych', tag: 'zawsze otwarte', tone: 'no' }, { name: 'kubectl debug', desc: 'kontener z narzędziami obok', tag: 'na chwilę', tone: 'ok' }],
      note: 'Brakowało sposobu, a nie powłoki.' }] },
    { plik: 'pobranie', pytania: [43, 44, 45, 61, 62, 81, 85, 86], svg: ['warstwy', {
      title: 'Ile czeka nowy węzeł?',
      alt: 'Pobranie przy 200 Mb/s.',
      rows: [{ name: 'pełny JDK, 169 MB', desc: '169 × 8 / 200', tag: '6,8 s', tone: 'no' }, { name: 'distroless, 68 MB', desc: '68 × 8 / 200', tag: '2,7 s', tone: 'ok' }],
      note: 'Na laptopie tego nie widać, bo obraz już tam leży.' }] },
    { plik: 'trzymies', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Obraz ten sam, świat inny',
      alt: 'Skan tylko w CI.',
      steps: [{ code: 'wrzesień', lines: ['skan w CI', '0 dziur'], tone: 'ok' }, { code: 'listopad', lines: ['ktoś odkrywa', 'dziurę'], tone: 'no' }, { code: 'grudzień', lines: ['obraz działa,', 'CI milczy'], tone: 'no' }, { code: 'skan rejestru', lines: ['codziennie', 'znajduje'], tone: 'ok' }],
      note: 'Łata w działającym kontenerze zniknie przy restarcie.' }] },
    { plik: 'kropki', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co zabrało COPY . . ?',
      alt: 'Bez .dockerignore.',
      rows: [{ name: 'sklep.jar', desc: 'po to było', tag: 'potrzebne', tone: 'ok' }, { name: '.git', desc: 'cała historia kodu', tag: 'zbędne', tone: 'no' }, { name: '.env', desc: 'hasła z laptopa', tag: 'groźne', tone: 'no' }],
      note: '.gitignore tu nie działa, Docker czyta własną listę.' }] },
    { plik: 'czyj', pytania: [55, 56, 57, 58, 59, 60, 92], svg: ['warstwy', {
      title: 'Podpis prawdziwy, ale czyj?',
      alt: 'Trzy sprawdzenia.',
      rows: [{ name: 'klucz z obrazu', desc: 'przyniósł go złodziej', tag: 'nic nie warte', tone: 'no' }, { name: 'keyless bez nazwiska', desc: 'przejdzie dowolne konto', tag: 'mało warte', tone: 'no' }, { name: 'klucz z polityki', desc: 'trzymasz go sam', tag: 'warte', tone: 'ok' }, { name: 'kto i wystawca', desc: 'Wasz workflow z GitHuba', tag: 'warte', tone: 'ok' }],
      note: '„Podpis poprawny” bez nazwiska znaczy mało.' }] },
    { plik: 'cve', pytania: [63, 64, 82, 83], svg: ['warstwy', {
      title: 'Mniej nie zawsze znaczy lepiej',
      alt: 'CVE w labie.',
      rows: [{ name: 'Ubuntu z JDK', desc: 'wysokie: 4, z poprawką: 89', tag: '239', tone: 'no' }, { name: 'distroless', desc: 'wysokie: 2, z poprawką: 20', tag: '86', tone: 'ok' }, { name: 'Alpine', desc: 'wysokie: 9, z poprawką: 28', tag: '28', tone: 'host' }],
      note: 'Krytycznej nie miał żaden. Patrz na wagę i poprawki.' }] },
    { plik: 'jlinkjdeps', pytania: [76, 77, 93, 94], svg: ['przeplyw', {
      title: 'Lista zakupów i zakupy',
      alt: 'Własne JRE.',
      steps: [{ code: 'jdeps', lines: ['pisze', 'listę'], tone: 'net' }, { code: 'Ty', lines: ['dopisujesz', 'ukryte'], tone: 'host' }, { code: 'jlink', lines: ['składa', 'JRE'], tone: 'ok' }, { code: 'testy', lines: ['znajdą, czego', 'brakuje'], tone: 'ok' }],
      note: 'Obraz zbuduje się bez słowa nawet z luką na liście.' }] },
  ],
  '09': [
    { plik: 'zmienna', pytania: [1, 2, 3, 84, 100], svg: ['przeplyw', {
      title: 'Kod grzeczny, CI nie',
      alt: 'admin_cidr',
      steps: [{ code: 'kod w PR', lines: ['10.99.0.0/24', 'wygląda dobrze'], tone: 'ok' }, { code: 'CI', lines: ['TF_VAR=', '0.0.0.0/0'], tone: 'no' }, { code: 'plan', lines: ['pokazuje', '0.0.0.0/0'], tone: 'host' }, { code: 'validation', lines: ['odmawia', 'od razu'], tone: 'ok' }],
      note: 'Kod mówił prawdę, tylko nie całą.' }] },
    { plik: 'dwarazy', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Dwie rzeczy naraz',
      alt: 'Baza i internet.',
      rows: [{ name: 'publicly_accessible', desc: 'baza ma publiczny adres', tag: 'droga', tone: 'no' }, { name: '5432 z 0.0.0.0/0', desc: 'zapora wpuszcza każdego', tag: 'otwarta', tone: 'no' }, { name: 'SG aplikacji', desc: 'wejdzie tylko aplikacja', tag: 'zamknięta', tone: 'ok' }],
      note: 'Gdy obie są otwarte, zostaje już tylko hasło.' }] },
    { plik: 'petla', pytania: [7, 8, 9, 68, 83], svg: ['warstwy', {
      title: 'Pętla, w której schował się port',
      alt: 'Kod i plan.',
      rows: [{ name: 'kod: ingress', desc: 'port 22', tag: '1 blok', tone: 'host' }, { name: 'kod: dynamic', desc: 'for_each = var.app_ports', tag: '1 blok', tone: 'host' }, { name: 'plan', desc: '22, 8080 i 5432', tag: '3 reguły', tone: 'ok' }],
      note: 'W planie nie ma już pętli ani zmiennych.' }] },
    { plik: 'stan', pytania: [10, 11, 12, 67, 77], svg: ['przeplyw', {
      title: 'Gdzie zostaje hasło?',
      alt: 'password i stan Terraform.',
      steps: [{ code: 'zmienna', lines: ['hasło poza', 'kodem'], tone: 'host' }, { code: 'plan', lines: ['hasło', 'w środku'], tone: 'no' }, { code: 'stan', lines: ['hasło', 'w środku'], tone: 'no' }, { code: 'Secrets Manager', lines: ['w stanie', 'tylko adres'], tone: 'ok' }],
      note: 'sensitive ukrywa hasło tylko na ekranie.' }] },
    { plik: 'wylaczniki', pytania: [13, 14, 15, 96], svg: ['warstwy', {
      title: 'Cztery wyłączniki i plomba',
      alt: 'Bucket z fakturami.',
      rows: [{ name: 'block_public_acls', desc: 'nie dodasz publicznej ACL', tag: 'true', tone: 'ok' }, { name: 'ignore_public_acls', desc: 'stare ACL nic nie dają', tag: 'true', tone: 'ok' }, { name: 'block_public_policy', desc: 'nie dodasz publicznej polityki', tag: 'true', tone: 'ok' }, { name: 'restrict_public_…', desc: 'stara polityka nic nie daje', tag: 'true', tone: 'ok' }],
      note: 'SCP pilnuje, żeby nikt ich nie wyłączył.' }] },
    { plik: 'gniazdo', pytania: [16, 17, 18, 92], svg: ['przeplyw', {
      title: 'Ściana z dziurą',
      alt: 'docker.sock w kontenerze.',
      steps: [{ code: 'kontener', lines: ['ma', 'docker.sock'], tone: 'no' }, { code: 'polecenie', lines: ['uruchom mi', 'nowy'], tone: 'no' }, { code: 'nowy', lines: ['widzi cały', 'dysk węzła'], tone: 'no' }, { code: 'włamywacz', lines: ['jest rootem', 'na węźle'], tone: 'no' }],
      note: 'Tylko do odczytu? Przez gniazdo i tak wydaje się polecenia.' }] },
    { plik: 'sciany', pytania: [19, 20, 21, 52, 53, 54, 75], svg: ['warstwy', {
      title: 'Ile zostaje ścian?',
      alt: 'Pod Security Standards.',
      rows: [{ name: 'privileged', desc: 'prawie żadna', tag: 'wszystko wolno', tone: 'no' }, { name: 'baseline', desc: 'znane ucieczki zamknięte', tag: 'niezłe', tone: 'host' }, { name: 'restricted', desc: 'nonroot, bez dodatkowych praw', tag: 'najlepsze', tone: 'ok' }],
      note: 'Poziomu „strict” nie ma, choć brzmi ostrzej.' }] },
    { plik: 'dwapody', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Dwa pody, jedna nazwa',
      alt: 'sklep:latest',
      rows: [{ name: 'pod z poniedziałku', desc: 'latest', tag: 'wersja 41', tone: 'ok' }, { name: 'pod z czwartku', desc: 'latest', tag: 'wersja 43', tone: 'no' }, { name: '@sha256:…', desc: 'zawsze ta sama', tag: 'wersja 41', tone: 'ok' }],
      note: 'Tag 1.4 też da się przestawić.' }] },
    { plik: 'pamiec', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Kto zjadł pamięć?',
      alt: 'Węzeł z trzema podami.',
      rows: [{ name: 'raport, bez limitu', desc: 'zjadł wszystko', tag: 'winny', tone: 'no' }, { name: 'sklep', desc: 'stał obok', tag: 'padł', tone: 'no' }, { name: 'raport, limit 1 GiB', desc: 'padnie tylko on', tag: 'sklep żyje', tone: 'ok' }],
      note: 'Większy węzeł tylko przesunie ten sam dzień.' }] },
    { plik: 'slepa', pytania: [28, 29, 30, 65, 66, 69, 89], svg: ['warstwy', {
      title: 'Ślepa i zadowolona',
      alt: 'Ta sama polityka, dwa pliki.',
      rows: [{ name: 'plan.json', desc: 'zna ten format', tag: '9 naruszeń', tone: 'ok' }, { name: 'main.tf', desc: 'nie rozumie, więc milczy', tag: '0 naruszeń', tone: 'no' }, { name: 'test ze złym planem', desc: 'sprawdza, czy umie krzyknąć', tag: 'musi być 1', tone: 'ok' }],
      note: 'Zero może znaczyć „czysto” albo „nic nie widzę”.' }] },
    { plik: 'drzwi', pytania: [31, 32, 33, 79, 95], svg: ['warstwy', {
      title: 'Dwoje drzwi do klastra',
      alt: 'Gdzie stoi kontrola?',
      rows: [{ name: 'PR i CI', desc: 'Checkov, Conftest', tag: 'pilnowane', tone: 'ok' }, { name: 'kubectl z laptopa', desc: 'CI o tym nie wie', tag: 'otwarte', tone: 'no' }, { name: 'sam klaster', desc: 'pyta o każdy obiekt', tag: 'pilnowane', tone: 'ok' }],
      note: 'Tryb Audit zapisze naruszenie, ale wpuści.' }] },
    { plik: 'tydzien', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Dlaczego wyłączono skaner?',
      alt: 'Pierwszy tydzień.',
      steps: [{ code: 'poniedziałek', lines: ['300 blokad', 'naraz'], tone: 'no' }, { code: 'piątek', lines: ['skaner', 'wyłączony'], tone: 'no' }, { code: 'inaczej', lines: ['blokuj', 'groźne'], tone: 'ok' }, { code: 'stare', lines: ['zapisz jako', 'baseline'], tone: 'ok' }],
      note: 'Bramka, która blokuje wszystko, przegra z pośpiechem.' }] },
    { plik: 'urodziny', pytania: [37, 38, 39, 71, 87, 88], svg: ['warstwy', {
      title: 'Wyjątek ma drugie urodziny',
      alt: 'checkov:skip',
      rows: [{ name: 'dlaczego?', desc: 'testy, decyzja R-18', tag: 'jest', tone: 'ok' }, { name: 'kto?', desc: 'właściciel decyzji', tag: 'jest', tone: 'ok' }, { name: 'do kiedy?', desc: 'w labie nikt nie wpisał', tag: 'brak', tone: 'no' }],
      note: 'Bez daty „na razie” trwa latami.' }] },
    { plik: 'reka', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Ręka w konsoli',
      alt: 'Kod i rzeczywistość.',
      rows: [{ name: 'kod', desc: 'port 22 z VPN', tag: 'zamknięty', tone: 'ok' }, { name: 'AWS po kliknięciu', desc: 'port 22 z 0.0.0.0/0', tag: 'otwarty', tone: 'no' }, { name: 'AWS Config', desc: 'porównuje i zgłasza', tag: 'różnica', tone: 'ok' }],
      note: 'Checkov czyta tylko kod, więc ręki nie zobaczy.' }] },
    { plik: 'styl', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Ten sam port, dwa zapisy',
      alt: 'Security Group.',
      rows: [{ name: 'blok ingress', desc: 'stara polityka go zna', tag: 'złapany', tone: 'ok' }, { name: '…_ingress_rule', desc: 'stara polityka go nie zna', tag: 'ominął', tone: 'no' }, { name: 'reguła na oba i test', desc: 'zna jeden i drugi', tag: 'złapany', tone: 'ok' }],
      note: 'Zakaz nowego stylu cofnąłby Was do gorszego.' }] },
    { plik: 'paczka', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Plan w publicznej paczce',
      alt: 'Artefakt CI.',
      steps: [{ code: 'plan.json', lines: ['zmiany', 'i hasło'], tone: 'host' }, { code: 'artefakt', lines: ['pobiera', 'każdy'], tone: 'no' }, { code: 'zamazanie', lines: ['pominie', 'inne pole'], tone: 'host' }, { code: 'poufny', lines: ['dla kilku', 'osób, 1 dzień'], tone: 'ok' }],
      note: 'Traktuj plan jak hasło, a nie jak log.' }] },
    { plik: 'portierzy', pytania: [49, 50, 51, 97], svg: ['warstwy', {
      title: 'Gdy portier zasłabnie',
      alt: 'Webhook nie odpowiada.',
      rows: [{ name: 'Fail, 1 replika', desc: 'nikt nie wejdzie', tag: 'stoi', tone: 'no' }, { name: 'Ignore', desc: 'wejdzie każdy', tag: 'otwarte', tone: 'no' }, { name: 'Fail, 3 repliki', desc: 'stoją jeszcze dwie', tag: 'działa', tone: 'ok' }],
      note: 'Wbudowana polityka CEL nie ma czego przewrócić.' }] },
    { plik: 'danie', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Przepis i gotowe danie',
      alt: 'Helm.',
      rows: [{ name: 'szablon', desc: '{{ .Values.image }}', tag: 'puste miejsce', tone: 'host' }, { name: 'helm template', desc: 'sklep:latest', tag: 'widać błąd', tone: 'ok' }],
      note: 'Skanuj osobno dla każdego środowiska, bo wartości są inne.' }] },
    { plik: 'kartka', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Hasło czy adres sejfu?',
      alt: 'env w manifeście.',
      rows: [{ name: 'value: Haslo…', desc: 'hasło na kartce w gicie', tag: 'źle', tone: 'no' }, { name: 'base64 w YAML', desc: 'ta sama kartka, inny alfabet', tag: 'źle', tone: 'no' }, { name: 'valueFrom', desc: 'tylko nazwa sekretu', tag: 'dobrze', tone: 'ok' }],
      note: 'Hasło, które było w gicie, i tak wymień.' }] },
    { plik: 'wyniki', pytania: [61, 62, 63, 64, 80, 81, 82, 85, 86, 91, 93, 94], svg: ['warstwy', {
      title: 'Przed i po',
      alt: 'Wyniki labu.',
      rows: [{ name: 'Conftest, plan', desc: 'przed i po', tag: '9 → 0', tone: 'ok' }, { name: 'Checkov, kod', desc: 'przed i po', tag: '27 → 3', tone: 'ok' }, { name: 'Kyverno, Deployment', desc: 'przed i po', tag: '6 → 0', tone: 'ok' }, { name: 'Checkov, Deployment', desc: 'przed i po, 86% mniej', tag: '21 → 3', tone: 'ok' }],
      note: 'Trzy pozostałe trzeba obejrzeć i ocenić.' }] },
    { plik: 'jezyki', pytania: [70, 74, 78, 98], svg: ['warstwy', {
      title: 'Kto mówi jakim językiem?',
      alt: 'Silniki polityk.',
      rows: [{ name: 'Conftest, Gatekeeper', desc: 'w środku OPA', tag: 'Rego', tone: 'net' }, { name: 'Kyverno 1.20', desc: 'ValidatingPolicy', tag: 'CEL', tone: 'ok' }, { name: 'sam Kubernetes', desc: 'ValidatingAdmissionPolicy', tag: 'CEL', tone: 'ok' }, { name: 'stare ClusterPolicy', desc: 'widać je, ale nie działają', tag: 'przepisz', tone: 'no' }],
      note: 'Najgroźniejsza jest reguła, która tylko wygląda na działającą.' }] },
    { plik: 'autogen', pytania: [72, 73], svg: ['warstwy', {
      title: 'Na kogo działa reguła dla Pod?',
      alt: 'Kyverno.',
      rows: [{ name: 'tylko Pod', desc: 'Deployment wejdzie, a pody nie', tag: 'dziwna cisza', tone: 'host' }, { name: 'z autogen', desc: 'Deployment odrzucony od razu', tag: 'jasny błąd', tone: 'ok' }, { name: 'MutatingPolicy', desc: 'dopisuje seccomp w drzwiach', tag: 'poprawia', tone: 'ok' }],
      note: 'Błąd widać wtedy tam, gdzie ktoś wpisał polecenie.' }] },
    { plik: 'piec', pytania: [90], svg: ['warstwy', {
      title: 'Pięć za jednym razem',
      alt: 'Protokół -1 z ::/0.',
      rows: [{ name: '22', desc: 'SSH', tag: 'otwarty', tone: 'no' }, { name: '3389', desc: 'RDP', tag: 'otwarty', tone: 'no' }, { name: '5432 i 3306', desc: 'PostgreSQL i MySQL', tag: 'otwarte', tone: 'no' }, { name: '6379', desc: 'Redis', tag: 'otwarty', tone: 'no' }],
      note: '„Wszystkie protokoły” obejmuje każdy port z listy.' }] },
  ],
  '10': [
    { plik: 'kuchnia', pytania: [1, 2, 3, 79, 93, 94], svg: ['przeplyw', {
      title: 'Zatruta kuchnia',
      alt: 'SolarWinds.',
      steps: [{ code: 'kod w git', lines: ['czysty,', 'nikt go nie ruszył'], tone: 'ok' }, { code: 'build', lines: ['plik zamieniony', 'na chwilę'], tone: 'no' }, { code: 'podpis', lines: ['prawdziwy,', 'na złym pliku'], tone: 'host' }, { code: 'drugi build', lines: ['inny SHA-256,', 'wykryte'], tone: 'ok' }],
      note: 'Przegląd kodu nic by nie dał, bo kod był dobry.' }] },
    { plik: 'trzy', pytania: [4, 5, 6, 7, 8, 9, 64, 65, 66, 81, 82], svg: ['warstwy', {
      title: 'Trzy pytania przed wdrożeniem',
      alt: 'Scenariusze z labu.',
      rows: [{ name: 'B: zamieniony plik', desc: 'inny digest', tag: 'odpada na 1', tone: 'no' }, { name: 'C: cudza pieczątka', desc: 'obcy klucz', tag: 'odpada na 2', tone: 'no' }, { name: 'D: boczna gałąź', desc: 'wszystko prawdziwe, tylko nie to', tag: 'odpada na 3', tone: 'no' }, { name: 'A: wydanie', desc: 'plik, pieczątka i treść dobre', tag: 'przechodzi', tone: 'ok' }],
      note: '1: ten sam plik? 2: nasza pieczątka? 3: dobra treść?' }] },
    { plik: 'tresc', pytania: [10, 11, 12, 67, 97], svg: ['warstwy', {
      title: 'Co stało w papierach?',
      alt: 'Scenariusz D.',
      rows: [{ name: 'podpis', desc: 'klucz CI', tag: 'prawdziwy', tone: 'ok' }, { name: 'builder.id', desc: 'self-hosted-dev', tag: 'nie z listy', tone: 'no' }, { name: 'ref', desc: 'feature/szybka-poprawka', tag: 'nie tag', tone: 'no' }],
      note: 'Pieczątka mówi kto, a nie czy wolno.' }] },
    { plik: 'godziny', pytania: [13, 14, 15, 61, 62, 63, 73, 83, 84], svg: ['warstwy', {
      title: 'Co widać na wpisach?',
      alt: 'Dwa budowania tego samego kodu.',
      rows: [{ name: 'bez ustawienia', desc: '8 z 10 wpisów ma inną datę', tag: 'inny SHA-256', tone: 'no' }, { name: 'outputTimestamp', desc: 'wszędzie 2026-12-01 10:00', tag: 'ten sam', tone: 'ok' }],
      note: 'Dwa wpisy zgodziły się przypadkiem: ZIP liczy co 2 sekundy.' }] },
    { plik: 'narzedzia', pytania: [16, 17, 18, 40, 41, 42, 86, 100], svg: ['warstwy', {
      title: 'Co zmienia bajty?',
      alt: 'Ten sam kod, inny plik.',
      rows: [{ name: 'JDK', desc: 'każdy kompilator pisze po swojemu', tag: 'przypnij', tone: 'host' }, { name: 'wtyczki', desc: 'nowa pakuje inaczej', tag: 'przypnij', tone: 'host' }, { name: 'zależności', desc: 'zakres wersji wybierze nowszą', tag: 'przypnij', tone: 'host' }, { name: 'build-info', desc: 'godzina budowania', tag: 'ustaw stałą', tone: 'no' }],
      note: 'Nazwa komputera nie powinna mieć znaczenia.' }] },
    { plik: 'paczka', pytania: [19, 20, 21, 78, 95, 96], svg: ['warstwy', {
      title: 'W paczce było więcej',
      alt: 'xz-utils.',
      rows: [{ name: 'git', desc: 'kod i zaszyfrowany ładunek', tag: 'śpi', tone: 'host' }, { name: 'tarball', desc: 'to samo i skrypt, który budzi', tag: 'groźny', tone: 'no' }, { name: 'build z git', desc: 'skryptu nie ma', tag: 'śpi dalej', tone: 'ok' }],
      note: 'Suma obok paczki potwierdzi tylko, że to ta sama paczka.' }] },
    { plik: 'pokoj', pytania: [22, 23, 24, 71, 88, 89, 90], svg: ['warstwy', {
      title: 'Gdzie leży pieczątka?',
      alt: 'Kto może podpisać?',
      rows: [{ name: 'zmienna w jobie', desc: 'sięgnie po nią każdy krok', tag: 'L2 najwyżej', tone: 'no' }, { name: 'osobny workflow', desc: 'kroki nie mają do niego wejścia', tag: 'L3', tone: 'ok' }],
      note: 'Zasłonięcie klucza w logu nie zabiera go skryptowi.' }] },
    { plik: 'podejrzany', pytania: [25, 26, 27, 28, 29, 30, 80, 87], svg: ['przeplyw', {
      title: 'Pytanie do podejrzanego',
      alt: 'Skąd wziąć tag?',
      steps: [{ code: 'z papierów', lines: ['tag = 2.7.1,', 'szukam 2.7.1'], tone: 'no' }, { code: 'wynik', lines: ['zawsze', 'się zgadza'], tone: 'no' }, { code: 'z planu wydania', lines: ['szukam', '2.7.0'], tone: 'ok' }, { code: 'wynik', lines: ['2.7.1: nie to', 'kod 1'], tone: 'ok' }],
      note: 'Oczekiwania zapisz, zanim otworzysz paczkę.' }] },
    { plik: 'inny', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Papiery od innego pliku',
      alt: 'slsa-verifier.',
      rows: [{ name: '…-linux-amd64', desc: 'digest aaa…', tag: 'te papiery', tone: 'host' }, { name: '…-windows-amd64', desc: 'digest bbb…', tag: 'ten plik', tone: 'no' }],
      note: 'Podpis jest dobry, a mimo to papiery nie pasują.' }] },
    { plik: 'domino', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Domino',
      alt: '3CX, 2023.',
      steps: [{ code: 'X_Trader', lines: ['zatruty', 'program'], tone: 'no' }, { code: 'laptop', lines: ['pracownik', 'instaluje'], tone: 'no' }, { code: 'build', lines: ['ma drogę', 'z laptopa'], tone: 'no' }, { code: '3CX', lines: ['zatrute', 'wydanie'], tone: 'no' }],
      note: 'Buduj na maszynie, której nikt nie używa do poczty.' }] },
    { plik: 'archiwum', pytania: [37, 38, 39, 55, 56, 57, 98], svg: ['warstwy', {
      title: 'Co wycofać?',
      alt: 'Przejęcie od 3 do 9 maja.',
      rows: [{ name: '1.4.0', desc: 'commit a1, 2 maja', tag: 'zostaje', tone: 'ok' }, { name: '1.4.1', desc: 'commit b2, 5 maja', tag: 'wycofaj', tone: 'no' }, { name: '1.4.2', desc: 'commit c3, 12 maja', tag: 'zostaje', tone: 'ok' }],
      note: 'Bez zapisków trzeba by wycofać wszystkie.' }] },
    { plik: 'central', pytania: [43, 44, 45, 77], svg: ['warstwy', {
      title: 'Co leży obok pliku JAR?',
      alt: 'Maven Central.',
      rows: [{ name: '.asc', desc: 'podpis PGP', tag: 'wymagany', tone: 'ok' }, { name: '.md5 i .sha1', desc: 'sumy kontrolne', tag: 'wymagane', tone: 'ok' }, { name: '.sigstore.json', desc: 'podpis Sigstore', tag: 'dodatek', tone: 'net' }],
      note: 'Dodatek nie zastąpi .asc.' }] },
    { plik: 'gradle', pytania: [46, 47, 48, 74], svg: ['warstwy', {
      title: 'Kolejność i daty',
      alt: 'Archiwa w Gradle.',
      rows: [{ name: 'kolejność wpisów', desc: 'isReproducibleFileOrder = true', tag: 'stała', tone: 'ok' }, { name: 'daty wpisów', desc: 'isPreserveFileTimestamps = false', tag: 'stałe', tone: 'ok' }],
      note: 'To dwie różne przyczyny, więc potrzebne są obie opcje.' }] },
    { plik: 'poziomy', pytania: [49, 50, 51, 70], svg: ['warstwy', {
      title: 'Trzy piętra SLSA Build',
      alt: 'Co dodaje każde?',
      rows: [{ name: 'L3', desc: 'osobne pokoje, klucz poza zasięgiem', tag: 'nie podrobisz', tone: 'ok' }, { name: 'L2', desc: 'platforma buduje i podpisuje', tag: 'trudno', tone: 'ok' }, { name: 'L1', desc: 'jest papier, choćby bez podpisu', tag: 'łatwo', tone: 'host' }],
      note: 'Powtarzalny build stoi obok, żadne piętro go nie wymaga.' }] },
    { plik: 'wejscie', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Kto pyta o papiery?',
      alt: 'Wdrożenie obrazu.',
      steps: [{ code: 'kubectl', lines: ['prosi', 'o nowy pod'], tone: 'net' }, { code: 'Kyverno', lines: ['masz', 'proweniencję?'], tone: 'host' }, { code: 'jest', lines: ['od zaufanego', 'rusza'], tone: 'ok' }, { code: 'brak', lines: ['pod', 'nie rusza'], tone: 'no' }],
      note: 'CI pyta tylko tych, którzy przez nie przechodzą.' }] },
    { plik: 'dwiekuchnie', pytania: [58, 59, 60, 85], svg: ['warstwy', {
      title: 'Dwie kuchnie, jeden wynik',
      alt: 'Niezależna odbudowa.',
      rows: [{ name: 'build w CI', desc: '97cc5ca8…', tag: 'ten sam', tone: 'ok' }, { name: 'build gdzie indziej', desc: '97cc5ca8…', tag: 'ten sam', tone: 'ok' }, { name: 'ta sama maszyna', desc: 'powtórzy też swoją chorobę', tag: 'nie liczy się', tone: 'host' }],
      note: 'Zatruć trzeba by było obie kuchnie naraz.' }] },
    { plik: 'papiery', pytania: [68, 69, 72], svg: ['warstwy', {
      title: 'Jak zapakowany jest papier?',
      alt: 'Od zewnątrz do środka.',
      rows: [{ name: 'koperta DSSE', desc: 'podpis', tag: 'na wierzchu', tone: 'ok' }, { name: 'Statement', desc: 'którego pliku dotyczy', tag: 'subject', tone: 'net' }, { name: 'Predicate', desc: 'provenance/v1 albo v0.2', tag: 'treść', tone: 'host' }],
      note: 'Starsze generatory piszą jeszcze v0.2.' }] },
    { plik: 'ktoco', pytania: [75, 76, 91, 92], svg: ['warstwy', {
      title: 'Co mówi który papier?',
      alt: 'Trzy podpisy.',
      rows: [{ name: 'PGP', desc: 'kto ma klucz', tag: 'kto', tone: 'net' }, { name: 'keyless i Rekor', desc: 'który workflow, wpis publiczny', tag: 'kto i kiedy', tone: 'ok' }, { name: 'proweniencja', desc: 'z jakiego kodu i gdzie', tag: 'skąd', tone: 'ok' }],
      note: 'attest-build-provenance tworzy, gh attestation verify sprawdza.' }] },
  ],
  '11': [
    { plik: 'ktosprawdza', pytania: [1, 2, 3, 40, 41, 42, 71, 72, 82, 94], svg: ['warstwy', {
      title: 'Kto sprawdza produkt?',
      alt: 'Cztery kategorie.',
      rows: [{ name: 'domyślna', desc: 'większość aplikacji', tag: 'Ty sam', tone: 'ok' }, { name: 'ważna, klasa I', desc: 'router, VPN, menedżer haseł', tag: 'Ty, gdy są normy', tone: 'host' }, { name: 'ważna, klasa II', desc: 'zapory, IDS', tag: 'ktoś z zewnątrz', tone: 'no' }, { name: 'krytyczna', desc: 'karty inteligentne', tag: 'certyfikat UE', tone: 'no' }],
      note: 'Klasa I bez pełnych norm też wymaga kogoś z zewnątrz.' }] },
    { plik: 'zegar', pytania: [4, 5, 6, 63, 64, 65, 83, 84, 89], svg: ['przeplyw', {
      title: 'Zegar ruszył we wtorek o 9:30',
      alt: 'Wykorzystywana podatność.',
      steps: [{ code: 'wt 14.12, 9:30', lines: ['firma się', 'dowiaduje'], tone: 'no' }, { code: 'śr 15.12, 9:30', lines: ['ostrzeżenie,', '24 h'], tone: 'host' }, { code: 'pt 17.12, 9:30', lines: ['zgłoszenie,', '72 h'], tone: 'host' }, { code: '2.01, 16:00', lines: ['raport, 14 dni', 'od poprawki'], tone: 'ok' }],
      note: 'Oba pierwsze terminy liczą się od tej samej chwili.' }] },
    { plik: 'latka', pytania: [7, 8, 9, 95, 96], svg: ['warstwy', {
      title: 'Jak łatka trafia do ludzi?',
      alt: 'Aktualizacja aplikacji.',
      rows: [{ name: 'plik na stronie', desc: 'trzeba samemu zajrzeć', tag: 'mało kto', tone: 'no' }, { name: 'mail z linkiem', desc: 'trzeba przeczytać i kliknąć', tag: 'niektórzy', tone: 'host' }, { name: 'sama, z wyłącznikiem', desc: 'kto nie chce, wyłączy', tag: 'prawie wszyscy', tone: 'ok' }],
      note: 'Sprawdzaj też wersję, bo stara paczka ma prawdziwy podpis.' }] },
    { plik: 'dokad', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Dokąd ma napisać znalazca?',
      alt: 'security.txt',
      rows: [{ name: 'brak adresu', desc: 'napisze publicznie', tag: 'wszyscy wiedzą', tone: 'no' }, { name: 'biuro obsługi', desc: '„proszę zrestartować”', tag: 'przepada', tone: 'no' }, { name: 'security.txt', desc: 'trafia do właściwych osób', tag: 'naprawione', tone: 'ok' }],
      note: 'Nagrody za błędy są miłe, ale nikt ich nie wymaga.' }] },
    { plik: 'pudelko', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Otwarte pudełko',
      alt: 'Hasło fabryczne.',
      rows: [{ name: 'admin / admin', desc: 'zna je cały świat', tag: 'dziura', tone: 'no' }, { name: 'trudne, ale wspólne', desc: 'po tygodniu jest w sieci', tag: 'dziura', tone: 'no' }, { name: 'inne w każdej sztuce', desc: 'wydrukowane na naklejce', tag: 'dobrze', tone: 'ok' }],
      note: 'Rady w instrukcji mało kto przeczyta.' }] },
    { plik: 'osiem', pytania: [16, 17, 18, 43, 44, 45, 73, 87], svg: ['przeplyw', {
      title: 'Router żyje dłużej niż łatki',
      alt: 'Wsparcie 2 lata.',
      steps: [{ code: '2028', lines: ['ktoś', 'go kupuje'], tone: 'ok' }, { code: '2030', lines: ['koniec', 'łatek'], tone: 'no' }, { code: '2031–2036', lines: ['działa dalej,', 'z dziurami'], tone: 'no' }, { code: 'CRA', lines: ['łatki', 'do 2036'], tone: 'ok' }],
      note: 'Miesiąc i rok końca wsparcia klient ma znać przed zakupem.' }] },
    { plik: 'osobno', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Łatka to nie przynęta',
      alt: 'Co dostaje klient wersji 1.4?',
      rows: [{ name: 'tylko 2.0, płatna', desc: 'łatka jako zachęta do zakupu', tag: 'źle', tone: 'no' }, { name: '2.0 ze zniżką', desc: 'to nadal zapłata', tag: 'źle', tone: 'no' }, { name: '1.4.1, bezpłatna', desc: 'sama łatka, bez nowych funkcji', tag: 'dobrze', tone: 'ok' }],
      note: 'Tak ma być przez cały okres wsparcia.' }] },
    { plik: 'reka', pytania: [22, 23, 24, 77, 91, 92], svg: ['warstwy', {
      title: 'Czy klient dostaje coś do ręki?',
      alt: 'CRA czy inne przepisy?',
      rows: [{ name: 'aplikacja na dysku', desc: 'instaluje ją', tag: 'CRA', tone: 'ok' }, { name: 'urządzenie z chmurą', desc: 'bez chmury nie działa', tag: 'CRA', tone: 'ok' }, { name: 'portal w przeglądarce', desc: 'niczego nie instaluje', tag: 'NIS2, RODO', tone: 'net' }],
      note: 'Znak CE na portalu nic by nie zmienił.' }] },
    { plik: 'pieniadze', pytania: [25, 26, 27, 78], svg: ['warstwy', {
      title: 'Czy ktoś na tym zarabia?',
      alt: 'Biblioteka open source.',
      rows: [{ name: 'hobby na GitHubie', desc: 'nikt nie płaci', tag: 'poza CRA', tone: 'ok' }, { name: 'ta sama w produkcie', desc: 'odpowiada sprzedający produkt', tag: 'CRA dla niego', tone: 'host' }, { name: 'sprzedawana', desc: 'robi to firma', tag: 'CRA', tone: 'no' }],
      note: 'Gwiazdki i liczba pobrań niczego tu nie zmieniają.' }] },
    { plik: 'daty', pytania: [28, 29, 30, 61, 62], svg: ['przeplyw', {
      title: 'Co już obowiązuje?',
      alt: 'Daty CRA.',
      steps: [{ code: '11.06.2026', lines: ['jednostki', 'notyfikowane'], tone: 'ok' }, { code: '11.09.2026', lines: ['zgłaszanie', 'podatności'], tone: 'ok' }, { code: 'dziś', lines: ['stare produkty', 'też zgłaszają'], tone: 'host' }, { code: '11.12.2027', lines: ['wszystkie', 'wymagania'], tone: 'net' }],
      note: 'Zgłaszanie ruszyło ponad rok przed resztą.' }] },
    { plik: 'lista', pytania: [31, 32, 33, 79, 90, 100], svg: ['warstwy', {
      title: 'Trzy listy, trzy pytania',
      alt: 'Składniki produktu.',
      rows: [{ name: 'pom.xml', desc: 'o co prosiłeś', tag: 'za mało', tone: 'no' }, { name: 'SBOM', desc: 'co naprawdę jest w środku', tag: 'wymagany', tone: 'ok' }, { name: 'VEX', desc: 'czy dziura może zaszkodzić', tag: 'bardzo pomaga', tone: 'ok' }],
      note: 'Minimum to zależności bezpośrednie, a Log4Shell siedział głębiej.' }] },
    { plik: 'opiekun', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Dziura w cudzej bibliotece',
      alt: 'Kto powinien wiedzieć?',
      steps: [{ code: 'Ty', lines: ['znajdujesz', 'dziurę'], tone: 'host' }, { code: 'opiekun', lines: ['dostaje opis', 'i poprawkę'], tone: 'ok' }, { code: 'biblioteka', lines: ['nowa', 'wersja'], tone: 'ok' }, { code: 'wszyscy', lines: ['bez dziury,', 'Ty też'], tone: 'ok' }],
      note: 'Cicha własna kopia zostawiłaby resztę świata z dziurą.' }] },
    { plik: 'szafa', pytania: [37, 38, 39, 74, 88, 99], svg: ['warstwy', {
      title: 'Jak długo trzymać?',
      alt: 'Liczy się dłuższy czas.',
      rows: [{ name: 'łatka z 4.05.2030', desc: 'wsparcie do 2035', tag: '2040, bo 10 lat', tone: 'ok' }, { name: 'papiery (5 lat)', desc: 'wsparcie 5 lat, a 10 jest dłuższe', tag: '10 lat', tone: 'ok' }, { name: 'papiery (12 lat)', desc: 'wsparcie 12 lat jest dłuższe', tag: '12 lat', tone: 'ok' }],
      note: 'Kopia zapasowa trzymana 30 dni nie jest archiwum.' }] },
    { plik: 'dziennik', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co widać po włamaniu?',
      alt: 'Dziennik zdarzeń.',
      rows: [{ name: 'błędy Javy', desc: 'NullPointerException', tag: 'nic nie mówi', tone: 'no' }, { name: 'kto i kiedy', desc: 'admin, 3:12, nowy adres', tag: 'trop', tone: 'ok' }, { name: 'co zmienił', desc: 'wyłączone logowanie', tag: 'trop', tone: 'ok' }],
      note: 'Haseł do dziennika nie wpisuj.' }] },
    { plik: 'sprzedaz', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Sprzedany używany',
      alt: 'Co robi „usuń”?',
      rows: [{ name: 'chowa konto z ekranu', desc: 'dane zostają na dysku', tag: 'źle', tone: 'no' }, { name: 'niszczy klucz danych', desc: 'zostaje nieczytelny szum', tag: 'dobrze', tone: 'ok' }],
      note: 'Nowy właściciel nie powinien zobaczyć haseł starego.' }] },
    { plik: 'drzwi', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czy to jeszcze ten sam produkt?',
      alt: 'Aktualizacja routera.',
      rows: [{ name: 'łatka bezpieczeństwa', desc: 'nie dodaje drogi do środka', tag: 'ten sam', tone: 'ok' }, { name: 'nowy kolor menu', desc: 'nie dodaje drogi do środka', tag: 'ten sam', tone: 'ok' }, { name: 'zdalny dostęp', desc: 'nowe drzwi z internetu', tag: 'oceń od nowa', tone: 'no' }],
      note: 'Rozmiar aktualizacji nic o tym nie mówi.' }] },
    { plik: 'przywoz', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kto przywozi, ten sprawdza',
      alt: 'Importer przed sprzedażą.',
      rows: [{ name: 'znak CE', desc: 'każdy umie go wydrukować', tag: 'za mało', tone: 'host' }, { name: 'deklaracja zgodności', desc: 'podpisał producent', tag: 'sprawdź', tone: 'ok' }, { name: 'dokumentacja', desc: 'czy jest i czego dotyczy', tag: 'sprawdź', tone: 'ok' }],
      note: 'Po pierwszej skardze produkt jest już u ludzi.' }] },
    { plik: 'sobota', pytania: [58, 59, 60, 80], svg: ['przeplyw', {
      title: 'Sobota, 22:00',
      alt: 'Zegar nie ma weekendu.',
      steps: [{ code: 'sob 22:00', lines: ['przychodzi', 'zgłoszenie'], tone: 'no' }, { code: 'nd 22:00', lines: ['mija', '24 h'], tone: 'no' }, { code: 'pn 8:00', lines: ['ktoś czyta', 'pocztę'], tone: 'no' }, { code: 'dyżur', lines: ['sob 22:15', 'ostrzeżenie'], tone: 'ok' }],
      note: 'Zgłasza się przez jedną platformę: do CSIRT i ENISA.' }] },
    { plik: 'miesiac', pytania: [66], svg: ['warstwy', {
      title: '14 dni czy miesiąc?',
      alt: 'Raport końcowy.',
      rows: [{ name: 'podatność', desc: 'liczy się od poprawki', tag: '14 dni', tone: 'host' }, { name: 'poważny incydent', desc: 'liczy się od zgłoszenia', tag: 'miesiąc', tone: 'net' }],
      note: 'Dwa pierwsze kroki, 24 i 72 godziny, są takie same.' }] },
    { plik: 'spis', pytania: [67, 68, 69, 70, 81, 93, 97, 98], svg: ['warstwy', {
      title: 'Ile z 21?',
      alt: '13 cech produktu i 8 obowiązków producenta.',
      rows: [{ name: 'SejfHasel', desc: 'brakuje 2', tag: '19, czyli 90%', tone: 'ok' }, { name: 'KasaPOS', desc: 'brakuje 13', tag: '8, czyli 38%', tone: 'host' }, { name: 'BramkaDom', desc: 'brakuje 16', tag: '5, czyli 24%', tone: 'no' }],
      note: 'Listy klas: 19 pozycji w I, 4 w II, 3 krytyczne.' }] },
    { plik: 'kara', pytania: [75, 76, 85, 86], svg: ['warstwy', {
      title: 'Kwota czy procent?',
      alt: 'Bierze się większą liczbę.',
      rows: [{ name: 'obrót 400 mln', desc: '2,5% to 10 mln, mniej niż 15', tag: '15 mln', tone: 'net' }, { name: 'obrót 600 mln', desc: '2,5% to 15 mln', tag: '15 mln', tone: 'host' }, { name: 'obrót 2 mld', desc: '2,5% to 50 mln', tag: '50 mln', tone: 'no' }],
      note: 'To górna granica. 20 mln i 4% to RODO.' }] },
  ],
  '12': [
    { plik: 'klucz', pytania: [1, 2, 3, 34, 35, 36, 77, 84], svg: ['przeplyw', {
      title: 'Plik czysty, kasa otwarta',
      alt: 'Klucz płatności w gicie.',
      steps: [{ code: 'poniedziałek', lines: ['klucz w pliku', 'trafia do gita'], tone: 'no' }, { code: 'wtorek', lines: ['plik', 'poprawiony'], tone: 'host' }, { code: 'środa', lines: ['klucz nadal', 'otwiera kasę'], tone: 'no' }, { code: 'wymiana', lines: ['stary klucz', 'nie działa'], tone: 'ok' }],
      note: 'Przepisanie historii nie dosięgnie cudzych kopii.' }] },
    { plik: 'ciagnie', pytania: [4, 5, 6, 64, 65, 78, 93, 94], svg: ['warstwy', {
      title: 'Kto przyprowadził dziurę?',
      alt: 'Zależności wydania.',
      rows: [{ name: 'Wasz pom.xml', desc: 'commons-text 1.9', tag: 'CVE-2022-42889', tone: 'no' }, { name: 'lista runtime', desc: '41 bibliotek, też tych ukrytych', tag: 'pytaj OSV', tone: 'ok' }, { name: 'VEX', desc: 'jest, ale nas nie dotyczy', tag: 'powód i data', tone: 'host' }],
      note: 'Wyłączona bramka wpuści też następną dziurę.' }] },
    { plik: 'dwamaszyny', pytania: [7, 8, 9, 66, 67], svg: ['warstwy', {
      title: 'Dwie maszyny, jeden kod',
      alt: 'K4.',
      rows: [{ name: 'przed', desc: 'godzina budowania w paczce', tag: 'inny SHA-256', tone: 'no' }, { name: 'po', desc: 'stała data w pom.xml', tag: 'ten sam', tone: 'ok' }, { name: 'zawsze jedna maszyna', desc: 'różnicy po prostu nie widać', tag: 'schowane', tone: 'host' }],
      note: 'Testy mówią, że działa, a nie, że to ten sam plik.' }] },
    { plik: 'skrzynka', pytania: [10, 11, 12, 68, 69], svg: ['warstwy', {
      title: 'Co dostaje włamywacz?',
      alt: 'K6.',
      rows: [{ name: 'pełny JDK', desc: 'root, bash, 170 MB', tag: 'wszystko', tone: 'no' }, { name: 'pełny JDK z USER', desc: 'zwykły użytkownik, bash', tag: 'narzędzia', tone: 'host' }, { name: 'distroless', desc: '65532, bez powłoki, 70 MB', tag: 'prawie nic', tone: 'ok' }],
      note: 'Aplikacja działa tak samo we wszystkich trzech.' }] },
    { plik: 'plomba', pytania: [13, 14, 15, 43, 44, 45, 72, 85, 86], svg: ['przeplyw', {
      title: 'Kiedy przybić plombę?',
      alt: 'Podpis i kontrole.',
      steps: [{ code: 'zły porządek', lines: ['plomba', 'przed kontrolą'], tone: 'no' }, { code: 'znaczy tylko', lines: ['„byliśmy', 'tutaj”'], tone: 'host' }, { code: 'dobry', lines: ['K1–K6', 'przeszły'], tone: 'ok' }, { code: 'potem', lines: ['plomba', 'i do klastra'], tone: 'ok' }],
      note: 'Wariant „przed” nie dostał plomby i tak miało być.' }] },
    { plik: 'manifest', pytania: [16, 17, 18, 73], svg: ['warstwy', {
      title: 'Cztery uwagi do jednego pliku',
      alt: 'K8.',
      rows: [{ name: 'privileged: true', desc: 'kontener może wszystko', tag: 'usuń', tone: 'no' }, { name: 'brak runAsNonRoot', desc: 'rusza jako root', tag: 'dopisz', tone: 'no' }, { name: ':latest', desc: 'nie wiadomo co', tag: 'daj digest', tone: 'no' }, { name: 'brak limitu', desc: 'zje cały węzeł', tag: 'dopisz', tone: 'no' }],
      note: 'Klaster zrobi dokładnie to, co napisano.' }] },
    { plik: 'glupie', pytania: [19, 20, 21, 70, 74, 87, 88], svg: ['warstwy', {
      title: 'Zapytaj o coś głupiego',
      alt: 'GET /zamowienia/x',
      rows: [{ name: 'przed', desc: '400 i 4386 B śladu stosu', tag: 'plan wnętrza', tone: 'no' }, { name: 'po', desc: '400 i 98 B', tag: '„zły numer”', tone: 'ok' }, { name: 'server.error.…', desc: 'Boot 4 pomija bez słowa', tag: 'pułapka', tone: 'host' }],
      note: 'Kod 400 był dobry od początku, treść już nie.' }] },
    { plik: 'laptop', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Skąd przyjechał obraz?',
      alt: 'Proweniencja.',
      rows: [{ name: 'brak papierów', desc: 'nikt nie wie', tag: 'stop', tone: 'no' }, { name: 'laptop-ola', desc: 'builder spoza listy', tag: 'stop', tone: 'no' }, { name: 'ci.firma.pl', desc: 'builder i repo z listy', tag: 'wpuść', tone: 'ok' }],
      note: 'Sam fakt, że papier istnieje, to za mało.' }] },
    { plik: 'wiki', pytania: [25, 26, 27, 75, 82, 91, 92, 100], svg: ['warstwy', {
      title: '„Przeszło”, ale co?',
      alt: 'Dowód dla audytora.',
      rows: [{ name: 'strona w wiki', desc: 'każdy może ją poprawić', tag: 'słowo', tone: 'no' }, { name: 'zrzut ekranu', desc: 'zielony znaczek bez numeru', tag: 'słowo', tone: 'no' }, { name: 'atestacja', desc: 'digest, wyniki, podpis', tag: 'dowód', tone: 'ok' }],
      note: 'Kto ma obraz, ma i raport.' }] },
    { plik: 'miesiac', pytania: [28, 29, 30, 49, 50, 51, 96], svg: ['przeplyw', {
      title: 'Czyste w dniu wydania',
      alt: 'SBOM, który ktoś czyta.',
      steps: [{ code: '1 marca', lines: ['wydanie', '0 dziur'], tone: 'ok' }, { code: '28 marca', lines: ['świat odkrywa', 'dziurę'], tone: 'no' }, { code: '28 marca', lines: ['spis mówi:', 'macie ją'], tone: 'ok' }, { code: '30 marca', lines: ['łatka', 'wydana'], tone: 'ok' }],
      note: 'Lista w artefakcie CI zniknęłaby, zanim ktoś by jej użył.' }] },
    { plik: 'pamiec', pytania: [31, 32, 33, 80], svg: ['warstwy', {
      title: 'Każdemu osobna granica',
      alt: 'Pamięć runnera.',
      rows: [{ name: 'Maven', desc: 'MAVEN_OPTS', tag: '384 MB', tone: 'ok' }, { name: 'testy', desc: 'argLine, osobny proces', tag: '256 MB', tone: 'ok' }, { name: 'kontener', desc: 'docker run --memory', tag: '400 MB', tone: 'ok' }],
      note: 'MAVEN_OPTS nie obejmie testów.' }] },
    { plik: 'tag', pytania: [37, 38, 39, 76, 99], svg: ['warstwy', {
      title: 'Numer ten sam, środek inny',
      alt: 'Tag 2.3.0.',
      rows: [{ name: 'test w piątek', desc: ':2.3.0', tag: 'obraz A', tone: 'ok' }, { name: 'wdrożenie potem', desc: ':2.3.0', tag: 'obraz B', tone: 'no' }, { name: 'po digeście', desc: '@sha256:d378…', tag: 'obraz A', tone: 'ok' }],
      note: 'Zakaz nadpisywania działa tylko w jednym rejestrze.' }] },
    { plik: 'rok', pytania: [40, 41, 42, 52, 53, 54], svg: ['przeplyw', {
      title: 'Rok czerwonych raportów',
      alt: 'Audit i Deny.',
      steps: [{ code: 'Audit', lines: ['widzi', 'i wpuszcza'], tone: 'no' }, { code: 'po roku', lines: ['nikt już', 'nie czyta'], tone: 'no' }, { code: 'data', lines: ['ustalona', 'z góry'], tone: 'host' }, { code: 'Deny', lines: ['widzi', 'i zatrzymuje'], tone: 'ok' }],
      note: 'Najpierw blokuj najgroźniejsze, a resztę po kolei.' }] },
    { plik: 'pokoj', pytania: [46, 47, 48, 89, 90, 98], svg: ['warstwy', {
      title: 'Jeden pokój czy dwa?',
      alt: 'Joby w pipeline.',
      rows: [{ name: 'jeden job', desc: 'cudzy kod i pieczątka razem', tag: 'groźne', tone: 'no' }, { name: 'job build', desc: 'cudzy kod, bez kluczy', tag: 'bezpieczne', tone: 'ok' }, { name: 'job release', desc: 'klucze, za czyjąś zgodą', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Kroki w jednym jobie to wciąż jeden pokój.' }] },
    { plik: 'baza', pytania: [55, 56, 57, 71], svg: ['warstwy', {
      title: 'Łatka jest, ale nie u Ciebie',
      alt: 'Trzy bazy w dniu labu.',
      rows: [{ name: 'Debian', desc: 'libc6 poprawione', tag: 'gotowe', tone: 'ok' }, { name: 'cc-debian12', desc: 'jeszcze nie przebudowany', tag: '2 dziury', tone: 'no' }, { name: 'cc-debian13', desc: 'ma już łatki', tag: '0', tone: 'ok' }],
      note: 'apt upgrade nie zadziała, bo w distroless nie ma apt.' }] },
    { plik: 'droga', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Co stało się po drodze?',
      alt: 'Sprawdzanie przy wejściu.',
      steps: [{ code: 'CI', lines: ['sprawdzony,', 'zielony'], tone: 'ok' }, { code: 'rejestr', lines: ['ktoś podmienia', 'tag'], tone: 'no' }, { code: 'klaster', lines: ['nie pyta,', 'uruchamia'], tone: 'no' }, { code: 'klaster', lines: ['pyta,', 'odrzuca'], tone: 'ok' }],
      note: 'Zielony wynik CI dotyczy obrazu sprzed drogi.' }] },
    { plik: 'osiem', pytania: [61, 62, 63, 81, 83, 95], svg: ['warstwy', {
      title: 'Osiem bramek',
      alt: 'Dwa warianty w labie.',
      rows: [{ name: 'przed', desc: 'przeszły K3 i K5', tag: '2 z 8, 25%', tone: 'no' }, { name: 'po', desc: 'w 47 sekund', tag: '8 z 8, 100%', tone: 'ok' }],
      note: 'Osiem kontroli nie musi znaczyć długiego czekania.' }] },
    { plik: 'slepe', pytania: [97], svg: ['warstwy', {
      title: 'Czego nie widzi żadna bramka?',
      alt: 'Klient A i zamówienie klienta B.',
      rows: [{ name: 'gitleaks, OSV, Trivy', desc: 'nie ma sekretu ani CVE', tag: 'zielono', tone: 'host' }, { name: 'Kyverno', desc: 'manifest wzorowy', tag: 'zielono', tone: 'host' }, { name: 'test uprawnień', desc: 'A dostał cudze zamówienie', tag: 'czerwono', tone: 'ok' }],
      note: 'Dla skanera odpowiedź 200 wygląda poprawnie.' }] },
  ],
};
