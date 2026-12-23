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
  '04': [
    { plik: 'lancuch', pytania: [1, 2, 3, 61, 62], svg: ['warstwy', {
      title: 'Kto bierze to żądanie?',
      alt: 'Pierwszy pasujący łańcuch wygrywa.',
      rows: [{ name: 'GET /api/reports', desc: 'łańcuch 1: /api/**', tag: '401 lub 200', tone: 'ok' }, { name: 'GET /me', desc: 'łańcuch 2: cała reszta', tag: '302 na /login', tone: 'net' }, { name: 'odwrotna kolejność', desc: '„cała reszta” bierze też API', tag: '302 w API', tone: 'no' }],
      note: '302 w API znaczy: zły łańcuch.' }] },
    { plik: 'reguly', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Reguły czyta się od góry',
      alt: 'Pierwsza pasująca wygrywa.',
      rows: [{ name: '/api/admin/**', desc: 'hasRole(ADMIN)', tag: 'najpierw', tone: 'ok' }, { name: 'anyRequest()', desc: 'authenticated()', tag: 'na końcu', tone: 'net' }, { name: 'odwrotnie', desc: 'reguła admina nigdy nie zadziała', tag: 'błąd startu', tone: 'no' }],
      note: 'Spring woli nie wstać, niż udawać.' }] },
    { plik: 'test', pytania: [7, 8, 9, 10, 11, 12, 73], svg: ['warstwy', {
      title: 'Dwa rodzaje testów',
      alt: 'Token z aud innej aplikacji.',
      rows: [{ name: 'with(jwt())', desc: 'gotowy użytkownik, bez dekodera', tag: '200, przeszło', tone: 'no' }, { name: 'nagłówek Bearer', desc: 'prawdziwy podpis i dekoder', tag: '401', tone: 'ok' }],
      note: 'Pierwszy bada role, drugi tokeny.' }] },
    { plik: 'role', pytania: [13, 14, 15, 69], svg: ['przeplyw', {
      title: 'Gdzie zniknęła rola?',
      alt: 'Keycloak i domyślny konwerter.',
      steps: [{ code: 'scope', lines: ['reports.read', 'SCOPE_…'], tone: 'ok' }, { code: 'realm_access', lines: ['roles: admin', 'nikt nie czyta'], tone: 'no' }, { code: 'hasRole', lines: ['szuka', 'ROLE_ADMIN'], tone: 'net' }, { code: 'wynik', lines: ['403', 'nie ma jej'], tone: 'no' }],
      note: 'Własny konwerter musi dać jedno i drugie.' }] },
    { plik: 'prefiks', pytania: [16, 17, 66], svg: ['warstwy', {
      title: 'Skąd wiadomo, czym policzono?',
      alt: 'Początek hasha.',
      rows: [{ name: '{bcrypt}$2a$10$…', desc: 'wiadomo: bcrypt', tag: 'działa', tone: 'ok' }, { name: '$2a$10$…', desc: 'brak nawiasu', tag: 'id „null”', tone: 'no' }, { name: '{noop}tajne', desc: 'tekst jawny', tag: 'tylko testy', tone: 'host' }],
      note: 'Dopisz prefiks, haseł nikt nie musi zmieniać.' }] },
    { plik: 'migracja', pytania: [18, 19, 20, 21, 68], svg: ['przeplyw', {
      title: 'Nowy hash przy okazji',
      alt: 'Kiedy znamy hasło?',
      steps: [{ code: 'baza', lines: ['{pbkdf2…}', 'stary'], tone: 'host' }, { code: 'logowanie', lines: ['hasło', 'pasuje'], tone: 'ok' }, { code: 'encoder', lines: ['liczy', '{bcrypt}'], tone: 'net' }, { code: 'zapis', lines: ['robi', 'Twój kod'], tone: 'ok' }],
      note: 'Bez zapisu stary hash zostaje na zawsze.' }] },
    { plik: 'csrf', pytania: [22, 23, 24, 25, 26, 27], svg: ['przeplyw', {
      title: 'Obca strona wysyła formularz',
      alt: 'Ciasteczko idzie samo.',
      steps: [{ code: 'obca strona', lines: ['POST', 'do Atlasu'], tone: 'no' }, { code: 'przeglądarka', lines: ['dołącza', 'ciasteczko'], tone: 'host' }, { code: 'CsrfFilter', lines: ['a gdzie', 'token?'], tone: 'net' }, { code: 'wynik', lines: ['403', 'i nic się nie stało'], tone: 'ok' }],
      note: 'Obca strona tokenu nie odczyta.' }] },
    { plik: 'preflight', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Najpierw pytanie, potem żądanie',
      alt: 'Przeglądarka i CORS.',
      steps: [{ code: 'OPTIONS', lines: ['wolno mi?', 'bez tokenu'], tone: 'net' }, { code: 'CorsFilter', lines: ['tak,', 'ten adres wolno'], tone: 'ok' }, { code: 'GET', lines: ['z tokenem', '200'], tone: 'ok' }, { code: 'GET', lines: ['bez tokenu', '401'], tone: 'no' }],
      note: 'Bez http.cors() już OPTIONS dostaje 401.' }] },
    { plik: 'gwiazdka', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto może pytać z przeglądarki?',
      alt: 'allowCredentials(true).',
      rows: [{ name: '*', desc: 'każda strona świata', tag: 'błąd startu', tone: 'no' }, { name: 'app.atlas.example', desc: 'nasz frontend', tag: 'nagłówek jest', tone: 'ok' }, { name: 'zly.example', desc: 'nie ma go na liście', tag: 'nagłówka brak', tone: 'ok' }, { name: 'curl', desc: 'CORS go nie dotyczy', tag: 'działa zawsze', tone: 'host' }],
      note: 'CORS nie zastępuje logowania.' }] },
    { plik: 'naglowki', pytania: [34, 35, 36, 37, 38, 39, 74, 75], svg: ['warstwy', {
      title: 'Co Spring dodaje sam?',
      alt: 'Nagłówki odpowiedzi.',
      rows: [{ name: 'X-Frame-Options', desc: 'i nosniff, Cache-Control', tag: 'zawsze', tone: 'ok' }, { name: 'HSTS', desc: 'przez HTTPS', tag: 'tylko wtedy', tone: 'host' }, { name: 'CSP', desc: 'zależy od frontendu', tag: 'dopisz sam', tone: 'no' }],
      note: 'Za proxy potrzebne jest X-Forwarded-Proto.' }] },
    { plik: 'logout', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Wylogowany, a token działa',
      alt: 'Skopiowany o 10:05.',
      steps: [{ code: '10:00', lines: ['token', 'na 60 minut'], tone: 'net' }, { code: '10:05', lines: ['„Wyloguj”', 'w przeglądarce'], tone: 'host' }, { code: '10:06', lines: ['kopia', 'działa'], tone: 'no' }, { code: '11:00', lines: ['exp', 'koniec'], tone: 'ok' }],
      note: 'Przy tokenie na 5 minut byłoby po kłopocie.' }] },
    { plik: 'fixation', pytania: [43, 44, 45, 76], svg: ['przeplyw', {
      title: 'Podsunięty numer sesji',
      alt: 'Kto zna numer?',
      steps: [{ code: 'napastnik', lines: ['podsuwa', 'numer 77'], tone: 'no' }, { code: 'ofiara', lines: ['loguje się', 'w sesji 77'], tone: 'host' }, { code: 'Spring', lines: ['zmienia', '77 na 912'], tone: 'ok' }, { code: 'napastnik', lines: ['ma 77,', 'nic nie otwiera'], tone: 'ok' }],
      note: 'Własny filtr musi to zrobić sam.' }] },
    { plik: 'kontekst', pytania: [46, 47, 48, 78], svg: ['przeplyw', {
      title: 'Zalogowany na jedno żądanie',
      alt: 'Własny endpoint logowania.',
      steps: [{ code: 'login', lines: ['Holder:', 'Jan'], tone: 'ok' }, { code: 'koniec', lines: ['Holder', 'wyczyszczony'], tone: 'host' }, { code: 'następne', lines: ['kto?', 'anonim'], tone: 'no' }, { code: 'saveContext', lines: ['zapis', 'w sesji: Jan'], tone: 'ok' }],
      note: 'W wersji 5 zapis robił się sam.' }] },
    { plik: 'siem', pytania: [49, 50, 51, 72], svg: ['warstwy', {
      title: 'Co wpisać jako principal?',
      alt: 'Nieudane logowanie tokenem.',
      rows: [{ name: 'getName()', desc: 'eyJhbGciOiJSUzI1…', tag: 'cały token', tone: 'no' }, { name: 'odcisk SHA-256', desc: 'bearer:0c4f948a43b5', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Znalezione eyJ w logach potraktuj jak wyciek.' }] },
    { plik: 'podwojne', pytania: [52, 53, 54, 80], svg: ['warstwy', {
      title: 'Trzy tokeny, sześć wpisów',
      alt: 'Próg alarmu: 5.',
      rows: [{ name: 'InvalidBearerToken…', desc: 'prawdziwy powód', tag: '3', tone: 'ok' }, { name: 'ProviderNotFound…', desc: 'szum: nikt więcej nie umie', tag: '3', tone: 'host' }, { name: 'razem', desc: 'alarm po trzech próbach', tag: '6', tone: 'no' }],
      note: 'Pomiń szum, a nie podnoś progu.' }] },
    { plik: 'lawina', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Ile „logowań” na godzinę?',
      alt: 'Jeden użytkownik, 1000 żądań.',
      rows: [{ name: 'sesja', desc: 'zalogował się raz', tag: '1 wpis', tone: 'ok' }, { name: 'JWT', desc: 'sprawdzany za każdym razem', tag: '1000 wpisów', tone: 'host' }, { name: 'porażki', desc: 'na nich widać atak', tag: 'wszystkie', tone: 'no' }],
      note: 'Sukcesy licz, porażki zapisuj.' }] },
    { plik: 'domyslne', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Using generated security password',
      alt: 'Co chce powiedzieć Boot?',
      rows: [{ name: 'nie ma użytkowników', desc: 'tworzę „user” z losowym hasłem', tag: 'ostrzeżenie', tone: 'no' }, { name: 'jest Twój bean', desc: 'używam go', tag: 'cisza', tone: 'ok' }],
      note: 'Ukrycie wpisu nie usuwa konta „user”.' }] },
    { plik: 'manager', pytania: [63, 64, 65], svg: ['przeplyw', {
      title: 'Kto sprawdza hasło, a kto token?',
      alt: 'Droga przez filtr.',
      steps: [{ code: 'filtr', lines: ['wyjmuje', 'token'], tone: 'net' }, { code: 'Manager', lines: ['kto umie', 'to sprawdzić?'], tone: 'net' }, { code: 'JwtProvider', lines: ['ja,', 'podpis dobry'], tone: 'ok' }, { code: 'Context', lines: ['Jan', 'i jego prawa'], tone: 'ok' }],
      note: 'Odmowę zamienia na 401 lub 403 inny filtr.' }] },
    { plik: '72', pytania: [67], svg: ['warstwy', {
      title: 'Hasło na 73 bajty',
      alt: 'Zmierzone na trzech wersjach.',
      rows: [{ name: 'zapis: 6.2.4', desc: 'ucina po cichu', tag: 'przyjęte', tone: 'no' }, { name: 'zapis: 6.4.4 i 6.5.6', desc: 'nie więcej niż 72 bajty', tag: 'błąd', tone: 'ok' }, { name: 'logowanie: 6.4.4', desc: 'także stare konta', tag: 'błąd', tone: 'host' }, { name: 'logowanie: 6.5.6', desc: 'porównuje pierwsze 72', tag: 'działa', tone: 'ok' }],
      note: 'Polska litera to dwa bajty.' }] },
    { plik: 'zegar', pytania: [70, 71], svg: ['warstwy', {
      title: 'Co dekoder sprawdza sam?',
      alt: 'Skonfigurowano tylko issuer-uri.',
      rows: [{ name: 'podpis, iss', desc: 'zawsze', tag: 'tak', tone: 'ok' }, { name: 'exp', desc: 'z zapasem 60 sekund', tag: 'tak', tone: 'ok' }, { name: 'aud', desc: 'dopisz audiences', tag: 'nie', tone: 'no' }],
      note: 'Bez aud przejdzie token innej aplikacji.' }] },
    { plik: '401403', pytania: [81, 82, 85, 86, 87, 88, 89, 90, 91, 92], svg: ['warstwy', {
      title: '401 czy 403?',
      alt: 'GET /api/reports/t1',
      rows: [{ name: 'bez tokenu', desc: 'AuthorizationFilter', tag: '401', tone: 'net' }, { name: 'zły aud', desc: 'filtr Bearer', tag: '401', tone: 'no' }, { name: 'bez roli ADMIN', desc: 'reguła adresu', tag: '403', tone: 'host' }, { name: 'zły tenant lub zakres', desc: '@PreAuthorize', tag: '403', tone: 'host' }],
      note: '401: nie wiem, kto to. 403: wiem i nie wolno.' }] },
    { plik: 'sukces', pytania: [83, 84, 93, 94], svg: ['przeplyw', {
      title: 'Skąd się bierze 200?',
      alt: 'Wszyscy muszą powiedzieć „tak”.',
      steps: [{ code: 'filtr Bearer', lines: ['token', 'dobry'], tone: 'ok' }, { code: 'reguła adresu', lines: ['rola', 'jest'], tone: 'ok' }, { code: '@PreAuthorize', lines: ['tenant', 'ten sam'], tone: 'ok' }, { code: 'kontroler', lines: ['odpowiada', '200'], tone: 'ok' }],
      note: 'Jedno „nie” i do kontrolera nic nie dochodzi.' }] },
    { plik: 'panel', pytania: [95, 96, 97, 98, 77], svg: ['warstwy', {
      title: 'Panel bez logowania',
      alt: 'Te same reguły, inne odpowiedzi.',
      rows: [{ name: 'GET /me', desc: 'AuthorizationFilter', tag: '302 na /login', tone: 'net' }, { name: 'POST /login bez CSRF', desc: 'CsrfFilter', tag: '403', tone: 'no' }, { name: 'POST /login z CSRF', desc: 'dopiero teraz sprawdza hasło', tag: 'dalej', tone: 'ok' }],
      note: 'GET nie potrzebuje tokenu CSRF, bo tylko czyta.' }] },
    { plik: 'health', pytania: [99, 100], svg: ['warstwy', {
      title: 'GET /api/health jest otwarte',
      alt: 'A mimo to 401?',
      rows: [{ name: 'bez tokenu', desc: 'permitAll', tag: '200', tone: 'ok' }, { name: 'ze starym tokenem', desc: 'filtr Bearer jest wcześniej', tag: '401', tone: 'no' }],
      note: 'Zły token jest gorszy niż żaden.' }] },
    { plik: 'oidc', pytania: [79], svg: ['przeplyw', {
      title: 'Dokąd wraca kod?',
      alt: 'oauth2Login i Google.',
      steps: [{ code: '/oauth2/…', lines: ['authorization/', 'google'], tone: 'net' }, { code: 'Google', lines: ['logowanie', 'i zgoda'], tone: 'ok' }, { code: '/login/…', lines: ['oauth2/code/', 'google'], tone: 'ok' }, { code: 'sesja', lines: ['kod zamieniony', 'na token'], tone: 'ok' }],
      note: 'Ten adres wpisz też w konsoli Google.' }] },
  ],
  '05': [
    { plik: 'bola', pytania: [1, 2, 3, 72, 73, 74], svg: ['warstwy', {
      title: 'Zmień numer w adresie',
      alt: 'Zalogowany jest Bartek, rola STUDENT.',
      rows: [{ name: '/progress/p-bartek', desc: 'jego własny', tag: '200', tone: 'ok' }, { name: '/progress/p-ala', desc: 'dziś: rola wystarcza', tag: '200, wyciek', tone: 'no' }, { name: '/progress/p-ala', desc: 'po poprawce: a czyj to?', tag: '404', tone: 'ok' }],
      note: 'Test wymaga dwóch kont. UUID niczego nie zmienia.' }] },
    { plik: 'tenant', pytania: [4, 5, 6, 75], svg: ['warstwy', {
      title: 'Z jakiej jesteś firmy?',
      alt: 'Kto na to odpowiada?',
      rows: [{ name: '?tenant=t1', desc: 'wpisał użytkownik', tag: 'nie wierz', tone: 'no' }, { name: 'nagłówek X-Tenant', desc: 'wpisał frontend', tag: 'nie wierz', tone: 'no' }, { name: 'token: tenant = t2', desc: 'podpisał dostawca', tag: 'wierz', tone: 'ok' }],
      note: 'Bierz to stamtąd, gdzie nikt nic nie dopisze.' }] },
    { plik: 'mass', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Jedno pole za dużo',
      alt: 'PATCH /api/users/me',
      steps: [{ code: 'JSON', lines: ['imię: Ala', 'admin: true'], tone: 'no' }, { code: 'kod', lines: ['kopiuje', 'wszystko'], tone: 'no' }, { code: 'baza', lines: ['Ala jest', 'adminem'], tone: 'no' }, { code: 'DTO', lines: ['tylko imię', 'reszta odpada'], tone: 'ok' }],
      note: 'Sprawdź rolę w bazie, a nie kod odpowiedzi.' }] },
    { plik: 'przycisk', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Ukryty przycisk',
      alt: 'Uczeń chce opublikować lekcję.',
      rows: [{ name: 'przeglądarka', desc: 'przycisku nie widać', tag: 'wygoda', tone: 'net' }, { name: 'curl -X POST', desc: 'przycisk niepotrzebny', tag: '200', tone: 'no' }, { name: 'reguła na serwerze', desc: 'pyta za każdym razem', tag: '403', tone: 'ok' }],
      note: 'Interfejs nie chroni niczego.' }] },
    { plik: 'drzwi', pytania: [13, 14, 15, 16, 17, 18], svg: ['warstwy', {
      title: 'Ile wejść do tych samych danych?',
      alt: 'Obce konto próbuje każdego.',
      rows: [{ name: 'GET /groups/g1/members', desc: 'lista', tag: '403', tone: 'ok' }, { name: 'GET /members/7', desc: 'pojedynczy', tag: '200', tone: 'no' }, { name: 'PATCH /members/7', desc: 'zmiana', tag: '200', tone: 'no' }, { name: 'GET /members/export', desc: 'eksport', tag: 'kto pamiętał?', tone: 'host' }],
      note: 'Jedna reguła dla wszystkich wejść.' }] },
    { plik: 'role', pytania: [19, 20, 21, 70], svg: ['warstwy', {
      title: 'Ile ról potrzeba?',
      alt: '5 działów, 4 poziomy, 3 regiony.',
      rows: [{ name: 'każda kombinacja', desc: '5 × 4 × 3', tag: '60 ról', tone: 'no' }, { name: 'rola i atrybuty', desc: 'MENTOR oraz dział, poziom, region', tag: '1 rola', tone: 'ok' }],
      note: 'Rola to rodzaj pracy, a nie adres.' }] },
    { plik: 'sod', pytania: [22, 23, 24, 71], svg: ['warstwy', {
      title: 'Prosi i zatwierdza',
      alt: 'Rozdział obowiązków.',
      rows: [{ name: 'statyczny', desc: 'nie możesz mieć obu ról', tag: 'nigdy', tone: 'host' }, { name: 'dynamiczny', desc: 'masz obie, nie w tej samej sprawie', tag: 'nie tutaj', tone: 'net' }, { name: 'bez rozdziału', desc: 'wniosek i zgoda od Jana', tag: 'wypłacone', tone: 'no' }],
      note: 'Każda rola osobno jest w porządku.' }] },
    { plik: 'mover', pytania: [25, 26, 27, 76], svg: ['przeplyw', {
      title: 'Trzy działy, trzy pęki kluczy',
      alt: 'Co zostaje po przeniesieniu?',
      steps: [{ code: '2024', lines: ['mentor', 'g1'], tone: 'ok' }, { code: '2025', lines: ['mentor', 'g1, g2'], tone: 'host' }, { code: '2026', lines: ['mentor', 'g1, g2, g3'], tone: 'no' }, { code: 'porządek', lines: ['mentor', 'tylko g3'], tone: 'ok' }],
      note: 'O nowe upomni się sam, o stare nikt.' }] },
    { plik: 'leaver', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Ostatni dzień w pracy',
      alt: 'Co trzeba zamknąć?',
      rows: [{ name: 'konto w IdP', desc: 'wyłączone', tag: 'zamknięte', tone: 'ok' }, { name: 'token API', desc: 'ważny do grudnia', tag: 'otwarte', tone: 'no' }, { name: 'klucz SSH', desc: 'na trzech serwerach', tag: 'otwarte', tone: 'no' }, { name: 'relacja editor', desc: 'w aplikacji', tag: 'otwarte', tone: 'no' }],
      note: 'Aplikacja nie pyta IdP, czy ktoś jeszcze pracuje.' }] },
    { plik: 'przeglad', pytania: [31, 32, 33, 78], svg: ['warstwy', {
      title: 'Zatwierdzić?',
      alt: 'Przegląd uprawnień, próg 90 dni.',
      rows: [{ name: 'ADMIN: ewa', desc: 'ostatnio 178 dni temu', tag: 'po co?', tone: 'no' }, { name: 'AUTHOR: piotr', desc: 'ostatnio 103 dni temu', tag: 'po co?', tone: 'host' }, { name: 'AUTHOR: ola', desc: 'ostatnio wczoraj', tag: 'zostaje', tone: 'ok' }],
      note: 'Data podpowiada, decyduje właściciel.' }] },
    { plik: 'szkic', pytania: [34, 35, 36, 97, 98], svg: ['warstwy', {
      title: 'Lekcja w dwóch stanach',
      alt: 'Ten sam adres.',
      rows: [{ name: 'szkic, uczeń', desc: 'jeszcze niegotowa', tag: 'odmowa', tone: 'no' }, { name: 'szkic, redaktor', desc: 'jego rozdział', tag: 'widzi', tone: 'ok' }, { name: 'gotowa, uczeń', desc: 'opublikowana', tag: 'widzi', tone: 'ok' }],
      note: 'Reguła musi pytać też o stan obiektu.' }] },
    { plik: 'mfa', pytania: [37, 38, 39, 91, 92, 93, 94], svg: ['warstwy', {
      title: 'Ola publikuje',
      alt: 'Ta sama osoba, dwa logowania.',
      rows: [{ name: 'hasło i MFA', desc: 'AUTHOR, editor c1', tag: 'ALLOW', tone: 'ok' }, { name: 'samo hasło', desc: 'AUTHOR, editor c1', tag: 'DENY: brak MFA', tone: 'no' }, { name: 'RBAC w obu', desc: 'zna tylko rolę', tag: 'ALLOW', tone: 'host' }],
      note: 'Hasło mogło wyciec.' }] },
    { plik: 'enum', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czego uczy odpowiedź?',
      alt: 'Skrypt pyta o tysiąc numerów.',
      rows: [{ name: 'obcy: 403', desc: 'brak: 404', tag: 'lista klientów', tone: 'no' }, { name: 'obcy: 404', desc: 'brak: 404', tag: 'nic', tone: 'ok' }, { name: 'log', desc: 'obcy i brak zapisane osobno', tag: 'dla zespołu', tone: 'net' }],
      note: 'Porównaj też treść i czas.' }] },
    { plik: 'fail', pytania: [43, 44, 45, 63, 79], svg: ['warstwy', {
      title: 'Usługa autoryzacji nie odpowiada',
      alt: 'Co robi brama?',
      rows: [{ name: 'fail-open', desc: '„żeby nie blokować”', tag: 'wchodzą wszyscy', tone: 'no' }, { name: 'fail-closed', desc: 'nie wiem, więc nie', tag: 'odmowa i alert', tone: 'ok' }],
      note: 'Atak: przeciąż ją i wejdź.' }] },
    { plik: 'krotki', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Grupa pod starym numerem',
      alt: 'Krotki member zostały.',
      steps: [{ code: 'g7', lines: ['członkowie:', 'Ala, Bartek'], tone: 'ok' }, { code: 'g7', lines: ['usunięta', 'krotki zostały'], tone: 'host' }, { code: 'nowa g7', lines: ['pusta?', 'Ala i Bartek!'], tone: 'no' }, { code: 'porządek', lines: ['usuń grupę', 'razem z nimi'], tone: 'ok' }],
      note: 'Numerów lepiej nie używać drugi raz.' }] },
    { plik: 'plik', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Link do płatnego kursu',
      alt: 'Kto pobierze plik?',
      rows: [{ name: 'dziś: zalogowany?', desc: 'kolega dostał link', tag: 'pobiera', tone: 'no' }, { name: 'po poprawce: kupił?', desc: 'kolega nie kupił', tag: 'odmowa', tone: 'ok' }, { name: 'po poprawce: kupił?', desc: 'Ala kupiła', tag: 'pobiera', tone: 'ok' }],
      note: 'Załóż drugie konto i kliknij link.' }] },
    { plik: 'cache', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Czyj to postęp?',
      alt: 'Brama pamięta odpowiedzi.',
      steps: [{ code: 'Ala', lines: ['GET /progress/me', '87%'], tone: 'ok' }, { code: 'brama', lines: ['zapamiętuje', '/progress/me'], tone: 'host' }, { code: 'Bartek', lines: ['GET /progress/me', '87% Ali'], tone: 'no' }, { code: 'no-store', lines: ['brama', 'nie zapamięta'], tone: 'ok' }],
      note: 'Aplikacji drugi raz nikt nie zapytał.' }] },
    { plik: 'trzy', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Jedna reguła, trzy serwisy',
      alt: 'Czy mentor widzi ucznia z obcej grupy?',
      rows: [{ name: 'postępy', desc: 'sprawdza grupę', tag: 'nie', tone: 'ok' }, { name: 'raporty', desc: 'sprawdza rolę', tag: 'tak', tone: 'no' }, { name: 'powiadomienia', desc: 'sprawdza tenant', tag: 'tak', tone: 'no' }],
      note: 'Te same przypadki puść na wszystkich.' }] },
    { plik: 'awaryjne', pytania: [58, 59, 60, 77], svg: ['warstwy', {
      title: 'Konto awaryjne',
      alt: 'Jak często go używać?',
      rows: [{ name: 'co wtorek', desc: '„restart usługi”', tag: 'to nie awaria', tone: 'no' }, { name: 'raz na rok', desc: 'alert i wyjaśnienie', tag: 'tak ma być', tone: 'ok' }, { name: 'zwykła praca', desc: 'JIT: dwie godziny i znika', tag: 'zamiast niego', tone: 'net' }],
      note: 'Każde użycie ma dzwonić.' }] },
    { plik: 'pep', pytania: [61, 62], svg: ['przeplyw', {
      title: 'Strażnik i sędzia',
      alt: 'PEP pyta, PDP decyduje.',
      steps: [{ code: 'żądanie', lines: ['Bartek', 'chce p-ala'], tone: 'net' }, { code: 'PEP', lines: ['pyta', 'PDP'], tone: 'net' }, { code: 'PIP', lines: ['p-ala', 'jest Ali'], tone: 'host' }, { code: 'PDP', lines: ['nie', 'PEP zamyka'], tone: 'ok' }],
      note: 'Reguły wpisuje się w PAP.' }] },
    { plik: 'modele', pytania: [64, 65, 68, 69], svg: ['warstwy', {
      title: 'Kto decyduje?',
      alt: 'Modele kontroli dostępu.',
      rows: [{ name: 'DAC', desc: 'właściciel: chmod', tag: 'właściciel', tone: 'net' }, { name: 'MAC', desc: 'etykieta: SELinux', tag: 'centrala', tone: 'host' }, { name: 'RBAC', desc: 'rola: MENTOR', tag: 'stanowisko', tone: 'net' }, { name: 'ABAC', desc: 'tenant, MFA, godzina', tag: 'cechy', tone: 'ok' }, { name: 'ReBAC', desc: 'mentor tej grupy', tag: 'graf relacji', tone: 'ok' }],
      note: 'W praktyce łączy się kilka naraz.' }] },
    { plik: 'blp', pytania: [66, 67], svg: ['warstwy', {
      title: 'Bell-LaPadula',
      alt: 'Masz poziom „poufne”.',
      rows: [{ name: 'ściśle tajne', desc: 'czytać nie, pisać tak', tag: 'w górę', tone: 'no' }, { name: 'poufne', desc: 'czytać i pisać', tag: 'ten sam', tone: 'ok' }, { name: 'jawne', desc: 'czytać tak, pisać nie', tag: 'w dół', tone: 'net' }],
      note: 'Pisząc w dół, wyniósłbyś tajemnicę.' }] },
    { plik: 'lab', pytania: [80, 81, 82, 83, 84, 85, 86, 87, 88, 99, 100], svg: ['warstwy', {
      title: 'Kto przeczyta postęp Ali?',
      alt: 'RBAC i pełna polityka.',
      rows: [{ name: 'Ala', desc: 'RBAC: tak, właścicielka', tag: 'ALLOW', tone: 'ok' }, { name: 'Marek, mentor g1', desc: 'RBAC: tak, jej mentor', tag: 'ALLOW', tone: 'ok' }, { name: 'Bartek z g1', desc: 'RBAC: tak, ale nie jego rekord', tag: 'DENY', tone: 'no' }, { name: 'Ala usuwa', desc: 'RBAC: nie, brak progress.delete', tag: 'DENY', tone: 'no' }],
      note: 'RBAC przepuścił 6 żądań, które trzeba było zatrzymać.' }] },
    { plik: 'kolejka', pytania: [89, 90, 95, 96], svg: ['przeplyw', {
      title: 'Pytania po kolei',
      alt: 'Ewa, ADMIN z t2, i postęp z t1.',
      steps: [{ code: 'rola', lines: ['ADMIN', 'tak'], tone: 'ok' }, { code: 'tenant', lines: ['t2 a t1', 'nie!'], tone: 'no' }, { code: 'relacja', lines: ['nikt już', 'nie pyta'], tone: 'net' }, { code: 'wynik', lines: ['DENY:', 'inny tenant'], tone: 'no' }],
      note: 'Piotr odpada krok później: nie jest editorem.' }] },
  ],
  '06': [
    { plik: 'gwiazdka', pytania: [1, 2, 3, 69, 83, 85, 93], svg: ['warstwy', {
      title: 'Ile osób pasuje?',
      alt: 'Cztery konta: ala, adam, bartek, svc-reports.',
      rows: [{ name: '(uid=ala)', desc: 'dokładnie ala', tag: '1', tone: 'ok' }, { name: '(uid=a*)', desc: 'ala, adam', tag: '2', tone: 'host' }, { name: '(uid=svc*)', desc: 'svc-reports', tag: '1', tone: 'host' }, { name: '(uid=*)', desc: 'wszyscy', tag: '4', tone: 'no' }],
      note: 'Gwiazdka znaczy „cokolwiek”.' }] },
    { plik: 'nawias', pytania: [4, 5, 6, 99], svg: ['warstwy', {
      title: 'Login dopisuje warunek',
      alt: 'Wpisano: *)(|(cn=Adam*)',
      rows: [{ name: 'miało być', desc: '(uid=LOGIN)', tag: 'po loginie', tone: 'ok' }, { name: 'jest', desc: '(uid=*)(|(cn=Adam*))', tag: 'po imieniu', tone: 'no' }, { name: 'po zakodowaniu', desc: '(uid=\\2a\\29\\28|\\28cn=Adam\\2a\\29)', tag: '0 osób', tone: 'ok' }],
      note: 'Katalog nie wie, że połowę napisał użytkownik.' }] },
    { plik: 'kody', pytania: [67, 68, 84, 88, 90, 92, 94, 98, 100], svg: ['warstwy', {
      title: 'Cztery znaki do zamiany',
      alt: 'Reszta zostaje, także = i |.',
      rows: [{ name: '*', desc: 'cokolwiek', tag: '\\2a', tone: 'no' }, { name: '(', desc: 'otwiera warunek', tag: '\\28', tone: 'no' }, { name: ')', desc: 'zamyka warunek', tag: '\\29', tone: 'no' }, { name: '\\', desc: 'początek kodu', tag: '\\5c', tone: 'host' }],
      note: '%2A to zapis z adresów WWW, tu nie działa.' }] },
    { plik: 'policz', pytania: [87, 89, 91, 97], svg: ['warstwy', {
      title: 'Czy atak się udał?',
      alt: 'Policz nawiasy.',
      rows: [{ name: 'ala)(uid=*', desc: 'oba warunki naraz', tag: '1: tylko ala', tone: 'host' }, { name: '*)(objectClass=*', desc: 'oba prawdziwe dla każdego', tag: '4', tone: 'no' }, { name: 'adam)(|(uid=*', desc: 'zabrakło nawiasu', tag: 'błąd', tone: 'net' }, { name: '(', desc: 'zabrakło nawiasu', tag: 'błąd', tone: 'net' }],
      note: 'Błąd składni w logu: ktoś próbuje.' }] },
    { plik: 'zwykle', pytania: [81, 82, 86, 95, 96], svg: ['warstwy', {
      title: 'Dlaczego nikt nie zauważył?',
      alt: 'Ten sam login w dwóch wersjach kodu.',
      rows: [{ name: 'ala', desc: 'sklejane: 1, kodowane: 1', tag: 'bez różnicy', tone: 'ok' }, { name: 'bartek', desc: 'sklejane: 1, kodowane: 1', tag: 'bez różnicy', tone: 'ok' }, { name: 'a*', desc: 'sklejane: 2, kodowane: 0', tag: 'widać błąd', tone: 'no' }],
      note: 'Zwykłe testy tego nie wykryją.' }] },
    { plik: 'puste', pytania: [7, 8, 9, 64, 70], svg: ['przeplyw', {
      title: 'Puste hasło',
      alt: 'Bind bez dowodu.',
      steps: [{ code: 'formularz', lines: ['ala', 'i puste hasło'], tone: 'no' }, { code: 'serwer A', lines: ['0,', 'sukces'], tone: 'no' }, { code: 'serwer B', lines: ['53,', 'nie chcę'], tone: 'ok' }, { code: 'aplikacja', lines: ['puste?', 'stop'], tone: 'ok' }],
      note: 'Sprawdź w aplikacji, bo serwery są różne.' }] },
    { plik: 'porty', pytania: [10, 11, 12, 61, 80], svg: ['warstwy', {
      title: 'Hasło na pocztówce',
      alt: 'Co widzi podsłuchujący?',
      rows: [{ name: '389', desc: 'zwykły LDAP', tag: 'hasło', tone: 'no' }, { name: '389 i StartTLS', desc: 'szyfrowane po chwili', tag: 'nic', tone: 'ok' }, { name: '636', desc: 'szyfrowane od początku', tag: 'nic', tone: 'ok' }, { name: '3268 i 3269', desc: 'katalog globalny', tag: '3269 z TLS', tone: 'net' }],
      note: 'Kontroler ma odmawiać tym bez szyfrowania.' }] },
    { plik: 'cert', pytania: [13, 14, 15, 16, 17, 18], svg: ['warstwy', {
      title: 'ldaps:// i co dalej?',
      alt: 'Certyfikat na ldap.atlas.example.',
      rows: [{ name: 'ldap.atlas.example', desc: 'nazwa się zgadza', tag: 'łączy', tone: 'ok' }, { name: '10.2.0.9', desc: 'innej nazwy na liście nie ma', tag: 'odmowa', tone: 'ok' }, { name: 'pusty TrustManager', desc: 'przyjmie każdego', tag: 'podsłuch', tone: 'no' }],
      note: 'Testowy CA dodaj do truststore.' }] },
    { plik: 'techniczne', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Konto do szukania nazwisk',
      alt: 'Wyciekło jego hasło. Co teraz?',
      rows: [{ name: 'Domain Admins', desc: 'cała domena', tag: 'katastrofa', tone: 'no' }, { name: 'odczyt ou=people', desc: 'lista nazwisk', tag: 'kłopot', tone: 'ok' }],
      note: 'Grupy w grupach też się liczą.' }] },
    { plik: 'git', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Hasło w historii gita',
      alt: 'Co zrobić najpierw?',
      steps: [{ code: '1', lines: ['zmień', 'hasło'], tone: 'no' }, { code: '2', lines: ['menedżer', 'sekretów'], tone: 'ok' }, { code: '3', lines: ['skaner', 'w CI'], tone: 'ok' }, { code: '4', lines: ['historia,', 'jeśli warto'], tone: 'net' }],
      note: 'Usunięcie linijki niczego nie cofa.' }] },
    { plik: 'blokada', pytania: [25, 26, 27, 74], svg: ['przeplyw', {
      title: 'Kto zablokował Alę?',
      alt: 'Próg w domenie: 5.',
      steps: [{ code: 'Internet', lines: ['zgaduje', 'hasło Ali'], tone: 'no' }, { code: 'aplikacja', lines: ['pyta domenę', '5 razy'], tone: 'host' }, { code: '4740', lines: ['konto Ali', 'zablokowane'], tone: 'no' }, { code: 'limit 3', lines: ['aplikacja', 'mówi: dość'], tone: 'ok' }],
      note: '4625 to próba, 4740 to skutek.' }] },
    { plik: 'grupy', pytania: [28, 29, 30, 66], svg: ['warstwy', {
      title: 'Z grupy do roli',
      alt: 'Wyniki labu.',
      rows: [{ name: 'ala', desc: 'cn=mentors', tag: 'ROLE_MENTORS', tone: 'ok' }, { name: 'adam', desc: 'cn=admins', tag: 'ROLE_ADMINS', tone: 'ok' }, { name: 'bartek', desc: 'bez grup', tag: '[ ]', tone: 'net' }],
      note: 'Brak grup nie może znaczyć „mentor”.' }] },
    { plik: 'zagniezdzone', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Grupa w grupie',
      alt: 'Pytanie: kto jest w mentors?',
      steps: [{ code: 'mentors', lines: ['ola', 'juniorzy'], tone: 'net' }, { code: 'juniorzy', lines: ['jan', 'ewa'], tone: 'net' }, { code: 'zwykły filtr', lines: ['ola', 'i „juniorzy”'], tone: 'no' }, { code: 'w głąb', lines: ['ola,', 'jan, ewa'], tone: 'ok' }],
      note: 'Zdecydujcie, czy to się liczy.' }] },
    { plik: 'zegar', pytania: [34, 35, 36, 71], svg: ['warstwy', {
      title: 'Na kontrolerze jest 12:00',
      alt: 'Tolerancja: 5 minut.',
      rows: [{ name: 'serwer: 12:03', desc: 'różnica 3 minuty', tag: 'działa', tone: 'ok' }, { name: 'serwer: 11:58', desc: 'różnica 2 minuty', tag: 'działa', tone: 'ok' }, { name: 'serwer: 12:07', desc: 'różnica 7 minut', tag: 'KRB…SKEW', tone: 'no' }],
      note: 'Napraw NTP, a nie hasła.' }] },
    { plik: 'bilety', pytania: [62, 72, 73, 78], svg: ['przeplyw', {
      title: 'Trzy kroki Kerberos',
      alt: 'Hasło nigdzie nie jedzie.',
      steps: [{ code: '4768', lines: ['proszę o TGT', 'klucz krbtgt'], tone: 'net' }, { code: '4769', lines: ['bilet do', 'raportów'], tone: 'net' }, { code: 'usługa', lines: ['okazuję', 'bilet'], tone: 'ok' }, { code: '4771', lines: ['złe hasło', 'w kroku 1'], tone: 'no' }],
      note: 'Klient nie umie przeczytać TGT.' }] },
    { plik: 'roast', pytania: [37, 38, 39, 43, 44, 45, 76, 77], svg: ['przeplyw', {
      title: 'Zgadywanie w domu',
      alt: 'Kerberoasting.',
      steps: [{ code: 'konto Jana', lines: ['300 usług', 'w minutę'], tone: 'no' }, { code: 'bilety', lines: ['zaszyfrowane', 'hasłem usługi'], tone: 'host' }, { code: 'w domu', lines: ['miliony prób', 'na sekundę'], tone: 'no' }, { code: 'gMSA', lines: ['120 znaków,', 'bez szans'], tone: 'ok' }],
      note: '0x17 to RC4: zgaduje się najszybciej.' }] },
    { plik: 'asrep', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Bez sprawdzenia na wejściu',
      alt: 'AS-REP roasting.',
      rows: [{ name: 'z pre-autentykacją', desc: 'najpierw udowodnij, że znasz hasło', tag: 'nic nie dostanie', tone: 'ok' }, { name: 'bez niej', desc: 'proszę, oto zaszyfrowane hasłem Ali', tag: 'zgaduje w domu', tone: 'no' }],
      note: 'Zwykle winny jest program, którego już nie ma.' }] },
    { plik: 'golden', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Dwa razy krbtgt',
      alt: 'Domena pamięta dwa klucze.',
      steps: [{ code: 'wyciek', lines: ['K1', 'ma go napastnik'], tone: 'no' }, { code: '1. zmiana', lines: ['K2 i K1', 'K1 działa'], tone: 'host' }, { code: 'czekaj', lines: ['replikacja', 'DC'], tone: 'net' }, { code: '2. zmiana', lines: ['K3 i K2', 'K1 nie działa'], tone: 'ok' }],
      note: 'Hasła administratorów tego nie naprawią.' }] },
    { plik: 'porownanie', pytania: [49, 50, 51, 65], svg: ['warstwy', {
      title: 'Kto sprawdza hasło?',
      alt: 'Dwa sposoby w Spring Security.',
      rows: [{ name: 'BindAuthenticator', desc: 'pyta katalog: pasuje?', tag: 'tak lub nie', tone: 'ok' }, { name: 'PasswordComparison…', desc: 'ściąga skrót i porównuje', tag: 'ma wszystkie', tone: 'no' }],
      note: 'Żeby porównać, trzeba mieć.' }] },
    { plik: '2889', pytania: [52, 53, 54, 75], svg: ['przeplyw', {
      title: 'Kto łączy się bez podpisu?',
      alt: 'Zdarzenie 2889.',
      steps: [{ code: '2889', lines: ['adres', 'i port'], tone: 'net' }, { code: 'host', lines: ['netstat:', 'stary skaner'], tone: 'host' }, { code: 'skaner', lines: ['LDAPS', 'włączony'], tone: 'ok' }, { code: 'DC', lines: ['wymaga', 'podpisu'], tone: 'ok' }],
      note: 'Najpierw napraw klientów, potem wymagaj.' }] },
    { plik: 'admins', pytania: [55, 56, 57], svg: ['warstwy', {
      title: '3:12, nowy Domain Admin',
      alt: 'Zdarzenie 4728.',
      rows: [{ name: 'jest zgłoszenie', desc: 'zmiana planowana', tag: 'zamknij', tone: 'ok' }, { name: 'nie ma zgłoszenia', desc: 'zadzwoń do osoby, która to zrobiła', tag: 'budź zespół', tone: 'no' }],
      note: 'Raport za miesiąc przyszedłby za późno.' }] },
    { plik: 'anonim', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Pytanie bez logowania',
      alt: 'Co odpowie katalog?',
      rows: [{ name: 'dziś', desc: 'wszyscy pracownicy', tag: 'lista loginów', tone: 'no' }, { name: 'po poprawce', desc: 'tylko dane o serwerze', tag: '0 osób', tone: 'ok' }],
      note: 'Loginy to połowa zgadywania haseł.' }] },
    { plik: 'nazwy', pytania: [63, 79], svg: ['warstwy', {
      title: 'Jedna Ala, trzy nazwy',
      alt: 'Każdy system woli inną.',
      rows: [{ name: 'DN', desc: 'uid=ala,ou=people,dc=atlas,dc=example', tag: 'LDAP', tone: 'net' }, { name: 'UPN', desc: 'ala@atlas.example', tag: 'nowsze Windows', tone: 'ok' }, { name: 'sAMAccountName', desc: 'ATLAS\\ala', tag: 'starsze Windows', tone: 'host' }],
      note: 'UPN wygląda jak e-mail, ale nim nie jest.' }] },
  ],
  '07': [
    { plik: 'odcieta', pytania: [1, 2, 3, 76], svg: ['przeplyw', {
      title: 'Kto to teraz cofnie?',
      alt: 'Polityka: zgodne urządzenie, dla wszystkich.',
      steps: [{ code: 'włączona', lines: ['od razu,', 'bez wyjątków'], tone: 'no' }, { code: 'pracownicy', lines: ['nie mogą', 'wejść'], tone: 'no' }, { code: 'admini', lines: ['też nie', 'mogą'], tone: 'no' }, { code: 'awaryjne', lines: ['jeśli pominięte:', 'ratuje'], tone: 'ok' }],
      note: 'Dwa konta, bo jeden klucz może się zgubić.' }] },
    { plik: 'imap', pytania: [4, 5, 6, 68, 85, 86], svg: ['warstwy', {
      title: 'Boczne drzwi',
      alt: 'To samo hasło, dwa programy.',
      rows: [{ name: 'przeglądarka', desc: 'hasło, potem prośba o MFA', tag: 'CA03 działa', tone: 'ok' }, { name: 'IMAP dziś', desc: 'umie wysłać tylko hasło', tag: 'wchodzi', tone: 'no' }, { name: 'IMAP i CA02', desc: 'zakaz dla starych protokołów', tag: 'zablokowany', tone: 'ok' }],
      note: 'IMAP nie ma gdzie pokazać prośby o kod.' }] },
    { plik: 'sila', pytania: [7, 8, 9, 67, 87, 88, 89, 90], svg: ['warstwy', {
      title: 'Adam ma dwie polityki',
      alt: 'CA01: odporne na phishing. CA03: MFA.',
      rows: [{ name: 'hasło', desc: 'CA01 nie, CA03 nie', tag: 'wyzwanie', tone: 'no' }, { name: 'SMS', desc: 'CA01 nie, CA03 tak', tag: 'wyzwanie', tone: 'host' }, { name: 'passkey', desc: 'CA01 tak, CA03 tak', tag: 'wchodzi', tone: 'ok' }],
      note: 'Spełnić trzeba obie.' }] },
    { plik: 'wyjatek', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Na czas migracji',
      alt: 'Kogo nie dotyczy MFA?',
      rows: [{ name: 'rok temu', desc: 'grupa IT, 5 osób', tag: 'tymczasowo', tone: 'host' }, { name: 'dziś', desc: 'grupa IT, 12 osób', tag: 'nadal', tone: 'no' }, { name: 'dobrze', desc: 'jedna osoba, powód i data końca', tag: 'wygasa samo', tone: 'ok' }],
      note: 'Liczby przykładowe. W IT są największe prawa.' }] },
    { plik: 'breakglass', pytania: [13, 14, 15, 93, 94], svg: ['warstwy', {
      title: 'Konto na czarną godzinę',
      alt: 'Żadna polityka go nie dotyczy.',
      rows: [{ name: 'awaria logowania', desc: 'ktoś otwiera sejf', tag: 'w porządku', tone: 'ok' }, { name: 'ćwiczenia', desc: 'zapisane w kalendarzu', tag: 'w porządku', tone: 'ok' }, { name: '2:00, obcy adres', desc: 'nikt nie otwierał sejfu', tag: 'włamanie', tone: 'no' }],
      note: 'Alarm przy każdym użyciu.' }] },
    { plik: 'nasucho', pytania: [16, 17, 18, 64, 79], svg: ['przeplyw', {
      title: 'Najpierw na sucho',
      alt: 'report-only.',
      steps: [{ code: 'report-only', lines: ['zapisuje,', 'nie blokuje'], tone: 'net' }, { code: 'wynik', lines: ['kto zostałby', 'na zewnątrz'], tone: 'host' }, { code: 'poprawka', lines: ['laptopy,', 'wyjątki'], tone: 'ok' }, { code: 'enabled', lines: ['bez', 'niespodzianek'], tone: 'ok' }],
      note: 'reportOnlyFailure: logowanie się udało, ale by się nie udało.' }] },
    { plik: 'spray', pytania: [19, 20, 21, 70], svg: ['warstwy', {
      title: '400 błędów, dwa widoki',
      alt: 'Kod 50126 w ciągu godziny.',
      rows: [{ name: 'na konto', desc: 'zwykle 1 błąd', tag: 'cisza', tone: 'no' }, { name: 'na adres', desc: '380 różnych kont', tag: 'alarm', tone: 'ok' }],
      note: 'Licz konta na adres.' }] },
    { plik: 'sekret', pytania: [22, 23, 24, 72], svg: ['przeplyw', {
      title: 'Wejście, które zostaje',
      alt: 'Mail.ReadWrite dla całej firmy.',
      steps: [{ code: 'przejęte', lines: ['konto', 'admina'], tone: 'no' }, { code: 'AuditLogs', lines: ['dodano sekret', 'do aplikacji'], tone: 'host' }, { code: 'nowe hasło', lines: ['admin', 'bezpieczny'], tone: 'ok' }, { code: 'sekret', lines: ['działa', 'dalej'], tone: 'no' }],
      note: 'Kto ma sekret, loguje się jako aplikacja.' }] },
    { plik: 'pim', pytania: [25, 26, 27, 73, 74], svg: ['warstwy', {
      title: 'Osiem kluczy do wszystkiego',
      alt: 'Global Administrator.',
      rows: [{ name: 'rola na stałe', desc: '24 godziny, 7 dni w tygodniu', tag: 'zawsze admin', tone: 'no' }, { name: 'PIM: na co dzień', desc: 'zwykłe konto', tag: 'bez praw', tone: 'ok' }, { name: 'PIM: po aktywacji', desc: 'powód, MFA, kilka godzin', tag: 'admin na chwilę', tone: 'host' }],
      note: 'PIM wymaga licencji P2.' }] },
    { plik: 'token', pytania: [28, 29, 30, 75], svg: ['przeplyw', {
      title: 'Konto wyłączone, token żyje',
      alt: 'Ważność: godzina.',
      steps: [{ code: '12:00', lines: ['token', 'do 13:00'], tone: 'net' }, { code: '12:05', lines: ['konto', 'wyłączone'], tone: 'ok' }, { code: 'bez CAE', lines: ['działa', 'do 13:00'], tone: 'no' }, { code: 'z CAE', lines: ['odrzucony', 'w kilka minut'], tone: 'ok' }],
      note: 'Aplikacja bez CAE sprawdza tylko datę.' }] },
    { plik: 'programy', pytania: [31, 32, 33, 78], svg: ['warstwy', {
      title: 'Kogo dotyczy polityka?',
      alt: 'Polityka lokalizacji dla użytkowników.',
      rows: [{ name: 'Ala z obcego kraju', desc: 'człowiek', tag: 'zatrzymana', tone: 'ok' }, { name: 'program z sekretem', desc: 'service principal', tag: 'wchodzi', tone: 'no' }, { name: 'CA dla obciążeń', desc: 'osobna polityka i licencja', tag: 'zatrzymany', tone: 'ok' }],
      note: 'Programy mają też osobny dziennik.' }] },
    { plik: 'lokalizacja', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Jak duże jest biuro?',
      alt: 'Zaufana lokalizacja.',
      rows: [{ name: '0.0.0.0/1', desc: '2 147 483 648 adresów', tag: 'pół Internetu', tone: 'no' }, { name: '203.0.113.8/32', desc: 'jeden adres', tag: 'biuro', tone: 'ok' }],
      note: 'Im mniejsza liczba po /, tym więcej adresów.' }] },
    { plik: 'ryzyko', pytania: [37, 38, 39, 95, 96, 99, 100], svg: ['warstwy', {
      title: 'To samo MFA, inne ryzyko',
      alt: 'Ala z Authenticatorem.',
      rows: [{ name: 'low', desc: 'CA03 spełniona', tag: 'wchodzi', tone: 'ok' }, { name: 'medium', desc: 'CA05 patrzy tylko na high', tag: 'wchodzi', tone: 'host' }, { name: 'high', desc: 'CA05: zakaz, kod 53003', tag: 'zablokowana', tone: 'no' }],
      note: 'Zakaz wygrywa z każdym dowodem.' }] },
    { plik: 'minuty', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Dwadzieścia minut',
      alt: 'CA03 wyłączona w portalu.',
      steps: [{ code: '14:00', lines: ['CA03', 'wyłączona'], tone: 'no' }, { code: '14:07', lines: ['logowanie', 'samym hasłem'], tone: 'no' }, { code: '14:20', lines: ['CA03', 'włączona'], tone: 'ok' }, { code: 'potem', lines: ['kto wszedł', 'w tym czasie?'], tone: 'host' }],
      note: 'Przykładowe godziny. Włączenie nie zamyka sprawy.' }] },
    { plik: 'synchronizacja', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Kto ma rację: AD czy chmura?',
      alt: 'Konto przychodzi z lokalnego AD.',
      steps: [{ code: 'AD', lines: ['konto', 'włączone'], tone: 'net' }, { code: 'chmura', lines: ['ktoś', 'wyłącza'], tone: 'host' }, { code: 'synchro', lines: ['AD mówi:', 'włączone'], tone: 'no' }, { code: 'dobrze', lines: ['wyłącz', 'w AD'], tone: 'ok' }],
      note: 'W nagłym przypadku: oba miejsca i odwołanie sesji.' }] },
    { plik: 'hybryda', pytania: [46, 47, 48, 63], svg: ['warstwy', {
      title: 'Padło łącze do serwerowni',
      alt: 'Kto sprawdza hasło?',
      rows: [{ name: 'PHS', desc: 'chmura, ma skrót', tag: 'działa', tone: 'ok' }, { name: 'PTA', desc: 'agent w serwerowni', tag: 'nie działa', tone: 'no' }, { name: 'AD FS', desc: 'serwer w firmie', tag: 'nie działa', tone: 'no' }],
      note: 'PHS warto mieć choćby jako zapas.' }] },
    { plik: 'zgoda', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Nikt nie ukradł hasła',
      alt: 'Zgoda OAuth.',
      steps: [{ code: 'prośba', lines: ['aplikacja', 'chce poczty'], tone: 'host' }, { code: 'Zezwól', lines: ['użytkownik', 'klika'], tone: 'no' }, { code: 'token', lines: ['aplikacja', 'ma własny'], tone: 'no' }, { code: 'zmiana hasła', lines: ['nic', 'nie daje'], tone: 'no' }],
      note: 'Trzeba odwołać zgodę.' }] },
    { plik: 'tabele', pytania: [52, 53, 54, 71], svg: ['warstwy', {
      title: 'Gdzie szukać?',
      alt: 'Trzy tabele.',
      rows: [{ name: 'SigninLogs', desc: 'człowiek się loguje', tag: 'rano 1 wpis', tone: 'net' }, { name: '…NonInteractive…', desc: 'token odnawia się po cichu', tag: 'cały dzień', tone: 'host' }, { name: 'AuditLogs', desc: 'ktoś coś zmienia', tag: 'role, polityki', tone: 'ok' }],
      note: 'Skradziony token widać w drugiej.' }] },
    { plik: 'gosc', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Gość w firmie',
      alt: 'Przyszedł do jednego projektu.',
      rows: [{ name: 'dziś', desc: 'wszystkie grupy', tag: 'bez końca', tone: 'no' }, { name: 'po poprawce', desc: 'grupa jednego projektu', tag: 'do przeglądu', tone: 'ok' }],
      note: 'Jego kontem zarządza inna firma.' }] },
    { plik: 'limit', pytania: [58, 59, 60, 77], svg: ['warstwy', {
      title: '195 i koniec',
      alt: 'Wyłączone i próbne też się liczą.',
      rows: [{ name: 'polityka na wyjątek', desc: '„MFA Jan”, „MFA Jan 2”', tag: 'prawie 195', tone: 'no' }, { name: 'polityka na grupę', desc: 'pracownicy, admini, goście, programy', tag: 'kilkanaście', tone: 'ok' }],
      note: 'Nazwa ma mówić, kogo dotyczy i co robi.' }] },
    { plik: 'obiekty', pytania: [61, 62], svg: ['warstwy', {
      title: 'Przepis i danie',
      alt: 'Jedna aplikacja, dwa obiekty.',
      rows: [{ name: 'app registration', desc: 'definicja: adresy, uprawnienia', tag: 'jedna', tone: 'net' }, { name: 'service principal', desc: 'w każdej dzierżawie: role, zgody', tag: 'lokalny', tone: 'ok' }, { name: 'managed identity', desc: 'service principal bez sekretu do pilnowania', tag: 'robi to Azure', tone: 'host' }],
      note: 'Systemowa znika razem z maszyną.' }] },
    { plik: 'kto', pytania: [65, 66, 81, 82, 83, 84], svg: ['warstwy', {
      title: 'Które polityki patrzą na Alę?',
      alt: 'Przeglądarka, ryzyko low.',
      rows: [{ name: 'CA01', desc: 'tylko administratorzy', tag: 'nie', tone: 'net' }, { name: 'CA02', desc: 'tylko stare protokoły', tag: 'nie', tone: 'net' }, { name: 'CA03', desc: 'wszyscy: MFA', tag: 'tak', tone: 'ok' }, { name: 'CA05', desc: 'tylko ryzyko high', tag: 'nie', tone: 'net' }],
      note: 'Metoda zmienia wynik, a nie listę polityk.' }] },
    { plik: 'ca04', pytania: [91, 92, 97, 98], svg: ['warstwy', {
      title: 'CA04 tylko notuje',
      alt: 'Panel Atlas, wymagany zgodny laptop.',
      rows: [{ name: 'Adam, prywatny', desc: 'wchodzi', tag: 'Failure', tone: 'host' }, { name: 'Bartek, zgodny', desc: 'wchodzi', tag: 'Success', tone: 'ok' }, { name: 'po włączeniu', desc: 'Adam zostaje na zewnątrz', tag: 'blokada', tone: 'no' }],
      note: 'W pytaniu o włączone CA04 się nie liczy.' }] },
    { plik: 'kody', pytania: [69, 80], svg: ['warstwy', {
      title: 'Co mówi kod?',
      alt: 'Pięć numerów na początek.',
      rows: [{ name: '0', desc: 'udało się', tag: 'sukces', tone: 'ok' }, { name: '50126', desc: 'zła nazwa lub hasło', tag: 'pomyłka?', tone: 'host' }, { name: '50074, 50076', desc: 'potrzebne MFA', tag: 'wyzwanie', tone: 'net' }, { name: '53003', desc: 'polityka powiedziała nie', tag: 'blokada', tone: 'no' }, { name: '50053', desc: 'konto zablokowane', tag: 'blokada', tone: 'no' }],
      note: 'Wyzwanie to jeszcze nie blokada.' }] },
  ],
  '08': [
    { plik: 'trzy', pytania: [13, 14, 16, 61, 64, 74], svg: ['warstwy', {
      title: 'Trzy sposoby zgadywania',
      alt: 'Co widać w dzienniku?',
      rows: [{ name: 'brute force', desc: '1 konto, 300 haseł', tag: 'konto pęka', tone: 'no' }, { name: 'spraying', desc: '36 kont, 1 hasło', tag: 'cisza na kontach', tone: 'host' }, { name: 'stuffing', desc: 'pary z wycieku, 85% kont nie istnieje', tag: '3000 adresów', tone: 'net' }],
      note: 'Od tego zależy, co liczysz.' }] },
    { plik: 'widok', pytania: [1, 2, 3, 76, 79], svg: ['warstwy', {
      title: 'Kto to zauważy?',
      alt: '36 prób z trzech adresów.',
      rows: [{ name: 'user01', desc: '1 błąd', tag: 'nic', tone: 'net' }, { name: 'user02', desc: '1 błąd', tag: 'nic', tone: 'net' }, { name: '203.0.113.5', desc: '12 różnych kont', tag: 'alarm', tone: 'no' }, { name: '.6 i .7', desc: 'po 12 różnych kont', tag: 'alarm', tone: 'no' }],
      note: 'Patrz z bramy osiedla, a nie spod jednych drzwi.' }] },
    { plik: 'kody', pytania: [4, 5, 6, 62, 63, 77, 78], svg: ['warstwy', {
      title: 'Nikt nie wszedł. Na pewno?',
      alt: 'Wyniki z adresów kampanii.',
      rows: [{ name: '50126', desc: 'złe hasło, 34 konta', tag: 'tylko próba', tone: 'net' }, { name: '50074: user23', desc: 'hasło dobre, MFA odrzucone', tag: 'zmień hasło', tone: 'host' }, { name: '50074, 0: user07', desc: 'hasło dobre, MFA kliknięte', tag: 'przejęte', tone: 'no' }],
      note: '50074 jest gorsze niż 50126.' }] },
    { plik: 'fatigue', pytania: [7, 8, 9, 65, 75], svg: ['przeplyw', {
      title: 'Siedem razy nie',
      alt: 'Napastnik zna już hasło.',
      steps: [{ code: 'push 1', lines: ['Ala mówi', 'nie'], tone: 'ok' }, { code: 'push 2–7', lines: ['nie, nie,', 'nie…'], tone: 'ok' }, { code: 'push 8', lines: ['niech już', 'przestanie: tak'], tone: 'no' }, { code: 'z numerem', lines: ['trzeba przepisać', 'z ekranu'], tone: 'ok' }],
      note: 'Napastnikowi wystarczy jedno „tak”.' }] },
    { plik: 'aitm', pytania: [10, 11, 12, 66, 67], svg: ['przeplyw', {
      title: 'Pośrednik na stronie',
      alt: 'AiTM.',
      steps: [{ code: 'ofiara', lines: ['hasło', 'i MFA'], tone: 'net' }, { code: 'pośrednik', lines: ['przekazuje', 'dalej'], tone: 'no' }, { code: 'prawdziwy IdP', lines: ['ciasteczko', 'sesji'], tone: 'ok' }, { code: 'pośrednik', lines: ['zabiera', 'ciasteczko'], tone: 'no' }],
      note: 'Passkey na podrobionej stronie nie zadziała.' }] },
    { plik: 'limity', pytania: [15, 18], svg: ['warstwy', {
      title: '20 000 prób, co zostaje?',
      alt: 'Każda warstwa odcina część.',
      rows: [{ name: 'limit na adres', desc: '3000 adresów, po kilka prób', tag: 'mało daje', tone: 'host' }, { name: 'wykrywanie botów', desc: 'user-agent, tempo', tag: 'lepiej', tone: 'net' }, { name: 'hasła z wycieków', desc: 'odrzucone przy ustawianiu', tag: 'lista pusta', tone: 'ok' }],
      note: 'Trwała blokada konta to prezent dla napastnika.' }] },
    { plik: 'vpn', pytania: [19, 20, 21, 70], svg: ['przeplyw', {
      title: 'Warszawa, a po 5 minutach Amsterdam',
      alt: 'Pracownik nie wstał od biurka.',
      steps: [{ code: 'Warszawa', lines: ['laptop', 'bez VPN'], tone: 'net' }, { code: 'VPN', lines: ['właśnie', 'włączony'], tone: 'host' }, { code: 'Amsterdam', lines: ['tu wychodzi', 'ruch'], tone: 'net' }, { code: 'lista wyjść', lines: ['to nasz', 'adres'], tone: 'ok' }],
      note: 'Mapa pokazuje serwer, a nie człowieka.' }] },
    { plik: 'metoda', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Drugi telefon',
      alt: 'Jak napastnik wraca?',
      steps: [{ code: 'wejście', lines: ['konto', 'przejęte'], tone: 'no' }, { code: '+1 telefon', lines: ['jego', 'numer'], tone: 'no' }, { code: 'reset', lines: ['nowe hasło', 'Ali'], tone: 'ok' }, { code: 'powrót', lines: ['MFA potwierdza', 'sam sobie'], tone: 'no' }],
      note: 'Usuń obcą metodę i zablokuj dodawanie.' }] },
    { plik: 'faktura', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Reguła na słowo „faktura”',
      alt: 'Po cichu, bez nowych logowań.',
      steps: [{ code: 'faktura', lines: ['przychodzi', 'do Ali'], tone: 'net' }, { code: 'reguła', lines: ['kopia', 'na zewnątrz'], tone: 'no' }, { code: 'odpowiedź', lines: ['z nowym', 'kontem banku'], tone: 'no' }, { code: 'polityka', lines: ['bez wysyłania', 'na zewnątrz'], tone: 'ok' }],
      note: 'Sprawdź, które wiadomości już wyszły.' }] },
    { plik: 'zgoda', pytania: [28, 29, 30, 72, 73], svg: ['przeplyw', {
      title: 'Prawdziwa strona, fałszywa aplikacja',
      alt: 'Mail.Read i offline_access.',
      steps: [{ code: 'link', lines: ['Atlas Docs', 'Viewer'], tone: 'no' }, { code: 'Zezwól', lines: ['na prawdziwej', 'stronie'], tone: 'host' }, { code: 'token', lines: ['czyta pocztę', 'bez Ciebie'], tone: 'no' }, { code: 'nowe hasło', lines: ['nic', 'nie zmienia'], tone: 'no' }],
      note: 'Pomaga dopiero odwołanie zgody.' }] },
    { plik: 'wyrzuc', pytania: [31, 32, 33, 71], svg: ['warstwy', {
      title: 'Jak wyrzucić napastnika?',
      alt: 'Każdy krok zamyka inne drzwi.',
      rows: [{ name: 'nowe hasło', desc: 'nie zaloguje się od nowa', tag: 'drzwi 1', tone: 'ok' }, { name: 'odwołane sesje', desc: 'ciasteczka i tokeny', tag: 'drzwi 2', tone: 'ok' }, { name: 'metody MFA', desc: 'jego telefon', tag: 'drzwi 3', tone: 'ok' }, { name: 'zgody i reguły', desc: 'aplikacje, poczta', tag: 'drzwi 4', tone: 'ok' }],
      note: 'Sam reset zamyka tylko pierwsze.' }] },
    { plik: 'smtp', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Trafione hasło i co dalej?',
      alt: 'To samo hasło, dwa protokoły.',
      rows: [{ name: 'przeglądarka', desc: 'pytanie o MFA', tag: '50074', tone: 'ok' }, { name: 'SMTP AUTH', desc: 'nie umie zapytać', tag: 'wejście', tone: 'no' }, { name: 'po blokadzie', desc: 'stare protokoły zakazane', tag: 'odmowa', tone: 'ok' }],
      note: 'Przy starym protokole trafienie to przejęcie.' }] },
    { plik: 'okno', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Jedna próba co 2 minuty',
      alt: 'Próg: 10 różnych kont. Kampania: 72 minuty.',
      rows: [{ name: '5 minut', desc: '2 lub 3 konta', tag: 'cisza', tone: 'no' }, { name: '1 godzina', desc: '30 kont', tag: 'alarm', tone: 'ok' }, { name: '1 doba', desc: '36 kont', tag: 'alarm', tone: 'ok' }],
      note: 'Policz najpierw na starych danych.' }] },
    { plik: 'biuro', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dużo kont z jednego adresu',
      alt: 'Ile z tego to błędy? Przykład.',
      rows: [{ name: 'biuro', desc: '200 kont, 6 błędów', tag: '3%', tone: 'ok' }, { name: 'kampania', desc: '12 kont, 12 błędów', tag: '100%', tone: 'no' }],
      note: 'Licz udział błędów, a nie same konta.' }] },
    { plik: 'agent', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Jak się przedstawia?',
      alt: 'User-agent.',
      rows: [{ name: 'Mozilla/5.0 …', desc: 'przeglądarka albo ktoś, kto udaje', tag: 'nic pewnego', tone: 'net' }, { name: 'python-requests', desc: 'skrypt', tag: 'dobry trop', tone: 'host' }],
      note: 'Zmienia się go jedną linijką.' }] },
    { plik: 'replay', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Telefon w serwerowni?',
      alt: 'Ten sam token, dwa miejsca.',
      rows: [{ name: 'sieć komórkowa', desc: 'telefon Ali', tag: 'normalne', tone: 'ok' }, { name: 'firma hostingowa', desc: 'serwer', tag: 'kradzież', tone: 'no' }, { name: 'token z kluczem', desc: 'kopia bez klucza urządzenia', tag: 'nie działa', tone: 'ok' }],
      note: 'ASN mówi, czyj jest adres.' }] },
    { plik: 'telefon', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Dzwoni „dział IT”',
      alt: 'Zatwierdź, to tylko test.',
      steps: [{ code: 'zna hasło', lines: ['potrzebuje', 'kliknięcia'], tone: 'no' }, { code: 'dzwoni', lines: ['i wysyła', 'push'], tone: 'no' }, { code: 'pracownik', lines: ['odkłada', 'i zgłasza'], tone: 'ok' }, { code: 'SOC', lines: ['sprawdza', 'tę minutę'], tone: 'ok' }],
      note: 'IT nigdy nie prosi o zatwierdzenie.' }] },
    { plik: 'istnieje', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czy jest takie konto?',
      alt: 'Formularz logowania. Czasy przykładowe.',
      rows: [{ name: 'nie ma konta', desc: '„nie ma takiego konta”, 5 ms', tag: 'mówi za dużo', tone: 'no' }, { name: 'złe hasło', desc: '„złe hasło”, 100 ms', tag: 'mówi za dużo', tone: 'no' }, { name: 'po poprawce', desc: '„zły login lub hasło”, 100 ms', tag: 'zawsze to samo', tone: 'ok' }],
      note: 'Czas też jest odpowiedzią.' }] },
    { plik: 'kraj', pytania: [17, 55, 56, 57], svg: ['warstwy', {
      title: 'Ile zablokować?',
      alt: 'Atakowały trzy adresy.',
      rows: [{ name: 'cały kraj', desc: 'odcięty partner', tag: 'za dużo', tone: 'no' }, { name: 'trzy adresy', desc: 'tylko kampania', tag: 'automat', tone: 'ok' }, { name: 'szerzej', desc: 'sprawdź, kogo to dotknie', tag: 'człowiek', tone: 'host' }],
      note: 'Napastnik zmieni adres w minutę.' }] },
    { plik: 'tabele', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Brak wyników czy brak danych?',
      alt: 'Na ekranie wyglądają tak samo.',
      rows: [{ name: 'SigninLogs', desc: 'ofiara: hasło i MFA', tag: 'jest', tone: 'ok' }, { name: '…NonInteractive…', desc: 'napastnik: skradziona sesja', tag: 'nie zbierano', tone: 'no' }],
      note: 'Przeszłości nie da się dozbierać.' }] },
    { plik: 'predkosc', pytania: [69, 82, 84, 86, 88, 90], svg: ['warstwy', {
      title: 'Czy da się tak lecieć?',
      alt: 'Próg: 900 km/h.',
      rows: [{ name: 'Warszawa, Berlin', desc: '517 km : 0,75 h', tag: '690', tone: 'ok' }, { name: 'Gdańsk, Londyn', desc: '1293 km : 2,5 h', tag: '517', tone: 'ok' }, { name: 'Warszawa, Nowy Jork', desc: '6854 km : 2 h', tag: '3427', tone: 'no' }, { name: 'Kraków, Singapur', desc: '9455 km : 4 min', tag: '141 830', tone: 'no' }],
      note: 'Dziel przez godziny, a nie przez minuty.' }] },
    { plik: 'prog', pytania: [92, 94, 96, 98, 100], svg: ['warstwy', {
      title: 'Ile brakuje do progu?',
      alt: 'Im bliżej 900, tym słabszy dowód.',
      rows: [{ name: 'Londyn, Nowy Jork', desc: '696 km/h', tag: 'rejs', tone: 'ok' }, { name: 'Tokio, Singapur', desc: '759 km/h', tag: 'rejs', tone: 'ok' }, { name: 'São Paulo, Londyn', desc: '950 km/h', tag: 'może wiatr', tone: 'host' }, { name: 'Berlin, Dubaj', desc: '1156 km/h', tag: 'sprawdź', tone: 'host' }, { name: 'Warszawa, Lagos', desc: '2962 km/h', tag: 'niemożliwe', tone: 'no' }],
      note: 'Zawsze szukaj drugiego śladu.' }] },
    { plik: 'odleglosc', pytania: [68, 81, 83, 85, 87, 89, 91, 93, 95, 97, 99], svg: ['warstwy', {
      title: 'Czy ten wynik ma sens?',
      alt: 'Obwód Ziemi: około 40 000 km.',
      rows: [{ name: '252 km', desc: 'Warszawa, Kraków', tag: 'pociąg', tone: 'ok' }, { name: '1293 km', desc: 'Gdańsk, Londyn', tag: 'krótki lot', tone: 'ok' }, { name: '5570 km', desc: 'Londyn, Nowy Jork', tag: 'przez ocean', tone: 'net' }, { name: '9455 km', desc: 'Kraków, Singapur', tag: 'ćwierć obwodu', tone: 'net' }],
      note: 'Minus przy długości: na zachód od Londynu.' }] },
    { plik: 'log', pytania: [80], svg: ['warstwy', {
      title: 'Co zapisać przy logowaniu?',
      alt: 'Log czyta wiele osób.',
      rows: [{ name: 'zapisz', desc: 'czas, konto, adres, wynik, powód', tag: 'potrzebne', tone: 'ok' }, { name: 'zapisz', desc: 'user-agent i numer korelacji', tag: 'potrzebne', tone: 'ok' }, { name: 'nigdy', desc: 'hasło, także błędne, i token', tag: 'wyciek', tone: 'no' }],
      note: 'Błędne hasło to często dobre z literówką.' }] },
  ],
  '09': [
    { plik: 'historia', pytania: [1, 2, 3, 78], svg: ['przeplyw', {
      title: 'Plik zniknął, klucz działa',
      alt: 'AKIA… sprzed dwóch lat.',
      steps: [{ code: '1', lines: ['wyłącz', 'klucz'], tone: 'no' }, { code: '2', lines: ['logi od dnia', 'commita'], tone: 'host' }, { code: '3', lines: ['posprzątaj', 'po włamaniu'], tone: 'host' }, { code: '4', lines: ['wyczyść', 'historię'], tone: 'net' }],
      note: 'Kopie u innych i tak zostaną.' }] },
    { plik: 'gwiazdka', pytania: [4, 5, 6, 67, 69, 82, 84, 86, 88, 90], svg: ['warstwy', {
      title: 'repo:atlas-org/*',
      alt: 'Kto może wdrażać na produkcję?',
      rows: [{ name: 'production', desc: 'po zatwierdzeniu', tag: 'ALLOW', tone: 'ok' }, { name: 'main', desc: 'bez zatwierdzenia', tag: 'ALLOW', tone: 'no' }, { name: 'feature/x', desc: 'nikt nie sprawdził', tag: 'ALLOW', tone: 'no' }, { name: 'pull_request', desc: 'nikt nie sprawdził', tag: 'ALLOW', tone: 'no' }, { name: 'hackathon-2026', desc: 'pisze tam każdy', tag: 'ALLOW', tone: 'no' }],
      note: 'Miał wejść tylko pierwszy.' }] },
    { plik: 'dokladny', pytania: [81, 83, 85, 87, 89], svg: ['warstwy', {
      title: 'Dokładny sub',
      alt: '…atlas-api:environment:production',
      rows: [{ name: '…:production', desc: 'co do znaku', tag: 'ALLOW', tone: 'ok' }, { name: '…:ref:refs/heads/main', desc: 'to samo repozytorium', tag: 'DENY: sub', tone: 'no' }, { name: '…:pull_request', desc: 'to samo repozytorium', tag: 'DENY: sub', tone: 'no' }, { name: 'hackathon-2026:…', desc: 'ta sama firma', tag: 'DENY: sub', tone: 'no' }],
      note: '„Prawie” się nie liczy.' }] },
    { plik: 'bezsub', pytania: [7, 8, 9, 68, 93, 94], svg: ['warstwy', {
      title: 'evil-user/anything',
      alt: 'To samo obce repozytorium, trzy polityki.',
      rows: [{ name: 'dokładny sub', desc: 'inny napis', tag: 'DENY', tone: 'ok' }, { name: 'repo:atlas-org/*', desc: 'nie zaczyna się tak', tag: 'DENY', tone: 'ok' }, { name: 'tylko aud', desc: 'aud ma każdy na GitHubie', tag: 'ALLOW', tone: 'no' }],
      note: 'aud mówi, dla kogo token. sub mówi, czyj.' }] },
    { plik: 'ukosnik', pytania: [91, 92], svg: ['warstwy', {
      title: 'Jeden ukośnik',
      alt: 'Token z atlas-org-fork.',
      rows: [{ name: 'repo:atlas-org/*', desc: 'po nazwie musi być /', tag: 'DENY', tone: 'ok' }, { name: 'repo:atlas-org*', desc: '-fork też pasuje', tag: 'ALLOW', tone: 'no' }],
      note: 'Obcą organizację o podobnej nazwie założy każdy.' }] },
    { plik: 'kolejnosc', pytania: [95, 96, 97, 98, 99, 100], svg: ['przeplyw', {
      title: 'Cztery pytania po kolei',
      alt: 'Pierwsze „nie” kończy sprawę.',
      steps: [{ code: 'kto podpisał?', lines: ['GitLab:', 'stop'], tone: 'net' }, { code: 'ważny?', lines: ['po czasie:', 'stop'], tone: 'net' }, { code: 'dla kogo?', lines: ['inny aud:', 'stop'], tone: 'net' }, { code: 'czyj?', lines: ['dopiero teraz', 'sub'], tone: 'ok' }],
      note: 'Gwiazdka jest tylko przy ostatnim.' }] },
    { plik: 'pr', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Niesprawdzony kod ma token',
      alt: 'Workflow dla pull requestów.',
      rows: [{ name: 'gałąź w repozytorium', desc: 'id-token: write działa', tag: 'ma token', tone: 'no' }, { name: 'fork', desc: 'domyślnie bez id-token', tag: 'nie ma', tone: 'ok' }, { name: 'po poprawce', desc: 'token tylko w zadaniu deploy', tag: 'nie ma', tone: 'ok' }],
      note: 'Testy potrzebują kodu, a nie chmury.' }] },
    { plik: 'stary', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Nowa droga i stara droga',
      alt: 'Po przejściu na OIDC.',
      rows: [{ name: 'OIDC', desc: 'AssumeRoleWithWebIdentity', tag: 'godzina', tone: 'ok' }, { name: 'stary AKIA…', desc: 'ktoś go nadal używa. Kto?', tag: 'bez końca', tone: 'no' }],
      note: 'Najpierw wyłącz, potem usuń.' }] },
    { plik: 'wlasciciel', pytania: [16, 17, 18, 61], svg: ['warstwy', {
      title: 'Kto odpowiada za to konto?',
      alt: 'Inwentarz.',
      rows: [{ name: 'Jan', desc: 'odszedł rok temu', tag: 'konto wyłączone', tone: 'ok' }, { name: 'svc-billing', desc: 'założył Jan', tag: 'nadal admin', tone: 'no' }, { name: 'svc-billing', desc: 'właściciel: zespół płatności', tag: 'małe prawa', tone: 'ok' }],
      note: 'Kadry wiedzą o ludziach, o programach nie.' }] },
    { plik: 'zakres', pytania: [19, 20, 21, 31, 32, 33], svg: ['warstwy', {
      title: 'Ile wolno, a ile trzeba?',
      alt: 'Różnicę można zabrać od razu.',
      rows: [{ name: 'token paczek', desc: 'wszystkie repozytoria', tag: '1 potrzebne', tone: 'no' }, { name: 'rola deploy', desc: 'AdministratorAccess', tag: 'kilka akcji', tone: 'no' }, { name: 'po poprawce', desc: 'tylko to, co jest w CloudTrail', tag: 'tyle, ile trzeba', tone: 'ok' }],
      note: 'Brakujące prawo zgłosi samo wdrożenie.' }] },
    { plik: 'manifest', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Skąd pod ma hasło?',
      alt: 'Trzy sposoby.',
      rows: [{ name: 'env w manifeście', desc: 'czyta każdy z repozytorium', tag: 'w gicie', tone: 'no' }, { name: 'menedżer sekretów', desc: 'pod pobiera przy starcie', tag: 'poza gitem', tone: 'ok' }, { name: 'tożsamość poda', desc: 'dostęp na chwilę', tag: 'bez hasła', tone: 'ok' }],
      note: 'Czego nie ma w gicie, tego nie ukradną z gita.' }] },
    { plik: 'skaner', pytania: [25, 26, 27, 28, 29, 30, 76, 77], svg: ['warstwy', {
      title: 'Co widzi skaner?',
      alt: 'Plik z labu.',
      rows: [{ name: 'AKIAIOSFODNN7EXAMPLE', desc: 'wzór, ale z dokumentacji', tag: 'pomiń', tone: 'net' }, { name: 'losowy sekret', desc: '5,00 bit na znak', tag: 'sprawdź', tone: 'host' }, { name: 'ghp_…', desc: 'znany początek', tag: 'sekret', tone: 'no' }, { name: 'changeit', desc: 'zwykłe słowo', tag: 'cisza!', tone: 'no' }],
      note: 'Najgorsze hasło wygląda niewinnie.' }] },
    { plik: 'nieuzywany', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: '14 miesięcy ciszy',
      alt: 'Jak bezpiecznie usunąć klucz?',
      steps: [{ code: 'czyj?', lines: ['zapytaj', 'właściciela'], tone: 'net' }, { code: 'wyłącz', lines: ['da się', 'cofnąć'], tone: 'ok' }, { code: 'czekaj', lines: ['może działa', 'raz w roku'], tone: 'host' }, { code: 'usuń', lines: ['na', 'zawsze'], tone: 'ok' }],
      note: 'Wyłączony klucz już nie zagraża.' }] },
    { plik: 'waznosc', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Jak długo działa kradzież?',
      alt: 'Aplikacja w Entra ID.',
      rows: [{ name: 'sekret', desc: '24 miesiące', tag: '2 lata', tone: 'no' }, { name: 'certyfikat', desc: 'klucz trudniej skopiować', tag: 'miesiące', tone: 'host' }, { name: 'federacja', desc: 'nie ma czego skopiować', tag: 'godzina', tone: 'ok' }],
      note: 'Najlepsza rotacja to brak sekretu.' }] },
    { plik: 'irsa', pytania: [40, 41, 42, 70, 71], svg: ['przeplyw', {
      title: 'Dwie strony IRSA',
      alt: 'Zła rola w podzie.',
      steps: [{ code: 'pod', lines: ['konto', 'reports'], tone: 'net' }, { code: 'adnotacja', lines: ['proszę o rolę', 'billing'], tone: 'no' }, { code: 'szeroka rola', lines: ['wpuszcza', 'każdego'], tone: 'no' }, { code: 'dokładna rola', lines: ['tylko prod,', 'billing: nie'], tone: 'ok' }],
      note: 'Popraw obie strony.' }] },
    { plik: 'imds', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Aplikacja pyta, napastnik czyta',
      alt: 'SSRF i metadane.',
      steps: [{ code: 'napastnik', lines: ['pobierz adres', '169.254…'], tone: 'no' }, { code: 'aplikacja', lines: ['wysyła', 'GET'], tone: 'host' }, { code: 'IMDSv1', lines: ['proszę,', 'oto klucze'], tone: 'no' }, { code: 'IMDSv2', lines: ['najpierw PUT', 'i nagłówek'], tone: 'ok' }],
      note: 'Błąd w aplikacji i tak trzeba poprawić.' }] },
    { plik: 'nowyklucz', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Drugie wejście',
      alt: 'CreateAccessKey.',
      steps: [{ code: 'przejęte', lines: ['konto', 'admina'], tone: 'no' }, { code: 'nowy klucz', lines: ['dla konta', 'technicznego'], tone: 'host' }, { code: 'nowe hasło', lines: ['admina,', 'klucz działa'], tone: 'no' }, { code: 'zakaz', lines: ['i alarm', 'przy próbie'], tone: 'ok' }],
      note: 'Klucz przetrwa zmianę hasła.' }] },
    { plik: 'spiffe', pytania: [49, 50, 51, 72, 73], svg: ['warstwy', {
      title: 'Kto dzwoni?',
      alt: 'Reguła: postępy czyta tylko reports.',
      rows: [{ name: 'spiffe://…/app', desc: 'reports', tag: 'może to on', tone: 'no' }, { name: 'spiffe://…/app', desc: 'notifications', tag: 'może to on', tone: 'no' }, { name: '…/sa/reports', desc: 'osobna nazwa', tag: 'wchodzi', tone: 'ok' }, { name: '…/sa/notifications', desc: 'osobna nazwa', tag: 'odmowa', tone: 'ok' }],
      note: 'Szyfrowanie działało cały czas.' }] },
    { plik: 'akcja', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co uruchomi się jutro?',
      alt: 'Akcja z zewnątrz.',
      rows: [{ name: '@main', desc: 'to, co autor wgra jutro', tag: 'nie wiadomo', tone: 'no' }, { name: '@v4', desc: 'tag można przesunąć', tag: 'raczej to samo', tone: 'host' }, { name: '@a1b2c3… (SHA)', desc: 'jeden commit na zawsze', tag: 'to samo', tone: 'ok' }],
      note: 'Sekret daj tylko krokowi, który go potrzebuje.' }] },
    { plik: 'push', pytania: [55, 56, 57, 79], svg: ['przeplyw', {
      title: 'Gdzie zatrzymać sekret?',
      alt: 'Im wcześniej, tym taniej.',
      steps: [{ code: 'laptop', lines: ['token', 'w pliku'], tone: 'net' }, { code: 'push protection', lines: ['odmowa,', 'popraw'], tone: 'ok' }, { code: 'GitHub', lines: ['publicznie', 'widoczny'], tone: 'no' }, { code: 'boty', lines: ['kilka', 'minut'], tone: 'no' }],
      note: 'Po trzecim kroku zostaje wymiana sekretu.' }] },
    { plik: 'czas', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Pięć minut pracy',
      alt: 'Ile czasu ma złodziej?',
      rows: [{ name: 'sesja 12 godzin', desc: 'zostaje 11 h 55 min', tag: 'dużo', tone: 'no' }, { name: 'sesja 1 godzina', desc: 'zostaje 55 min', tag: 'mniej', tone: 'host' }, { name: 'sesja 15 minut', desc: 'zostaje 10 min', tag: 'najmniej', tone: 'ok' }],
      note: 'Ustaw też górną granicę roli.' }] },
    { plik: 'oidc', pytania: [62, 63, 64, 65, 66], svg: ['przeplyw', {
      title: 'Pipeline bez klucza',
      alt: 'Skąd bierze się dostęp?',
      steps: [{ code: 'GitHub', lines: ['podpisuje', 'token'], tone: 'net' }, { code: 'iss, aud, sub', lines: ['kto, dla kogo,', 'czyj'], tone: 'host' }, { code: 'STS', lines: ['sprawdza', 'warunki roli'], tone: 'ok' }, { code: 'poświadczenia', lines: ['na', 'godzinę'], tone: 'ok' }],
      note: 'Potrzebne jest id-token: write.' }] },
    { plik: 'prefiksy', pytania: [74, 75], svg: ['warstwy', {
      title: 'Skąd ten klucz?',
      alt: 'Pierwsze znaki.',
      rows: [{ name: 'AKIA', desc: 'AWS', tag: 'na stałe', tone: 'no' }, { name: 'ASIA', desc: 'AWS, z STS', tag: 'na chwilę', tone: 'ok' }, { name: 'ghp_', desc: 'GitHub', tag: 'osobisty', tone: 'host' }, { name: 'glpat-', desc: 'GitLab', tag: 'osobisty', tone: 'host' }, { name: 'xoxb-, xoxp-', desc: 'Slack', tag: 'bot, użytkownik', tone: 'net' }],
      note: 'Skaner zna te początki na pamięć.' }] },
  ],
  '10': [
    { plik: 'historia', pytania: [1, 2, 3, 74], svg: ['przeplyw', {
      title: 'Hasło sprzed trzech lat',
      alt: 'Co je unieważnia?',
      steps: [{ code: 'usuń plik', lines: ['kopie', 'zostają'], tone: 'no' }, { code: 'wyczyść git', lines: ['kopie', 'zostają'], tone: 'no' }, { code: '.gitignore', lines: ['nic nie', 'zmienia'], tone: 'no' }, { code: 'nowe hasło', lines: ['stare', 'nie działa'], tone: 'ok' }],
      note: 'Tylko ostatni krok zamyka drzwi.' }] },
    { plik: 'rotacja', pytania: [4, 5, 6, 7, 8, 9, 69, 78], svg: ['warstwy', {
      title: 'Aplikacja zapamiętała hasło',
      alt: 'Wyniki labu.',
      rows: [{ name: '1 konto, 1. rotacja', desc: 'stare hasło zniknęło', tag: 'błąd', tone: 'no' }, { name: '2 konta, 1. rotacja', desc: 'stare jeszcze działa', tag: 'OK, pozornie', tone: 'host' }, { name: '2 konta, 2. rotacja', desc: 'teraz zniknęło', tag: 'błąd', tone: 'no' }, { name: 'pobiera po błędzie', desc: 'zawsze ma aktualne', tag: 'OK', tone: 'ok' }],
      note: 'Testuj dwie rotacje pod rząd.' }] },
    { plik: 'pula', pytania: [10, 11, 12, 71], svg: ['przeplyw', {
      title: 'Konto znikło, pula nie wie',
      alt: 'Dzierżawa: 8 godzin.',
      steps: [{ code: '0:00', lines: ['konto v-1', 'i pula'], tone: 'ok' }, { code: '8:00', lines: ['v-1', 'usunięte'], tone: 'no' }, { code: '8:01', lines: ['pula: login', 'v-1'], tone: 'no' }, { code: 'dobrze', lines: ['przed 8:00', 'nowe dane'], tone: 'ok' }],
      note: 'Krótkie połączenia to za mało: potrzebne nowe hasło.' }] },
    { plik: 'sejf', pytania: [13, 14, 15, 72], svg: ['warstwy', {
      title: 'Klucz do sejfu na biurku',
      alt: 'Czym aplikacja przedstawia się w Vault?',
      rows: [{ name: 'token w manifeście', desc: 'kopiuje go każdy z repozytorium', tag: 'na lata', tone: 'no' }, { name: 'tożsamość poda', desc: 'potwierdza ją Kubernetes', tag: 'na chwilę', tone: 'ok' }],
      note: 'W pliku zostaje tylko vault://.' }] },
    { plik: 'polityka', pytania: [16, 17, 18, 80], svg: ['warstwy', {
      title: 'Kto czyta hasło do płatności?',
      alt: 'Polityka Vault dla raportów.',
      rows: [{ name: 'secret/*', desc: 'raporty, płatności, kadry', tag: 'wszystko', tone: 'no' }, { name: 'secret/data/raporty/*', desc: 'raporty', tag: 'swoje', tone: 'ok' }],
      note: 'Sprawdź też, czy cudza ścieżka daje odmowę.' }] },
    { plik: 'jit', pytania: [19, 20, 21, 61], svg: ['warstwy', {
      title: 'Raz w miesiącu',
      alt: 'Ile godzin rola jest dostępna?',
      rows: [{ name: 'stała rola', desc: 'cały miesiąc', tag: '720 godzin', tone: 'no' }, { name: 'na czas zadania', desc: 'jedno zadanie', tag: '2 godziny', tone: 'ok' }],
      note: 'Resztę czasu wykorzysta najwyżej złodziej.' }] },
    { plik: 'wygasla', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Odmowa zgodna z planem',
      alt: 'Adam z labu.',
      steps: [{ code: 't=100', lines: ['aktywna:', 'działa'], tone: 'ok' }, { code: 't=180', lines: ['koniec', 'aktywacji'], tone: 'net' }, { code: 't=200', lines: ['po czasie:', 'odmowa'], tone: 'no' }, { code: 'wniosek', lines: ['nowy powód,', 'nowy czas'], tone: 'ok' }],
      note: 'Limit działa, więc nic nie jest zepsute.' }] },
    { plik: 'koperta', pytania: [25, 26, 27, 62], svg: ['przeplyw', {
      title: 'Zalakowana koperta',
      alt: 'Konto break-glass.',
      steps: [{ code: 'sobota, noc', lines: ['ktoś się', 'loguje'], tone: 'no' }, { code: 'alarm', lines: ['od razu', 'dzwoni'], tone: 'host' }, { code: 'zgłoszenie?', lines: ['nie ma:', 'incydent'], tone: 'no' }, { code: 'potem', lines: ['nowe hasło,', 'nowa koperta'], tone: 'ok' }],
      note: 'Każde użycie trzeba wyjaśnić.' }] },
    { plik: 'bastion', pytania: [28, 29, 30, 63], svg: ['warstwy', {
      title: 'Kto puka do środka?',
      alt: 'Trzy drogi do serwera.',
      rows: [{ name: 'port 22 i hasło', desc: 'cały Internet zgaduje', tag: 'zły pomysł', tone: 'no' }, { name: 'bastion', desc: 'konto firmowe, MFA, zapis', tag: 'port otwarty', tone: 'host' }, { name: 'Session Manager', desc: 'agent sam dzwoni na zewnątrz', tag: 'bez portu', tone: 'ok' }],
      note: 'Agent i uprawnienia IAM są potrzebne.' }] },
    { plik: 'klucz', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto usunął plik?',
      alt: 'Sześć osób, serwer produkcyjny.',
      rows: [{ name: 'wspólny klucz', desc: 'log: zalogował się „admin”', tag: 'nie wiadomo', tone: 'no' }, { name: 'własny certyfikat', desc: 'log: zalogowała się ola', tag: 'wiadomo', tone: 'ok' }],
      note: 'Certyfikat na kilka godzin wygasa sam.' }] },
    { plik: 'wycieki', pytania: [34, 35, 36, 55, 56, 57], svg: ['warstwy', {
      title: 'Gdzie jeszcze leży hasło?',
      alt: 'Szukaj wartości, a nie słowa password.',
      rows: [{ name: 'logi startowe', desc: 'ktoś wypisał konfigurację', tag: 'czytają wszyscy', tone: 'no' }, { name: '.bash_history', desc: 'psql z hasłem w poleceniu', tag: 'zostaje', tone: 'no' }, { name: 'ps', desc: 'argumenty procesu', tag: 'przez chwilę', tone: 'no' }, { name: '.pgpass, menedżer', desc: 'czyta tylko właściciel', tag: 'dobrze', tone: 'ok' }],
      note: 'Znalezione hasło trzeba zmienić.' }] },
    { plik: 'actuator', pytania: [37, 38, 39, 79], svg: ['warstwy', {
      title: '/actuator/env',
      alt: 'show-values decyduje.',
      rows: [{ name: 'ALWAYS', desc: 'DB_PASSWORD = Atlas2023!prod', tag: 'wyciek', tone: 'no' }, { name: 'NEVER (domyślnie)', desc: 'DB_PASSWORD = ******', tag: 'maska', tone: 'ok' }, { name: '/health', desc: 'żyje czy nie', tag: 'bez haseł', tone: 'net' }],
      note: 'Zamknij endpoint i zostaw maskę.' }] },
    { plik: 'warstwa', pytania: [40, 41, 42, 75], svg: ['przeplyw', {
      title: 'Zaklejona kartka',
      alt: 'Dockerfile, warstwa po warstwie.',
      steps: [{ code: 'COPY', lines: ['plik z', 'hasłem'], tone: 'no' }, { code: 'RUN rm', lines: ['znika', 'z widoku'], tone: 'host' }, { code: 'docker pull', lines: ['obie warstwy', 'jadą dalej'], tone: 'no' }, { code: 'mount=secret', lines: ['tylko na czas', 'RUN'], tone: 'ok' }],
      note: 'Usunięcie to tylko nowa warstwa.' }] },
    { plik: 'wylaczona', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Alarm przeszkadzał',
      alt: 'Rotacja wyłączona od roku.',
      steps: [{ code: 'nie udała się', lines: ['aplikacja', 'nie odświeża'], tone: 'no' }, { code: 'wyłączona', lines: ['problem', 'ukryty'], tone: 'no' }, { code: 'naprawa', lines: ['pobierz hasło', 'po błędzie'], tone: 'ok' }, { code: 'co miesiąc', lines: ['sama,', 'z alarmem'], tone: 'ok' }],
      note: 'To, co robisz często, przestaje straszyć.' }] },
    { plik: 'ci', pytania: [46, 47, 48, 73], svg: ['warstwy', {
      title: 'Co omija --no-verify?',
      alt: 'Dwa miejsca kontroli.',
      rows: [{ name: 'hook na laptopie', desc: 'git commit --no-verify', tag: 'ominięty', tone: 'no' }, { name: 'skan w CI', desc: 'flaga nic tu nie znaczy', tag: 'blokuje', tone: 'ok' }],
      note: 'Hook to wygoda, CI to kontrola.' }] },
    { plik: 'wyjatek', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Jeden fałszywy alarm',
      alt: 'Ile przestaliśmy widzieć?',
      rows: [{ name: 'reguła wyłączona', desc: 'prawdziwe klucze też przejdą', tag: 'wszystko', tone: 'no' }, { name: 'jeden wpis', desc: 'z powodem, w .gitleaksignore', tag: 'jeden wpis', tone: 'ok' }],
      note: 'Po włączeniu reguły przeskanuj wszystko od nowa.' }] },
    { plik: 'zapis', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co robił w środku?',
      alt: 'Sesja administratora.',
      rows: [{ name: 'bez zapisu', desc: 'zalogował się o 2:14', tag: 'i tyle', tone: 'no' }, { name: 'zapis na serwerze', desc: 'można skasować', tag: 'niepewne', tone: 'host' }, { name: 'zapis w S3', desc: 'administrator go nie zmieni', tag: 'dowód', tone: 'ok' }],
      note: 'Session Manager: zapis trzeba włączyć.' }] },
    { plik: 'kopie', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Ile miejsc do zmiany?',
      alt: 'Klucz partnera.',
      rows: [{ name: 'kopie', desc: '5 repozytoriów i 2 systemy CI', tag: 'tydzień', tone: 'no' }, { name: 'jedno źródło', desc: 'wszyscy pobierają z menedżera', tag: 'minuty', tone: 'ok' }],
      note: 'Przy wycieku ten tydzień ma napastnik.' }] },
    { plik: 'kroki', pytania: [67, 68], svg: ['przeplyw', {
      title: 'Cztery kroki rotacji',
      alt: 'Aplikacja widzi tylko CURRENT.',
      steps: [{ code: 'create', lines: ['nowe hasło:', 'PENDING'], tone: 'net' }, { code: 'set', lines: ['ustaw', 'w bazie'], tone: 'net' }, { code: 'test', lines: ['czy da się', 'zalogować?'], tone: 'host' }, { code: 'finish', lines: ['PENDING staje', 'się CURRENT'], tone: 'ok' }],
      note: 'Test jest przed przełączeniem.' }] },
    { plik: 'dynamiczny', pytania: [64, 66, 70], svg: ['przeplyw', {
      title: 'Sekret na wynajem',
      alt: 'Vault i baza.',
      steps: [{ code: 'prośba', lines: ['aplikacja', 'nr 2'], tone: 'net' }, { code: 'v-app-2', lines: ['nowe konto', 'w bazie'], tone: 'ok' }, { code: 'odnowienie', lines: ['przed', 'terminem'], tone: 'ok' }, { code: 'po terminie', lines: ['konto', 'znika'], tone: 'no' }],
      note: 'W logach bazy widać, która aplikacja.' }] },
    { plik: 'odnowienia', pytania: [76, 81, 82, 83, 84, 85, 86, 87, 88, 95, 96], svg: ['warstwy', {
      title: 'Od kiedy liczyć?',
      alt: 'Odnowienie liczy się od teraz.',
      rows: [{ name: 'bez odnowień', desc: '0 + 60', tag: '60', tone: 'net' }, { name: 'odnowienie w 50', desc: '50 + 60', tag: '110, nie 120', tone: 'ok' }, { name: 'odnowienie w 65', desc: 'po terminie, nic nie robi', tag: '60', tone: 'no' }, { name: 'w 100, o 30', desc: '100 + 30 (było 120)', tag: '130', tone: 'ok' }],
      note: 'Spóźnione odnowienie nie wskrzesza.' }] },
    { plik: 'granica', pytania: [65, 77, 89, 90, 91, 92, 93, 94, 97, 98, 99, 100], svg: ['warstwy', {
      title: 'Bierz mniejszą liczbę',
      alt: 'Odnowienie kontra max_ttl.',
      rows: [{ name: '55 + 60 = 115', desc: '0 + 90 = 90', tag: '90', tone: 'no' }, { name: '180 + 60 = 240', desc: '0 + 240 = 240', tag: '240', tone: 'net' }, { name: '225 + 60 = 285', desc: '0 + 240 = 240', tag: '240', tone: 'no' }, { name: '20 + 15 = 35', desc: '10 + 30 = 40', tag: '35', tone: 'ok' }, { name: '345 + 30 = 375', desc: '300 + 60 = 360', tag: '360', tone: 'no' }],
      note: 'Granica liczy się od utworzenia, nie od zera.' }] },
  ],
  '11': [
    { plik: 'osierocone', pytania: [1, 2, 3, 64, 87, 88], svg: ['przeplyw', {
      title: 'Darek odszedł, konto zostało',
      alt: 'Dziś jest 26 listopada.',
      steps: [{ code: '30 września', lines: ['ostatni dzień', 'pracy'], tone: 'net' }, { code: '57 dni', lines: ['konto', 'działa'], tone: 'no' }, { code: 'logowania?', lines: ['sprawdź', 'ten czas'], tone: 'host' }, { code: 'wyłącz', lines: ['konto', 'i sesje'], tone: 'ok' }],
      note: 'Tu nie ma o co pytać przełożonego.' }] },
    { plik: 'kontraktor', pytania: [4, 5, 6, 97, 98], svg: ['warstwy', {
      title: 'Kto zna Jana?',
      alt: 'Konto jan.kontraktor, grupa dev.',
      rows: [{ name: 'kadry', desc: 'nie ma takiej osoby', tag: 'nie znają', tone: 'no' }, { name: 'czat', desc: '„załóż mu konto”', tag: 'nikt nie pamięta', tone: 'no' }, { name: 'po poprawce', desc: 'opiekun i data końca', tag: 'wygaśnie samo', tone: 'ok' }],
      note: 'Najpierw wyłącz, potem szukaj opiekuna.' }] },
    { plik: 'mover', pytania: [7, 8, 9, 63, 83, 84], svg: ['przeplyw', {
      title: 'Nowe klucze i stare klucze',
      alt: 'Bartek zmienił dział.',
      steps: [{ code: 'Finanse', lines: ['payments-', 'submit'], tone: 'net' }, { code: 'przeniesienie', lines: ['+ lms-', 'mentors'], tone: 'host' }, { code: 'dziś', lines: ['ma', 'jedno i drugie'], tone: 'no' }, { code: 'po przeglądzie', lines: ['tylko', 'Edukacja'], tone: 'ok' }],
      note: 'O nadmiar nikt się nie upomni.' }] },
    { plik: 'platnosc', pytania: [10, 11, 12, 67, 68, 85, 86], svg: ['przeplyw', {
      title: 'Jedna osoba, dwa podpisy',
      alt: 'Celina.',
      steps: [{ code: 'zgłasza', lines: ['przelew', '20 000 zł'], tone: 'net' }, { code: 'zatwierdza', lines: ['też', 'Celina'], tone: 'no' }, { code: 'pieniądze', lines: ['wyszły,', 'nikt nie widział'], tone: 'no' }, { code: 'po poprawce', lines: ['zatwierdza', 'ktoś inny'], tone: 'ok' }],
      note: 'Sprawdź też dawne płatności.' }] },
    { plik: 'zmiany', pytania: [13, 14, 15, 89, 90], svg: ['warstwy', {
      title: 'Kto zatwierdził zmianę Ewy?',
      alt: 'prod-deploy i change-approve.',
      rows: [{ name: 'dziś', desc: 'autorka: Ewa, zgoda: Ewa', tag: 'jedna osoba', tone: 'no' }, { name: 'po poprawce', desc: 'autorka: Ewa, zgoda: Filip', tag: 'dwie osoby', tone: 'ok' }],
      note: 'Narzędzie ma nie pozwalać na własną zgodę.' }] },
    { plik: 'wyjatki', pytania: [16, 17, 18, 69, 93, 94], svg: ['warstwy', {
      title: 'Wyjątek czy na zawsze?',
      alt: 'Gosia zastępuje kierownika.',
      rows: [{ name: 'bez daty', desc: '„tymczasowo”', tag: 'na zawsze', tone: 'no' }, { name: 'Gosia', desc: 'zastępstwo, do 2026-12-31', tag: 'wygaśnie', tone: 'ok' }, { name: 'i jeszcze', desc: 'ktoś przegląda jej płatności', tag: 'kontrola', tone: 'ok' }],
      note: 'Bez daty nikt nie wróci do sprawy.' }] },
    { plik: 'bezpanskie', pytania: [19, 20, 21, 76, 99, 100], svg: ['warstwy', {
      title: 'Raporty bez opiekuna',
      alt: 'svc-reports działa codziennie.',
      rows: [{ name: 'Iza', desc: 'odeszła 20 listopada', tag: 'brak', tone: 'no' }, { name: 'zespół raportów', desc: 'zespół nie odchodzi z pracy', tag: 'odpowiada', tone: 'ok' }, { name: 'nikt nie chce', desc: 'widocznie zbędne', tag: 'wyłącz', tone: 'net' }],
      note: 'Najpierw sprawdź, co od niego zależy.' }] },
    { plik: 'uspione', pytania: [22, 23, 24, 25, 26, 27, 79, 91, 92, 95, 96], svg: ['warstwy', {
      title: 'Dawno się nie logowali',
      alt: 'Granica: ponad 90 dni.',
      rows: [{ name: 'Filip, 148 dni', desc: 'pracuje, ale czemu cisza?', tag: 'zapytaj', tone: 'host' }, { name: 'Henryk, 164 dni', desc: 'urlop, kadry wiedzą', tag: 'zawieś', tone: 'net' }, { name: 'admin, 200 dni', desc: 'duże prawa, nikt nie patrzy', tag: 'wyłącz lub JIT', tone: 'no' }],
      note: 'Skrypt liczy dni, a ocenia człowiek.' }] },
    { plik: 'formalnosc', pytania: [28, 29, 30], svg: ['warstwy', {
      title: '412 decyzji w 3 minuty',
      alt: 'Ile czasu na jedną?',
      rows: [{ name: '412 naraz', desc: '0,4 sekundy', tag: 'klik, klik', tone: 'no' }, { name: '20 z kontekstem', desc: 'kiedy użyte, od kiedy ma', tag: 'da się ocenić', tone: 'ok' }],
      note: 'Zero odebrań to też sygnał.' }] },
    { plik: 'cisza', pytania: [31, 32, 33, 74], svg: ['warstwy', {
      title: 'Nikt nie odpowiedział',
      alt: 'Co zrobi system po terminie?',
      rows: [{ name: 'bez zmian', desc: 'dostęp zostaje', tag: '30% pozycji', tone: 'no' }, { name: 'odbierz', desc: 'po ostrzeżeniu', tag: 'kto chce, powie', tone: 'ok' }],
      note: 'To jedno pole w ustawieniach kampanii.' }] },
    { plik: 'wykonanie', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Od decyzji do skutku',
      alt: 'Gdzie to utknęło?',
      steps: [{ code: 'decyzja', lines: ['odbierz', 'grupę'], tone: 'ok' }, { code: 'zgłoszenie', lines: ['czeka', 'w kolejce'], tone: 'host' }, { code: 'system', lines: ['grupa', 'nadal jest'], tone: 'no' }, { code: 'sprawdzenie', lines: ['miesiąc', 'później'], tone: 'net' }],
      note: 'Gotowe jest dopiero po sprawdzeniu.' }] },
    { plik: 'lokalne', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Drugie drzwi w aplikacji',
      alt: 'Pracownik odszedł.',
      rows: [{ name: 'konto firmowe', desc: 'wyłączone tego dnia', tag: 'zamknięte', tone: 'ok' }, { name: 'konto w aplikacji', desc: 'własne hasło, nikt nie wie', tag: 'otwarte', tone: 'no' }, { name: 'po poprawce', desc: 'logowanie tylko przez SSO', tag: 'jedne drzwi', tone: 'ok' }],
      note: 'Lista z aplikacji minus lista z IdP.' }] },
    { plik: 'scim', pytania: [40, 41, 42, 65, 66], svg: ['przeplyw', {
      title: 'active: false i co dalej?',
      alt: 'Aplikacja bez obsługi sesji.',
      steps: [{ code: 'SCIM', lines: ['PATCH', 'active: false'], tone: 'ok' }, { code: 'baza', lines: ['pole', 'zmienione'], tone: 'net' }, { code: 'stara karta', lines: ['nadal', 'działa'], tone: 'no' }, { code: 'po poprawce', lines: ['koniec sesji', 'i tokenów'], tone: 'ok' }],
      note: 'Testuj z otwartą sesją.' }] },
    { plik: 'joiner', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Konto czeka na właściciela',
      alt: 'Kiedy je włączyć?',
      steps: [{ code: '1 czerwca', lines: ['konto', 'włączone'], tone: 'no' }, { code: 'dwa tygodnie', lines: ['nikt', 'nie patrzy'], tone: 'no' }, { code: '15 czerwca', lines: ['pierwszy', 'dzień'], tone: 'net' }, { code: 'dobrze', lines: ['włącz', '15 czerwca'], tone: 'ok' }],
      note: 'Przygotować można wcześniej, ale wyłączone.' }] },
    { plik: 'bezposrednio', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Raport prawdziwy, ale nie o tym',
      alt: 'Skąd bierze się rola admina?',
      rows: [{ name: 'z grupy', desc: 'przegląd to widzi', tag: 'sprawdzone', tone: 'ok' }, { name: 'wpisana w aplikacji', desc: '40 osób', tag: 'niewidoczne', tone: 'no' }],
      note: 'Zapytaj samą aplikację.' }] },
    { plik: 'wspolne', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto wysłał tę wiadomość?',
      alt: 'support@',
      rows: [{ name: 'jedno hasło', desc: 'sześć osób', tag: 'nie wiadomo', tone: 'no' }, { name: 'własne konta', desc: 'każdy ma dostęp do skrzynki', tag: 'wysłał Jan', tone: 'ok' }],
      note: 'Odejście jednej osoby nie rusza reszty.' }] },
    { plik: 'czas', pytania: [52, 53, 54, 55, 56, 57, 75], svg: ['przeplyw', {
      title: 'Gdzie ucieka dziewięć dni?',
      alt: 'Od odejścia do wyłączenia. Przykład.',
      steps: [{ code: 'odejście', lines: ['dzień', '0'], tone: 'net' }, { code: 'kadry', lines: ['wpis', 'po 6 dniach'], tone: 'no' }, { code: 'synchro', lines: ['po', '1 dniu'], tone: 'host' }, { code: 'admin', lines: ['ręcznie,', 'po 2 dniach'], tone: 'host' }],
      note: 'Popraw najpierw najdłuższy krok.' }] },
    { plik: 'dowody', pytania: [58, 59, 60, 80], svg: ['warstwy', {
      title: 'Co pokażesz audytorowi?',
      alt: 'Przegląd z zeszłego kwartału.',
      rows: [{ name: 'e-mail', desc: '„przejrzane”', tag: 'nic nie mówi', tone: 'no' }, { name: 'zapis kampanii', desc: 'co, kto, kiedy, decyzja, wykonanie', tag: 'da się odtworzyć', tone: 'ok' }],
      note: 'Dowód ma powstać przy okazji.' }] },
    { plik: 'jml', pytania: [61, 62, 70], svg: ['przeplyw', {
      title: 'Przychodzi, zmienia, odchodzi',
      alt: 'Zaczyna się w kadrach.',
      steps: [{ code: 'kadry', lines: ['kto', 'pracuje'], tone: 'net' }, { code: 'joiner', lines: ['konto', 'i grupy działu'], tone: 'ok' }, { code: 'mover', lines: ['+ nowe', '− stare'], tone: 'host' }, { code: 'leaver', lines: ['koniec konta', 'i sesji'], tone: 'no' }],
      note: 'Środkowy krok bywa zapominany.' }] },
    { plik: 'wynik', pytania: [71, 72, 73, 81, 82], svg: ['warstwy', {
      title: 'Dziesięć kont z labu',
      alt: 'Ile wymaga ruchu?',
      rows: [{ name: 'osierocone', desc: 'darek, jan.kontraktor', tag: '2', tone: 'no' }, { name: 'SoD bez wyjątku', desc: 'celina, ewa', tag: '2', tone: 'no' }, { name: 'uśpione', desc: 'filip, henryk', tag: '2', tone: 'host' }, { name: 'inne', desc: 'bartek, gosia, svc-reports', tag: '3', tone: 'net' }, { name: 'bez zmian', desc: 'ala', tag: '1', tone: 'ok' }],
      note: 'Razem dziesięć.' }] },
  ],
  '12': [
    { plik: 'telefon', pytania: [1, 2, 3, 61, 82, 83, 84], svg: ['przeplyw', {
      title: 'Trzy minuty',
      alt: 'Pierwsze zdarzenia.',
      steps: [{ code: '08:02', lines: ['logowanie,', '192.0.2.77'], tone: 'no' }, { code: '08:05', lines: ['+31 telefon,', '192.0.2.77'], tone: 'no' }, { code: 'reset', lines: ['nowe', 'hasło'], tone: 'ok' }, { code: 'powrót', lines: ['MFA na jego', 'telefon'], tone: 'no' }],
      note: 'Ten sam adres: to ta sama osoba.' }] },
    { plik: 'eksport', pytania: [4, 5, 6, 89, 90], svg: ['warstwy', {
      title: 'Wszystko, co wolno',
      alt: 'GET /api/reports/export?all=true',
      rows: [{ name: 'dziś', desc: '48 MB, 200 OK', tag: 'nikt nie widzi', tone: 'no' }, { name: 'po poprawce', desc: 'potwierdź MFA i podaj powód', tag: 'widać', tone: 'ok' }],
      note: 'Nic się nie zepsuło, dlatego było cicho.' }] },
    { plik: 'odmowy', pytania: [7, 8, 9, 91, 92], svg: ['warstwy', {
      title: 'Dwanaście razy nie wolno',
      alt: 'POST /api/admin/** w ciągu minuty.',
      rows: [{ name: '1 odmowa', desc: 'zły link, pomyłka', tag: 'spokój', tone: 'ok' }, { name: '12 odmów', desc: 'ktoś sprawdza po kolei', tag: 'alarm', tone: 'no' }],
      note: 'Nie udało się, ale ktoś jest w środku.' }] },
    { plik: 'sejf', pytania: [10, 11, 12, 49, 50, 51, 79, 93, 94], svg: ['przeplyw', {
      title: 'Z raportów do sejfu',
      alt: 'Rola atlas-support.',
      steps: [{ code: 'user05', lines: ['dział', 'raportów'], tone: 'net' }, { code: 'rola', lines: ['40 osób,', 'bez pytania'], tone: 'no' }, { code: 'sekret', lines: ['hasło do', 'bazy'], tone: 'no' }, { code: 'z JIT', lines: ['wniosek', 'i zgoda'], tone: 'ok' }],
      note: 'Bez roli nie ma sekretu.' }] },
    { plik: 'drogi', pytania: [13, 14, 15, 19, 20, 21, 67, 95, 96], svg: ['warstwy', {
      title: 'Co działa po resecie hasła?',
      alt: 'Sześć dróg napastnika.',
      rows: [{ name: 'hasło', desc: 'zmienione', tag: 'zamknięte', tone: 'ok' }, { name: 'sesja i token', desc: 'IdP', tag: 'otwarte', tone: 'no' }, { name: 'telefon +31', desc: 'IdP', tag: 'otwarte', tone: 'no' }, { name: 'zgoda OAuth', desc: 'czyta pocztę', tag: 'otwarte', tone: 'no' }, { name: 'klucz ci-legacy', desc: 'AWS, nie zna IdP', tag: 'otwarte', tone: 'no' }, { name: 'hasło do bazy', desc: 'zna je na pamięć', tag: 'otwarte', tone: 'no' }],
      note: 'Każdą trzeba zamknąć osobno.' }] },
    { plik: 'sesja', pytania: [16, 17, 18, 69, 74, 97, 98], svg: ['warstwy', {
      title: 'Jedna sesja, dwa kraje',
      alt: 's-77',
      rows: [{ name: '08:02', desc: '192.0.2.77', tag: 'pierwszy', tone: 'net' }, { name: '09:10', desc: '203.0.113.50, inny kraj', tag: 'drugi', tone: 'no' }],
      note: 'Do 68. minuty nie było czego porównać.' }] },
    { plik: 'logi', pytania: [22, 23, 24, 65], svg: ['przeplyw', {
      title: 'Logi znikają same',
      alt: 'Aplikacja trzyma je 3 dni.',
      steps: [{ code: 'dzień 0', lines: ['włamanie,', 'log jest'], tone: 'host' }, { code: 'dzień 3', lines: ['log', 'nadpisany'], tone: 'no' }, { code: 'dzień 7', lines: ['analiza', 'bez logów'], tone: 'no' }, { code: 'dobrze', lines: ['kopia', 'w dniu 0'], tone: 'ok' }],
      note: 'Najkrótsza retencja wyznacza Twój czas.' }] },
    { plik: 'zegary', pytania: [25, 26, 27, 70], svg: ['warstwy', {
      title: 'Skutek przed przyczyną?',
      alt: 'Ta sama chwila w dwóch logach.',
      rows: [{ name: 'IdP', desc: '08:02 UTC', tag: 'logowanie', tone: 'net' }, { name: 'aplikacja', desc: '09:15 czasu lokalnego', tag: 'raport', tone: 'host' }, { name: 'po poprawce', desc: '08:15 UTC', tag: '13 minut później', tone: 'ok' }],
      note: 'Równa godzina różnicy to strefa czasowa.' }] },
    { plik: 'numer', pytania: [28, 29, 30, 71], svg: ['warstwy', {
      title: 'Która sesja pobrała raport?',
      alt: 'Właściciel i napastnik mają ten sam login.',
      rows: [{ name: 'user05, eksport', desc: 'bez sesji', tag: 'nie wiadomo', tone: 'no' }, { name: 'user05, s-77, eksport', desc: 'ta z 192.0.2.77', tag: 'napastnik', tone: 'ok' }],
      note: 'Brakującego pola nie dopisze żadne zapytanie.' }] },
    { plik: 'poziomo', pytania: [31, 32, 33, 76], svg: ['warstwy', {
      title: 'Kto jeszcze?',
      alt: 'Logowania z 192.0.2.77.',
      rows: [{ name: 'user05', desc: 'zgłosił się sam', tag: 'sprawdzone', tone: 'ok' }, { name: 'drugie konto', desc: 'nic nie zauważyło', tag: 'pominięte', tone: 'no' }, { name: 'trzecie konto', desc: 'nic nie zauważyło', tag: 'pominięte', tone: 'no' }],
      note: 'Pytaj o adres, a nie o osobę.' }] },
    { plik: 'naraz', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kiedy zamknięto drzwi?',
      alt: 'Trzy drogi i dwa sposoby.',
      rows: [{ name: 'po kolei', desc: 'rano, po południu, jutro', tag: 'cały dzień', tone: 'no' }, { name: 'naraz', desc: 'lista gotowa, jedna godzina', tag: 'bez czasu', tone: 'ok' }],
      note: 'Pierwsza zmiana go ostrzega.' }] },
    { plik: 'poczta', pytania: [37, 38, 39, 73], svg: ['przeplyw', {
      title: 'Kto czyta tę skrzynkę?',
      alt: 'Nowe hasło e-mailem.',
      steps: [{ code: 'zespół', lines: ['wysyła', 'hasło'], tone: 'net' }, { code: 'skrzynka', lines: ['czyta ją', 'aplikacja'], tone: 'no' }, { code: 'napastnik', lines: ['ma nowe', 'hasło'], tone: 'no' }, { code: 'dobrze', lines: ['telefon,', 'numer z kadr'], tone: 'ok' }],
      note: 'Najpierw sprawdź zgody, potem pisz.' }] },
    { plik: 'kontekst', pytania: [40, 41, 42, 68], svg: ['warstwy', {
      title: '300 alarmów tygodniowo',
      alt: 'Reguła na nowe MFA.',
      rows: [{ name: 'każda zmiana', desc: '300 alarmów', tag: 'nikt nie czyta', tone: 'no' }, { name: 'bez biura i zgłoszeń', desc: 'zostaje to, czego nie znamy', tag: 'da się czytać', tone: 'ok' }],
      note: 'Test: atak wykryty, zwykły ruch cichy.' }] },
    { plik: 'raport', pytania: [43, 44, 45, 77], svg: ['warstwy', {
      title: 'Co zapisać w raporcie?',
      alt: 'Które zdanie coś zmieni?',
      rows: [{ name: '„należy uważać”', desc: 'ani osoby, ani daty', tag: 'nic', tone: 'no' }, { name: '„pracownik kliknął”', desc: 'następny nie zadzwoni', tag: 'gorzej', tone: 'no' }, { name: '„passkey do 31 marca”', desc: 'kto, co, kiedy', tag: 'zmiana', tone: 'ok' }],
      note: 'Ktoś zawsze kliknie.' }] },
    { plik: 'rodo', pytania: [46, 47, 48, 72], svg: ['przeplyw', {
      title: '72 godziny',
      alt: 'RODO.',
      steps: [{ code: 'stwierdzenie', lines: ['zegar', 'rusza'], tone: 'net' }, { code: 'ocena', lines: ['co grozi', 'tym osobom?'], tone: 'host' }, { code: 'decyzja', lines: ['razem', 'z inspektorem'], tone: 'ok' }, { code: 'do 72 godzin', lines: ['zgłoś albo', 'zapisz powód'], tone: 'ok' }],
      note: 'Weekend też się liczy.' }] },
    { plik: 'zgoda', pytania: [52, 53, 54, 85, 86], svg: ['warstwy', {
      title: 'Mail.Read jednym kliknięciem',
      alt: 'Atlas Report Sync.',
      rows: [{ name: 'czy wolno?', desc: 'tak, każdemu', tag: 'brak zakazu', tone: 'no' }, { name: 'czy ktoś wie?', desc: 'nie', tag: 'brak alarmu', tone: 'no' }, { name: 'po poprawce', desc: 'zgadza się administrator', tag: 'i jest ślad', tone: 'ok' }],
      note: 'Alarm byłby w siódmej minucie.' }] },
    { plik: 'zapis', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Gdzie jest oś czasu?',
      alt: 'Za miesiąc ktoś o nią zapyta.',
      rows: [{ name: 'w głowach', desc: 'każdy pamięta co innego', tag: 'zniknie', tone: 'no' }, { name: 'na czacie', desc: 'między żartami', tag: 'trudno znaleźć', tone: 'no' }, { name: 'w systemie', desc: 'zdarzenie, decyzja, godzina', tag: 'zostanie', tone: 'ok' }],
      note: 'Pisz na bieżąco.' }] },
    { plik: 'dostep', pytania: [58, 59, 60, 78], svg: ['warstwy', {
      title: 'Kto dostaje passkey?',
      alt: 'Dostęp, a nie stanowisko.',
      rows: [{ name: 'admin', desc: 'ważne prawa, passkey', tag: 'dobrze', tone: 'ok' }, { name: 'user05', desc: 'dane uczniów, sejf, push', tag: 'luka', tone: 'no' }],
      note: 'Na podrobionej stronie passkey nie zadziała.' }] },
    { plik: 'reguly', pytania: [62, 99, 100], svg: ['warstwy', {
      title: 'Kiedy mógł zadzwonić alarm?',
      alt: 'Minuty od wejścia.',
      rows: [{ name: 'nowe MFA', desc: 'nieznany adres', tag: '+3', tone: 'ok' }, { name: 'eksport wszystkiego', desc: 'all=true', tag: '+19', tone: 'ok' }, { name: 'seria odmów', desc: '/api/admin', tag: '+28', tone: 'host' }, { name: 'CreateAccessKey', desc: 'chmura', tag: '+50', tone: 'host' }, { name: 'dwa adresy', desc: 'jedna sesja', tag: '+68', tone: 'no' }, { name: 'człowiek', desc: 'dzwoni user05', tag: '+88', tone: 'no' }],
      note: '09:30 minus 08:02 to 88 minut.' }] },
    { plik: 'fazy', pytania: [63, 64, 87, 88], svg: ['warstwy', {
      title: 'Po co to zrobił?',
      alt: 'Pytanie o cel wskazuje fazę.',
      rows: [{ name: 'telefon, zgoda, klucz', desc: 'żeby wrócić', tag: 'Persistence', tone: 'no' }, { name: 'lista raportów', desc: 'żeby się rozejrzeć', tag: 'Discovery', tone: 'net' }, { name: 'sekret', desc: 'żeby wejść dalej', tag: 'Credential Acc.', tone: 'host' }, { name: 'eksport', desc: 'żeby zabrać', tag: 'Exfiltration', tone: 'no' }],
      note: 'Trzy razy zadbał o powrót.' }] },
    { plik: 'kroki', pytania: [66, 80], svg: ['warstwy', {
      title: 'Siedem działań',
      alt: 'Połowa jest poza kontem.',
      rows: [{ name: '1', desc: 'sesje i tokeny: revokeSignInSessions', tag: 'IdP', tone: 'ok' }, { name: '2, 3', desc: 'telefon i hasło, zgoda aplikacji', tag: 'IdP', tone: 'ok' }, { name: '4, 5', desc: 'klucz ci-legacy, hasło do bazy', tag: 'chmura', tone: 'host' }, { name: '6', desc: 'inne konta z tych adresów', tag: 'wszędzie', tone: 'net' }, { name: '7', desc: '48 MB: co wyciekło?', tag: 'ludzie', tone: 'no' }],
      note: 'Przed nimi: kopia logów.' }] },
  ],
};
