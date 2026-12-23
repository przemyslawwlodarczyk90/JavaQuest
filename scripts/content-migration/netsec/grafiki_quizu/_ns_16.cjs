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
};
