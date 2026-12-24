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
};
