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
};
