module.exports = {
  '01': [
    { plik: 'kategorie', pytania: [1, 2, 3, 21, 23], svg: ['warstwy', {
      title: 'Co udowadniasz?',
      alt: 'Trzy rodzaje dowodu.',
      rows: [{ name: 'wiem', desc: 'hasło, PIN, imię psa', tag: 'wiedza', tone: 'net' }, { name: 'mam', desc: 'telefon z aplikacją, klucz', tag: 'posiadanie', tone: 'ok' }, { name: 'jestem', desc: 'palec, twarz', tag: 'cecha', tone: 'host' }],
      note: 'MFA to dwa różne wiersze.' }] },
    { plik: 'ekrany', pytania: [4, 35, 97, 98, 99, 100], svg: ['warstwy', {
      title: 'Dwa ekrany',
      alt: 'Czy to już MFA?',
      rows: [{ name: 'hasło, potem PIN', desc: 'wiem i wiem', tag: 'nie', tone: 'no' }, { name: 'hasło, potem hasło', desc: 'wiem i wiem', tag: 'nie', tone: 'no' }, { name: 'hasło, potem kod', desc: 'wiem i mam', tag: 'tak', tone: 'ok' }],
      note: 'Licz rodzaje, a nie ekrany.' }] },
    { plik: 'klucz', pytania: [5, 6, 41, 73, 74, 75, 76], svg: ['przeplyw', {
      title: 'PIN zostaje w kluczu',
      alt: 'Jedno urządzenie, dwa rodzaje.',
      steps: [{ code: 'Ty', lines: ['PIN', 'lub palec'], tone: 'net' }, { code: 'klucz', lines: ['sprawdza', 'u siebie'], tone: 'ok' }, { code: 'podpis', lines: ['wychodzi', 'na zewnątrz'], tone: 'ok' }, { code: 'serwer', lines: ['PIN-u', 'nie zna'], tone: 'net' }],
      note: 'Po kilku złych próbach klucz się blokuje.' }] },
    { plik: 'flaga', pytania: [7, 38], svg: ['warstwy', {
      title: '„Biometria: tak”',
      alt: 'Kto to napisał?',
      rows: [{ name: 'pole w formularzu', desc: 'przeglądarka albo napastnik', tag: 'nic nie znaczy', tone: 'no' }, { name: 'podpis klucza', desc: 'klucz, po sprawdzeniu palca', tag: 'dowód', tone: 'ok' }],
      note: 'Serwer sam ustala, co udowodniono.' }] },
    { plik: 'dodanie', pytania: [8, 9, 42, 43], svg: ['przeplyw', {
      title: 'Cudzy telefon na Twoim koncie',
      alt: 'Jak napastnik zostaje na dłużej?',
      steps: [{ code: 'hasło', lines: ['wyłudzone', 'raz'], tone: 'no' }, { code: 'dodaje', lines: ['swój', 'telefon'], tone: 'no' }, { code: 'Ty', lines: ['zmieniasz', 'hasło'], tone: 'host' }, { code: 'on', lines: ['nadal ma', 'swój telefon'], tone: 'no' }],
      note: 'Powiadomienie pokaże to w drugim kroku.' }] },
    { plik: 'swiezosc', pytania: [10, 33, 81, 82, 83, 84], svg: ['przeplyw', {
      title: 'Kod, który ktoś podejrzał',
      alt: 'Jednorazowy znaczy raz.',
      steps: [{ code: '10:00:05', lines: ['Ty', '481 220'], tone: 'ok' }, { code: 'serwer', lines: ['zapisuje:', 'już użyty'], tone: 'net' }, { code: '10:00:15', lines: ['ktoś inny', '481 220'], tone: 'no' }, { code: 'wynik', lines: ['odmowa,', 'choć okno trwa'], tone: 'ok' }],
      note: 'Dwa rodzaje nie pomogą, gdy dowód jest stary.' }] },
    { plik: 'powtorka', pytania: [11, 40, 69, 70, 71, 72], svg: ['warstwy', {
      title: 'Dwa kody z jednego telefonu',
      alt: 'Co dodaje drugi?',
      rows: [{ name: 'kod 481 220', desc: 'mam telefon', tag: 'posiadanie', tone: 'ok' }, { name: 'kod 903 117', desc: 'mam ten sam telefon', tag: 'nic nowego', tone: 'no' }],
      note: 'Zbiór {posiadanie, posiadanie} ma jeden element.' }] },
    { plik: 'totp', pytania: [12, 13, 31], svg: ['przeplyw', {
      title: 'Skąd telefon zna kod?',
      alt: 'TOTP działa bez Internetu.',
      steps: [{ code: 'QR', lines: ['sekret', 'przy parowaniu'], tone: 'host' }, { code: 'telefon', lines: ['sekret', 'i zegar'], tone: 'net' }, { code: 'serwer', lines: ['sekret', 'i zegar'], tone: 'net' }, { code: '481 220', lines: ['ten sam', 'wynik'], tone: 'ok' }],
      note: 'HOTP zamiast zegara ma licznik.' }] },
    { plik: 'okno', pytania: [14, 53], svg: ['warstwy', {
      title: 'Ile kodów jest ważnych naraz?',
      alt: 'Krok 30 sekund.',
      rows: [{ name: 'okno 0', desc: 'zegar musi być idealny', tag: '1 kod', tone: 'host' }, { name: 'okno ±1', desc: 'pół minuty różnicy przejdzie', tag: '3 kody', tone: 'ok' }, { name: 'okno ±10', desc: 'łatwiej zgadnąć', tag: '21 kodów', tone: 'no' }],
      note: 'Napraw zegar zamiast powiększać okno.' }] },
    { plik: 'phishing', pytania: [15, 16, 17], svg: ['przeplyw', {
      title: '30 sekund to dużo czasu',
      alt: 'Fałszywa strona pośrodku.',
      steps: [{ code: 'Ty', lines: ['kod wpisany', 'na fałszywej'], tone: 'no' }, { code: 'ona', lines: ['wpisuje go', 'na prawdziwej'], tone: 'no' }, { code: 'bank', lines: ['kod dobry,', 'wpuszcza'], tone: 'no' }, { code: 'klucz', lines: ['inny adres,', 'nie odpowie'], tone: 'ok' }],
      note: 'Kod nie wie, gdzie go wpisujesz. Klucz wie.' }] },
    { plik: 'push', pytania: [18, 19, 20, 55], svg: ['warstwy', {
      title: 'Telefon pyta w nocy',
      alt: 'Co zrobić?',
      rows: [{ name: 'jedno pytanie', desc: 'właśnie się loguję', tag: 'zatwierdź', tone: 'ok' }, { name: 'jedno pytanie', desc: 'nic nie robię', tag: 'odrzuć i zgłoś', tone: 'no' }, { name: '30 pytań', desc: 'ktoś zna hasło', tag: 'zmień hasło', tone: 'no' }],
      note: 'Liczba do przepisania chroni przed odruchem.' }] },
    { plik: 'limit', pytania: [32], svg: ['warstwy', {
      title: 'Milion możliwości',
      alt: 'Jak długo trwa zgadywanie?',
      rows: [{ name: 'bez limitu', desc: '1000 prób na sekundę', tag: '17 minut', tone: 'no' }, { name: '5 prób i przerwa', desc: 'kod zdąży się zmienić', tag: 'beznadziejne', tone: 'ok' }],
      note: 'Krótki kod chroni tylko razem z limitem.' }] },
    { plik: 'recovery', pytania: [24, 25, 48], svg: ['warstwy', {
      title: 'Dwoje drzwi',
      alt: 'Które wybierze napastnik?',
      rows: [{ name: 'logowanie', desc: 'klucz sprzętowy', tag: 'trudne', tone: 'ok' }, { name: '„zapomniałem”', desc: 'imię psa', tag: 'łatwe', tone: 'no' }],
      note: 'Konto jest tak mocne jak łatwiejsze z nich.' }] },
    { plik: 'utrata', pytania: [26, 27, 44, 59], svg: ['przeplyw', {
      title: 'Zgubiony telefon',
      alt: 'Co trzeba zamknąć?',
      steps: [{ code: 'kto dzwoni?', lines: ['właściciel', 'czy złodziej'], tone: 'host' }, { code: 'metoda', lines: ['odwołana', 'od razu'], tone: 'ok' }, { code: 'sesje', lines: ['też', 'zakończone'], tone: 'ok' }, { code: 'próba', lines: ['stary telefon:', 'odmowa'], tone: 'ok' }],
      note: 'Sama metoda to za mało: sesja trwa dalej.' }] },
    { plik: 'stepup', pytania: [28, 29, 50, 51], svg: ['warstwy', {
      title: 'Zalogowany rano. Wystarczy?',
      alt: 'Zależy, co chcesz zrobić.',
      rows: [{ name: 'czytać raport', desc: 'sesja z rana', tag: 'wystarczy', tone: 'ok' }, { name: 'zmienić MFA', desc: 'użyj klucza teraz', tag: 'jeszcze raz', tone: 'host' }, { name: 'cudzy raport', desc: 'MFA tego nie daje', tag: 'nie wolno', tone: 'no' }],
      note: 'Kim jesteś to nie to samo, co Ci wolno.' }] },
    { plik: 'audyt', pytania: [30, 54, 56], svg: ['warstwy', {
      title: 'Co zapisać w logu?',
      alt: 'Próba logowania.',
      rows: [{ name: 'konto, metoda, czas', desc: 'da się odtworzyć przebieg', tag: 'tak', tone: 'ok' }, { name: 'hasło dobre, kod zły', desc: 'ktoś może znać hasło', tag: 'tak, to alarm', tone: 'host' }, { name: 'kod i sekret', desc: 'da się nimi zalogować', tag: 'nigdy', tone: 'no' }],
      note: 'Log czyta wiele osób.' }] },
    { plik: 'model', pytania: [37, 39, 61, 62, 63, 64, 65, 66, 67, 68], svg: ['warstwy', {
      title: 'Trzy pytania modelu',
      alt: 'Jedno „nie” wystarczy.',
      rows: [{ name: 'świeży?', desc: 'a nie wczorajszy', tag: 'tak lub REJECT', tone: 'net' }, { name: 'przypisany?', desc: 'do tego konta', tag: 'tak lub REJECT', tone: 'net' }, { name: 'dwa rodzaje?', desc: 'a nie dwie sztuki', tag: 'tak lub REJECT', tone: 'net' }, { name: 'trzy razy „tak”', desc: 'hasło i kod z aplikacji', tag: 'ACCEPT', tone: 'ok' }],
      note: 'Hasło i PIN odpadają na trzecim.' }] },
    { plik: 'obcy', pytania: [85, 86, 87, 88], svg: ['warstwy', {
      title: 'Hasło i cudzy klucz',
      alt: 'Tak wygląda napastnik po phishingu.',
      rows: [{ name: 'rodzaje', desc: 'wiedza i posiadanie', tag: '2, w porządku', tone: 'ok' }, { name: 'świeżość', desc: 'przed chwilą', tag: 'w porządku', tone: 'ok' }, { name: 'przypisanie', desc: 'klucz jest jego, nie Ani', tag: 'REJECT', tone: 'no' }],
      note: 'Bez tego pytania wystarczyłby klucz ze sklepu.' }] },
    { plik: 'sam', pytania: [77, 78, 79, 80, 89, 90, 91, 92], svg: ['warstwy', {
      title: 'Ten sam klucz, z PIN-em i bez',
      alt: 'Co wiadomo o osobie?',
      rows: [{ name: 'sam klucz', desc: 'ktoś go trzyma', tag: '1, REJECT', tone: 'no' }, { name: 'klucz i PIN', desc: 'trzyma i zna PIN', tag: '2, ACCEPT', tone: 'ok' }],
      note: 'Sam klucz mógł ktoś znaleźć na podłodze.' }] },
    { plik: 'puste', pytania: [93, 94, 95, 96], svg: ['warstwy', {
      title: 'Nic nie podano',
      alt: 'Czy pętla to zauważy?',
      rows: [{ name: 'pętla', desc: 'nie ma czego sprawdzić', tag: 'cisza', tone: 'host' }, { name: 'len(kategorie)', desc: '0', tag: 'mniej niż 2', tone: 'net' }, { name: 'wynik', desc: '0 >= 2 to fałsz', tag: 'REJECT', tone: 'ok' }],
      note: 'Test z pustym wejściem pisz zawsze.' }] },
    { plik: 'jedno', pytania: [34, 45], svg: ['warstwy', {
      title: 'Wszystko w jednym telefonie?',
      alt: 'Co bierze złodziej?',
      rows: [{ name: 'hasła i kody razem', desc: 'odblokowany telefon', tag: 'oba', tone: 'no' }, { name: 'hasła, klucz osobno', desc: 'klucz został w kieszeni', tag: 'jedno', tone: 'ok' }, { name: 'klucz zapasowy', desc: 'w sejfie, spisany', tag: 'nic', tone: 'ok' }],
      note: 'O zapasowym łatwo zapomnieć przy odwołaniu.' }] },
  ],
  '02': [
    { plik: 'origin', pytania: [1, 2, 3, 4], svg: ['warstwy', {
      title: 'Podpis dobry, strona zła',
      alt: 'Lista ma jeden adres: https://atlas.example',
      rows: [{ name: 'atlas.example', desc: 'https', tag: 'przyjęte', tone: 'ok' }, { name: 'at1as.example', desc: 'jedynka zamiast l', tag: 'odmowa', tone: 'no' }, { name: 'atlas.example.zly.eu', desc: 'tylko początek się zgadza', tag: 'odmowa', tone: 'no' }],
      note: 'Porównuj cały adres, a nie jego początek.' }] },
    { plik: 'rpid', pytania: [5, 6, 7, 8, 82, 83], svg: ['warstwy', {
      title: 'Origin i RP ID',
      alt: 'Ta sama strona, dwa zapisy.',
      rows: [{ name: 'origin', desc: 'https://login.atlas.example:8443', tag: 'cały adres', tone: 'net' }, { name: 'RP ID', desc: 'atlas.example', tag: 'sama domena', tone: 'ok' }, { name: 'rpIdHash', desc: 'SHA-256 z RP ID', tag: '32 bajty', tone: 'host' }],
      note: 'Serwer sprawdza jedno i drugie.' }] },
    { plik: 'challenge', pytania: [9, 10, 11, 12, 88], svg: ['przeplyw', {
      title: 'Pytanie i odpowiedź',
      alt: 'Kto pamięta pytanie?',
      steps: [{ code: 'serwer', lines: ['losuje 7f3a', 'i zapisuje'], tone: 'net' }, { code: 'klucz', lines: ['podpisuje', '7f3a'], tone: 'ok' }, { code: 'serwer', lines: ['swoje 7f3a', 'równe?'], tone: 'ok' }, { code: 'inne', lines: ['91bc', 'odmowa'], tone: 'no' }],
      note: 'Porównuj z tym, co zapisał serwer.' }] },
    { plik: 'replay', pytania: [13, 14, 15, 16, 100], svg: ['przeplyw', {
      title: 'Ta sama odpowiedź dwa razy',
      alt: 'Podpis jest dobry za każdym razem.',
      steps: [{ code: 'pierwszy raz', lines: ['7f3a', 'otwarte'], tone: 'ok' }, { code: 'serwer', lines: ['skreśla', '7f3a'], tone: 'net' }, { code: 'drugi raz', lines: ['7f3a', 'już skreślone'], tone: 'no' }, { code: 'wynik', lines: ['odmowa', 'bez sesji'], tone: 'ok' }],
      note: 'Skreśl przed utworzeniem sesji.' }] },
    { plik: 'wygasla', pytania: [17, 18, 19, 20], svg: ['warstwy', {
      title: 'Pytanie sprzed godziny',
      alt: 'Ważne 5 minut.',
      rows: [{ name: 'po 20 sekundach', desc: 'zwykłe logowanie', tag: 'przyjęte', tone: 'ok' }, { name: 'po godzinie', desc: 'podpis nadal się zgadza', tag: 'odmowa', tone: 'no' }, { name: 'zacznij jeszcze raz', desc: 'nowe pytanie', tag: 'przyjęte', tone: 'ok' }],
      note: 'Podpis nie ma daty ważności, pytanie ma.' }] },
    { plik: 'upuv', pytania: [21, 22, 23, 25, 26, 27, 28, 85, 86], svg: ['warstwy', {
      title: 'Dotknął czy udowodnił?',
      alt: 'Dwa bity w podpisanych danych.',
      rows: [{ name: 'UP', desc: 'ktoś dotknął klucza', tag: 'obecność', tone: 'net' }, { name: 'UV', desc: 'PIN, palec albo twarz', tag: 'właściwa osoba', tone: 'ok' }, { name: 'złodziej z kluczem', desc: 'dotknie, PIN-u nie zna', tag: 'UP bez UV', tone: 'no' }],
      note: 'Wymagasz UV? Sprawdź ten bit na serwerze.' }] },
    { plik: 'required', pytania: [24, 97], svg: ['przeplyw', {
      title: '„required” to tylko prośba',
      alt: 'Kto może ją pominąć?',
      steps: [{ code: 'serwer', lines: ['prosi:', 'UV required'], tone: 'net' }, { code: 'napastnik', lines: ['własny program,', 'bez okienka'], tone: 'no' }, { code: 'odpowiedź', lines: ['bit UV', 'równy 0'], tone: 'no' }, { code: 'serwer', lines: ['sprawdza bit,', 'odmowa'], tone: 'ok' }],
      note: 'Liczy się odpowiedź, a nie prośba.' }] },
    { plik: 'konto', pytania: [29, 30, 31, 32, 89], svg: ['warstwy', {
      title: 'Czyj to klucz?',
      alt: 'Ktoś loguje się na konto Jana.',
      rows: [{ name: 'klucz Jana', desc: 'podpis dobry', tag: 'wchodzi', tone: 'ok' }, { name: 'klucz Oli', desc: 'podpis też dobry', tag: 'odmowa', tone: 'no' }, { name: 'samo ID klucza', desc: 'jawne, bez podpisu', tag: 'odmowa', tone: 'no' }],
      note: 'Najpierw zapytaj bazę, czyj jest klucz.' }] },
    { plik: 'podpis', pytania: [33, 34, 35, 36, 84], svg: ['przeplyw', {
      title: 'Co jest podpisane?',
      alt: 'Dwie części sklejone razem.',
      steps: [{ code: 'od klucza', lines: ['hash RP ID,', 'flagi, licznik'], tone: 'net' }, { code: 'od strony', lines: ['SHA-256 z', 'clientDataJSON'], tone: 'net' }, { code: 'klucz', lines: ['podpisuje', 'prywatnym'], tone: 'ok' }, { code: 'serwer', lines: ['sprawdza', 'publicznym'], tone: 'ok' }],
      note: 'Klucz publiczny weź z bazy, a nie z odpowiedzi.' }] },
    { plik: 'bajty', pytania: [37, 38, 39, 40], svg: ['warstwy', {
      title: 'Jedna spacja',
      alt: 'Ten sam JSON dla człowieka.',
      rows: [{ name: '{"type":"webauthn…"}', desc: 'tak przyszło', tag: 'podpis pasuje', tone: 'ok' }, { name: '{"type": "webauthn…"}', desc: 'po przepisaniu', tag: 'nie pasuje', tone: 'no' }],
      note: 'Licz hash z bajtów, które przyszły.' }] },
    { plik: 'typ', pytania: [41, 42, 43, 44, 87], svg: ['warstwy', {
      title: 'Dwie ceremonie',
      alt: 'Pole type w clientDataJSON.',
      rows: [{ name: 'webauthn.create', desc: 'to mój nowy klucz', tag: 'rejestracja', tone: 'net' }, { name: 'webauthn.get', desc: 'to znowu ja', tag: 'logowanie', tone: 'ok' }, { name: 'create przy logowaniu', desc: 'odpowiedź nie z tej chwili', tag: 'odmowa', tone: 'no' }],
      note: 'webauthn.login nie istnieje.' }] },
    { plik: 'dlugosc', pytania: [45, 46, 47, 48], svg: ['warstwy', {
      title: 'authenticatorData, bajt po bajcie',
      alt: 'Najmniej 37 bajtów.',
      rows: [{ name: 'bajty 0–31', desc: 'rpIdHash', tag: '32', tone: 'net' }, { name: 'bajt 32', desc: 'flagi: UP, UV, BE, BS', tag: '1', tone: 'ok' }, { name: 'bajty 33–36', desc: 'licznik', tag: '4', tone: 'host' }, { name: '20 bajtów', desc: 'brakuje flag i licznika', tag: 'odmowa', tone: 'no' }],
      note: 'Sprawdź długość, zanim zaczniesz czytać.' }] },
    { plik: 'palec', pytania: [49, 50, 51, 52, 81], svg: ['przeplyw', {
      title: 'Odcisk zostaje w telefonie',
      alt: 'Co dostaje serwer?',
      steps: [{ code: 'palec', lines: ['sprawdza', 'telefon'], tone: 'net' }, { code: 'telefon', lines: ['podpisuje', 'UV = 1'], tone: 'ok' }, { code: 'serwer', lines: ['klucz publiczny', 'i podpis'], tone: 'ok' }, { code: 'wyciek bazy', lines: ['odcisków', 'tam nie ma'], tone: 'ok' }],
      note: 'Hasło można zmienić, palca nie.' }] },
    { plik: 'sync', pytania: [53, 54, 55, 56, 91], svg: ['warstwy', {
      title: 'Dwa rodzaje passkey',
      alt: 'Co się stanie po zgubieniu?',
      rows: [{ name: 'synchronizowany', desc: 'kopia w chmurze', tag: 'masz go dalej', tone: 'ok' }, { name: 'ryzyko', desc: 'ktoś przejmie konto chmury', tag: 'ma go też', tone: 'no' }, { name: 'tylko na USB', desc: 'kopii nie ma', tag: 'kup dwa', tone: 'host' }],
      note: 'Flagi BE i BS mówią, z którym masz do czynienia.' }] },
    { plik: 'licznik', pytania: [57, 58, 59, 60], svg: ['warstwy', {
      title: 'Czy to klon?',
      alt: 'Poprzednia i nowa wartość.',
      rows: [{ name: '0, potem 0', desc: 'klucz nie liczy użyć', tag: 'w porządku', tone: 'ok' }, { name: '57, potem 58', desc: 'rośnie', tag: 'w porządku', tone: 'ok' }, { name: '57, potem 41', desc: 'cofnął się', tag: 'sprawdź', tone: 'no' }],
      note: 'Zero znaczy „nie liczę”, a nie „jestem kopią”.' }] },
    { plik: 'dodanie', pytania: [61, 62, 63, 64], svg: ['przeplyw', {
      title: 'Dodaj nowy klucz',
      alt: 'Otwarty laptop w kawiarni.',
      steps: [{ code: 'ktoś obcy', lines: ['klika', '„dodaj klucz”'], tone: 'no' }, { code: 'serwer', lines: ['użyj starego', 'klucza'], tone: 'net' }, { code: 'ktoś obcy', lines: ['nie ma go', 'przy sobie'], tone: 'no' }, { code: 'wynik', lines: ['odmowa', 'i powiadomienie'], tone: 'ok' }],
      note: 'Sama otwarta sesja to za mało.' }] },
    { plik: 'utrata', pytania: [65, 66, 67, 68, 98], svg: ['warstwy', {
      title: 'Zgubiony klucz',
      alt: 'Trzy próby po odwołaniu.',
      rows: [{ name: 'stary klucz', desc: 'logowanie', tag: 'odmowa', tone: 'ok' }, { name: 'zapasowy klucz', desc: 'logowanie', tag: 'działa', tone: 'ok' }, { name: 'stara sesja', desc: 'otwarta przed zgubieniem', tag: 'zamknięta', tone: 'ok' }],
      note: 'Najpierw sprawdź, czy dzwoni właściciel.' }] },
    { plik: 'helpdesk', pytania: [69, 70, 71, 72], svg: ['warstwy', {
      title: 'Mocny zamek, otwarte okno',
      alt: 'Jak wejść na konto?',
      rows: [{ name: 'złamać klucz', desc: 'praktycznie niemożliwe', tag: 'zamknięte', tone: 'ok' }, { name: 'zadzwonić', desc: '„zgubiłem klucz, pies Burek”', tag: 'otwarte', tone: 'no' }],
      note: 'Test: zadzwoń jako obcy i licz na odmowę.' }] },
    { plik: 'wyciek', pytania: [73, 74, 75, 76], svg: ['warstwy', {
      title: 'Wyciekła baza. Co teraz?',
      alt: 'Co da się z nią zrobić?',
      rows: [{ name: 'hasła', desc: 'zgadywanie z hashy', tag: 'zmień wszystkie', tone: 'no' }, { name: 'sekrety TOTP', desc: 'gotowe kody', tag: 'zmień wszystkie', tone: 'no' }, { name: 'klucze publiczne', desc: 'niczego nie podpiszą', tag: 'konta bezpieczne', tone: 'ok' }],
      note: 'Podmiana klucza w bazie nadal jest groźna.' }] },
    { plik: 'sesja', pytania: [77, 78, 79, 80, 99], svg: ['przeplyw', {
      title: 'Klucz dobry, ciasteczko skradzione',
      alt: 'Gdzie kończy się passkey?',
      steps: [{ code: 'logowanie', lines: ['klucz', 'poprawny'], tone: 'ok' }, { code: 'sesja', lines: ['ciasteczko', 'działa samo'], tone: 'net' }, { code: 'złodziej', lines: ['kopiuje', 'ciasteczko'], tone: 'no' }, { code: 'wypłata', lines: ['użyj klucza', 'jeszcze raz'], tone: 'ok' }],
      note: 'Role i sesje to osobne zabezpieczenia.' }] },
    { plik: 'ctap', pytania: [90], svg: ['przeplyw', {
      title: 'Kto z kim rozmawia?',
      alt: 'WebAuthn i CTAP.',
      steps: [{ code: 'serwer', lines: ['challenge', 'przez HTTPS'], tone: 'net' }, { code: 'strona', lines: ['WebAuthn', 'w przeglądarce'], tone: 'net' }, { code: 'przeglądarka', lines: ['CTAP', 'USB, NFC, BT'], tone: 'host' }, { code: 'klucz', lines: ['podpisuje', 'u siebie'], tone: 'ok' }],
      note: 'FIDO2 to WebAuthn i CTAP razem.' }] },
    { plik: 'kontekst', pytania: [92, 94], svg: ['warstwy', {
      title: 'Gdzie passkey zadziała?',
      alt: 'Klucz utworzony dla atlas.example.',
      rows: [{ name: 'https://atlas.example', desc: 'właściwa domena', tag: 'działa', tone: 'ok' }, { name: 'https://at1as.example', desc: 'brak klucza dla tej domeny', tag: 'cisza', tone: 'no' }, { name: 'http://atlas.example', desc: 'API wyłączone bez HTTPS', tag: 'nie działa', tone: 'no' }, { name: 'http://localhost', desc: 'wyjątek do testów', tag: 'działa, własny', tone: 'host' }],
      note: 'Klucz z localhost nie pasuje do atlas.example.' }] },
    { plik: 'lab', pytania: [93, 95, 96], svg: ['warstwy', {
      title: 'Lab a prawdziwa usługa',
      alt: 'Czego w labie nie ma?',
      rows: [{ name: 'restart', desc: 'lab zapomina klucz', tag: 'baza', tone: 'host' }, { name: 'konta', desc: 'lab ma jedno', tag: 'wiele', tone: 'host' }, { name: 'attestation', desc: 'lab pomija', tag: 'biblioteka', tone: 'host' }, { name: 'sprawdzenie podpisu', desc: 'lab robi naprawdę', tag: 'tak samo', tone: 'ok' }],
      note: 'Sesję twórz dopiero po wszystkich sprawdzeniach.' }] },
  ],
  '03': [
    { plik: 'aud', pytania: [1, 2, 3, 63, 72, 83], svg: ['warstwy', {
      title: 'Prawdziwy, ale nie dla Was',
      alt: 'Ten sam dostawca podpisał oba.',
      rows: [{ name: 'aud: atlas-web', desc: 'wydany dla Atlasu', tag: 'wchodzi', tone: 'ok' }, { name: 'aud: other-app', desc: 'wydany dla gry w telefonie', tag: 'odmowa', tone: 'no' }],
      note: 'Podpis mówi, kto wydał. aud mówi, dla kogo.' }] },
    { plik: 'iss', pytania: [4, 5, 6, 70, 85], svg: ['warstwy', {
      title: 'Kto to wystawił?',
      alt: 'W konfiguracji: https://idp.atlas.example',
      rows: [{ name: 'idp.atlas.example', desc: 'dokładnie ten', tag: 'ufamy', tone: 'ok' }, { name: 'idp.atlas.example.zly', desc: 'tylko początek się zgadza', tag: 'odmowa', tone: 'no' }, { name: 'idp.obcy.example', desc: 'podpisuje poprawnie', tag: 'odmowa', tone: 'no' }],
      note: 'Dostawcę może postawić każdy.' }] },
    { plik: 'trzy', pytania: [7, 8, 9, 10, 11, 12, 87], svg: ['przeplyw', {
      title: 'Trzy liczby, trzy pytania',
      alt: 'state, nonce, PKCE.',
      steps: [{ code: 'state', lines: ['ten powrót', 'jest mój?'], tone: 'net' }, { code: 'PKCE', lines: ['ten kod', 'jest mój?'], tone: 'ok' }, { code: 'nonce', lines: ['ten token', 'jest mój?'], tone: 'host' }, { code: 'podpis', lines: ['i tak', 'sprawdź'], tone: 'no' }],
      note: 'Każda pilnuje innego miejsca.' }] },
    { plik: 'csrf', pytania: [74], svg: ['przeplyw', {
      title: 'Powrót z logowania',
      alt: 'Co sprawdzić po kolei?',
      steps: [{ code: 'state', lines: ['zły?', 'koniec'], tone: 'no' }, { code: 'error', lines: ['jest?', 'pokaż powód'], tone: 'host' }, { code: 'code', lines: ['wymień', 'raz'], tone: 'net' }, { code: 'ID Token', lines: ['sprawdź', 'i dopiero sesja'], tone: 'ok' }],
      note: 'access_denied to też poprawna odpowiedź.' }] },
    { plik: 'pkce', pytania: [13, 14, 15, 67, 69], svg: ['przeplyw', {
      title: 'Skrót na początku, sekret na końcu',
      alt: 'Kod wyciekł. I co?',
      steps: [{ code: 'start', lines: ['SHA-256(v)', 'do dostawcy'], tone: 'net' }, { code: 'powrót', lines: ['kod', 'w adresie'], tone: 'host' }, { code: 'złodziej', lines: ['ma kod,', 'nie ma v'], tone: 'no' }, { code: 'aplikacja', lines: ['kod i v', 'token'], tone: 'ok' }],
      note: 'PKCE nie zastępuje sekretu backendu.' }] },
    { plik: 'kod', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Kod działa raz',
      alt: 'Ten sam kod dwa razy.',
      steps: [{ code: 'kod', lines: ['pierwszy raz', 'tokeny'], tone: 'ok' }, { code: 'serwer', lines: ['skreśla', 'kod'], tone: 'net' }, { code: 'kod', lines: ['drugi raz', 'odmowa'], tone: 'no' }, { code: 'tokeny', lines: ['z pierwszego', 'też anulowane'], tone: 'host' }],
      note: 'Powtórka znaczy, że ktoś ma kopię.' }] },
    { plik: 'redirect', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Dokąd wraca kod?',
      alt: 'Adres podany dwa razy ma być ten sam.',
      rows: [{ name: '/login/callback', desc: 'na początku i na końcu', tag: 'tokeny', tone: 'ok' }, { name: '/login/callback', desc: 'a na końcu /inny', tag: 'odmowa', tone: 'no' }, { name: 'https://zly.example', desc: 'nie ma go na liście', tag: 'odmowa', tone: 'no' }],
      note: 'Porównanie dokładne, bez gwiazdek.' }] },
    { plik: 'dwa', pytania: [22, 23, 24, 61, 62], svg: ['warstwy', {
      title: 'Dwa tokeny',
      alt: 'Który dokąd?',
      rows: [{ name: 'ID Token', desc: 'kto się zalogował', tag: 'do aplikacji', tone: 'net' }, { name: 'access token', desc: 'co wolno zrobić', tag: 'do API', tone: 'ok' }, { name: 'ID Token w API', desc: 'pomyłka', tag: '401', tone: 'no' }],
      note: 'Oba mogą być JWT, a znaczą co innego.' }] },
    { plik: 'opaque', pytania: [25, 26, 27, 75], svg: ['warstwy', {
      title: 'Token bez kropek',
      alt: 'Jak go sprawdzić?',
      rows: [{ name: 'eyJ….eyJ….Sg4', desc: 'JWT', tag: 'sprawdź podpis', tone: 'net' }, { name: 'k8Zq3VtX0p', desc: 'losowy napis', tag: 'zapytaj wydawcę', tone: 'ok' }],
      note: 'Oba są poprawnym access tokenem.' }] },
    { plik: 'dekoduj', pytania: [28, 29, 30, 68, 95], svg: ['przeplyw', {
      title: 'Kto to napisał?',
      alt: 'Token bez sprawdzenia podpisu.',
      steps: [{ code: 'napastnik', lines: ['email:', 'szef@atlas'], tone: 'no' }, { code: 'Base64URL', lines: ['to zapis,', 'nie szyfr'], tone: 'host' }, { code: 'aplikacja', lines: ['czyta', 'i wierzy'], tone: 'no' }, { code: 'podpis', lines: ['nie pasuje,', 'odmowa'], tone: 'ok' }],
      note: 'Najpierw podpis, potem cała reszta.' }] },
    { plik: 'exp', pytania: [31, 32, 33, 82, 89, 90, 91, 92, 93, 94, 97, 98, 99, 100], svg: ['warstwy', {
      title: 'Teraz jest 1000',
      alt: 'Reguła: teraz < exp.',
      rows: [{ name: 'exp 999', desc: '1000 < 999', tag: 'nie, 0 s', tone: 'no' }, { name: 'exp 1000', desc: '1000 < 1000', tag: 'nie, 0 s', tone: 'no' }, { name: 'exp 1001', desc: '1000 < 1001', tag: 'tak, 1 s', tone: 'ok' }, { name: 'exp 1100', desc: '1000 < 1100', tag: 'tak, 100 s', tone: 'ok' }],
      note: 'Równo to już za późno.' }] },
    { plik: 'konto', pytania: [34, 35, 36, 64, 71], svg: ['warstwy', {
      title: 'Dwie Anny',
      alt: 'Ten sam email, dwie firmy.',
      rows: [{ name: 'firma A, sub 17', desc: 'anna@poczta.example', tag: 'konto 1', tone: 'ok' }, { name: 'firma B, sub 90', desc: 'anna@poczta.example', tag: 'konto 2', tone: 'net' }, { name: 'szukanie po emailu', desc: 'B wchodzi na konto A', tag: 'jedno konto', tone: 'no' }],
      note: 'Kluczem jest para: iss i sub.' }] },
    { plik: 'spa', pytania: [37, 38, 39, 76], svg: ['warstwy', {
      title: 'Sekret w przeglądarce',
      alt: 'Kto go widzi?',
      rows: [{ name: 'client_secret w bundlu', desc: 'F12, zakładka Sources', tag: 'każdy', tone: 'no' }, { name: 'SPA z PKCE', desc: 'sekretu nie ma', tag: 'nikt', tone: 'ok' }, { name: 'sekret w backendzie', desc: 'nie opuszcza serwera', tag: 'nikt', tone: 'ok' }],
      note: 'Minifikacja niczego nie ukrywa.' }] },
    { plik: 'logout', pytania: [40, 41, 42, 65, 78], svg: ['warstwy', {
      title: 'Kliknięto „Wyloguj”',
      alt: 'Co się naprawdę skończyło?',
      rows: [{ name: 'sesja Atlasu', desc: 'ciasteczko usunięte', tag: 'koniec', tone: 'ok' }, { name: 'sesja u dostawcy', desc: 'inne aplikacje działają', tag: 'trwa', tone: 'host' }, { name: 'access token', desc: 'do swojego exp', tag: 'trwa', tone: 'host' }, { name: 'refresh token', desc: 'aż ktoś go unieważni', tag: 'trwa', tone: 'no' }],
      note: 'Ustal, co ma robić ten przycisk.' }] },
    { plik: 'scope', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'reports.read',
      alt: 'Firma A pyta o raporty.',
      rows: [{ name: 'raport firmy A', desc: 'zakres i właściciel pasują', tag: '200', tone: 'ok' }, { name: 'raport firmy B', desc: 'pasuje tylko zakres', tag: '404', tone: 'no' }],
      note: 'Czyj to raport, wie tylko aplikacja.' }] },
    { plik: 'saml', pytania: [46, 47, 48, 66, 73], svg: ['warstwy', {
      title: 'To samo dwoma językami',
      alt: 'OIDC i SAML.',
      rows: [{ name: 'kto wystawił', desc: 'iss', tag: 'Issuer', tone: 'net' }, { name: 'dla kogo', desc: 'aud', tag: 'Audience', tone: 'ok' }, { name: 'na które pytanie', desc: 'nonce i state', tag: 'InResponseTo', tone: 'host' }, { name: 'zapis', desc: 'JSON', tag: 'XML', tone: 'net' }],
      note: 'Podpis nie zastępuje żadnego z tych pytań.' }] },
    { plik: 'inresp', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Odpowiedź na cudze pytanie',
      alt: 'InResponseTo w SAML.',
      steps: [{ code: 'SP', lines: ['pyta:', 'numer 51'], tone: 'net' }, { code: 'odpowiedź', lines: ['na numer 51', 'przyjęta'], tone: 'ok' }, { code: 'SP', lines: ['skreśla', '51'], tone: 'net' }, { code: 'odpowiedź', lines: ['na numer 38', 'odmowa'], tone: 'no' }],
      note: 'Gdy zaczyna IdP, numeru nie ma.' }] },
    { plik: 'xsw', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Dwie kartki w kopercie',
      alt: 'XML Signature Wrapping.',
      rows: [{ name: 'asercja 1: Jan', desc: 'podpisana', tag: 'sprawdzona', tone: 'ok' }, { name: 'asercja 2: szef', desc: 'bez podpisu', tag: 'przeczytana', tone: 'no' }, { name: 'dobra biblioteka', desc: 'czyta tylko to, co sprawdziła', tag: 'Jan', tone: 'ok' }],
      note: 'Podpis jest prawdziwy, tylko nie pod tym.' }] },
    { plik: 'refresh', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Skradziony refresh token',
      alt: 'Rotacja go zdradza.',
      steps: [{ code: 'Ty', lines: ['R1', 'dostajesz R2'], tone: 'ok' }, { code: 'złodziej', lines: ['R1', 'już zużyty'], tone: 'no' }, { code: 'serwer', lines: ['ktoś ma', 'kopię!'], tone: 'host' }, { code: 'R1, R2…', lines: ['wszystkie', 'unieważnione'], tone: 'ok' }],
      note: 'Bez rotacji nikt by nie zauważył.' }] },
    { plik: 'role', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Zalogowany to nie administrator',
      alt: 'Kto o czym decyduje?',
      steps: [{ code: 'dostawca', lines: ['to jest', 'Jan'], tone: 'net' }, { code: 'Atlas', lines: ['Jan nie ma', 'roli admin'], tone: 'host' }, { code: 'Jan', lines: ['DELETE', 'wprost do API'], tone: 'no' }, { code: 'Atlas', lines: ['403', 'odmowa'], tone: 'ok' }],
      note: 'Brak przycisku niczego nie zabezpiecza.' }] },
    { plik: 'log', pytania: [77, 79, 80], svg: ['warstwy', {
      title: 'Co wpisać do logu?',
      alt: 'Logowanie się nie udało.',
      rows: [{ name: 'zły aud, id 8f21', desc: 'wiadomo, czego szukać', tag: 'tak', tone: 'ok' }, { name: 'cały token', desc: 'da się nim zalogować', tag: 'nigdy', tone: 'no' }, { name: 'client_secret', desc: 'trzeba by go wymienić', tag: 'nigdy', tone: 'no' }],
      note: 'Przy kilku odbiorcach zapisz też azp.' }] },
    { plik: 'kolejnosc', pytania: [81, 84, 86, 88, 96], svg: ['przeplyw', {
      title: 'Pięć pytań po kolei',
      alt: 'Pierwsze „nie” kończy.',
      steps: [{ code: 'podpis', lines: ['kto', 'to napisał'], tone: 'ok' }, { code: 'iss, aud', lines: ['od kogo', 'i dla kogo'], tone: 'ok' }, { code: 'nonce', lines: ['na moje', 'pytanie?'], tone: 'ok' }, { code: 'exp', lines: ['czy jeszcze', 'ważny?'], tone: 'ok' }],
      note: '100 sekund zapasu nie naprawi złego aud.' }] },
  ],
};
