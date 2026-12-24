module.exports = {
  '01': [
    { plik: 'ale', pytania: [1, 2, 3, 61, 62, 63, 64], svg: ['warstwy', {
      title: 'Podobna średnia, inne życie',
      alt: 'SLE razy ARO to ALE.',
      rows: [{ name: 'awaria hostingu', desc: '30 000 razy 1,5 w roku', tag: '45 000', tone: 'net' }, { name: 'ransomware', desc: '540 000 razy 0,1 w roku', tag: '54 000', tone: 'no' }, { name: 'gdy się zdarzy', desc: 'awaria 30 000, ransomware 540 000', tag: '18 razy więcej', tone: 'no' }],
      note: 'Średnia nie płaci faktur.' }] },
    { plik: 'zolte', pytania: [4, 5, 6, 55, 56, 57, 89], svg: ['warstwy', {
      title: 'Co znaczy 3?',
      alt: 'Skala z opisem.',
      rows: [{ name: '2 rzadko', desc: 'raz na 5-20 lat', tag: 'ransomware', tone: 'ok' }, { name: '3 możliwe', desc: 'raz na 2-5 lat', tag: 'przejęte konto', tone: 'host' }, { name: '5 bardzo częste', desc: 'kilka razy w roku', tag: 'awaria hostingu', tone: 'no' }],
      note: 'Bez opisu każdy rozumie cyfrę inaczej.' }] },
    { plik: 'zdanie', pytania: [7, 8, 9, 79], svg: ['przeplyw', {
      title: 'Ryzyko w jednym zdaniu',
      alt: 'Zamiast słowa cyberatak.',
      steps: [{ code: 'przyczyna', lines: ['biblioteka', 'bez wsparcia'], tone: 'host' }, { code: 'zdarzenie', lines: ['obcy uruchamia', 'kod'], tone: 'no' }, { code: 'skutek', lines: ['sklep stoi,', 'dane wyciekają'], tone: 'no' }, { code: 'działanie', lines: ['aktualizuj', 'w 7 dni'], tone: 'ok' }],
      note: 'Z przyczyny widać, co zrobić.' }] },
    { plik: 'wlasciciel', pytania: [10, 11, 12, 76], svg: ['warstwy', {
      title: 'Kto decyduje?',
      alt: 'Dziesięć ryzyk i dział IT.',
      rows: [{ name: 'IT', desc: 'nie ma imienia ani budżetu', tag: 'nikt', tone: 'no' }, { name: 'Darek', desc: 'zna temat, nie ma budżetu', tag: 'doradza', tone: 'net' }, { name: 'Ewa', desc: 'ma budżet i ponosi skutek', tag: 'decyduje', tone: 'ok' }],
      note: 'Wpisz imię i datę.' }] },
    { plik: 'polisa', pytania: [13, 14, 15, 72, 95, 96], svg: ['warstwy', {
      title: 'Kiedy polisa pomaga?',
      alt: 'Limit 500 000, udział własny 30 000.',
      rows: [{ name: 'strata 30 000', desc: 'mieści się w udziale własnym', tag: 'wypłata 0', tone: 'host' }, { name: 'strata 540 000', desc: 'po udziale własnym do limitu', tag: 'do 500 000', tone: 'ok' }, { name: 'brak MFA', desc: 'warunek niespełniony', tag: 'odmowa', tone: 'no' }],
      note: 'Warunki sprawdzaj co kwartał.' }] },
    { plik: 'netto', pytania: [16, 17, 18, 19, 71], svg: ['warstwy', {
      title: 'Co się opłaca?',
      alt: 'Spadek ALE minus koszt.',
      rows: [{ name: 'passkeys', desc: '57 000 minus 6000', tag: '51 000', tone: 'ok' }, { name: 'kopia i testy', desc: '56 250 minus 14 000', tag: '42 250', tone: 'ok' }, { name: 'laptopy', desc: '13 500 minus 2000', tag: '11 500', tone: 'ok' }, { name: 'drugi hosting', desc: '47 700 minus 95 000', tag: '-47 300', tone: 'no' }],
      note: 'Umowa z klientem może zmienić decyzję.' }] },
    { plik: 'rok', pytania: [20, 21, 46, 47, 48, 68, 69, 70], svg: ['warstwy', {
      title: 'Typowy rok i zły rok',
      alt: '50 000 symulowanych lat.',
      rows: [{ name: 'połowa lat', desc: 'strata mniejsza niż', tag: '217 000', tone: 'ok' }, { name: 'średnia', desc: 'podnoszą ją drogie lata', tag: '391 000', tone: 'net' }, { name: 'raz na 20 lat', desc: 'strata większa niż', tag: '1 322 000', tone: 'no' }, { name: 'to samo z kopią', desc: 'strata większa niż', tag: '1 033 000', tone: 'host' }],
      note: 'Zapytaj, czy firma przeżyje zły rok.' }] },
    { plik: 'akceptacja', pytania: [22, 23, 24, 73, 80, 92], svg: ['warstwy', {
      title: 'Zgoda czy cisza?',
      alt: 'Ryzyko zostaje w obu przypadkach.',
      rows: [{ name: 'ktoś coś mówił', desc: 'po roku nikt nie pamięta', tag: 'zaniedbanie', tone: 'no' }, { name: 'podpis, powód i data', desc: 'wiadomo, kto i do kiedy', tag: 'akceptacja', tone: 'ok' }, { name: 'data minęła', desc: 'trzeba zdecydować znowu', tag: 'wygasła', tone: 'host' }],
      note: 'Brak decyzji nie jest akceptacją.' }] },
    { plik: 'grosze', pytania: [25, 26, 27, 84], svg: ['warstwy', {
      title: '53 918,27 zł z sufitu',
      alt: 'Częstość podano na oko.',
      rows: [{ name: '53 918,27', desc: 'udaje pewność', tag: 'źle', tone: 'no' }, { name: 'około 54 000', desc: 'uczciwe zaokrąglenie', tag: 'lepiej', tone: 'host' }, { name: '20-100 tysięcy', desc: 'przykładowy przedział i źródło', tag: 'dobrze', tone: 'ok' }],
      note: 'Wynik nie jest pewniejszy niż dane.' }] },
    { plik: 'cvss', pytania: [28, 29, 30, 75], svg: ['warstwy', {
      title: '9,8 czy 6,5?',
      alt: 'Ta liczba to jeszcze nie ryzyko.',
      rows: [{ name: '9,8 w teście', desc: 'kod nie trafia na produkcję', tag: 'może poczekać', tone: 'host' }, { name: '6,5 w publicznym API', desc: 'obok są dane klientów', tag: 'najpierw', tone: 'no' }],
      note: 'Pytaj: używany, dostępny, jakie dane?' }] },
    { plik: 'rezydualne', pytania: [31, 32, 33, 65], svg: ['przeplyw', {
      title: 'Ile zostało po passkeys?',
      alt: 'Ryzyko R2.',
      steps: [{ code: 'przed', lines: ['48 000', 'rocznie'], tone: 'no' }, { code: 'kontrola', lines: ['częstość', 'razy 0,15'], tone: 'net' }, { code: 'dowód', lines: ['czy naprawdę', 'włączone?'], tone: 'host' }, { code: 'po', lines: ['7200', 'rocznie'], tone: 'ok' }],
      note: 'Rzadko zostaje zero.' }] },
    { plik: 'mnozenie', pytania: [34, 35, 36, 78, 87, 88], svg: ['warstwy', {
      title: '50%, 40% i 30% to nie 120%',
      alt: 'Ryzyko 100 000 zł.',
      rows: [{ name: 'po pierwszej', desc: '100 000 razy 0,5', tag: '50 000', tone: 'no' }, { name: 'po drugiej', desc: '50 000 razy 0,6', tag: '30 000', tone: 'host' }, { name: 'po trzeciej', desc: '30 000 razy 0,7', tag: '21 000', tone: 'ok' }],
      note: 'Druga kontrola działa tylko na resztę.' }] },
    { plik: 'razem', pytania: [37, 38, 39, 77], svg: ['przeplyw', {
      title: 'Dwa ryzyka, jedna przyczyna',
      alt: 'Ransomware i zła kopia.',
      steps: [{ code: 'konto', lines: ['ma dostęp', 'do obu'], tone: 'host' }, { code: 'pliki', lines: ['już', 'zaszyfrowane'], tone: 'no' }, { code: 'kopie', lines: ['też', 'zniszczone'], tone: 'no' }, { code: 'powrót', lines: ['nie ma', 'z czego'], tone: 'no' }],
      note: 'Dodaj do rejestru scenariusz łączny.' }] },
    { plik: 'kri', pytania: [40, 41, 42, 67, 83], svg: ['warstwy', {
      title: 'Wskaźnik, który coś uruchamia',
      alt: 'Podatności KEV starsze niż 7 dni.',
      rows: [{ name: '0', desc: 'wszystko w terminie', tag: 'spokój', tone: 'ok' }, { name: '1', desc: 'próg', tag: 'zadanie na dziś', tone: 'host' }, { name: '5', desc: 'sytuacja się pogarsza', tag: 'do Ewy', tone: 'no' }],
      note: 'Bez progu i działania to tylko wykres. Progi przykładowe.' }] },
    { plik: 'cztery', pytania: [43, 44, 45, 74], svg: ['warstwy', {
      title: 'Skany dowodów: cztery wyjścia',
      alt: 'Co zrobić z ryzykiem?',
      rows: [{ name: 'nie zbieraj', desc: 'nie ma czego ukraść', tag: 'unikasz', tone: 'ok' }, { name: 'zaszyfruj', desc: 'trudniej ukraść', tag: 'ograniczasz', tone: 'net' }, { name: 'kup polisę', desc: 'ktoś pokryje część', tag: 'przenosisz', tone: 'host' }, { name: 'podpisz zgodę', desc: 'ryzyko zostaje', tag: 'akceptujesz', tone: 'no' }],
      note: 'Najpierw zapytaj, po co są te skany.' }] },
    { plik: 'audyt', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Czwórka zmieniła się w dwójkę',
      alt: 'Co się naprawdę zmieniło?',
      rows: [{ name: 'jutro jest audyt', desc: 'ryzyko takie samo', tag: 'bez podstaw', tone: 'no' }, { name: 'włączono passkeys', desc: 'jest dowód działania', tag: 'uzasadnione', tone: 'ok' }],
      note: 'Zmianę sprawdza druga osoba.' }] },
    { plik: 'urlop', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Kto zastąpi Celinę?',
      alt: 'Próba przed urlopem.',
      steps: [{ code: 'Celina', lines: ['zna', 'wszystko'], tone: 'host' }, { code: 'instrukcja', lines: ['spisane', 'kroki'], tone: 'net' }, { code: 'Darek', lines: ['próbuje', 'sam'], tone: 'net' }, { code: 'działa', lines: ['usługa', 'odtworzona'], tone: 'ok' }],
      note: 'Spis haseł to jeszcze nie zastępstwo.' }] },
    { plik: 'wyjatek', pytania: [58, 59, 60, 97, 98], svg: ['przeplyw', {
      title: 'Wyjątek, który się kończy',
      alt: 'Biblioteka z KEV, 21 dni.',
      steps: [{ code: '19.12', lines: ['powód', 'i podpis'], tone: 'net' }, { code: 'w trakcie', lines: ['import', 'wyłączony'], tone: 'host' }, { code: '9.01', lines: ['termin', 'mija'], tone: 'no' }, { code: 'build', lines: ['czeka na', 'decyzję'], tone: 'ok' }],
      note: 'Data przypomina, a osłona chroni.' }] },
    { plik: 'testy', pytania: [81, 82], svg: ['warstwy', {
      title: 'Czy testy migracji się opłacają?',
      alt: 'Baza za 300 000 zł.',
      rows: [{ name: 'SLE', desc: '300 000 razy 0,2', tag: '60 000', tone: 'no' }, { name: 'ALE bez testów', desc: '60 000 razy 0,25', tag: '15 000', tone: 'host' }, { name: 'ALE z testami', desc: '60 000 razy 0,05', tag: '3000', tone: 'ok' }, { name: 'zysk', desc: '15 000 minus 3000 minus 5000', tag: '7000', tone: 'ok' }],
      note: 'Nie zapomnij o koszcie samych testów.' }] },
    { plik: 'zachlanna', pytania: [85], svg: ['warstwy', {
      title: 'Co zostaje po zakupach?',
      alt: 'Budżet 20 000 zł.',
      rows: [{ name: 'R1 po kopii', desc: '54 000 razy 0,25', tag: '13 500', tone: 'net' }, { name: 'R2 po passkeys', desc: '48 000 razy 0,15', tag: '7200', tone: 'net' }, { name: 'razem', desc: 'było 102 000', tag: '20 700', tone: 'ok' }],
      note: 'Policz oba ryzyka, nie jedno.' }] },
    { plik: 'zachlanna2', pytania: [86], svg: ['warstwy', {
      title: 'Najlepszy krok, gorszy koszyk',
      alt: 'Przykład: budżet 10.',
      rows: [{ name: 'A: koszt 6, zysk 7', desc: 'bierze największy zysk', tag: 'razem 7', tone: 'host' }, { name: 'B i C: koszt po 5', desc: 'zysk po 6', tag: 'razem 12', tone: 'ok' }],
      note: 'Po kupieniu A nie starcza na B ani na C.' }] },
    { plik: 'iloczyn', pytania: [90, 99, 100], svg: ['warstwy', {
      title: 'Dwa razy 10 punktów',
      alt: 'Prawdopodobieństwo razy skutek.',
      rows: [{ name: '2 razy 5', desc: 'rzadko, ale bardzo drogo', tag: '10', tone: 'no' }, { name: '5 razy 2', desc: 'często i tanio', tag: '10', tone: 'net' }],
      note: 'Mapa wybiera tematy, a nie liczy pieniędzy.' }] },
    { plik: 'piec', pytania: [93, 94], svg: ['warstwy', {
      title: '23% rocznie przez 5 lat',
      alt: 'Szansa na zły rok.',
      rows: [{ name: 'jeden dobry rok', desc: '1 minus 0,233', tag: '77%', tone: 'ok' }, { name: 'pięć dobrych z rzędu', desc: '0,767 pięć razy przez siebie', tag: '27%', tone: 'host' }, { name: 'co najmniej jeden zły', desc: 'reszta', tag: '73%', tone: 'no' }],
      note: 'Zakładamy, że firma nic nie poprawia.' }] },
    { plik: 'laptop', pytania: [91], svg: ['warstwy', {
      title: 'Laptop zginął',
      alt: 'Średnio na rok.',
      rows: [{ name: 'bez szyfrowania', desc: 'sprzęt i dane', tag: '15 000', tone: 'no' }, { name: 'z szyfrowaniem', desc: 'głównie sprzęt', tag: '1500', tone: 'ok' }, { name: 'koszt', desc: 'szyfrowanie laptopów', tag: '2000', tone: 'net' }],
      note: 'Szyfrowanie nie zatrzyma złodzieja, ale ukryje dane.' }] },
  ],
  '02': [
    { plik: 'sciezka', pytania: [1, 2, 3, 65, 69, 70, 83, 99], svg: ['warstwy', {
      title: 'Skąd się bierze 7,5 godziny?',
      alt: 'Obiecano 4.',
      rows: [{ name: 'decyzja', desc: 'zebranie ludzi', tag: '1 h', tone: 'net' }, { name: 'sekrety', desc: 'hasła do bazy', tag: '1,5 h', tone: 'host' }, { name: 'baza', desc: 'najdłuższy krok', tag: '3 h', tone: 'no' }, { name: 'logowanie', desc: 'potrzebuje bazy', tag: '1 h', tone: 'host' }, { name: 'płatności', desc: 'potrzebują logowania', tag: '1 h', tone: 'host' }],
      note: 'Każdy krok czeka na poprzedni.' }] },
    { plik: 'plany', pytania: [4, 5, 6, 66, 67], svg: ['warstwy', {
      title: 'Ta sama awaria, cztery plany',
      alt: 'Kiedy wracają płatności?',
      rows: [{ name: 'kto głośniej prosi', desc: 'strata 31 005 zł', tag: '12,5 h', tone: 'no' }, { name: 'według BIA', desc: 'strata 18 160 zł', tag: '7,5 h', tone: 'host' }, { name: 'BIA, klucze w biurze', desc: 'strata 54 700 zł', tag: '18 h', tone: 'no' }, { name: 'replika i klucze', desc: 'strata 5980 zł', tag: '4 h', tone: 'ok' }],
      note: 'O kolejności decyduj przed awarią.' }] },
    { plik: 'sejf', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Hasła są, ale w sejfie',
      alt: 'Sobota, godzina 22.',
      steps: [{ code: 'baza', lines: ['potrzebuje', 'hasła'], tone: 'net' }, { code: 'hasło', lines: ['leży', 'w sejfie'], tone: 'host' }, { code: 'sejf', lines: ['w zamkniętym', 'biurze'], tone: 'no' }, { code: 'awaryjnie', lines: ['dwie osoby,', '30 minut'], tone: 'ok' }],
      note: 'Budynek też jest zależnością.' }] },
    { plik: 'rpo', pytania: [10, 11, 12, 61, 62], svg: ['przeplyw', {
      title: 'RTO patrzy w przód, RPO w tył',
      alt: 'Awaria o 12:50.',
      steps: [{ code: '12:00', lines: ['ostatnia', 'kopia'], tone: 'net' }, { code: 'do 12:50', lines: ['zakupy', 'giną'], tone: 'no' }, { code: '12:50', lines: ['jest', 'awaria'], tone: 'no' }, { code: 'później', lines: ['usługa', 'wraca'], tone: 'ok' }],
      note: 'RPO to pierwszy odcinek, RTO ostatni.' }] },
    { plik: 'niespojne', pytania: [13, 14, 15], svg: ['przeplyw', {
      title: 'Lekcja bez pliku',
      alt: 'Dwie kopie z różnych godzin.',
      steps: [{ code: '01:00', lines: ['kopia', 'plików'], tone: 'net' }, { code: '09:00', lines: ['nowa lekcja', 'i jej plik'], tone: 'host' }, { code: '12:00', lines: ['kopia', 'bazy'], tone: 'net' }, { code: 'powrót', lines: ['lekcja jest,', 'pliku nie ma'], tone: 'no' }],
      note: 'Porównaj godziny obu kopii.' }] },
    { plik: 'priorytety', pytania: [16, 17, 18, 46, 47, 48, 76, 77], svg: ['warstwy', {
      title: 'Co może poczekać?',
      alt: 'Strata po 24 godzinach.',
      rows: [{ name: 'płatności, RTO 4 h', desc: '53 200 zł', tag: 'pierwsze', tone: 'no' }, { name: 'lekcje, RTO 8 h', desc: '16 000 zł', tag: 'drugie', tone: 'host' }, { name: 'raporty, RTO 168 h', desc: '240 zł', tag: 'na końcu', tone: 'ok' }],
      note: 'Gdy wszystko jest pierwsze, nic nie jest.' }] },
    { plik: 'wiki', pytania: [19, 20, 21, 74], svg: ['warstwy', {
      title: 'Plan ratowania wiki jest w wiki',
      alt: 'Sieć firmy nie działa.',
      rows: [{ name: 'plan w intranecie', desc: 'nie da się wejść', tag: 'niedostępny', tone: 'no' }, { name: 'wydruk u dyżurnego', desc: 'działa bez prądu', tag: 'dostępny', tone: 'ok' }, { name: 'kopia w telefonie', desc: 'otwiera się bez sieci', tag: 'dostępny', tone: 'ok' }],
      note: 'Sprawdź też listę telefonów.' }] },
    { plik: 'petla', pytania: [22, 23, 24, 79, 84], svg: ['przeplyw', {
      title: 'Kto zrobi pierwszy krok?',
      alt: 'Baza i logowanie.',
      steps: [{ code: 'baza', lines: ['czeka na', 'logowanie'], tone: 'no' }, { code: 'logowanie', lines: ['czeka na', 'bazę'], tone: 'no' }, { code: 'awaryjne', lines: ['konto bez', 'logowania'], tone: 'ok' }, { code: 'baza', lines: ['rusza', 'pierwsza'], tone: 'ok' }],
      note: 'Narysuj strzałki i szukaj koła.' }] },
    { plik: 'ludzie', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Co daje trzecia osoba?',
      alt: 'Kroki 1,5 h, 3 h, 1 h i 1 h.',
      rows: [{ name: 'trzecia osoba', desc: 'czeka razem z innymi', tag: '6,5 h', tone: 'no' }, { name: 'szybsza poczta', desc: 'jest poza tym ciągiem', tag: '6,5 h', tone: 'no' }, { name: 'szybsza baza', desc: 'np. 1 h zamiast 3 h', tag: '4,5 h', tone: 'ok' }],
      note: 'Skracaj to, na co wszyscy czekają.' }] },
    { plik: 'wrt', pytania: [28, 29, 30, 63, 64, 75], svg: ['przeplyw', {
      title: 'Serwer działa, sprzedaż jeszcze nie',
      alt: 'RTO, WRT i MTPD.',
      steps: [{ code: 'awaria', lines: ['start', 'zegara'], tone: 'no' }, { code: 'RTO', lines: ['system', 'działa'], tone: 'net' }, { code: 'WRT', lines: ['sprawdź', '200 zamówień'], tone: 'host' }, { code: 'sprzedaż', lines: ['przed', 'MTPD'], tone: 'ok' }],
      note: 'RTO i WRT razem muszą zmieścić się w MTPD.' }] },
    { plik: 'sla', pytania: [31, 32, 33, 91, 92], svg: ['warstwy', {
      title: 'Co obiecuje 99,9%?',
      alt: '30 dni to 43 200 minut.',
      rows: [{ name: '0,1% miesiąca', desc: 'tyle może nie działać', tag: '43 minuty', tone: 'net' }, { name: 'awaria trwa 6 godzin', desc: 'umowa złamana', tag: 'zniżka', tone: 'host' }, { name: 'kiedy wróci?', desc: 'tego 99,9% nie mówi', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Miej własne obejście.' }] },
    { plik: 'pora', pytania: [34, 35, 36, 86], svg: ['warstwy', {
      title: 'Ta sama awaria, dwie ceny',
      alt: 'Kiedy się zdarzyła?',
      rows: [{ name: '5. dzień miesiąca', desc: 'faktury poczekają', tag: 'spokojnie', tone: 'ok' }, { name: 'ostatni dzień', desc: 'termin rozliczeń', tag: 'pilne', tone: 'no' }, { name: 'tydzień egzaminów', desc: 'lekcje: 4 h zamiast 8 h', tag: 'pilne', tone: 'no' }],
      note: 'Zapytaj właściciela o najgorszy dzień.' }] },
    { plik: 'zastepca', pytania: [37, 38, 39, 93, 94, 98], svg: ['przeplyw', {
      title: 'Celina leci samolotem',
      alt: 'Kto odtworzy usługę?',
      steps: [{ code: 'plan', lines: ['zadzwoń', 'do Celiny'], tone: 'no' }, { code: 'zastępca', lines: ['ma prawa', 'i hasła'], tone: 'net' }, { code: 'próba', lines: ['robi to', 'sam'], tone: 'ok' }, { code: 'awaria', lines: ['plan', 'działa'], tone: 'ok' }],
      note: 'Czytałem instrukcję to nie próba.' }] },
    { plik: 'papier', pytania: [40, 41, 42, 89, 90], svg: ['przeplyw', {
      title: '300 faktur na papierze',
      alt: 'Obejście ma początek i koniec.',
      steps: [{ code: 'start', lines: ['kto', 'decyduje?'], tone: 'net' }, { code: 'papier', lines: ['trzy dni', 'pracy'], tone: 'host' }, { code: 'wpisanie', lines: ['kto i', 'do kiedy?'], tone: 'no' }, { code: 'kontrola', lines: ['sumy', 'się zgadzają'], tone: 'ok' }],
      note: 'Na końcu usuń niepotrzebne listy.' }] },
    { plik: 'stara', pytania: [43, 44, 45, 80], svg: ['warstwy', {
      title: 'BIA sprzed trzech lat',
      alt: 'Czego nie zna plan?',
      rows: [{ name: 'wtedy', desc: 'jedna aplikacja i baza', tag: 'opisane', tone: 'ok' }, { name: 'dziś', desc: 'mikroserwisy i kolejka', tag: 'nieopisane', tone: 'no' }, { name: 'nowa usługa', desc: 'od razu przegląd', tag: 'dopisz', tone: 'net' }],
      note: 'Zmiana systemu jest powodem przeglądu.' }] },
    { plik: 'proba', pytania: [49, 50, 51, 78, 97, 100], svg: ['warstwy', {
      title: 'Co sprawdziła próba?',
      alt: 'Od pingu do zakupu.',
      rows: [{ name: 'ping odpowiada', desc: 'sieć działa', tag: 'za mało', tone: 'no' }, { name: 'serwer wstał', desc: 'a dane i hasła?', tag: 'za mało', tone: 'host' }, { name: 'klient kupił kurs', desc: 'cała droga działa', tag: 'udana', tone: 'ok' }],
      note: 'Wynik z datą jest dowodem dla klienta.' }] },
    { plik: 'ttl', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Świat pamięta stary adres',
      alt: 'TTL 24 godziny.',
      steps: [{ code: 'tydzień temu', lines: ['TTL skrócony', 'do 5 minut'], tone: 'ok' }, { code: 'awaria', lines: ['nowy', 'adres'], tone: 'no' }, { code: '5 minut', lines: ['klienci', 'już trafiają'], tone: 'ok' }, { code: 'bez tego', lines: ['nawet', 'cała doba'], tone: 'no' }],
      note: 'W czasie awarii jest już za późno.' }] },
    { plik: 'kto', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kto zna cenę godziny?',
      alt: 'Skąd wziąć RTO?',
      rows: [{ name: 'administrator', desc: 'zna serwery', tag: 'czas powrotu', tone: 'net' }, { name: 'właściciel procesu', desc: 'zna klientów i straty', tag: 'cel', tone: 'ok' }, { name: 'razem', desc: 'podpisują tę samą liczbę', tag: 'RTO', tone: 'ok' }],
      note: 'Jedna osoba zna tylko połowę.' }] },
    { plik: 'zero', pytania: [58, 59, 60, 95, 96], svg: ['warstwy', {
      title: 'Ile kosztuje zero?',
      alt: 'RPO dla zakupów.',
      rows: [{ name: 'RPO 0', desc: 'zapis w dwóch miejscach naraz', tag: '60 000 rocznie', tone: 'no' }, { name: 'RPO 15 minut', desc: 'dziennik zmian co chwilę', tag: '6000 rocznie', tone: 'ok' }, { name: 'strata z 15 minut', desc: 'odtworzysz z danych operatora', tag: '200 zł', tone: 'host' }],
      note: 'Różnica to 54 000 zł rocznie.' }] },
    { plik: 'dziedziczenie', pytania: [68, 73], svg: ['warstwy', {
      title: 'Cichy, a najważniejszy',
      alt: 'Kto korzysta z sekretów?',
      rows: [{ name: 'płatności', desc: 'RTO 4 h', tag: 'najostrzejsze', tone: 'no' }, { name: 'lekcje', desc: 'RTO 8 h', tag: 'łagodniejsze', tone: 'host' }, { name: 'menedżer sekretów', desc: 'korzystają z niego 4 z 5 usług', tag: 'do 4 h', tone: 'net' }],
      note: 'Zależność bierze najostrzejsze wymaganie.' }] },
    { plik: 'bcp', pytania: [71, 72], svg: ['warstwy', {
      title: 'Dwa plany na jeden dzień',
      alt: 'Płatności nie działają.',
      rows: [{ name: 'BCP', desc: 'zapisz klientów, link wyślij później', tag: 'firma pracuje', tone: 'ok' }, { name: 'DRP', desc: 'sekrety, baza, logowanie', tag: 'system wraca', tone: 'net' }],
      note: 'Zacznij od procesu, a nie od serwera.' }] },
    { plik: 'strata', pytania: [81, 82], svg: ['warstwy', {
      title: '10 godzin bez płatności',
      alt: 'Stawka rośnie po 4 godzinach.',
      rows: [{ name: 'pierwsze 4 h', desc: '4 razy 800', tag: '3200', tone: 'host' }, { name: 'następne 6 h', desc: '6 razy 2500', tag: '15 000', tone: 'no' }, { name: 'razem', desc: 'jedna awaria', tag: '18 200', tone: 'no' }],
      note: 'Pomnóż oszczędność przez awarie w roku.' }] },
    { plik: 'certyfikat', pytania: [85], svg: ['warstwy', {
      title: 'Można poczekać, nie można zgubić',
      alt: 'Dwa różne pytania.',
      rows: [{ name: 'RTO certyfikatów', desc: 'kiedy muszą wrócić?', tag: '2 dni', tone: 'ok' }, { name: 'RPO certyfikatów', desc: 'ile wolno zgubić?', tag: '1 h', tone: 'no' }, { name: 'RPO forum', desc: 'ile wolno zgubić?', tag: '24 h', tone: 'ok' }],
      note: 'Krótkie RPO nie wymaga krótkiego RTO.' }] },
    { plik: 'replika', pytania: [87, 88], svg: ['przeplyw', {
      title: 'Replika powtórzy pomyłkę',
      alt: 'Błędny DELETE o 14:03.',
      steps: [{ code: '14:03', lines: ['DELETE', 'bez WHERE'], tone: 'no' }, { code: 'replika', lines: ['usuwa', 'to samo'], tone: 'no' }, { code: 'kopia', lines: ['stan', 'z nocy'], tone: 'net' }, { code: 'WAL', lines: ['zmiany', 'do 14:02'], tone: 'ok' }],
      note: 'Replika na awarię, kopia na pomyłkę.' }] },
  ],
  '03': [
    { plik: 'haslo', pytania: [1, 2, 3, 67, 72], svg: ['warstwy', {
      title: '15 czy 8 znaków?',
      alt: 'Jedna liczba w dwóch dokumentach.',
      rows: [{ name: 'STD-02', desc: 'hasło ma co najmniej', tag: '15 znaków', tone: 'ok' }, { name: 'PRO-03', desc: 'hasło co najmniej', tag: '8 znaków', tone: 'no' }, { name: 'PRO-03 po zmianie', desc: 'długość według STD-02', tag: 'link', tone: 'ok' }],
      note: 'Liczbę zapisz raz.' }] },
    { plik: 'std09', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Dokument, którego nie ma',
      alt: 'Od procedury do standardu.',
      steps: [{ code: 'PRO-02', lines: ['podstawa:', 'STD-09'], tone: 'net' }, { code: 'STD-09', lines: ['nie', 'istnieje'], tone: 'no' }, { code: 'lista', lines: ['numery', 'i wersje'], tone: 'host' }, { code: 'kontrola', lines: ['każdy numer', 'prowadzi do tekstu'], tone: 'ok' }],
      note: 'Takie braki znajdzie program.' }] },
    { plik: 'odpowiednio', pytania: [7, 8, 9, 71, 87], svg: ['warstwy', {
      title: 'Słowa, których nie da się sprawdzić',
      alt: 'Popraw zdanie.',
      rows: [{ name: 'odpowiednio', desc: 'każdy rozumie inaczej', tag: 'szyfrowanie', tone: 'ok' }, { name: 'regularnie', desc: 'raz w roku też pasuje', tag: 'co 15 minut', tone: 'ok' }, { name: 'niezwłocznie', desc: 'dziś czy w tym miesiącu?', tag: 'do 1 godziny', tone: 'ok' }],
      note: 'Dwie osoby mają dać tę samą odpowiedź.' }] },
    { plik: 'eksport', pytania: [10, 11, 12, 80, 95, 96], svg: ['warstwy', {
      title: 'Plik na chwilę',
      alt: 'eksport-do-testow, klasa poufne.',
      rows: [{ name: 'dostęp publiczny', desc: 'kto go otworzył?', tag: 'zamknij', tone: 'no' }, { name: 'brak właściciela', desc: 'kogo zapytać?', tag: 'ustal', tone: 'host' }, { name: 'prawdziwi klienci', desc: 'po co w testach?', tag: 'usuń', tone: 'no' }, { name: 'generator danych', desc: 'zmyślone zamiast prawdziwych', tag: 'przyczyna', tone: 'ok' }],
      note: 'Bez generatora plik wróci.' }] },
    { plik: 'faktury', pytania: [13, 14, 15, 16, 17, 18, 75, 76], svg: ['warstwy', {
      title: 'Dwa stare pliki, dwa wyniki',
      alt: 'Limit: 90 dni.',
      rows: [{ name: 'faktury', desc: 'przepis i data usunięcia', tag: 'wyjątek', tone: 'ok' }, { name: 'kopia klientów z 2024', desc: 'nikt nie wie, po co jest', tag: 'usuń', tone: 'no' }],
      note: 'Liczy się zapisany powód, a nie wiek.' }] },
    { plik: 'lato', pytania: [19, 20, 21, 74], svg: ['przeplyw', {
      title: 'Lato2026! i Lato2027!',
      alt: 'Zmiana hasła co 30 dni.',
      steps: [{ code: '30 dni', lines: ['trzeba', 'zmienić'], tone: 'host' }, { code: 'człowiek', lines: ['dodaje', 'cyfrę'], tone: 'no' }, { code: 'napastnik', lines: ['zna stare,', 'zgaduje nowe'], tone: 'no' }, { code: 'lepiej', lines: ['15 znaków', 'i MFA'], tone: 'ok' }],
      note: 'Zmień hasło po podejrzeniu przejęcia.' }] },
    { plik: 'podpis', pytania: [22, 23, 24, 77], svg: ['warstwy', {
      title: 'Podpisał, ale czy wie?',
      alt: 'Polityka AI.',
      rows: [{ name: 'podpis', desc: 'dostał dokument', tag: '100% osób', tone: 'host' }, { name: 'pytanie o sytuację', desc: 'wskazuje dobre narzędzie', tag: 'połowa osób', tone: 'no' }],
      note: 'Zapytaj: klient chce plik mailem, co robisz?' }] },
    { plik: 'usb', pytania: [25, 26, 27, 97, 98], svg: ['warstwy', {
      title: 'Zakaz, który łamią wszyscy',
      alt: 'Maszyna aktualizuje się z USB.',
      rows: [{ name: 'zakaz pendrive', desc: 'praca stoi albo jest łamany', tag: 'nie działa', tone: 'no' }, { name: 'zgoda na każdy', desc: 'wejdzie też zły plik', tag: 'ryzyko', tone: 'no' }, { name: 'jeden sprawdzany', desc: 'kroki i osoba', tag: 'działa', tone: 'ok' }],
      note: 'Masowe omijanie mówi coś o zasadzie.' }] },
    { plik: 'wyjatek', pytania: [28, 29, 30, 73, 82, 83], svg: ['przeplyw', {
      title: 'Wyjątek z datą końca',
      alt: 'Miał trwać miesiąc.',
      steps: [{ code: 'zgoda', lines: ['powód', 'i osoba'], tone: 'net' }, { code: 'ostatni dzień', lines: ['jeszcze', 'działa'], tone: 'host' }, { code: 'następny', lines: ['zasada', 'wraca'], tone: 'ok' }, { code: 'bez daty', lines: ['trwa', '4 lata'], tone: 'no' }],
      note: 'Kto potrzebuje dłużej, prosi ponownie.' }] },
    { plik: 'zarzad', pytania: [31, 32, 33, 79], svg: ['warstwy', {
      title: 'Kto nie ma MFA?',
      alt: 'Im więcej konto może, tym gorzej.',
      rows: [{ name: 'stażysta', desc: 'mało może, ma MFA', tag: 'chroniony', tone: 'ok' }, { name: 'prezes', desc: 'może dużo, nie ma MFA', tag: 'cel ataku', tone: 'no' }],
      note: 'Zarząd włącza MFA pierwszy.' }] },
    { plik: 'klasy', pytania: [34, 35, 36, 68, 69, 70], svg: ['warstwy', {
      title: 'Klasa mówi, czego wymagać',
      alt: 'Każda dodaje coś nowego.',
      rows: [{ name: 'publiczne', desc: 'właściciel i zgoda', tag: 'opis kursu', tone: 'ok' }, { name: 'wewnętrzne', desc: 'konto firmowe i MFA', tag: 'wiki', tone: 'net' }, { name: 'poufne', desc: 'szyfrowanie, usuwanie', tag: 'dane klientów', tone: 'host' }, { name: 'tajne', desc: 'lista nazwisk, zapis dostępu', tag: 'hasła, płace', tone: 'no' }],
      note: 'Nie wiesz? Przyjmij poufne i zapytaj.' }] },
    { plik: 'katalog', pytania: [37, 38, 39, 84, 93, 94], svg: ['warstwy', {
      title: 'Co robi program bez klasy?',
      alt: 'Pole klasa w zasobie.',
      rows: [{ name: 'poufne', desc: 'sprawdza szyfrowanie', tag: 'wynik', tone: 'ok' }, { name: 'puste', desc: 'nie wie, czego wymagać', tag: 'błąd: klasa', tone: 'host' }, { name: 'pufne, literówka', desc: 'nie ma jej na liście', tag: 'przepuści', tone: 'no' }],
      note: 'Sprawdź też, czy klasa jest jedną z czterech.' }] },
    { plik: 'odejscie', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Ostatni dzień w pracy',
      alt: 'Procedura mówi: niezwłocznie.',
      steps: [{ code: 'piątek', lines: ['ostatni', 'dzień'], tone: 'net' }, { code: 'niezwłocznie', lines: ['kadry za', 'miesiąc'], tone: 'no' }, { code: '30 dni', lines: ['konto', 'działa'], tone: 'no' }, { code: 'termin', lines: ['blokada', 'w piątek'], tone: 'ok' }],
      note: 'Porównaj datę odejścia i blokady.' }] },
    { plik: 'strony', pytania: [43, 44, 45], svg: ['warstwy', {
      title: '48 stron i jedno pytanie',
      alt: 'Czy mogę zabrać laptop?',
      rows: [{ name: '48 stron', desc: 'pracownik nie szuka', tag: 'brak odpowiedzi', tone: 'no' }, { name: '1 strona', desc: 'najczęstsze pytania i linki', tag: 'minuta', tone: 'ok' }],
      note: 'Pisz odpowiedzi na prawdziwe pytania.' }] },
    { plik: 'logi', pytania: [46, 47, 48, 89, 90], svg: ['warstwy', {
      title: '30 czy 180 dni?',
      alt: 'Dwa rodzaje logów.',
      rows: [{ name: 'zwykłe logi WWW', desc: 'dane klientów', tag: '30 dni', tone: 'ok' }, { name: 'logi bezpieczeństwa', desc: 'mało osób z dostępem', tag: '180 dni', tone: 'net' }, { name: 'spór w sądzie', desc: 'usuwanie wstrzymane', tag: 'do końca sprawy', tone: 'host' }],
      note: 'Zapisz też, od kiedy liczysz czas.' }] },
    { plik: 'bank', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Polityka pożyczona od banku',
      alt: 'Kto to zrobi?',
      rows: [{ name: 'dział ryzyka', desc: 'bank go ma, ta firma nie', tag: 'nikt', tone: 'no' }, { name: 'Ewa', desc: 'zatwierdza', tag: 'prawdziwa rola', tone: 'ok' }, { name: 'Darek', desc: 'sprawdza co noc', tag: 'prawdziwa rola', tone: 'ok' }],
      note: 'Przy każdej roli wpisz imię.' }] },
    { plik: 'telefon', pytania: [52, 53, 54, 88, 91, 92], svg: ['przeplyw', {
      title: 'Zgubiony telefon',
      alt: 'Godzina czy trzy dni?',
      steps: [{ code: 'zguba', lines: ['telefon', 'z pocztą'], tone: 'no' }, { code: 'strach', lines: ['milczy', 'trzy dni'], tone: 'no' }, { code: 'bez kary', lines: ['zgłasza', 'w godzinę'], tone: 'ok' }, { code: 'firma', lines: ['kasuje tylko', 'profil pracy'], tone: 'ok' }],
      note: 'Prywatne zdjęcia zostają.' }] },
    { plik: 'final', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Trzy pliki final',
      alt: 'Która zasada obowiązuje?',
      rows: [{ name: 'final', desc: 'dostał ją marketing', tag: 'inna', tone: 'no' }, { name: 'final2', desc: 'dostało ją IT', tag: 'inna', tone: 'no' }, { name: 'repozytorium', desc: 'data, autor i historia', tag: 'ta jedna', tone: 'ok' }],
      note: 'Wysyłaj link, a nie kopię.' }] },
    { plik: 'ci', pytania: [58, 59, 60, 78], svg: ['warstwy', {
      title: 'Wyłączyć czy zrobić wyjątek?',
      alt: 'CI odrzuca jeden zasób.',
      rows: [{ name: 'wyłączona kontrola', desc: 'nikt nie sprawdza niczego', tag: 'wszystkie', tone: 'no' }, { name: 'wyjątek z datą', desc: 'reszta dalej sprawdzana', tag: 'jeden zasób', tone: 'ok' }],
      note: 'Historia zmian pokaże, kto i dlaczego.' }] },
    { plik: 'rodzaje', pytania: [61, 62, 63, 64, 81, 85, 86], svg: ['warstwy', {
      title: 'Cztery zdania, cztery dokumenty',
      alt: 'Temat: szyfrowanie.',
      rows: [{ name: 'polityka', desc: 'chronimy dane klientów', tag: 'po co?', tone: 'net' }, { name: 'standard', desc: 'laptop ma szyfrowany dysk', tag: 'co musi być?', tone: 'no' }, { name: 'procedura', desc: 'kliknij Ustawienia', tag: 'jak zrobić?', tone: 'ok' }, { name: 'wytyczne', desc: 'warto użyć filtra na ekran', tag: 'co pomaga?', tone: 'host' }],
      note: 'Rada, która jest obowiązkiem, to standard.' }] },
    { plik: 'audytor', pytania: [99, 100], svg: ['warstwy', {
      title: 'Kto wybiera próbkę?',
      alt: 'Czy szyfrowanie działa?',
      rows: [{ name: 'administrator', desc: 'pokaże trzy najlepsze', tag: 'słaby dowód', tone: 'no' }, { name: 'audytor', desc: 'wybierze sam', tag: 'dobry dowód', tone: 'ok' }, { name: 'błąd i naprawa', desc: '19.12 wykryte, 20.12 naprawione', tag: 'kontrola działa', tone: 'ok' }],
      note: 'Zawsze 100% budzi pytania.' }] },
    { plik: 'wynik', pytania: [66], svg: ['warstwy', {
      title: '24 zasoby pod lupą',
      alt: 'Wynik labu.',
      rows: [{ name: 'zgodne', desc: 'w tym faktury i umowy z wyjątkiem', tag: '16', tone: 'ok' }, { name: 'łamią standard', desc: 'np. brak MFA', tag: '7', tone: 'no' }, { name: 'bez klasy', desc: 'katalog-wspolny', tag: '1', tone: 'host' }],
      note: 'Program nie zna klasy, dopóki jej nie wybierzesz.' }] },
  ],
  '04': [
    { plik: 'stop', pytania: [1, 2, 3, 64, 83], svg: ['warstwy', {
      title: '88 punktów i STOP',
      alt: 'Poczta masowa B.',
      rows: [{ name: 'siedem odpowiedzi', desc: 'same dowody', tag: '2 punkty każda', tone: 'ok' }, { name: 'MFA administratorów', desc: 'nie ma', tag: '0 punktów', tone: 'no' }, { name: 'decyzja', desc: 'MFA jest konieczne', tag: 'STOP', tone: 'no' }],
      note: 'Brak odpowiedzi liczy się jak zero.' }] },
    { plik: 'dowod', pytania: [4, 5, 6, 67], svg: ['warstwy', {
      title: 'Tak czy dowód?',
      alt: 'Ocena jednej odpowiedzi.',
      rows: [{ name: 'nie', desc: 'brak zabezpieczenia', tag: '0', tone: 'no' }, { name: 'tak', desc: 'sama obietnica', tag: '1', tone: 'host' }, { name: 'tak i raport', desc: 'można zobaczyć', tag: '2', tone: 'ok' }],
      note: 'O dowód pytaj tam, gdzie boli najbardziej.' }] },
    { plik: 'klasa', pytania: [7, 8, 9, 65], svg: ['warstwy', {
      title: 'Ile pytań zadać?',
      alt: 'Zależy od danych i usług.',
      rows: [{ name: 'Wideo C', desc: 'tylko publiczne filmy', tag: 'prosta umowa', tone: 'ok' }, { name: 'Poczta B', desc: 'adresy klientów', tag: 'osiem pytań', tone: 'host' }, { name: 'Płatności A', desc: 'dane tajne', tag: 'pytania i dowody', tone: 'no' }],
      note: '120 pytań o publiczny film to strata czasu.' }] },
    { plik: 'koncentracja', pytania: [10, 11, 12, 66], svg: ['warstwy', {
      title: 'Jeden hosting, pięć usług',
      alt: 'Hosting D.',
      rows: [{ name: 'dziś', desc: 'jedna awaria', tag: '5 usług stoi', tone: 'no' }, { name: 'plan wyjścia', desc: 'próba eksportu, nowe miejsce', tag: 'jest dokąd iść', tone: 'ok' }],
      note: 'Policz, ile usług zależy od jednej firmy.' }] },
    { plik: 'postgres', pytania: [13, 14, 15, 68, 85, 86], svg: ['warstwy', {
      title: 'Najnowsza data, niższa wersja',
      alt: 'Sterownik postgresql.',
      rows: [{ name: '42.5.7', desc: 'wydana 14.12.2026', tag: 'jest ostrzeżenie', tone: 'no' }, { name: '42.7.11', desc: 'od niej jest poprawka', tag: 'minimum', tone: 'host' }, { name: '42.7.15', desc: 'najwyższa w danych', tag: 'wybierz', tone: 'ok' }],
      note: 'Inna linia wymaga testów.' }] },
    { plik: 'jsch', pytania: [16, 17, 18, 69, 87], svg: ['warstwy', {
      title: 'Zero ostrzeżeń, osiem lat ciszy',
      alt: 'Biblioteka jsch.',
      rows: [{ name: 'jsch 0.1.55', desc: 'ostatnie wydanie w 2018', tag: 'nikt nie poprawi', tone: 'no' }, { name: 'mwiede 2.28.9', desc: 'wydanie w grudniu 2026', tag: 'ktoś dba', tone: 'ok' }],
      note: 'Brak zgłoszeń to nie brak luk.' }] },
    { plik: 'scorecard', pytania: [19, 20, 21, 70, 71], svg: ['warstwy', {
      title: 'Co znaczy zero?',
      alt: 'Spring Boot w Scorecard.',
      rows: [{ name: 'utrzymanie', desc: 'widać dużo pracy', tag: '10', tone: 'ok' }, { name: 'przeglądy kodu', desc: 'narzędzie ich nie widzi', tag: '0', tone: 'host' }, { name: 'Twoja wersja', desc: 'czy ma lukę?', tag: 'nie sprawdza', tone: 'no' }],
      note: 'Połącz kilka źródeł.' }] },
    { plik: 'soc', pytania: [22, 23, 24, 63, 75], svg: ['warstwy', {
      title: 'Co jest za okładką SOC 2?',
      alt: 'Trzy pytania na początek.',
      rows: [{ name: 'zakres', desc: 'czy to moja usługa?', tag: 'inny produkt', tone: 'no' }, { name: 'typ I', desc: 'jeden dzień', tag: 'zdjęcie', tone: 'host' }, { name: 'typ II', desc: 'wiele miesięcy', tag: 'film', tone: 'ok' }],
      note: 'Sprawdź też, kiedy skończył się okres.' }] },
    { plik: 'incydent', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: '60 dni bez zbędnej zwłoki',
      alt: 'Kiedy się dowiesz?',
      steps: [{ code: 'dzień 0', lines: ['dostawca', 'wie'], tone: 'net' }, { code: 'dzień 60', lines: ['Ty też', 'już wiesz'], tone: 'no' }, { code: 'z umową', lines: ['wiesz', 'w 24 godziny'], tone: 'ok' }, { code: 'potem', lines: ['Twoje', '72 godziny'], tone: 'host' }],
      note: 'W umowie wpisz godziny i listę informacji.' }] },
    { plik: 'token', pytania: [28, 29, 30, 74], svg: ['przeplyw', {
      title: 'Umowa skończyła się w maju',
      alt: 'A token nie.',
      steps: [{ code: 'maj', lines: ['koniec', 'płatności'], tone: 'net' }, { code: 'grudzień', lines: ['stary token', 'nadal czyta'], tone: 'no' }, { code: 'sprzątanie', lines: ['konta, tokeny,', 'webhooki'], tone: 'host' }, { code: 'próba', lines: ['stary token', 'daje 401'], tone: 'ok' }],
      note: 'Poproś też o potwierdzenie usunięcia danych.' }] },
    { plik: 'czwarta', pytania: [31, 32, 33, 72, 90], svg: ['przeplyw', {
      title: 'Kto naprawdę ma dane?',
      alt: 'Cztery strony.',
      steps: [{ code: 'klient', lines: ['ufa', 'Tobie'], tone: 'ok' }, { code: 'Ty', lines: ['masz umowę', 'z dostawcą'], tone: 'net' }, { code: 'dostawca', lines: ['ma umowę', 'z innym'], tone: 'host' }, { code: 'czwarta', lines: ['masz tylko', 'jej nazwę'], tone: 'no' }],
      note: 'Zmiana ma być zapowiedziana.' }] },
    { plik: 'admin', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Czyta kursy, może wszystko',
      alt: 'Token integracji.',
      rows: [{ name: 'czego używa', desc: 'lista kursów', tag: 'odczyt', tone: 'ok' }, { name: 'co może', desc: 'klienci, ceny, konta', tag: 'wszystko', tone: 'no' }, { name: 'po poprawce', desc: 'lista kursów', tag: 'tylko odczyt', tone: 'ok' }],
      note: 'Po wycieku liczy się to, co token może.' }] },
    { plik: 'eksport', pytania: [37, 38, 39, 73, 89], svg: ['warstwy', {
      title: '400 plików PDF',
      alt: 'Chcesz odejść od dostawcy.',
      rows: [{ name: 'PDF', desc: 'człowiek przeczyta', tag: 'system nie', tone: 'no' }, { name: 'CSV bez opisu', desc: 'co znaczy status 3?', tag: 'zagadka', tone: 'host' }, { name: 'JSON z opisem', desc: 'nowy system wczyta', tag: 'można odejść', tone: 'ok' }],
      note: 'Spróbuj importu, zanim go potrzebujesz.' }] },
    { plik: 'log4j', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'log4j i log4j-core',
      alt: 'Dwa różne projekty.',
      rows: [{ name: 'log4j 1.2.17', desc: 'ostatnie wydanie w 2012', tag: 'usuń', tone: 'no' }, { name: 'log4j-core 2.14.1', desc: '8 ostrzeżeń', tag: 'aktualizuj', tone: 'host' }, { name: 'log4j-core 2.26.1', desc: 'najwyższa w danych', tag: 'wspierana', tone: 'ok' }],
      note: 'Na wersję 1.2.18 nie ma co czekać.' }] },
    { plik: 'data', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Ocena sprzed dwóch lat',
      alt: 'Scorecard dla log4j-core.',
      steps: [{ code: '2024', lines: ['ocena', '8,3'], tone: 'net' }, { code: 'dwa lata', lines: ['projekt', 'się zmienia'], tone: 'host' }, { code: '2026', lines: ['ta sama', 'liczba 8,3'], tone: 'no' }, { code: 'zapis', lines: ['ocena', 'z 2024 roku'], tone: 'ok' }],
      note: 'Przy liczbie zawsze pisz datę.' }] },
    { plik: 'iso', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'ISO 27001, ale czego?',
      alt: 'Zakres certyfikatu.',
      rows: [{ name: 'biuro', desc: 'jest w zakresie', tag: 'sprawdzone', tone: 'ok' }, { name: 'platforma w chmurze', desc: 'nie ma jej w zakresie', tag: 'nie wiadomo', tone: 'no' }, { name: 'Twoje dane', desc: 'leżą na platformie', tag: 'poproś o dowód', tone: 'host' }],
      note: 'Logo nie mówi, co sprawdzono.' }] },
    { plik: 'przejecie', pytania: [49, 50, 51, 78], svg: ['przeplyw', {
      title: 'Ta sama nazwa, inna firma',
      alt: 'Ankieta sprzed trzech lat.',
      steps: [{ code: 'ankieta', lines: ['stary', 'właściciel'], tone: 'net' }, { code: 'przejęcie', lines: ['nowy', 'właściciel'], tone: 'no' }, { code: 'zmiany', lines: ['ludzie, serwery,', 'podwykonawcy'], tone: 'host' }, { code: 'przegląd', lines: ['od razu,', 'nie za rok'], tone: 'ok' }],
      note: 'Duża zmiana uruchamia ocenę.' }] },
    { plik: 'webhook', pytania: [52, 53, 54, 80], svg: ['warstwy', {
      title: 'Zamówienie opłacone, mówi obcy',
      alt: 'Co sprawdza odbiorca?',
      rows: [{ name: 'bez podpisu', desc: 'każdy może napisać', tag: 'przyjęte', tone: 'no' }, { name: 'zły podpis', desc: 'nie zna klucza', tag: '401 i alert', tone: 'ok' }, { name: 'stary czas', desc: 'odtworzona wiadomość', tag: 'odrzucone', tone: 'ok' }, { name: 'dobry podpis i czas', desc: 'to dostawca', tag: 'przyjęte', tone: 'net' }],
      note: 'Trudny adres to nie podpis.' }] },
    { plik: 'shadow', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Narzędzie na karcie',
      alt: 'Shadow IT.',
      steps: [{ code: 'karta', lines: ['ktoś kupuje', 'w minutę'], tone: 'net' }, { code: 'dane', lines: ['klienci', 'już tam są'], tone: 'no' }, { code: 'ślad', lines: ['faktura', 'i ruch w sieci'], tone: 'host' }, { code: 'kolejność', lines: ['ocena,', 'potem dane'], tone: 'ok' }],
      note: 'Daj ludziom szybką i legalną drogę.' }] },
    { plik: 'maly', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Trzy osoby i brak SOC 2',
      alt: 'Jak sprawdzić małą firmę?',
      rows: [{ name: 'raport SOC 2', desc: 'drogi dla małej firmy', tag: 'brak', tone: 'host' }, { name: 'pokaz ustawień', desc: 'MFA, kopie, dostęp', tag: 'dowód', tone: 'ok' }, { name: 'mniej danych', desc: 'tylko to, co konieczne', tag: 'mniejsza szkoda', tone: 'ok' }],
      note: 'Brak raportu to początek pytań.' }] },
    { plik: 'wersje', pytania: [84], svg: ['warstwy', {
      title: '2.9 czy 2.10?',
      alt: 'Dwa sposoby porównania.',
      rows: [{ name: 'jako napis', desc: 'znak 9 jest większy niż 1', tag: 'wygrywa 2.9', tone: 'no' }, { name: 'jako liczby', desc: '10 jest większe niż 9', tag: 'wygrywa 2.10', tone: 'ok' }],
      note: 'Porównuj każdą część osobno.' }] },
    { plik: 'interfejs', pytania: [77], svg: ['warstwy', {
      title: 'Jedna klasa czy czterdzieści?',
      alt: 'Zmiana dostawcy.',
      rows: [{ name: 'bez interfejsu', desc: 'każda klasa zna dostawcę', tag: '40 zmian', tone: 'no' }, { name: 'z interfejsem', desc: 'zna go tylko jedna klasa', tag: '1 zmiana', tone: 'ok' }],
      note: 'Reszta kodu nie widzi różnicy.' }] },
    { plik: 'drugi', pytania: [97, 98], svg: ['warstwy', {
      title: 'Drugi hosting czy próba?',
      alt: '4 awarie po 2 godziny.',
      rows: [{ name: 'strata dziś', desc: '8 h razy 1400 zł', tag: '11 200', tone: 'host' }, { name: 'zysk z drugiego', desc: '80% straty', tag: '8960', tone: 'ok' }, { name: 'koszt drugiego', desc: 'rocznie', tag: '30 000', tone: 'no' }, { name: 'kopia i próba', desc: 'koszt przykładowy', tag: '5000', tone: 'ok' }],
      note: 'Tańsza ochrona chroni przed zniknięciem firmy.' }] },
    { plik: 'nic', pytania: [99, 100], svg: ['warstwy', {
      title: 'Nic nie wskazuje',
      alt: 'Co mogło to znaczyć?',
      rows: [{ name: 'sprawdzono logi', desc: 'z całego okresu, czysto', tag: 'dobra wiadomość', tone: 'ok' }, { name: 'logów nie ma', desc: 'nie ma w co patrzeć', tag: 'nie wiadomo', tone: 'no' }, { name: 'klucze integracji', desc: 'mogły wyciec', tag: 'wymień', tone: 'host' }],
      note: 'Zapytaj, jakie logi i od kiedy.' }] },
  ],
  '05': [
    { plik: 'tlum', pytania: [1, 2, 3, 61, 62, 63, 100], svg: ['warstwy', {
      title: 'Czy sąsiad wie, kto to?',
      alt: '1200 osób bez nazwisk.',
      rows: [{ name: 'kod, rok, płeć', desc: 'jedyni w swoim rodzaju', tag: '966', tone: 'no' }, { name: 'początek kodu, dekada', desc: 'jedyni w swoim rodzaju', tag: '4', tone: 'host' }, { name: 'cyfra kodu, 20 lat', desc: 'jedyni w swoim rodzaju', tag: '0', tone: 'ok' }],
      note: 'Licz ludzi w grupie, a nie usunięte kolumny.' }] },
    { plik: 'pesel', pytania: [4, 5, 6, 64], svg: ['przeplyw', {
      title: 'Skrót PESEL w ułamku sekundy',
      alt: 'Dzień urodzenia jest znany.',
      steps: [{ code: 'data', lines: ['6 cyfr', 'już znasz'], tone: 'net' }, { code: '10 000', lines: ['tyle numerów', 'zostaje'], tone: 'host' }, { code: 'skrót', lines: ['policz', 'każdy'], tone: 'no' }, { code: 'trafienie', lines: ['po 7343', 'próbach'], tone: 'no' }],
      note: 'Mocny skrót nie pomoże, gdy jest mało odpowiedzi.' }] },
    { plik: 'klucz', pytania: [7, 8, 9, 65, 92], svg: ['warstwy', {
      title: 'Gdzie leży klucz?',
      alt: 'HMAC i analityka.',
      rows: [{ name: 'obok danych', desc: 'analityk wraca do osoby', tag: 'nic nie daje', tone: 'no' }, { name: 'w innej usłudze', desc: 'analityk widzi tylko napis', tag: 'rozdzielone', tone: 'ok' }],
      note: 'To nadal dane osobowe, bo klucz istnieje.' }] },
    { plik: 'srednia', pytania: [10, 11, 12, 73], svg: ['warstwy', {
      title: 'Dwie średnie, jeden wynik',
      alt: 'Ala odeszła z grupy.',
      rows: [{ name: '24 osoby', desc: '24 razy 57,92', tag: 'ok. 1390', tone: 'net' }, { name: '23 osoby', desc: '23 razy 58,61', tag: 'ok. 1348', tone: 'net' }, { name: 'różnica', desc: 'wynik Ali', tag: '42', tone: 'no' }],
      note: 'Zaokrąglaj i publikuj rzadziej.' }] },
    { plik: 'roznorodnosc', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Nie wiem kto, ale wiem co',
      alt: 'Sześć osób w grupie, k wynosi 5.',
      rows: [{ name: 'różne odpowiedzi', desc: '3 z trudnościami, 3 bez', tag: 'nic pewnego', tone: 'ok' }, { name: 'ta sama odpowiedź', desc: '6 z trudnościami', tag: 'wiadomo o każdym', tone: 'no' }],
      note: 'Ukryj grupę albo połącz ją z inną.' }] },
    { plik: 'usuniecie', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Konto usunięte, mail przyszedł',
      alt: 'Gdzie jeszcze jest adres?',
      steps: [{ code: 'aplikacja', lines: ['adres', 'usunięty'], tone: 'ok' }, { code: 'hurtownia', lines: ['kto', 'sprawdził?'], tone: 'host' }, { code: 'newsletter', lines: ['adres', 'został'], tone: 'no' }, { code: 'potwierdzenie', lines: ['od każdego', 'systemu'], tone: 'ok' }],
      note: 'Zacznij od listy wszystkich miejsc.' }] },
    { plik: 'soft', pytania: [19, 20, 21, 75], svg: ['warstwy', {
      title: 'usuniety=true',
      alt: 'Co widać, a co leży w bazie?',
      rows: [{ name: 'ekran aplikacji', desc: 'osoby nie widać', tag: 'pusto', tone: 'host' }, { name: 'tabela w bazie', desc: 'mail i nazwisko', tag: 'nadal są', tone: 'no' }, { name: 'po terminie', desc: 'zadanie usuwa wiersz', tag: 'naprawdę pusto', tone: 'ok' }],
      note: 'Sprawdzaj w tabeli.' }] },
    { plik: 'pole', pytania: [22, 23, 24, 74, 80], svg: ['przeplyw', {
      title: 'Po co nam PESEL?',
      alt: 'Kurs Javy.',
      steps: [{ code: 'formularz', lines: ['pyta', 'o PESEL'], tone: 'host' }, { code: 'użycie', lines: ['nikt z niego', 'nie korzysta'], tone: 'no' }, { code: 'pole', lines: ['usuń', 'z formularza'], tone: 'net' }, { code: 'dane', lines: ['usuń też', 'z bazy'], tone: 'ok' }],
      note: 'Może się przyda to nie cel.' }] },
    { plik: 'zgoda', pytania: [25, 26, 27, 87], svg: ['warstwy', {
      title: 'Kto naprawdę chce maila?',
      alt: 'Kratka newslettera.',
      rows: [{ name: 'zaznaczona z góry', desc: 'ktoś nie zauważył', tag: '90% to nie zgoda', tone: 'no' }, { name: 'pusta', desc: 'ktoś kliknął sam', tag: 'zgoda', tone: 'ok' }],
      note: 'Odmowa ma być tak samo łatwa.' }] },
    { plik: 'dowod', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Skan dowodu do usunięcia konta',
      alt: 'Użytkownik jest zalogowany.',
      rows: [{ name: 'logowanie', desc: 'wiesz, czyje to konto', tag: 'wystarcza', tone: 'ok' }, { name: 'skan dowodu', desc: 'nowy groźny plik u Ciebie', tag: 'za dużo', tone: 'no' }],
      note: 'Pytaj o więcej tylko przy wątpliwości.' }] },
    { plik: 'eksport', pytania: [31, 32, 33, 76], svg: ['warstwy', {
      title: 'Eksport danych Ali',
      alt: 'Rozmowa z nauczycielem.',
      rows: [{ name: 'wyniki Ali', desc: 'to jej dane', tag: 'zostaje', tone: 'ok' }, { name: 'wypowiedź Ali', desc: 'to jej dane', tag: 'zostaje', tone: 'ok' }, { name: 'uwaga o Janie', desc: 'to dane Jana', tag: 'ukryj', tone: 'no' }],
      note: 'Najczęściej mylą się wspólne rozmowy.' }] },
    { plik: 'dpia', pytania: [34, 35, 36, 67, 81], svg: ['przeplyw', {
      title: 'Kto porzuci kurs?',
      alt: 'Pomysł z oceną uczniów.',
      steps: [{ code: 'pomysł', lines: ['ocenia', 'także dzieci'], tone: 'no' }, { code: 'prościej', lines: ['przypomnienie', 'po 7 dniach?'], tone: 'ok' }, { code: 'DPIA', lines: ['ryzyko', 'i ochrona'], tone: 'net' }, { code: 'start', lines: ['dopiero', 'teraz'], tone: 'ok' }],
      note: 'Przed startem można jeszcze zmienić pomysł.' }] },
    { plik: 'oczy', pytania: [37, 38, 39, 68, 82], svg: ['warstwy', {
      title: 'Czyje ryzyko?',
      alt: 'Uczeń z etykietą: słaby.',
      rows: [{ name: 'firma', desc: 'kara i koszty', tag: 'inny dokument', tone: 'net' }, { name: 'uczeń', desc: 'stres i wstyd', tag: 'DPIA', tone: 'no' }, { name: 'uczeń', desc: 'gorsze traktowanie', tag: 'DPIA', tone: 'no' }],
      note: 'Wynik widzi opiekun i sama osoba.' }] },
    { plik: 'rola', pytania: [40, 41, 42, 66, 93, 94], svg: ['warstwy', {
      title: 'Kto decyduje, po co?',
      alt: 'Firma M i nasze adresy.',
      rows: [{ name: 'wysyła nasze maile', desc: 'na nasze polecenie', tag: 'przetwarza', tone: 'ok' }, { name: 'wysyła swoje reklamy', desc: 'sama wybrała cel', tag: 'administrator', tone: 'no' }],
      note: 'Napis w umowie nie zmienia faktów.' }] },
    { plik: 'cel', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Zapisali się na kurs',
      alt: 'A dostali oferty pracy.',
      steps: [{ code: 'zapis', lines: ['cel:', 'nauka'], tone: 'ok' }, { code: 'partner', lines: ['płaci', 'za listę'], tone: 'host' }, { code: 'nowy cel', lines: ['rekrutacja', 'bez podstawy'], tone: 'no' }, { code: 'decyzja', lines: ['lista', 'nie wychodzi'], tone: 'ok' }],
      note: 'To, że dane masz, nie daje prawa do wszystkiego.' }] },
    { plik: 'godziny', pytania: [46, 47, 48, 70, 71, 72, 99], svg: ['przeplyw', {
      title: '72 godziny liczą też weekend',
      alt: 'Naruszenie w piątek.',
      steps: [{ code: 'piątek 9:00', lines: ['stwierdzone', 'naruszenie'], tone: 'no' }, { code: 'weekend', lines: ['zegar', 'idzie dalej'], tone: 'host' }, { code: 'pon. 9:00', lines: ['koniec', 'terminu'], tone: 'no' }, { code: 'potem', lines: ['dosyłasz', 'resztę'], tone: 'ok' }],
      note: 'Najpierw zgłoś to, co wiesz.' }] },
    { plik: 'testy', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Skąd test bierze ludzi?',
      alt: 'Dostęp ma 30 osób.',
      rows: [{ name: 'kopia produkcji', desc: 'prawdziwi klienci', tag: '30 par oczu', tone: 'no' }, { name: 'zmienione nazwiska', desc: 'kody i daty zostają', tag: 'da się poznać', tone: 'host' }, { name: 'generator', desc: 'ludzie zmyśleni', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Test nie potrzebuje prawdziwej osoby.' }] },
    { plik: 'nazwisko', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Stare nazwisko w raporcie',
      alt: 'Dokąd idzie poprawka?',
      steps: [{ code: 'zapisz', lines: ['baza', 'ma nowe'], tone: 'ok' }, { code: 'hurtownia', lines: ['kopia', 'raz w roku'], tone: 'no' }, { code: 'raport', lines: ['pokazuje', 'stare'], tone: 'no' }, { code: 'co noc', lines: ['poprawka', 'dociera'], tone: 'ok' }],
      note: 'Zapisano to tylko pierwsze miejsce.' }] },
    { plik: 'mapa', pytania: [55, 56, 57, 79], svg: ['warstwy', {
      title: 'Jedna kropka na wsi',
      alt: 'Mapa kursantów.',
      rows: [{ name: 'miasto', desc: 'setki osób w polu', tag: 'pokaż', tone: 'ok' }, { name: 'wieś', desc: 'jedna osoba w polu', tag: 'ukryj', tone: 'no' }, { name: 'próg', desc: 'mniej niż 5 osób', tag: 'puste pole', tone: 'net' }],
      note: 'Mała grupa to prawie adres.' }] },
    { plik: 'kopie', pytania: [58, 59, 60, 90], svg: ['przeplyw', {
      title: 'Usunięta osoba wraca z kopii',
      alt: 'Po co lista usunięć?',
      steps: [{ code: 'kopia', lines: ['osoba', 'jeszcze jest'], tone: 'net' }, { code: 'maj', lines: ['osoba', 'usunięta'], tone: 'ok' }, { code: 'awaria', lines: ['kopia', 'przywraca ją'], tone: 'no' }, { code: 'lista', lines: ['usuwa', 'drugi raz'], tone: 'ok' }],
      note: 'Kopie też mają mieć datę końca.' }] },
    { plik: 'podstawa', pytania: [69, 89, 97], svg: ['warstwy', {
      title: 'Jaka podstawa?',
      alt: 'Nie wszystko jest zgodą.',
      rows: [{ name: 'konto i kurs', desc: 'ktoś kupił dostęp', tag: 'umowa', tone: 'ok' }, { name: 'faktura', desc: 'przepisy podatkowe', tag: 'obowiązek', tone: 'net' }, { name: 'newsletter', desc: 'kurs działa bez niego', tag: 'zgoda', tone: 'host' }],
      note: 'Dlatego faktura zostaje po usunięciu konta.' }] },
    { plik: 'zaokraglenie', pytania: [83, 84], svg: ['przeplyw', {
      title: 'Siedem osób, raport mówi pięć',
      alt: 'Dzielenie bez reszty.',
      steps: [{ code: '7 osób', lines: ['prawdziwa', 'liczba'], tone: 'net' }, { code: '7 / 5', lines: ['wynik', '1'], tone: 'host' }, { code: '1 razy 5', lines: ['raport', '5'], tone: 'ok' }, { code: '4 osoby', lines: ['ukryta', 'grupa'], tone: 'no' }],
      note: 'Nie podawaj nazwy ukrytej grupy.' }] },
    { plik: 'osiemdziesiat', pytania: [85, 86], svg: ['warstwy', {
      title: 'Odejmij i masz',
      alt: 'Średnia 71,0, potem 70,0.',
      rows: [{ name: '10 osób', desc: '10 razy 71', tag: '710', tone: 'net' }, { name: '9 osób', desc: '9 razy 70', tag: '630', tone: 'net' }, { name: 'kto odszedł?', desc: '710 minus 630', tag: '80', tone: 'no' }],
      note: 'Mniej dokładnie znaczy bezpieczniej.' }] },
    { plik: 'okres', pytania: [91], svg: ['warstwy', {
      title: 'Nowy kwartał, nowy numer',
      alt: 'HMAC z okresem w środku.',
      rows: [{ name: '1. kwartał', desc: 'ta sama Ala', tag: 'a81f', tone: 'net' }, { name: '2. kwartał', desc: 'ta sama Ala', tag: 'c07d', tone: 'ok' }, { name: 'bez okresu', desc: 'jeden numer przez lata', tag: 'cała historia', tone: 'no' }],
      note: 'Numery są przykładowe.' }] },
    { plik: 'urodziny', pytania: [95, 96], svg: ['warstwy', {
      title: 'Ile trzeba do życzeń?',
      alt: 'Data urodzenia.',
      rows: [{ name: 'dzień i miesiąc', desc: 'wystarczy na życzenia', tag: 'dobrowolnie', tone: 'ok' }, { name: 'pełna data', desc: 'sześć cyfr PESEL', tag: 'za dużo', tone: 'no' }],
      note: 'Wiek potwierdzi samo oświadczenie, jeśli przepisy na to pozwalają.' }] },
  ],
  '06': [
    { plik: 'lancuch', pytania: [1, 2, 3, 75, 76, 98], svg: ['przeplyw', {
      title: 'Dlaczego klient pyta o SBOM?',
      alt: 'Od ustawy do programisty.',
      steps: [{ code: 'ustawa', lines: ['obowiązki', 'dla elektrowni'], tone: 'net' }, { code: 'elektrownia', lines: ['sprawdza', 'dostawców'], tone: 'host' }, { code: 'umowa', lines: ['SBOM, telefon,', 'terminy'], tone: 'host' }, { code: 'studio', lines: ['daje', 'dowody'], tone: 'ok' }],
      note: 'Ustawa nie obejmuje studia, ale umowa tak.' }] },
    { plik: 'status', pytania: [4, 5, 6, 68, 69, 97], svg: ['warstwy', {
      title: 'Ta sama firma, dwa wyniki',
      alt: 'JavaQuest Studio, 60 osób.',
      rows: [{ name: 'pisze kod', desc: 'także dla elektrowni', tag: 'poza', tone: 'ok' }, { name: 'administruje u klientów', desc: 'ma dostęp do ich systemów', tag: 'ważny', tone: 'no' }],
      note: 'Zapytaj prawnika i weź odpowiedź na piśmie.' }] },
    { plik: 'biuro', pytania: [7, 8, 9, 78], svg: ['przeplyw', {
      title: 'Luka zgłoszona w sobotę',
      alt: 'Dokąd napisał badacz?',
      steps: [{ code: 'sobota', lines: ['mail na', 'biuro@'], tone: 'net' }, { code: 'dwa dni', lines: ['nikt', 'nie czyta'], tone: 'no' }, { code: 'security.txt', lines: ['adres', 'i dyżur'], tone: 'ok' }, { code: '4 godziny', lines: ['jest', 'odpowiedź'], tone: 'ok' }],
      note: 'Sprawdź to próbnym zgłoszeniem.' }] },
    { plik: 'miara', pytania: [10, 11, 12, 82], svg: ['warstwy', {
      title: 'Niezwłocznie, czyli kiedy?',
      alt: 'Od potwierdzenia luki.',
      rows: [{ name: 'krytyczna', desc: 'usuń albo daj obejście', tag: '7 dni', tone: 'no' }, { name: 'wysoka', desc: 'usuń', tag: '30 dni', tone: 'host' }, { name: 'średnia', desc: 'usuń', tag: '90 dni', tone: 'net' }],
      note: 'Najpierw próba, potem wpis do umowy.' }] },
    { plik: 'telefon', pytania: [13, 14, 15, 83, 87, 88, 91], svg: ['warstwy', {
      title: 'Ile czasu zostaje klientowi?',
      alt: 'Klient ma 24 godziny.',
      rows: [{ name: 'telefon po 1 h', desc: 'można spokojnie ocenić', tag: '23 h', tone: 'ok' }, { name: 'telefon po 12 h', desc: 'umówiony termin', tag: '12 h', tone: 'host' }, { name: 'telefon po 20 h', desc: 'pośpiech', tag: '4 h', tone: 'no' }, { name: 'telefon po 30 h', desc: 'już po terminie', tag: '-6 h', tone: 'no' }],
      note: 'Dzwoń przed gotową poprawką.' }] },
    { plik: 'sciezka', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Poprawka jest, luka też',
      alt: 'Trzy tygodnie do wdrożenia.',
      steps: [{ code: 'poprawka', lines: ['gotowa', 'w studiu'], tone: 'ok' }, { code: 'czekanie', lines: ['testy, podpis,', 'okno'], tone: 'no' }, { code: '3 tygodnie', lines: ['system nadal', 'dziurawy'], tone: 'no' }, { code: 'szybka droga', lines: ['próba', 'w 2 dni'], tone: 'ok' }],
      note: 'Drogę awaryjną przećwiczcie razem.' }] },
    { plik: 'audyt', pytania: [19, 20, 21, 55, 56, 57], svg: ['warstwy', {
      title: 'Ile pokazać klientowi?',
      alt: 'Studio robi jeden moduł.',
      rows: [{ name: 'nic', desc: 'klient nie ma dowodu', tag: 'za mało', tone: 'no' }, { name: 'moduł i jego proces', desc: 'wyniki, SBOM, audyt', tag: 'w sam raz', tone: 'ok' }, { name: 'cała firma, na stałe', desc: 'nowe wejście dla obcych', tag: 'za dużo', tone: 'no' }],
      note: 'Zapytaj, czego klient chce się dowiedzieć.' }] },
    { plik: 'iso', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'ISO 27001 i KSC',
      alt: 'Co już jest, a czego brak?',
      rows: [{ name: 'ryzyko i zasady', desc: 'jest w obu', tag: 'gotowe', tone: 'ok' }, { name: 'zgłoszenie przez S46', desc: 'tylko w ustawie', tag: 'brak', tone: 'no' }, { name: 'terminy 24 h i 72 h', desc: 'tylko w ustawie', tag: 'brak', tone: 'no' }],
      note: 'Zrób tabelę luk z osobą i datą.' }] },
    { plik: 'kierownik', pytania: [25, 26, 27, 71], svg: ['warstwy', {
      title: 'Co można oddać?',
      alt: 'Kierownik i administrator.',
      rows: [{ name: 'praca', desc: 'robi ją administrator', tag: 'można oddać', tone: 'ok' }, { name: 'decyzja o ryzyku', desc: 'podpisuje kierownik', tag: 'zostaje', tone: 'host' }, { name: 'odpowiedzialność', desc: 'także po piśmie', tag: 'zostaje', tone: 'no' }],
      note: 'Zadanie bez budżetu nie zostanie zrobione.' }] },
    { plik: 'szkolenie', pytania: [28, 29, 30, 72], svg: ['przeplyw', {
      title: 'Szkolenie co rok kalendarzowy',
      alt: 'Nie co 365 dni.',
      steps: [{ code: '2026', lines: ['szkolenie', 'jest wpis'], tone: 'ok' }, { code: '2027', lines: ['brak', 'wpisu'], tone: 'no' }, { code: '31.12.2027', lines: ['ostatni', 'dzień'], tone: 'host' }, { code: '2028', lines: ['potrzebny', 'nowy wpis'], tone: 'net' }],
      note: 'Zostaw dokument udziału.' }] },
    { plik: 'sbom', pytania: [31, 32, 33, 92], svg: ['warstwy', {
      title: 'SBOM do którego wydania?',
      alt: 'Od niego było 14 wydań.',
      rows: [{ name: 'wdrożone', desc: 'to działa u klienta', tag: '5.2.0', tone: 'net' }, { name: 'stary SBOM', desc: 'opisuje inny program', tag: 'starszy numer', tone: 'no' }, { name: 'dobry SBOM', desc: 'opisuje to, co działa', tag: '5.2.0', tone: 'ok' }],
      note: 'Porównaj numery, a nie daty plików.' }] },
    { plik: 'pytanie', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Czy ktoś użył podatnej funkcji?',
      alt: 'Co jest w logach?',
      rows: [{ name: 'czas i adres', desc: 'ktoś był', tag: 'nie wiadomo', tone: 'no' }, { name: 'do tego wersja', desc: 'czy miała lukę?', tag: 'wiadomo', tone: 'ok' }, { name: 'do tego funkcja', desc: 'czy ktoś jej użył?', tag: 'wiadomo', tone: 'ok' }],
      note: 'Odpowiedź ma powstać w godzinę.' }] },
    { plik: 'podwykonawca', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Kto naprawdę zmienił kod?',
      alt: 'Łańcuch ma jeszcze jedno ogniwo.',
      steps: [{ code: 'elektrownia', lines: ['zna tylko', 'studio'], tone: 'net' }, { code: 'studio', lines: ['zleca', 'dalej'], tone: 'host' }, { code: 'nieznany', lines: ['zmienia', 'kod'], tone: 'no' }, { code: 'zasada', lines: ['informacja', 'przed zmianą'], tone: 'ok' }],
      note: 'Trzymaj listę podwykonawców i dostępów.' }] },
    { plik: 'kogo', pytania: [40, 41, 42, 43, 44, 45, 85, 86], svg: ['warstwy', {
      title: 'Kogo obejmuje ustawa?',
      alt: 'Sektor, wielkość i wyjątki.',
      rows: [{ name: 'maszyny, 300 osób', desc: 'załącznik nr 2', tag: 'ważny', tone: 'host' }, { name: 'DNS, 8 osób', desc: 'wielkość nie ma znaczenia', tag: 'kluczowy', tone: 'no' }, { name: 'woda, 120 osób', desc: 'średnia firma, załącznik nr 1', tag: 'ważny', tone: 'host' }, { name: 'piekarnia, 15 osób', desc: 'za mała', tag: 'poza', tone: 'ok' }],
      note: 'Policz też obrót, bilans i powiązane firmy.' }] },
    { plik: 'nowy', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Firma, która dorosła później',
      alt: 'Nowy podmiot, styczeń 2027.',
      steps: [{ code: 'sty 2027', lines: ['spełnia', 'warunki'], tone: 'net' }, { code: '6 miesięcy', lines: ['wniosek', 'o wpis'], tone: 'host' }, { code: 'sty 2028', lines: ['obowiązki', 'po 12 miesiącach'], tone: 'ok' }, { code: 'sty 2029', lines: ['audyt, gdy', 'kluczowy'], tone: 'ok' }],
      note: 'Data 3.04.2027 jest dla objętych od początku.' }] },
    { plik: 'niezalezny', pytania: [49, 50, 51, 79], svg: ['warstwy', {
      title: 'Kto może sprawdzać?',
      alt: 'Liczy się ostatni rok.',
      rows: [{ name: 'administrator SZBI', desc: 'robi to teraz', tag: 'nie może', tone: 'no' }, { name: 'zmienił dział w maju', desc: 'robił to w tym roku', tag: 'nie może', tone: 'no' }, { name: 'uprawniona osoba obok', desc: 'nie robiła tych zadań', tag: 'może', tone: 'ok' }],
      note: 'Administrator może pokazywać i wyjaśniać.' }] },
    { plik: 'jira', pytania: [52, 53, 54, 81], svg: ['przeplyw', {
      title: 'Z 40 stron do jednego zadania',
      alt: 'Od przepisu do dowodu.',
      steps: [{ code: 'przepis', lines: ['reaguj na', 'podatności'], tone: 'net' }, { code: 'wymaganie', lines: ['skan', 'co noc'], tone: 'host' }, { code: 'osoba', lines: ['Darek', 'do marca'], tone: 'host' }, { code: 'dowód', lines: ['wynik', 'i data naprawy'], tone: 'ok' }],
      note: 'Jeden wpis, jedna rzecz do pokazania.' }] },
    { plik: 'daty', pytania: [58, 59, 60, 61, 63, 64, 80], svg: ['przeplyw', {
      title: 'Trzy ważne daty w ustawie',
      alt: 'Dla objętych od początku.',
      steps: [{ code: '3.04.2026', lines: ['ustawa', 'działa'], tone: 'net' }, { code: '3.04.2027', lines: ['obowiązki', 'z rozdziału 3'], tone: 'host' }, { code: '3.04.2028', lines: ['pierwszy audyt', 'kluczowych'], tone: 'host' }, { code: 'od tego dnia', lines: ['możliwe', 'główne kary'], tone: 'no' }],
      note: 'Zacznij dziś, bo praca trwa miesiące.' }] },
    { plik: 'zegar', pytania: [66, 67, 74], svg: ['przeplyw', {
      title: 'Incydent poważny',
      alt: 'Od wykrycia u klienta.',
      steps: [{ code: '24 h', lines: ['wczesne', 'ostrzeżenie'], tone: 'no' }, { code: '72 h', lines: ['zgłoszenie', 'incydentu'], tone: 'host' }, { code: 'miesiąc', lines: ['sprawozdanie', 'końcowe'], tone: 'net' }, { code: 'S46', lines: ['tędy', 'to wysyłasz'], tone: 'ok' }],
      note: 'Na początku wystarczy to, co już wiesz.' }] },
    { plik: 'kara', pytania: [73, 89, 90], svg: ['warstwy', {
      title: 'Wyższa z dwóch kwot',
      alt: 'Podmiot kluczowy.',
      rows: [{ name: 'przychód 300 mln', desc: '2% to 6 mln', tag: 'do 10 mln euro', tone: 'host' }, { name: 'przychód 900 mln', desc: '2% to 18 mln', tag: 'do 18 mln euro', tone: 'no' }, { name: 'ludzie bez prądu', desc: 'tego kara nie naprawi', tag: 'najważniejsze', tone: 'no' }],
      note: 'To górna granica, a nie przewidywana kara.' }] },
    { plik: 'trzybraki', pytania: [77, 93, 94], svg: ['przeplyw', {
      title: 'Trzy braki, jedna droga',
      alt: 'Od tego zacznij.',
      steps: [{ code: 'zgłoszenie', lines: ['kontakt', 'i dyżur'], tone: 'no' }, { code: 'naprawa', lines: ['terminy', 'i szybkie wydanie'], tone: 'no' }, { code: 'telefon', lines: ['fakty', 'dla klienta'], tone: 'no' }, { code: 'próba', lines: ['z klientem,', 'tydzień 4'], tone: 'ok' }],
      note: 'Przećwicz całą drogę, nie trzy osobne punkty.' }] },
    { plik: 'ci', pytania: [95, 96], svg: ['warstwy', {
      title: 'Co zrobi CI, a co człowiek?',
      alt: 'Dowody dla klienta.',
      rows: [{ name: 'SBOM i testy', desc: 'powstają przy budowaniu', tag: 'CI', tone: 'ok' }, { name: 'odtworzenie bazy', desc: 'skrypt uruchamia CI', tag: 'ocenia człowiek', tone: 'host' }, { name: 'szkolenie i telefon', desc: 'rozmowa ludzi', tag: 'człowiek', tone: 'net' }],
      note: 'Zielony kolor nie mówi, czy dane mają sens.' }] },
    { plik: 'zegary', pytania: [62, 99, 100], svg: ['warstwy', {
      title: 'Jeden incydent, kilku adresatów',
      alt: 'Kto zgłasza?',
      rows: [{ name: 'KSC', desc: 'podmiot kluczowy lub ważny', tag: '24 h i 72 h', tone: 'net' }, { name: 'RODO', desc: 'administrator danych', tag: '72 h', tone: 'host' }, { name: 'dziennik faktów', desc: 'ten sam dla wszystkich', tag: 'UTC', tone: 'ok' }],
      note: 'Fakty są jedne, a terminy różne.' }] },
  ],
  '07': [
    { plik: 'trzyklucze', pytania: [1, 2, 3, 66], svg: ['przeplyw', {
      title: 'Trzy klucze, trzy pobrania',
      alt: 'Odpowiedź gubi się po pobraniu.',
      steps: [{ code: 'klucz 1', lines: ['pobrano,', 'cisza'], tone: 'no' }, { code: 'klucz 2', lines: ['pobrano,', 'cisza'], tone: 'no' }, { code: 'klucz 3', lines: ['pobrano,', 'cisza'], tone: 'no' }, { code: 'jeden klucz', lines: ['trzy próby,', 'jedno pobranie'], tone: 'ok' }],
      note: 'Klucz zapisz razem z zamówieniem.' }] },
    { plik: 'nieznana', pytania: [4, 5, 6, 46, 47, 48, 64], svg: ['warstwy', {
      title: 'Co mówi operator?',
      alt: 'I co wolno zapisać.',
      rows: [{ name: '200', desc: 'pobrano', tag: 'POTWIERDZONA', tone: 'ok' }, { name: '402', desc: 'brak środków', tag: 'ODRZUCONA', tone: 'net' }, { name: '500', desc: 'coś się zepsuło', tag: 'NIEZNANA', tone: 'no' }, { name: 'cisza', desc: 'może pobrano, może nie', tag: 'NIEZNANA', tone: 'no' }],
      note: 'Zapytaj o stan tym samym kluczem.' }] },
    { plik: 'watki', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Operator wolny, katalog stoi',
      alt: 'Kto podaje listę kursów?',
      rows: [{ name: 'wspólna pula', desc: 'wszyscy czekają na operatora', tag: 'katalog stoi', tone: 'no' }, { name: 'osobna pula i limit', desc: 'czekają tylko płatności', tag: 'katalog działa', tone: 'ok' }],
      note: 'Procesor może się wtedy nudzić.' }] },
    { plik: 'kolejka', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Bezpiecznik z kolejką',
      alt: 'Operator wraca po minucie.',
      steps: [{ code: 'awaria', lines: ['operator', 'milczy'], tone: 'no' }, { code: 'przerwa', lines: ['zamówienia', 'do kolejki'], tone: 'host' }, { code: 'powrót', lines: ['pytasz', 'o każde'], tone: 'net' }, { code: 'koniec', lines: ['w kolejce', 'zero'], tone: 'ok' }],
      note: 'Bez kolejki zamówienia giną.' }] },
    { plik: 'zapas', pytania: [13, 14, 15, 89, 90], svg: ['przeplyw', {
      title: 'Dwaj operatorzy, jeden budynek',
      alt: 'Skąd działa zapas?',
      steps: [{ code: 'operator A', lines: ['chmura X,', 'region 1'], tone: 'net' }, { code: 'operator B', lines: ['chmura X,', 'region 1'], tone: 'net' }, { code: 'awaria', lines: ['region 1', 'nie działa'], tone: 'no' }, { code: 'wynik', lines: ['nie ma', 'obu'], tone: 'no' }],
      note: 'W próbie wyłącz całe miejsce.' }] },
    { plik: 'wyjscie', pytania: [16, 17, 18, 76, 87, 88], svg: ['warstwy', {
      title: 'Czy da się odejść?',
      alt: 'Zapis w umowie i próba.',
      rows: [{ name: 'format producenta', desc: 'nikt go nie czyta', tag: 'na papierze', tone: 'no' }, { name: 'CSV z opisem pól', desc: 'wczytany gdzie indziej', tag: 'da się', tone: 'ok' }, { name: 'salda po imporcie', desc: 'te same kwoty', tag: 'sprawdzone', tone: 'ok' }],
      note: 'W czasie przenosin stara usługa nadal działa.' }] },
    { plik: 'sms', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Kogo brakuje na liście?',
      alt: 'Dostawcy modułu płatności.',
      rows: [{ name: 'w pamięci zespołu', desc: 'operator i chmura', tag: '2 firmy', tone: 'host' }, { name: 'w ruchu i fakturach', desc: 'operator, chmura i SMS', tag: '3 firmy', tone: 'ok' }],
      note: 'Mała firma też widzi numery klientów.' }] },
    { plik: 'dwieglowy', pytania: [22, 23, 24, 91], svg: ['przeplyw', {
      title: 'Kto powiedział tak?',
      alt: 'Zmiana w module banku.',
      steps: [{ code: 'Bartek', lines: ['pisze', 'zmianę'], tone: 'net' }, { code: 'Bartek', lines: ['nie zatwierdza', 'swojej'], tone: 'no' }, { code: 'Celina', lines: ['czyta', 'i zatwierdza'], tone: 'ok' }, { code: 'automat', lines: ['wdraża', 'po zgodzie'], tone: 'ok' }],
      note: 'Historia PR ma to pokazywać.' }] },
    { plik: 'laptop', pytania: [25, 26, 27, 75, 92], svg: ['warstwy', {
      title: 'Klienci na laptopie testera',
      alt: 'Skąd test bierze dane?',
      rows: [{ name: 'kopia produkcji', desc: 'prawdziwe numery', tag: 'wyciek czeka', tone: 'no' }, { name: 'dane zastępcze', desc: 'nie wskazują osoby', tag: 'można', tone: 'host' }, { name: 'dane losowe', desc: 'nikogo nie dotyczą', tag: 'najlepiej', tone: 'ok' }],
      note: 'Prawdziwe tylko wyjątkowo, z terminem.' }] },
    { plik: 'pilna', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Skrót na jeden wieczór',
      alt: 'Poprawka awaryjna.',
      steps: [{ code: 'wieczór', lines: ['poprawka', 'bez testów'], tone: 'host' }, { code: 'rejestr', lines: ['co ominięto', 'i kto wróci'], tone: 'net' }, { code: '5 dni', lines: ['przegląd', 'i test'], tone: 'ok' }, { code: '2 miesiące', lines: ['nikt', 'nie wrócił'], tone: 'no' }],
      note: 'Wybierz trzeci krok, nie czwarty.' }] },
    { plik: 'wolna', pytania: [31, 32, 33, 77], svg: ['warstwy', {
      title: 'Wyłączona czy wolna?',
      alt: 'Co robi wątek?',
      rows: [{ name: 'wyłączona', desc: 'błąd od razu', tag: 'wątek wolny', tone: 'host' }, { name: 'wolna, 40 sekund', desc: 'czeka cały czas', tag: 'wątek zajęty', tone: 'no' }, { name: 'wolna, z limitem', desc: 'przestaje czekać', tag: 'wątek wolny', tone: 'ok' }],
      note: 'Ćwicz też wolną odpowiedź.' }] },
    { plik: 'dora4h', pytania: [34, 35, 36, 68, 69], svg: ['przeplyw', {
      title: 'Dwa terminy, liczy się wcześniejszy',
      alt: 'Wstępne powiadomienie.',
      steps: [{ code: '8:00', lines: ['bank', 'się dowiaduje'], tone: 'net' }, { code: '10:00', lines: ['uznaje', 'za poważny'], tone: 'no' }, { code: '14:00', lines: ['4 godziny', 'od uznania'], tone: 'no' }, { code: 'jutro 8:00', lines: ['24 godziny', 'od wiedzy'], tone: 'host' }],
      note: 'Tutaj wysyłasz przed 14:00.' }] },
    { plik: 'kto', pytania: [37, 38, 39, 70, 78, 100], svg: ['warstwy', {
      title: 'Kto co robi?',
      alt: 'Incydent w module płatności.',
      rows: [{ name: 'studio', desc: 'czas, wersje, skutek', tag: 'daje fakty', tone: 'ok' }, { name: 'bank', desc: 'ocenia i zgłasza', tag: 'odpowiada', tone: 'no' }, { name: 'chmura', desc: 'naprawia swoją część', tag: 'pomaga', tone: 'net' }],
      note: 'Pracę można zlecić, odpowiedzialności nie.' }] },
    { plik: 'tlpt', pytania: [40, 41, 42, 73], svg: ['warstwy', {
      title: 'Pentest i TLPT',
      alt: 'To nie są dwie nazwy tego samego.',
      rows: [{ name: 'pentest', desc: 'trzy dni, środowisko testowe', tag: 'zwykły test', tone: 'net' }, { name: 'TLPT', desc: 'żywe systemy, prawdziwe zagrożenia', tag: 'raz na 3 lata', tone: 'no' }, { name: 'kto robi TLPT?', desc: 'wskazane podmioty', tag: 'nie każdy', tone: 'host' }],
      note: 'Nazwij raport tak, jak wyglądał test.' }] },
    { plik: 'siedem', pytania: [43, 44, 45, 80], svg: ['warstwy', {
      title: 'Strona działa, brakuje siedmiu',
      alt: 'Trzy listy płatności.',
      rows: [{ name: 'baza po odtworzeniu', desc: 'kopia sprzed awarii', tag: 'o 7 mniej', tone: 'no' }, { name: 'operator', desc: 'to, co pobrał', tag: 'pełna lista', tone: 'ok' }, { name: 'bank', desc: 'to, co przelano', tag: 'pełna lista', tone: 'ok' }],
      note: 'Porównaj listy, a nie same sumy.' }] },
    { plik: 'odmowa', pytania: [49, 50, 51, 67, 79, 83, 84], svg: ['warstwy', {
      title: 'Co liczy bezpiecznik?',
      alt: 'Próg 2, przerwa 30 sekund.',
      rows: [{ name: '402, brak środków', desc: 'operator odpowiedział', tag: 'licznik 0', tone: 'ok' }, { name: '500 albo cisza', desc: 'nie wiadomo, co się stało', tag: 'licznik +1', tone: 'host' }, { name: 'dwa takie z rzędu', desc: 'nie pytaj przez 30 s', tag: 'przerwa', tone: 'no' }],
      note: 'Po pełnych 30 sekundach znów wolno.' }] },
    { plik: 'art30', pytania: [52, 53, 54, 71, 72], svg: ['warstwy', {
      title: 'Dwie listy z art. 30',
      alt: 'Umowa studia z bankiem.',
      rows: [{ name: 'ust. 2', desc: 'każda usługa ICT', tag: 'jest 6 z 9', tone: 'host' }, { name: 'ust. 3', desc: 'krytyczna lub istotna funkcja', tag: 'jest 1 z 6', tone: 'no' }, { name: 'płatności', desc: 'wspierają krytyczną funkcję', tag: 'obie listy', tone: 'net' }],
      note: 'Nagłówek bez treści się nie liczy.' }] },
    { plik: 'komunikat', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: 'Co widzi klient?',
      alt: 'Jeden komunikat na stan.',
      rows: [{ name: 'POTWIERDZONA', desc: 'opłacone', tag: 'koniec', tone: 'ok' }, { name: 'ODRZUCONA', desc: 'nie pobrano, spróbuj ponownie', tag: 'można płacić', tone: 'net' }, { name: 'NIEZNANA', desc: 'sprawdzamy, nie płać ponownie', tag: 'czekaj', tone: 'no' }],
      note: 'Podaj godzinę następnej wiadomości.' }] },
    { plik: 'rejestr', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Rejestr nie lubi czekać',
      alt: 'Dostawcy zmieniają się co kwartał.',
      steps: [{ code: 'nowy', lines: ['dostawca', 'wybrany'], tone: 'net' }, { code: 'rejestr', lines: ['wpis', 'i ocena'], tone: 'host' }, { code: 'start', lines: ['dopiero', 'teraz'], tone: 'ok' }, { code: 'kwartał', lines: ['przegląd', 'i test'], tone: 'ok' }],
      note: 'Projekt się kończy, ryzyko nie.' }] },
    { plik: 'lab', pytania: [65, 81], svg: ['warstwy', {
      title: 'Skąd 40 nadmiarowych pobrań?',
      alt: 'Prosty program, 80 klientów.',
      rows: [{ name: 'utracona odpowiedź', desc: '20 klientów', tag: 'po 3 pobrania', tone: 'host' }, { name: 'razem', desc: '20 razy 3', tag: '60', tone: 'no' }, { name: 'należało się', desc: '20 razy 1', tag: '20', tone: 'ok' }, { name: 'za dużo', desc: '60 minus 20', tag: '40', tone: 'no' }],
      note: 'Policz to z księgi operatora.' }] },
    { plik: 'restart', pytania: [82], svg: ['przeplyw', {
      title: 'Klucz musi przeżyć restart',
      alt: 'Aplikacja pada w środku.',
      steps: [{ code: 'klucz', lines: ['zapisany', 'w bazie'], tone: 'ok' }, { code: 'płatność', lines: ['wysłana', 'do operatora'], tone: 'net' }, { code: 'restart', lines: ['pamięć', 'pusta'], tone: 'no' }, { code: 'ten sam', lines: ['klucz', 'z bazy'], tone: 'ok' }],
      note: 'Klucz tylko w pamięci da drugie pobranie.' }] },
    { plik: 'terminy', pytania: [85, 86], svg: ['przeplyw', {
      title: 'Od 15:00 do końca',
      alt: 'Bank wiedział od 9:00.',
      steps: [{ code: '15:00', lines: ['uznano', 'za poważny'], tone: 'no' }, { code: 'do 19:00', lines: ['wstępne', 'powiadomienie'], tone: 'no' }, { code: '72 h', lines: ['od wysłania,', 'śródokresowe'], tone: 'host' }, { code: 'miesiąc', lines: ['potem', 'końcowe'], tone: 'net' }],
      note: 'Każdy krok liczysz od poprzedniego.' }] },
    { plik: 'sast', pytania: [74, 95, 96], svg: ['warstwy', {
      title: 'Czego nie widzi SAST?',
      alt: 'Dowody dla banku.',
      rows: [{ name: 'SAST', desc: 'czyta kod, nie uruchamia', tag: 'błędy w kodzie', tone: 'net' }, { name: 'test w działaniu', desc: 'aplikacja pod atakiem', tag: 'zachowanie', tone: 'ok' }, { name: '10 zmian', desc: 'czy proces działa zawsze', tag: 'próbka', tone: 'host' }],
      note: 'Jeden raport nie wystarczy.' }] },
    { plik: 'rtorpo', pytania: [97, 98], svg: ['warstwy', {
      title: 'Przerwa i zguba',
      alt: 'Płatności w przykładzie.',
      rows: [{ name: 'RTO 1 h', desc: 'usługa może stać', tag: 'godzinę', tone: 'host' }, { name: 'RPO 0', desc: 'przyjęte polecenie', tag: 'nie ginie', tone: 'ok' }, { name: 'skąd te liczby?', desc: 'BIA i właściciel', tag: 'nie z DORA', tone: 'net' }],
      note: 'RPO 0 nie obiecuje pracy bez przerwy.' }] },
  ],
  '08': [
    { plik: 'okres', pytania: [1, 2, 3, 67, 68], svg: ['warstwy', {
      title: 'Jeden dzień i cały kwartał',
      alt: '60 zmian w labie.',
      rows: [{ name: 'ostatnia zmiana', desc: 'przegląd, testy i SBOM', tag: 'wszystko jest', tone: 'ok' }, { name: 'przegląd w kwartale', desc: 'brak przy 4', tag: '56 z 60', tone: 'no' }, { name: 'testy w kwartale', desc: 'brak przy 1', tag: '59 z 60', tone: 'host' }, { name: 'SBOM w kwartale', desc: 'brak przy 1', tag: '59 z 60', tone: 'host' }],
      note: 'Razem 6 odstępstw, których nie widać na zrzucie.' }] },
    { plik: 'zero', pytania: [4, 5, 6, 69, 82, 83], svg: ['warstwy', {
      title: '0 błędów z 0 rekordów',
      alt: 'Token do Git wygasł.',
      rows: [{ name: '60 rekordów, 0 błędów', desc: 'sprawdzono', tag: 'DZIALA', tone: 'ok' }, { name: '60 rekordów, 6 błędów', desc: 'sprawdzono', tag: 'WYJATKI', tone: 'host' }, { name: '0 rekordów, 0 błędów', desc: 'nic nie sprawdzono', tag: 'BRAK_DANYCH', tone: 'no' }],
      note: 'Pokazuj liczbę rekordów obok wyniku.' }] },
    { plik: 'klaster', pytania: [7, 8, 9, 70], svg: ['warstwy', {
      title: '63 wdrożenia, 60 zmian',
      alt: 'Skąd wziąć pełną listę?',
      rows: [{ name: 'Git', desc: 'zna to, co przez niego przeszło', tag: '60', tone: 'host' }, { name: 'klaster', desc: 'zna to, co naprawdę działa', tag: '63', tone: 'ok' }, { name: 'różnica', desc: 'zrobione ręcznie', tag: '3 bez kontroli', tone: 'no' }],
      note: 'Listę bierz z klastra, potem szukaj zmiany w Git.' }] },
    { plik: 'iso', pytania: [10, 11, 12, 80, 85, 86], svg: ['warstwy', {
      title: 'Certyfikat ISO, ale czego?',
      alt: 'Zakres na papierze.',
      rows: [{ name: 'biuro sprzedaży', desc: 'jest w zakresie', tag: 'sprawdzone', tone: 'ok' }, { name: 'Twój hosting', desc: 'nie ma go w zakresie', tag: 'nie wiadomo', tone: 'no' }, { name: 'Twoje MFA', desc: 'dostawca go nie włączy', tag: 'Twoja część', tone: 'host' }],
      note: 'Najpierw firma, zakres i daty.' }] },
    { plik: 'typy', pytania: [13, 14, 15, 63, 64], svg: ['warstwy', {
      title: 'SOC 2: dzień czy pół roku?',
      alt: 'Klient pyta o półrocze.',
      rows: [{ name: 'typ I', desc: '1 września', tag: 'jeden dzień', tone: 'host' }, { name: 'typ II', desc: 'np. styczeń-czerwiec', tag: 'cały okres', tone: 'ok' }, { name: 'dwa razy typ I', desc: 'dwa osobne dni', tag: 'to nie okres', tone: 'no' }],
      note: 'Napis na okładce jest prawie taki sam.' }] },
    { plik: 'wyjatek', pytania: [16, 17, 18, 87], svg: ['warstwy', {
      title: 'Dobra opinia i wyjątek',
      alt: '2 z 25 odejść.',
      rows: [{ name: 'zasada', desc: 'zamknij konto', tag: 'w 1 dzień', tone: 'net' }, { name: '23 odejścia', desc: 'na czas', tag: 'dobrze', tone: 'ok' }, { name: '2 odejścia', desc: 'konto działało', tag: '9 dni', tone: 'no' }],
      note: 'Zapytaj, czy były to konta administratorów.' }] },
    { plik: 'ramka', pytania: [19, 20, 21, 72, 73, 89, 90], svg: ['warstwy', {
      title: 'Kto widzi numer karty?',
      alt: 'Trzy sposoby płatności.',
      rows: [{ name: 'własny formularz', desc: 'skrypt sklepu czyta numer', tag: 'najgorzej', tone: 'no' }, { name: 'ramka operatora', desc: 'skrypt może ją zakryć', tag: 'lepiej', tone: 'host' }, { name: 'przekierowanie', desc: 'można podmienić adres', tag: 'lepiej', tone: 'host' }],
      note: 'Twoja strona nadal wpływa na płatność.' }] },
    { plik: 'cvc', pytania: [22, 23, 24, 65], svg: ['przeplyw', {
      title: 'CVC sprzed roku',
      alt: 'Gdzie się zachował?',
      steps: [{ code: 'formularz', lines: ['CVC', 'do płatności'], tone: 'net' }, { code: 'log', lines: ['zapisał', 'całe żądanie'], tone: 'no' }, { code: 'kopia', lines: ['trzyma', 'ten log'], tone: 'no' }, { code: 'naprawa', lines: ['usuń dane', 'i przyczynę'], tone: 'ok' }],
      note: 'Zaszyfrowanego CVC też nie wolno trzymać.' }] },
    { plik: 'skrot', pytania: [25, 26, 27, 79], svg: ['przeplyw', {
      title: 'Ktoś dopisał przegląd',
      alt: 'Skrót paczki dowodów.',
      steps: [{ code: 'paczka', lines: ['skrót', 'b38f...'], tone: 'ok' }, { code: 'dopisek', lines: ['jeden', 'przegląd'], tone: 'no' }, { code: 'nowy skrót', lines: ['inny:', '6132...'], tone: 'no' }, { code: 'wzorzec', lines: ['leży poza', 'zasięgiem autora'], tone: 'ok' }],
      note: 'Bez pierwszej kopii nie ma z czym porównać.' }] },
    { plik: 'jeden', pytania: [28, 29, 30, 71, 93, 94], svg: ['warstwy', {
      title: 'Jeden dowód, trzy adresy',
      alt: 'Każdą zmianę ocenia ktoś inny.',
      rows: [{ name: 'ISO 27001', desc: 'przegląd i zmiany', tag: '8.28, 8.32', tone: 'net' }, { name: 'SOC 2', desc: 'zmiany', tag: 'CC8.1', tone: 'ok' }, { name: 'PCI DSS', desc: 'tylko systemy w zakresie', tag: '6.2.3, 6.5.1', tone: 'host' }],
      note: 'Zakres sprawdź przy każdej ramie.' }] },
    { plik: 'polityka', pytania: [31, 32, 33, 78], svg: ['warstwy', {
      title: 'Napisane i zrobione',
      alt: 'Przegląd kont co kwartał.',
      rows: [{ name: 'polityka', desc: 'chcemy przeglądać', tag: 'zamiar', tone: 'host' }, { name: 'spotkanie w kalendarzu', desc: 'może się odbyło', tag: 'za mało', tone: 'no' }, { name: 'lista z decyzjami', desc: 'kto, co, kiedy usunięto', tag: 'dowód', tone: 'ok' }],
      note: 'Poproś o wynik, a nie o zasadę.' }] },
    { plik: 'autor', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Czy ktoś, czy ktoś inny?',
      alt: 'Reguła przeglądu.',
      rows: [{ name: 'Bartek i Celina', desc: 'dwie różne osoby', tag: 'dobrze', tone: 'ok' }, { name: 'Darek i Darek', desc: 'sam siebie sprawdził', tag: 'wyjątek', tone: 'no' }, { name: 'Bartek i puste', desc: 'nikt nie sprawdził', tag: 'wyjątek', tone: 'no' }],
      note: 'Sprawdź regułę na złym przykładzie.' }] },
    { plik: 'przedaudytem', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Skan tylko przed audytem',
      alt: 'Luka czekała pięć miesięcy.',
      steps: [{ code: 'audyt', lines: ['skan', 'czysty'], tone: 'ok' }, { code: 'miesiąc 1', lines: ['nowa', 'luka'], tone: 'no' }, { code: 'miesiąc 6', lines: ['następny', 'skan'], tone: 'host' }, { code: 'lepiej', lines: ['co noc', 'i przy wydaniu'], tone: 'ok' }],
      note: 'Luka nie czeka na audyt.' }] },
    { plik: 'tokeny', pytania: [40, 41, 42, 97, 98], svg: ['warstwy', {
      title: 'Ile dać audytorowi?',
      alt: 'Pytanie: czy role mają właściciela?',
      rows: [{ name: 'konto, rola, decyzja', desc: 'odpowiada na pytanie', tag: 'daj', tone: 'ok' }, { name: 'liczba kont', desc: 'zgadza się z systemem', tag: 'daj', tone: 'ok' }, { name: 'hasła, skróty, tokeny', desc: 'niepotrzebne do ról', tag: 'nie dawaj', tone: 'no' }],
      note: 'Za duży dowód to nowy wyciek.' }] },
    { plik: 'soa', pytania: [43, 44, 45, 61, 62], svg: ['warstwy', {
      title: 'Nie dotyczy, ale dlaczego?',
      alt: 'Deklaracja stosowania, 93 pozycje.',
      rows: [{ name: 'nie dotyczy', desc: 'pusto obok', tag: 'pytanie', tone: 'no' }, { name: 'nie dotyczy', desc: 'nie mamy własnej serwerowni', tag: 'decyzja', tone: 'ok' }, { name: 'stosujemy', desc: 'wynik odtworzenia kopii', tag: 'dowód', tone: 'ok' }],
      note: 'Jedno zdanie powodu wystarczy.' }] },
    { plik: 'probka', pytania: [46, 47, 48, 95, 96], svg: ['warstwy', {
      title: 'Szansa, że nic nie zobaczysz',
      alt: '60 zmian, 6 złych.',
      rows: [{ name: 'losujesz 5', desc: 'wszystkie wyglądają dobrze', tag: '57,9%', tone: 'no' }, { name: 'losujesz 10', desc: 'wszystkie wyglądają dobrze', tag: '31,7%', tone: 'host' }, { name: 'losujesz 25', desc: 'wszystkie wyglądają dobrze', tag: '3,2%', tone: 'net' }, { name: 'sprawdzasz 60', desc: 'automat widzi każdą', tag: '0%', tone: 'ok' }],
      note: 'Człowiek ocenia, czy przegląd był mądry.' }] },
    { plik: 'miesiac', pytania: [49, 50, 51, 74], svg: ['przeplyw', {
      title: 'Kwartał to za długo',
      alt: 'Krytyczna poprawka, PCI 6.3.3.',
      steps: [{ code: '1 marca', lines: ['wydana', 'poprawka'], tone: 'net' }, { code: 'do 1.04', lines: ['ma', 'działać'], tone: 'ok' }, { code: 'maj', lines: ['luka', 'po terminie'], tone: 'no' }, { code: '30.06', lines: ['plan firmy:', 'koniec kwartału'], tone: 'no' }],
      note: 'Zadanie w Jirze nie instaluje poprawki.' }] },
    { plik: 'plot', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czyje to MFA?',
      alt: 'Raport SOC 2 dostawcy.',
      rows: [{ name: 'konta dostawcy', desc: 'pilnuje dostawca', tag: 'zrobione', tone: 'ok' }, { name: 'konta klienta', desc: 'pilnuje klient', tag: 'brak MFA', tone: 'no' }],
      note: 'Przeczytaj rozdział o kontrolach klienta.' }] },
    { plik: 'noc', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Zmiana o trzeciej w nocy',
      alt: 'Wyjątek, który ktoś zamknął.',
      steps: [{ code: '3:00', lines: ['dyżurny', 'naprawia'], tone: 'host' }, { code: 'zapis', lines: ['powód', 'i decyzja'], tone: 'net' }, { code: '2 dni', lines: ['ocena', 'innej osoby'], tone: 'ok' }, { code: 'koniec', lines: ['wyjątek', 'zamknięty'], tone: 'ok' }],
      note: 'Nie wpisuj przeglądu z nocną datą.' }] },
    { plik: 'nazwa', pytania: [58, 59, 60, 88], svg: ['warstwy', {
      title: 'Jak to się nazywa?',
      alt: 'Trzy różne papiery.',
      rows: [{ name: 'ISO 27001', desc: 'ocena systemu zarządzania', tag: 'certyfikat', tone: 'net' }, { name: 'SOC 2', desc: 'opinia biegłego', tag: 'raport', tone: 'ok' }, { name: 'bridge letter', desc: 'słowo samego dostawcy', tag: 'list', tone: 'host' }],
      note: 'Logo z napisem certyfikat SOC 2 wprowadza w błąd.' }] },
    { plik: 'logi', pytania: [75, 76], svg: ['warstwy', {
      title: 'Ile trzymać logi?',
      alt: 'PCI DSS 10.5.1.',
      rows: [{ name: 'ostatnie 3 miesiące', desc: 'otwierasz od razu', tag: 'pod ręką', tone: 'ok' }, { name: 'do 12 miesięcy', desc: 'mogą leżeć w archiwum', tag: 'do odtworzenia', tone: 'host' }],
      note: 'Włamanie bywa odkryte po miesiącach.' }] },
    { plik: 'trzydziesci', pytania: [77, 99, 100], svg: ['przeplyw', {
      title: '30 dni od zrzutów do programu',
      alt: 'Jedna kontrola na początek.',
      steps: [{ code: 'dni 1-7', lines: ['jedno zdanie', 'i dane'], tone: 'net' }, { code: 'dni 8-15', lines: ['reguła', 'i wyjątki'], tone: 'host' }, { code: 'dni 16-22', lines: ['kopia', 'i alarm'], tone: 'host' }, { code: 'dni 23-30', lines: ['ktoś inny', 'powtarza'], tone: 'ok' }],
      note: 'Sukces: ten sam wynik bez Twojej pomocy.' }] },
    { plik: 'obejscie', pytania: [91, 92], svg: ['warstwy', {
      title: 'Cztery zmiany bez przeglądu',
      alt: 'Co wiemy na pewno?',
      rows: [{ name: 'fakt', desc: '56 z 60 miało przegląd', tag: 'zawiodła', tone: 'no' }, { name: 'włamanie?', desc: 'tego dane nie mówią', tag: 'sprawdź 4 zmiany', tone: 'host' }, { name: 'naprawa', desc: 'próba obejścia się nie udaje', tag: 'nowe dane', tone: 'ok' }],
      note: 'Otwarte drzwi to jeszcze nie złodziej.' }] },
  ],
  '09': [
    { plik: 'suma', pytania: [1, 2, 3, 64, 65, 66], svg: ['warstwy', {
      title: 'Różnica 1, a spraw 5',
      alt: 'Git 240, platforma 241.',
      rows: [{ name: 'r1, r2, r3', desc: 'wdrożenia bez zmiany', tag: '+3', tone: 'no' }, { name: 'c11, c90', desc: 'zmiany bez wdrożenia', tag: '-2', tone: 'host' }, { name: 'podsumowanie', desc: 'plus trzy minus dwa', tag: '+1', tone: 'net' }],
      note: 'Łącz po numerach, nie po sumach.' }] },
    { plik: 'r1', pytania: [4, 5, 6, 82, 85, 86], svg: ['przeplyw', {
      title: 'Skąd wziął się obraz r1?',
      alt: 'Nie ma go w Gicie.',
      steps: [{ code: 'zachowaj', lines: ['logi i skrót', 'obrazu'], tone: 'net' }, { code: 'zapytaj', lines: ['kto i kiedy', 'wdrożył?'], tone: 'host' }, { code: 'znany', lines: ['przegląd', 'po fakcie'], tone: 'ok' }, { code: 'nieznany', lines: ['jak przy', 'włamaniu'], tone: 'no' }],
      note: 'Nie dopisuj commita, żeby się zgadzało.' }] },
    { plik: 'ktowybiera', pytania: [7, 8, 9, 70], svg: ['warstwy', {
      title: 'Kto wybrał te pięć zmian?',
      alt: 'Lista ma 240.',
      rows: [{ name: 'Bartek', desc: 'pokazał najlepsze', tag: 'wzorowe', tone: 'no' }, { name: 'audytor', desc: 'wybrał z pełnej listy', tag: 'różne', tone: 'ok' }],
      note: 'Metodę wyboru zapisz w raporcie.' }] },
    { plik: 'awaryjne', pytania: [10, 11, 12, 67, 68, 81], svg: ['warstwy', {
      title: '25 zmian na dwa sposoby',
      alt: '10 awaryjnych wśród 240.',
      rows: [{ name: 'czysty los', desc: 'pomija złe awaryjne', tag: 'w 64,2% prób', tone: 'no' }, { name: 'według ryzyka', desc: 'bierze wszystkie 10', tag: 'nie pominie', tone: 'ok' }],
      note: 'Mała i groźna grupa wchodzi cała.' }] },
    { plik: 'srednia', pytania: [13, 14, 15, 69, 89, 90], svg: ['warstwy', {
      title: 'Czy 20% zmian jest złych?',
      alt: 'Próbka 25, w niej 5 złych.',
      rows: [{ name: '5 z 25', desc: 'celowo trudne zmiany', tag: '20%', tone: 'no' }, { name: 'szacunek z wagami', desc: '7 z 240', tag: '2,9%', tone: 'host' }, { name: 'prawda w labie', desc: '9 z 240', tag: '3,75%', tone: 'ok' }],
      note: 'Podaj wynik każdej grupy osobno.' }] },
    { plik: 'niezaleznosc', pytania: [16, 17, 18, 74, 92], svg: ['warstwy', {
      title: 'Kto może ocenić?',
      alt: 'Wdrożenia z zeszłego miesiąca.',
      rows: [{ name: 'Celina', desc: 'sama je robiła', tag: 'odpowiada', tone: 'host' }, { name: 'Marek', desc: 'nie brał udziału', tag: 'ocenia', tone: 'ok' }, { name: 'autor poprawki', desc: 'chce, żeby działała', tag: 'nie zamyka', tone: 'no' }],
      note: 'Dziś inna praca, ale liczy się badany okres.' }] },
    { plik: 'ustnie', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Ewa pamięta, że się zgodziła',
      alt: 'Osiem miesięcy temu.',
      rows: [{ name: 'rozmowa', desc: 'pamięć Ewy', tag: 'słaby ślad', tone: 'host' }, { name: 'mail z tamtego dnia', desc: 'drugi, niezależny ślad', tag: 'dowód', tone: 'ok' }, { name: 'raport bez maila', desc: 'zgoda ustna, zapisu brak', tag: 'prawda', tone: 'net' }],
      note: 'Nie pisz więcej, niż wiesz.' }] },
    { plik: 'data', pytania: [22, 23, 24, 79], svg: ['warstwy', {
      title: 'Marzec wpisany w grudniu',
      alt: 'Bartek chciał pomóc.',
      rows: [{ name: 'dziś, data marcowa', desc: 'historia systemu to pokaże', tag: 'fałsz', tone: 'no' }, { name: 'dziś, data dzisiejsza', desc: 'przeglądu wtedy nie było', tag: 'uczciwy brak', tone: 'ok' }],
      note: 'Jedna zła data psuje wiarę w pozostałe.' }] },
    { plik: 'ustalenie', pytania: [25, 26, 27, 61, 63, 71, 87, 88], svg: ['przeplyw', {
      title: 'Zamiast: proces jest zły',
      alt: 'Zmiany bazy.',
      steps: [{ code: 'stan', lines: ['3 z 30', 'bez przeglądu'], tone: 'no' }, { code: 'zasada', lines: ['sprawdza', 'inna osoba'], tone: 'net' }, { code: 'przyczyna', lines: ['narzędzie', 'na to pozwala'], tone: 'host' }, { code: 'wynik', lines: ['bez PR', 'nie ruszy'], tone: 'ok' }],
      note: 'Dopisz też skutek: co mogło się stać?' }] },
    { plik: 'uwazac', pytania: [28, 29, 30, 91], svg: ['warstwy', {
      title: 'Bardziej uważać?',
      alt: 'Awaryjne bez przeglądu.',
      rows: [{ name: 'przypomnieć wszystkim', desc: 'nikt nie jest właścicielem', tag: 'wróci', tone: 'no' }, { name: 'zadanie powstaje samo', desc: 'Celina, 10 dni', tag: 'naprawa', tone: 'ok' }, { name: 'blokada awaryjnych', desc: 'zatrzyma ratowanie', tag: 'szkodzi', tone: 'no' }],
      note: 'Zatrzymuj następne zwykłe wydanie, nie gaszenie.' }] },
    { plik: 'zamkniecie', pytania: [31, 32, 33, 72, 73, 83, 84], svg: ['przeplyw', {
      title: 'Kiedy zamknąć ustalenie?',
      alt: 'Liczą się nowe zmiany.',
      steps: [{ code: 'przed', lines: ['stare', 'przypadki'], tone: 'host' }, { code: 'naprawa', lines: ['procedura', 'i narzędzie'], tone: 'net' }, { code: 'po', lines: ['nowe, różne', 'przypadki'], tone: 'ok' }, { code: 'zamknij', lines: ['gdy', 'działają'], tone: 'ok' }],
      note: 'Ten sam przypadek dwa razy liczy się raz.' }] },
    { plik: 'klaster', pytania: [34, 35, 36, 97, 98], svg: ['warstwy', {
      title: 'Zero braków, ale gdzie?',
      alt: 'Automat i trzy klastry.',
      rows: [{ name: 'klaster A', desc: 'sprawdzony', tag: '0 braków', tone: 'ok' }, { name: 'klaster B', desc: 'nie odpowiada', tag: 'błąd kontroli', tone: 'no' }, { name: 'klaster C, nowy', desc: 'automat go nie zna', tag: 'brak w raporcie', tone: 'no' }],
      note: 'Raz w tygodniu wdróż celowy błąd na próbę.' }] },
    { plik: 'czterdziesci', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Najpierw ratuj, potem przegląd',
      alt: 'Tryb awaryjny.',
      steps: [{ code: 'noc', lines: ['awaria', 'i poprawka'], tone: 'host' }, { code: 'rano', lines: ['powstaje', 'zadanie'], tone: 'net' }, { code: '48 h', lines: ['zgoda', 'i przegląd'], tone: 'ok' }, { code: 'później', lines: ['to już', 'złamana zasada'], tone: 'no' }],
      note: 'Sprawdź zasadę, zanim napiszesz naruszenie.' }] },
    { plik: 'konto', pytania: [40, 41, 42, 78], svg: ['warstwy', {
      title: 'Jakie konto dla audytora?',
      alt: 'Potrzebna jest lista zmian.',
      rows: [{ name: 'administrator', desc: 'może zmienić wszystko', tag: 'za dużo', tone: 'no' }, { name: 'konto Bartka', desc: 'mieszają się ślady obu osób', tag: 'źle', tone: 'no' }, { name: 'odczyt z datą końca', desc: 'wystarczy do pytania', tag: 'dobrze', tone: 'ok' }],
      note: 'Po audycie konto ma samo wygasnąć.' }] },
    { plik: 'regulator', pytania: [43, 44, 45, 95, 96], svg: ['warstwy', {
      title: 'Regulator pyta, log jest brzydki',
      alt: 'Co zrobić z logiem?',
      rows: [{ name: 'usunąć', desc: 'brak zapisu wygląda gorzej', tag: 'zarzut', tone: 'no' }, { name: 'nic nie robić', desc: 'automat może go skasować', tag: 'ryzyko', tone: 'host' }, { name: 'kopia i stop kasowania', desc: 'Filip ustala zakres', tag: 'dobrze', tone: 'ok' }],
      note: 'Wolno wyjaśnić, nie wolno ukryć.' }] },
    { plik: 'pentest', pytania: [46, 47, 48, 77], svg: ['warstwy', {
      title: 'Audyt czy pentest?',
      alt: 'Dwa różne pytania.',
      rows: [{ name: 'audyt', desc: 'czy robimy to, co obiecaliśmy?', tag: 'zasady', tone: 'net' }, { name: 'pentest', desc: 'czy da się wejść?', tag: 'atak', tone: 'no' }],
      note: 'Jedno nie odpowiada na drugie.' }] },
    { plik: 'sto', pytania: [49, 50, 51, 62, 80], svg: ['warstwy', {
      title: 'Kto mówi, że jest dobrze?',
      alt: 'Trzy rodzaje oceny.',
      rows: [{ name: 'samoocena', desc: 'zespół o sobie', tag: 'deklaracja', tone: 'host' }, { name: 'trzy losowe pytania', desc: 'pokaż mi to teraz', tag: 'sprawdzone', tone: 'ok' }, { name: 'atestacja', desc: 'niezależna osoba', tag: 'opinia', tone: 'net' }],
      note: 'Świeży dowód przy ważnych odpowiedziach.' }] },
    { plik: 'opoznienie', pytania: [52, 53, 54, 100], svg: ['przeplyw', {
      title: 'Termin minął, dziura została',
      alt: 'Co zrobić w tym dniu?',
      steps: [{ code: 'powód', lines: ['dlaczego', 'nie wyszło?'], tone: 'net' }, { code: 'ryzyko', lines: ['co grozi', 'teraz?'], tone: 'no' }, { code: 'ochrona', lines: ['na czas', 'czekania'], tone: 'host' }, { code: 'nowa data', lines: ['zatwierdza', 'uprawniony'], tone: 'ok' }],
      note: 'Sama nowa data to nie plan.' }] },
    { plik: 'szkic', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Najpierw szkic',
      alt: 'Jeden błędny fakt psuje raport.',
      steps: [{ code: 'szkic', lines: ['fakty', 'do zespołu'], tone: 'net' }, { code: 'odpowiedź', lines: ['ta liczba', 'jest inna'], tone: 'host' }, { code: 'poprawka', lines: ['fakt', 'poprawiony'], tone: 'ok' }, { code: 'wniosek', lines: ['należy', 'do audytora'], tone: 'ok' }],
      note: 'Różnicę zdań opisz, nie ukrywaj.' }] },
    { plik: 'brakpary', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Brak pary to pytanie',
      alt: 'Dwa kierunki, dwa znaczenia.',
      rows: [{ name: 'zmiana bez wdrożenia', desc: 'może czeka albo odrzucona', tag: 'zapytaj', tone: 'host' }, { name: 'wdrożenie bez zmiany', desc: 'działa coś nieznanego', tag: 'pilne', tone: 'no' }],
      note: 'Powód dla c11 i c90 ma być zapisany.' }] },
    { plik: 'czas', pytania: [75, 76], svg: ['warstwy', {
      title: 'Kiedy widać brak?',
      alt: '9 braków w roku.',
      rows: [{ name: 'co rok, średnio', desc: 'brak czeka', tag: '155 dni', tone: 'host' }, { name: 'co rok, najdłużej', desc: 'brak czeka', tag: '347 dni', tone: 'no' }, { name: 'codziennie', desc: 'brak czeka', tag: 'do 1 dnia', tone: 'ok' }],
      note: 'Automat liczy, człowiek ocenia sens.' }] },
    { plik: 'pytania', pytania: [93, 94], svg: ['warstwy', {
      title: 'Które pytanie jest dobre?',
      alt: 'Rozmowa z Bartkiem.',
      rows: [{ name: 'zawsze jest przegląd?', desc: 'podpowiada tak', tag: 'nic nie wiesz', tone: 'no' }, { name: 'pokaż ostatnią nocną', desc: 'widać prawdziwą drogę', tag: 'fakty', tone: 'ok' }],
      note: 'Zapisz osobno fakt i swoją interpretację.' }] },
    { plik: 'procent', pytania: [99], svg: ['warstwy', {
      title: '86% zamkniętych',
      alt: '14 ustaleń.',
      rows: [{ name: '12 zamkniętych', desc: 'drobne porządki', tag: '86%', tone: 'ok' }, { name: '2 otwarte', desc: 'dane klientów', tag: 'najgroźniejsze', tone: 'no' }],
      note: 'Pokaż najstarsze i najgroźniejsze.' }] },
  ],
  '10': [
    { plik: 'trzymiliony', pytania: [1, 2, 3, 61], svg: ['przeplyw', {
      title: '3 miliony i co dalej?',
      alt: 'Od liczby do decyzji.',
      steps: [{ code: 'liczba', lines: ['3 000 000', 'zablokowanych'], tone: 'host' }, { code: 'pytanie', lines: ['co mam', 'zrobić?'], tone: 'no' }, { code: 'lepiej', lines: ['3 luki', 'po terminie'], tone: 'net' }, { code: 'decyzja', lines: ['zgoda na', 'przerwę dziś'], tone: 'ok' }],
      note: 'Liczba bez działania to ozdoba.' }] },
    { plik: 'ogon', pytania: [4, 5, 6, 64, 65, 66], svg: ['warstwy', {
      title: 'Najgorsza luka nie weszła do średniej',
      alt: '50 naprawionych, 3 otwarte.',
      rows: [{ name: 'średnia naprawionych', desc: 'cel to 7 dni', tag: '5,2 dnia', tone: 'ok' }, { name: 'na czas, bez otwartych', desc: '46 z 50', tag: '92%', tone: 'ok' }, { name: 'na czas, z otwartymi', desc: '46 z 53', tag: '87%', tone: 'host' }, { name: 'najstarsza otwarta', desc: 'nadal czeka', tag: '130 dni', tone: 'no' }],
      note: 'Pokaż otwarte obok procentu.' }] },
    { plik: 'pokrycie', pytania: [7, 8, 9, 68, 69, 82, 86], svg: ['warstwy', {
      title: 'Mniej ataków czy mniej oczu?',
      alt: 'Alerty spadły z 400 do 300.',
      rows: [{ name: 'Q1', desc: 'widać 100 ze 100 serwerów', tag: '4,0 na serwer', tone: 'ok' }, { name: 'Q4', desc: 'widać 66 ze 110 serwerów', tag: '4,5 na serwer', tone: 'no' }, { name: '44 serwery', desc: 'nie wysyłają logów', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Obok alertów pokaż pokrycie.' }] },
    { plik: 'minuta', pytania: [10, 11, 12, 79], svg: ['warstwy', {
      title: 'Za co nagradzasz?',
      alt: 'Zamykanie alertów.',
      rows: [{ name: 'cel: szybko', desc: 'klik bez czytania', tag: '30 sekund', tone: 'no' }, { name: 'cel: dobrze', desc: 'znajdź próbne zdarzenia', tag: '9 z 10', tone: 'ok' }],
      note: 'Ludzie robią to, co mierzysz.' }] },
    { plik: 'dwie', pytania: [13, 14, 15, 70], svg: ['warstwy', {
      title: '50% to ile osób?',
      alt: 'Kliknięcia w phishing.',
      rows: [{ name: '1 z 2', desc: 'jedna osoba', tag: '50%', tone: 'host' }, { name: '1000 z 2000', desc: 'tysiąc osób', tag: '50%', tone: 'no' }],
      note: 'Zawsze pisz, ile z ilu.' }] },
    { plik: 'lipiec', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Wykres poprawił się sam',
      alt: 'Laptopy wypadły z rachunku.',
      steps: [{ code: 'czerwiec', lines: ['serwery', 'i laptopy'], tone: 'net' }, { code: 'lipiec', lines: ['tylko', 'serwery'], tone: 'no' }, { code: 'wykres', lines: ['wygląda', 'lepiej'], tone: 'host' }, { code: 'uczciwie', lines: ['kreska i opis', 'zmiany'], tone: 'ok' }],
      note: 'Policz stare dane od nowa.' }] },
    { plik: 'scalenie', pytania: [19, 20, 21, 78, 93], svg: ['przeplyw', {
      title: 'Kiedy luka się kończy?',
      alt: 'Poprawka i 11 dni czekania.',
      steps: [{ code: 'scalenie', lines: ['kod', 'w Gicie'], tone: 'host' }, { code: '11 dni', lines: ['dziura', 'na produkcji'], tone: 'no' }, { code: 'wdrożenie', lines: ['nowa wersja', 'wszędzie'], tone: 'net' }, { code: 'próba', lines: ['luka', 'nie działa'], tone: 'ok' }],
      note: 'Liczysz do ostatniego kroku.' }] },
    { plik: 'cisza', pytania: [22, 23, 24, 87], svg: ['warstwy', {
      title: 'Zero czy brak danych?',
      alt: 'Panel jest zielony.',
      rows: [{ name: 'próbka sprzed minuty', desc: '0 zdarzeń', tag: 'spokój', tone: 'ok' }, { name: 'próbka sprzed 3 dni', desc: 'rysuje 0', tag: 'nie wiadomo', tone: 'no' }, { name: 'dobry panel', desc: 'pisze: brak danych', tag: 'alarm', tone: 'ok' }],
      note: 'Prawdziwy alarm też by nie doszedł.' }] },
    { plik: 'firewall', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Czy firewall się opłaca?',
      alt: 'Tysiące złotych rocznie.',
      rows: [{ name: 'koszt', desc: 'płacisz na pewno', tag: '180', tone: 'no' }, { name: 'mniejsza strata', desc: '244 minus 219', tag: '25', tone: 'ok' }, { name: 'wynik', desc: '25 minus 180', tag: '-155', tone: 'no' }],
      note: 'Inny powód zakupu zapisz w decyzji.' }] },
    { plik: 'p95', pytania: [28, 29, 30, 74, 75, 89], svg: ['warstwy', {
      title: 'Zwykły rok i zły rok',
      alt: 'Granica firmy: p95 do 300 tys.',
      rows: [{ name: 'same kopie', desc: 'zysk +86', tag: 'p95 418', tone: 'host' }, { name: 'samo MFA', desc: 'zysk +52', tag: 'p95 609', tone: 'no' }, { name: 'MFA i kopie', desc: 'zysk +47', tag: 'p95 219', tone: 'ok' }],
      note: 'Najpierw granica, potem zysk.' }] },
    { plik: 'model', pytania: [31, 32, 33, 67, 76, 90], svg: ['warstwy', {
      title: '37 tysięcy to nie obietnica',
      alt: 'MFA i próby kopii.',
      rows: [{ name: 'średnia', desc: 'z 20 000 zmyślonych lat', tag: '37 tys.', tone: 'net' }, { name: '95 lat na 100', desc: 'strata nie większa niż', tag: '219 tys.', tone: 'host' }, { name: 'pozostałe 5', desc: 'może być gorzej', tag: 'ponad 219 tys.', tone: 'no' }],
      note: 'Więcej prób nie poprawi złych założeń.' }] },
    { plik: 'strony', pytania: [34, 35, 36, 73, 99], svg: ['warstwy', {
      title: 'Gdzie jest decyzja?',
      alt: 'Dwa raporty.',
      rows: [{ name: '42 strony', desc: 'decyzja na stronie 39', tag: 'nikt nie doszedł', tone: 'no' }, { name: '2 strony', desc: 'decyzja na stronie 1', tag: 'minuta', tone: 'ok' }],
      note: 'Na spotkaniu wybór dostaje najwięcej czasu.' }] },
    { plik: 'czerwone', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Czerwone od pół roku',
      alt: 'Kolor bez zadania.',
      steps: [{ code: 'próg', lines: ['metryka', 'czerwona'], tone: 'no' }, { code: 'osoba', lines: ['kto to', 'dostaje?'], tone: 'net' }, { code: '7 dni', lines: ['plan albo', 'zgoda'], tone: 'host' }, { code: 'zapis', lines: ['imię', 'i data'], tone: 'ok' }],
      note: 'Zmiana progu zmieni tylko kolor.' }] },
    { plik: 'ranking', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Lista wstydu',
      alt: 'Ktoś kliknął w zły link.',
      rows: [{ name: 'ranking kliknięć', desc: 'boi się przyznać', tag: 'cisza', tone: 'no' }, { name: 'bez kary', desc: 'pisze: kliknąłem', tag: 'masz minuty', tone: 'ok' }],
      note: 'Mniej zgłoszeń to nie mniej kliknięć.' }] },
    { plik: 'csf', pytania: [43, 44, 45, 71, 72], svg: ['warstwy', {
      title: 'Poziom 3 to nie medal',
      alt: 'NIST CSF 2.0.',
      rows: [{ name: 'poziomy 1-4', desc: 'jak zarządzasz ryzykiem', tag: 'własna ocena', tone: 'net' }, { name: '6 funkcji', desc: 'od rządzenia do odtwarzania', tag: 'mapa pracy', tone: 'ok' }, { name: 'certyfikat NIST CSF', desc: 'NIST go nie wydaje', tag: 'nie ma', tone: 'no' }],
      note: 'Podaj zakres i cel, nie samą cyfrę.' }] },
    { plik: 'rto', pytania: [46, 47, 48, 96], svg: ['warstwy', {
      title: '9 godzin zamiast 4',
      alt: 'Próba odtworzenia.',
      rows: [{ name: 'cel biznesu', desc: 'z BIA', tag: '4 h', tone: 'net' }, { name: 'pierwsza próba', desc: 'tak jest naprawdę', tag: '9 h', tone: 'no' }, { name: 'po poprawce', desc: 'następna próba', tag: 'do 4 h', tone: 'ok' }],
      note: 'Zmiana celu na 9 h niczego nie naprawi.' }] },
    { plik: 'cvss', pytania: [49, 50, 51, 85], svg: ['przeplyw', {
      title: 'Z języka CVSS na język zarządu',
      alt: '9.8 i co?',
      steps: [{ code: '9.8', lines: ['nic', 'nie mówi'], tone: 'host' }, { code: 'kto?', lines: ['każdy', 'z Internetu'], tone: 'no' }, { code: 'co?', lines: ['przejmie', 'serwer kursów'], tone: 'no' }, { code: 'decyzja', lines: ['30 minut', 'przerwy dziś?'], tone: 'ok' }],
      note: 'Skończ pytaniem, na które da się odpowiedzieć.' }] },
    { plik: 'wahanie', pytania: [52, 53, 54, 97, 98], svg: ['warstwy', {
      title: 'Z 94% na 89%',
      alt: 'Kryzys czy jedna luka?',
      rows: [{ name: 'poprzednio', desc: '17 z 18', tag: '94%', tone: 'ok' }, { name: 'teraz', desc: '16 z 18', tag: '89%', tone: 'host' }, { name: 'różnica', desc: 'jedna luka', tag: 'zobacz ją', tone: 'net' }],
      note: 'Obejrzyj kilka okresów i ten jeden przypadek.' }] },
    { plik: 'czterdziesci', pytania: [55, 56, 57, 80], svg: ['warstwy', {
      title: '40 metryk, 6 oglądanych',
      alt: 'Co zostawić?',
      rows: [{ name: 'zmieniła decyzję', desc: 'np. wydano na MFA', tag: 'zostaje', tone: 'ok' }, { name: 'łatwo ją zebrać', desc: 'ale nikt nie patrzy', tag: 'usuń', tone: 'no' }],
      note: 'Zbędna liczba zasłania potrzebną.' }] },
    { plik: 'odmowa', pytania: [58, 59, 60, 81, 100], svg: ['warstwy', {
      title: 'Odmowa też ma cenę',
      alt: 'Średnia strata rocznie.',
      rows: [{ name: 'MFA i kopie', desc: 'koszt 160 tys.', tag: 'strata 37 tys.', tone: 'ok' }, { name: 'bez zmian', desc: 'koszt 0', tag: 'strata 244 tys.', tone: 'no' }, { name: 'po odmowie', desc: 'kto przyjął i kiedy wracamy', tag: 'zapis', tone: 'host' }],
      note: 'Pokaż ryzyko obok ceny.' }] },
    { plik: 'kpikri', pytania: [62, 63], svg: ['warstwy', {
      title: 'KPI i KRI',
      alt: 'Te same luki, dwa pytania.',
      rows: [{ name: 'KPI', desc: 'czy dochodzimy do celu?', tag: '95% w 7 dni', tone: 'ok' }, { name: 'KRI', desc: 'czy robi się groźniej?', tag: '3 po terminie', tone: 'no' }],
      note: 'Do KRI dopisz, co wtedy robisz.' }] },
    { plik: 'wtoku', pytania: [77, 83, 84, 94], svg: ['warstwy', {
      title: 'Gdzie wpisać świeżą lukę?',
      alt: 'Cel: 7 dni.',
      rows: [{ name: 'naprawiona w 7 dni', desc: 'liczy się do procentu', tag: 'na czas', tone: 'ok' }, { name: 'otwarta 9 dni', desc: 'liczy się do procentu', tag: 'po terminie', tone: 'no' }, { name: 'otwarta 2 dni', desc: 'jeszcze może zdążyć', tag: 'w toku, osobno', tone: 'net' }, { name: 'pusta lista', desc: 'nie ma z czego liczyć', tag: 'brak procentu', tone: 'host' }],
      note: 'Zero i brak to dwie różne odpowiedzi.' }] },
    { plik: 'oszukac', pytania: [91, 92], svg: ['warstwy', {
      title: 'Jak poprawić liczbę bez pracy?',
      alt: 'I co to wykryje.',
      rows: [{ name: 'wyłącz skaner', desc: '0 luk', tag: 'data skanu', tone: 'no' }, { name: 'zostaw trudne luki', desc: 'ładna średnia', tag: 'wiek otwartych', tone: 'no' }, { name: 'zamykaj bez czytania', desc: 'szybki czas', tag: 'próbny alarm', tone: 'no' }],
      note: 'Po prawej: liczba, która to pokaże.' }] },
  ],
  '11': [
    { plik: 'kolejnosc', pytania: [1, 2, 3, 62, 63], svg: ['warstwy', {
      title: 'Ta sama praca, trzy kolejności',
      alt: '20 zadań, 455 osobodni.',
      rows: [{ name: 'najpierw narzędzia', desc: 'MFA gotowe 14 kwietnia', tag: '15 spóźnień', tone: 'no' }, { name: 'największe ryzyko', desc: 'MFA gotowe 14 lutego', tag: '1 spóźnienie', tone: 'host' }, { name: 'terminy i zależności', desc: 'MFA gotowe 3 lutego', tag: '0 spóźnień', tone: 'ok' }],
      note: 'Wszystkie kończą się 17 listopada.' }] },
    { plik: 'zaleznosc', pytania: [4, 5, 6, 66], svg: ['przeplyw', {
      title: 'Dlaczego Z12 czeka?',
      alt: 'Test awarii operatora.',
      steps: [{ code: 'Z11', lines: ['umowa', 'z bankiem'], tone: 'net' }, { code: 'Z09', lines: ['kopia', 'się otwiera'], tone: 'ok' }, { code: 'Z12', lines: ['test', 'awarii'], tone: 'ok' }, { code: 'bez Z09', lines: ['nie ma', 'z czego wrócić'], tone: 'no' }],
      note: 'Próba używa danych z kopii.' }] },
    { plik: 'zdolnosc', pytania: [7, 8, 9, 70], svg: ['warstwy', {
      title: 'Ile zmieści się w tygodniu?',
      alt: 'Zespół ma 10 osobodni.',
      rows: [{ name: 'plan na 19', desc: 'wieczory i błędy', tag: '9 za dużo', tone: 'no' }, { name: 'plan na 10', desc: 'psuje go każda awaria', tag: 'bez zapasu', tone: 'host' }, { name: 'plan na 8 lub 9', desc: 'awaria się zmieści', tag: 'z zapasem', tone: 'ok' }],
      note: 'Planuj 80-90% znanego czasu.' }] },
    { plik: 'krytyczne', pytania: [10, 11, 12], svg: ['warstwy', {
      title: '20 naklejek: pilne',
      alt: 'Jak wybrać trzy?',
      rows: [{ name: 'termin', desc: 'na kiedy?', tag: 'data', tone: 'net' }, { name: 'skutek', desc: 'co się stanie bez tego?', tag: 'szkoda', tone: 'no' }, { name: 'zależność', desc: 'kto na to czeka?', tag: 'kolejność', tone: 'host' }],
      note: 'Najwyżej trzy wyniki w tygodniu.' }] },
    { plik: 'iso', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'ISO w 90 dni?',
      alt: 'Kontrole działają od tygodnia.',
      rows: [{ name: 'obietnica sprzedaży', desc: 'data bez zespołu', tag: 'nierealna', tone: 'no' }, { name: 'realny plan', desc: 'zakres, audyt, historia', tag: 'nowa data', tone: 'ok' }, { name: 'na dziś', desc: 'dowody, które już są', tag: 'dla klienta', tone: 'net' }],
      note: 'Audytor chce zobaczyć działanie.' }] },
    { plik: 'dora', pytania: [16, 17, 18, 73], svg: ['warstwy', {
      title: 'Kto odpowiada za DORA?',
      alt: 'Studio pracuje dla banku.',
      rows: [{ name: 'bank', desc: 'odpowiada przed nadzorem', tag: 'DORA', tone: 'no' }, { name: 'studio', desc: 'robi to, co jest w umowie', tag: 'część wymagań', tone: 'ok' }],
      note: 'Napisz, które wymagania wspierasz.' }] },
    { plik: 'mfa', pytania: [19, 20, 21, 74], svg: ['warstwy', {
      title: '100% MFA i otwarte drzwi',
      alt: 'Czego brakuje na liście?',
      rows: [{ name: 'konta z listy', desc: 'mają MFA', tag: '100%', tone: 'ok' }, { name: 'konto awaryjne', desc: 'nie ma go na liście', tag: 'samo hasło', tone: 'no' }, { name: 'po poprawce', desc: 'osobna ochrona i alarm', tag: 'pełna lista', tone: 'ok' }],
      note: 'Listę bierz z systemu, nie z raportu.' }] },
    { plik: 'champion', pytania: [22, 23, 24, 69], svg: ['warstwy', {
      title: 'Rola bez godzin',
      alt: 'Pełny sprint i jeszcze to.',
      rows: [{ name: 'po godzinach', desc: 'trzy wieczory', tag: 'wypalenie', tone: 'no' }, { name: 'w sprincie', desc: 'uzgodniony czas', tag: 'działa', tone: 'ok' }],
      note: 'Champion pomaga, nie robi za wszystkich.' }] },
    { plik: 'zmiana', pytania: [25, 26, 27, 80], svg: ['przeplyw', {
      title: 'Bank zmienił termin',
      alt: 'Co z planem?',
      steps: [{ code: 'fakt', lines: ['nowy', 'termin'], tone: 'net' }, { code: 'skutek', lines: ['co się', 'przesunie?'], tone: 'host' }, { code: 'decyzja', lines: ['kto', 'i dlaczego'], tone: 'ok' }, { code: 'plan', lines: ['nowe', 'daty'], tone: 'ok' }],
      note: 'Zapisany powód przyda się za pół roku.' }] },
    { plik: 'wyciek', pytania: [28, 29, 30, 91, 92], svg: ['warstwy', {
      title: 'Wyciek zjadł 35 osobodni',
      alt: 'Zapas i zadania opcjonalne.',
      rows: [{ name: 'zapas przed', desc: '500 minus 455', tag: '45', tone: 'ok' }, { name: 'zapas po', desc: '45 minus 35', tag: '10', tone: 'no' }, { name: 'bez Z19 i Z20', desc: '10 plus 100', tag: '110', tone: 'ok' }],
      note: '35 osobodni to 3,5 tygodnia zespołu.' }] },
    { plik: 'skaner', pytania: [31, 32, 33, 77], svg: ['przeplyw', {
      title: 'Kupiono skaner. I co?',
      alt: 'Od zakupu do wyniku.',
      steps: [{ code: 'zakup', lines: ['jest', 'faktura'], tone: 'host' }, { code: 'skan', lines: ['widać', 'luki'], tone: 'net' }, { code: 'poprawka', lines: ['działa', 'na produkcji'], tone: 'ok' }, { code: 'wynik', lines: ['95%', 'na czas'], tone: 'ok' }],
      note: 'Termometr nie leczy gorączki.' }] },
    { plik: 'dostawca', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kogo ocenić najpierw?',
      alt: 'Punkty to nie wszystko.',
      rows: [{ name: 'słaby wynik', desc: 'nie ma dostępu do danych', tag: 'może czekać', tone: 'host' }, { name: 'średni wynik', desc: 'trzyma dane klientów', tag: 'pierwszy', tone: 'no' }, { name: 'dobry wynik', desc: 'bez niego stoją płatności', tag: 'pierwszy', tone: 'no' }],
      note: 'Zapytaj o dane, dostęp i zależność.' }] },
    { plik: 'podpis', pytania: [37, 38, 39, 68], svg: ['warstwy', {
      title: 'Kto może zaryzykować 2 mln zł?',
      alt: 'Zgoda na ryzyko.',
      rows: [{ name: 'Bartek', desc: 'zna kod, opisuje ryzyko', tag: 'przygotowuje', tone: 'net' }, { name: 'osoba z limitem', desc: 'odpowiada za skutki', tag: 'podpisuje', tone: 'ok' }],
      note: 'Wiedza nie daje prawa do pieniędzy firmy.' }] },
    { plik: 'szkolenie', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Test zdany, telefon nieznany',
      alt: 'Co sprawdza szkolenie?',
      rows: [{ name: 'test', desc: 'dobre odpowiedzi', tag: 'pamięć', tone: 'host' }, { name: 'próbna wiadomość', desc: '9 z 10 zgłasza w 15 minut', tag: 'umiejętność', tone: 'ok' }],
      note: 'Sprawdzaj czynność, nie obecność.' }] },
    { plik: 'listy', pytania: [43, 44, 45], svg: ['warstwy', {
      title: '41, 56 czy 63 dostawców?',
      alt: 'Skąd wziąć jedną listę?',
      rows: [{ name: 'faktury', desc: 'komu płacimy', tag: 'bez darmowych', tone: 'host' }, { name: 'SSO', desc: 'gdzie się logujemy', tag: 'bez reszty kont', tone: 'host' }, { name: 'ruch sieciowy', desc: 'dokąd idą dane', tag: 'bez nazw umów', tone: 'host' }, { name: 'rejestr', desc: 'każda różnica ma powód', tag: 'jedna lista', tone: 'ok' }],
      note: 'Każde źródło czegoś nie widzi.' }] },
    { plik: 'szablon', pytania: [46, 47, 48, 79, 94], svg: ['warstwy', {
      title: 'Która droga jest krótsza?',
      alt: 'Nowa usługa.',
      rows: [{ name: '14 ręcznych kroków', desc: 'ludzie idą obok', tag: 'obejście', tone: 'no' }, { name: 'gotowy szablon', desc: 'ochrona jest w środku', tag: '30 minut', tone: 'ok' }],
      note: 'Odejście od szablonu pokazuje, co uwiera.' }] },
    { plik: 'cykl', pytania: [49, 50, 51, 75], svg: ['przeplyw', {
      title: 'A czeka na B, B czeka na A',
      alt: 'Jak rozwiązać węzeł?',
      steps: [{ code: 'A', lines: ['czeka', 'na B'], tone: 'no' }, { code: 'B', lines: ['czeka', 'na A'], tone: 'no' }, { code: 'mały krok', lines: ['szkic', 'od A'], tone: 'net' }, { code: 'B, potem A', lines: ['oba', 'ruszają'], tone: 'ok' }],
      note: 'Program plan() zgłasza tu błąd.' }] },
    { plik: 'z08', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Mało punktów, bliski termin',
      alt: 'Z08: krótkie polityki.',
      rows: [{ name: 'same punkty', desc: 'inne zadania są ważniejsze', tag: 'po terminie', tone: 'no' }, { name: 'daty i zależności', desc: 'kończy się 21 marca', tag: 'na czas', tone: 'ok' }],
      note: 'Termin to 31 marca.' }] },
    { plik: 'gotowy', pytania: [55, 56, 57, 61, 76], svg: ['warstwy', {
      title: 'Program nie ma końca',
      alt: 'Stały rytm pracy.',
      rows: [{ name: 'tydzień', desc: 'blokady i groźne luki', tag: '30 minut', tone: 'net' }, { name: 'miesiąc', desc: 'ryzyka i wyniki prób', tag: '60 minut', tone: 'net' }, { name: 'kwartał', desc: 'pieniądze i zmiana planu', tag: '90 minut', tone: 'ok' }],
      note: 'Nowe usługi powstają co miesiąc.' }] },
    { plik: 'raci', pytania: [58, 59, 60, 89, 90], svg: ['warstwy', {
      title: 'Kto jest kim?',
      alt: 'RACI dla poprawki.',
      rows: [{ name: 'R: zespół usługi', desc: 'wykonuje', tag: 'praca', tone: 'net' }, { name: 'A: właściciel usługi', desc: 'odpowiada za wynik', tag: 'jedna osoba', tone: 'ok' }, { name: 'C: Darek', desc: 'doradza', tag: 'pytasz', tone: 'host' }, { name: 'I: klient', desc: 'dowiaduje się', tag: 'informacja', tone: 'host' }],
      note: 'Audytor stoi z boku i nie pisze procedur.' }] },
    { plik: 'liczby', pytania: [64, 65], svg: ['warstwy', {
      title: 'Czy rok wystarczy?',
      alt: '50 tygodni po 10 osobodni.',
      rows: [{ name: 'czas zespołu', desc: '50 x 10', tag: '500', tone: 'net' }, { name: 'cała praca', desc: '20 zadań', tag: '455', tone: 'host' }, { name: 'zapas', desc: '500 minus 455', tag: '45', tone: 'ok' }],
      note: 'Bez dwóch narzędzi zapas to 145.' }] },
    { plik: 'proba', pytania: [71, 87, 95, 96], svg: ['przeplyw', {
      title: 'Kiedy kopie są skończone?',
      alt: 'Z09.',
      steps: [{ code: 'odizoluj', lines: ['bez maili', 'do klientów'], tone: 'net' }, { code: 'odtwórz', lines: ['według', 'instrukcji'], tone: 'host' }, { code: 'kto?', lines: ['nie autor', 'instrukcji'], tone: 'net' }, { code: 'dowód', lines: ['czas', 'i liczba danych'], tone: 'ok' }],
      note: 'Zielony backup to jeszcze nie powrót.' }] },
    { plik: 'obietnica', pytania: [85, 86], svg: ['warstwy', {
      title: '72 godziny na każdą lukę?',
      alt: 'Zanim podpiszesz.',
      rows: [{ name: 'chce umowa', desc: 'każda luka', tag: '72 godziny', tone: 'no' }, { name: 'jest dziś', desc: 'p95 krytycznych', tag: '19 dni', tone: 'host' }, { name: 'można obiecać', desc: 'po próbie z zegarkiem', tag: '7 dni krytyczne', tone: 'ok' }],
      note: 'Najpierw próba, potem podpis.' }] },
    { plik: 'wybor', pytania: [97, 98], svg: ['warstwy', {
      title: 'Ryzyko 9 czy termin za tydzień?',
      alt: 'Ci sami ludzie.',
      rows: [{ name: 'trwa atak', desc: 'nic go nie zatrzymuje', tag: 'najpierw 9', tone: 'no' }, { name: 'jest zapas i ochrona', desc: 'krótkie zadanie umowne', tag: 'najpierw 4', tone: 'ok' }],
      note: 'Zapisz fakty, warianty i decyzję.' }] },
    { plik: 'koniecroku', pytania: [99, 100], svg: ['warstwy', {
      title: 'Uczciwy koniec roku',
      alt: 'Co powiedzieć zarządowi?',
      rows: [{ name: 'odtworzenie', desc: 'cel 4 h', tag: '3 h 20 min', tone: 'ok' }, { name: 'logi', desc: 'cel 98%', tag: '94%', tone: 'no' }, { name: 'jeden region', desc: '220 tys. albo podpis', tag: 'decyzja', tone: 'host' }],
      note: 'Brak celu pokaż razem z terminem.' }] },
  ],
};
