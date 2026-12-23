module.exports = {
  '01': [
    { plik: 'ecb', pytania: [1, 2, 3, 64, 81, 82], svg: ['warstwy', {
      title: 'Czego ECB nie ukrywa',
      alt: 'Status zaszyfrowany w każdym wierszu.',
      rows: [{ name: '1001 AKTYWNY', desc: '9f2c…', tag: 'taki sam', tone: 'no' }, { name: '1002 AKTYWNY', desc: '9f2c…', tag: 'taki sam', tone: 'no' }, { name: '1003 BLOKADA', desc: '41d8…', tag: 'inny', tone: 'host' }, { name: 'GCM, wiersz 1001', desc: 'c07a…', tag: 'zawsze inny', tone: 'ok' }],
      note: 'Znasz jeden wiersz, znasz całą grupę.' }] },
    { plik: 'nazwa', pytania: [4, 5, 6, 63], svg: ['warstwy', {
      title: 'Co Java dopowiada za Ciebie?',
      alt: 'Cipher.getInstance(…)',
      rows: [{ name: 'AES', desc: 'AES/ECB/PKCS5Padding', tag: 'getIV() = null', tone: 'no' }, { name: 'AES/GCM/NoPadding', desc: 'to, co napisano', tag: 'nonce 12 bajtów', tone: 'ok' }],
      note: 'Napisz wszystkie trzy części.' }] },
    { plik: 'ctr', pytania: [7, 8, 9, 73, 83, 84], svg: ['przeplyw', {
      title: '000100 staje się 900100',
      alt: 'Bez klucza.',
      steps: [{ code: 'szyfrogram', lines: ['znak', 'to 0'], tone: 'net' }, { code: '0 ⊕ 9', lines: ['dodaj', 'różnicę'], tone: 'no' }, { code: 'odszyfrowanie', lines: ['wychodzi', '9'], tone: 'no' }, { code: 'z tagiem', lines: ['nie pasuje:', 'wyjątek'], tone: 'ok' }],
      note: 'Szyfr ukrywa, tag pilnuje.' }] },
    { plik: 'oracle', pytania: [10, 11, 12, 74, 91, 92], svg: ['warstwy', {
      title: '256 pytań do serwera',
      alt: 'Zmieniany jest jeden bajt.',
      rows: [{ name: '254 razy', desc: 'złe dopełnienie', tag: 'nie', tone: 'net' }, { name: '2 razy', desc: 'inna odpowiedź', tag: 'tak!', tone: 'no' }, { name: 'AEAD', desc: 'zawsze ten sam błąd', tag: 'cisza', tone: 'ok' }],
      note: 'Każde „tak” zdradza jeden bajt treści.' }] },
    { plik: 'nonce', pytania: [13, 14, 15, 68, 85, 95], svg: ['przeplyw', {
      title: 'Ten sam nonce dwa razy',
      alt: 'Strumień S jest wtedy ten sam.',
      steps: [{ code: 'C1', lines: ['P1', '⊕ S'], tone: 'net' }, { code: 'C2', lines: ['P2', '⊕ S'], tone: 'net' }, { code: 'C1 ⊕ C2', lines: ['S znika:', 'P1 ⊕ P2'], tone: 'no' }, { code: '⊕ P1', lines: ['zostaje', 'P2'], tone: 'no' }],
      note: 'Klucz nie był potrzebny.' }] },
    { plik: 'skad', pytania: [16, 17, 18, 80, 86], svg: ['warstwy', {
      title: 'Skąd biorą się powtórki?',
      alt: 'JDK pilnuje tylko jednego obiektu Cipher.',
      rows: [{ name: 'new byte[12]', desc: 'same zera', tag: 'zawsze', tone: 'no' }, { name: 'licznik w pamięci', desc: 'restart: znowu od zera', tag: 'po restarcie', tone: 'no' }, { name: 'dwa serwery', desc: 'każdy liczy od zera', tag: 'codziennie', tone: 'no' }, { name: 'SecureRandom', desc: 'nic nie pamięta', tag: 'praktycznie nie', tone: 'ok' }],
      note: 'Dwa obiekty Cipher nic o sobie nie wiedzą.' }] },
    { plik: 'aad', pytania: [19, 20, 21, 70, 71, 99], svg: ['przeplyw', {
      title: 'Cudzy PESEL w moim wierszu',
      alt: 'Szyfrogram skopiowano z 1002 do 1001.',
      steps: [{ code: '1002', lines: ['tag liczony', 'z „1002”'], tone: 'ok' }, { code: 'kopia', lines: ['do wiersza', '1001'], tone: 'no' }, { code: 'bez AAD', lines: ['otwiera', 'się'], tone: 'no' }, { code: 'z AAD „1001”', lines: ['tag', 'nie pasuje'], tone: 'ok' }],
      note: 'AAD jest jawne, ale nie do ruszenia.' }] },
    { plik: 'klucz', pytania: [22, 23, 24, 25, 26, 27], svg: ['warstwy', {
      title: 'Skąd jest klucz?',
      alt: 'Ile prób potrzeba?',
      rows: [{ name: 'plik w repozytorium', desc: 'ma go każdy', tag: '0 prób', tone: 'no' }, { name: 'hasło jako klucz', desc: 'słownik', tag: 'sekundy', tone: 'no' }, { name: 'hasło i Argon2', desc: 'każda próba trwa', tag: 'długo', tone: 'host' }, { name: 'KMS, 256 bitów', desc: 'losowy, poza kodem', tag: 'nigdy', tone: 'ok' }],
      note: 'Po przeniesieniu do KMS wymień klucz.' }] },
    { plik: 'wyjatek', pytania: [28, 29, 30, 69], svg: ['warstwy', {
      title: 'Plomba zerwana. Co robi kod?',
      alt: 'AEADBadTagException',
      rows: [{ name: 'return ""', desc: 'wygląda jak brak danych', tag: 'nikt nie wie', tone: 'no' }, { name: 'błąd i wpis w logu', desc: 'numer rekordu, bez treści', tag: 'ktoś sprawdzi', tone: 'ok' }],
      note: 'Zmienionych danych nigdy nie zwracaj.' }] },
    { plik: 'predkosc', pytania: [31, 32, 33, 34, 35, 36, 75, 76, 93, 94], svg: ['warstwy', {
      title: 'Ile megabajtów na sekundę?',
      alt: 'Lab: procesor z AES.',
      rows: [{ name: 'AES-GCM, start', desc: 'Java jeszcze nie skompilowała', tag: '80', tone: 'no' }, { name: 'AES-GCM', desc: 'po rozgrzewce', tag: '4969', tone: 'ok' }, { name: 'ChaCha20', desc: 'bez pomocy procesora', tag: '598', tone: 'host' }, { name: 'AES-CBC', desc: 'blok czeka na blok', tag: '472', tone: 'net' }],
      note: 'Na małym urządzeniu bez AES wygra ChaCha20.' }] },
    { plik: 'szukaj', pytania: [37, 38, 39, 97, 98], svg: ['przeplyw', {
      title: 'Jak szukać zaszyfrowanego?',
      alt: 'Dwie kolumny.',
      steps: [{ code: 'pesel', lines: ['GCM: zawsze', 'inny'], tone: 'net' }, { code: 'pesel_idx', lines: ['HMAC: zawsze', 'ten sam'], tone: 'host' }, { code: 'szukam', lines: ['HMAC', 'z pytania'], tone: 'ok' }, { code: 'wynik', lines: ['wiersz', 'znaleziony'], tone: 'ok' }],
      note: 'Widać tylko, że dwa numery są równe.' }] },
    { plik: 'base64', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czy to jest zaszyfrowane?',
      alt: 'ODUwMTAxMTIzNDU=',
      rows: [{ name: 'Base64', desc: 'odczyta każdy: 85010112345', tag: 'bez klucza', tone: 'no' }, { name: 'AES-GCM', desc: 'bez klucza same krzaczki', tag: 'z kluczem', tone: 'ok' }],
      note: 'Base64 to inny alfabet, a nie zamek.' }] },
    { plik: 'stare', pytania: [43, 44, 45, 61, 62], svg: ['warstwy', {
      title: 'Blok i klucz',
      alt: 'Dwie różne liczby.',
      rows: [{ name: 'DES', desc: 'blok 64, klucz 56', tag: 'złamany', tone: 'no' }, { name: '3DES', desc: 'blok 64', tag: 'wycofany', tone: 'no' }, { name: 'AES-128', desc: 'blok 128, klucz 128', tag: 'dobry', tone: 'ok' }, { name: 'AES-256', desc: 'blok 128, klucz 256', tag: 'dobry', tone: 'ok' }],
      note: 'Blok AES ma zawsze 128 bitów.' }] },
    { plik: 'logi', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Baza zaszyfrowana, a log?',
      alt: 'PESEL po odszyfrowaniu.',
      rows: [{ name: 'dziś', desc: 'klient 1001, 85010112345', tag: 'widzi każdy', tone: 'no' }, { name: 'po poprawce', desc: 'klient 1001, *******2345', tag: 'wystarczy', tone: 'ok' }],
      note: 'Szukaj jedenastu cyfr, a nie słowa PESEL.' }] },
    { plik: 'limit', pytania: [49, 50, 51, 87, 88], svg: ['warstwy', {
      title: 'Ile rekordów na jeden klucz?',
      alt: 'Szansa na powtórkę losowego nonce.',
      rows: [{ name: '2³² (4,3 mld)', desc: '2⁶⁴ : 2⁹⁷ = 2⁻³³', tag: '1 na 8,6 mld', tone: 'ok' }, { name: '2⁴⁰', desc: '2⁸⁰ : 2⁹⁷ = 2⁻¹⁷', tag: '1 na 131 tys.', tone: 'no' }, { name: 'nowy klucz', desc: 'liczysz od zera', tag: 'znowu mało', tone: 'ok' }],
      note: '256 razy więcej rekordów, 65 536 razy większe ryzyko.' }] },
    { plik: 'tag', pytania: [52, 53, 54, 77], svg: ['warstwy', {
      title: 'Ile kosztuje zgadywanie?',
      alt: 'Długość tagu GCM.',
      rows: [{ name: '8 bitów', desc: '256 możliwości', tag: 'chwila', tone: 'no' }, { name: '32 bity', desc: '4,3 mld możliwości', tag: 'da się', tone: 'host' }, { name: '128 bitów', desc: 'liczba z 39 cyframi', tag: 'nie da się', tone: 'ok' }],
      note: 'Oszczędność to najwyżej kilkanaście bajtów.' }] },
    { plik: 'utf', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Gdzie zginęło „ą”?',
      alt: 'Szyfr oddał te same bajty.',
      steps: [{ code: 'ą', lines: ['UTF-8:', 'C4 85'], tone: 'net' }, { code: 'szyfr', lines: ['tam', 'i z powrotem'], tone: 'ok' }, { code: 'C4 85', lines: ['czytane jako', 'inny alfabet'], tone: 'no' }, { code: 'Ä…', lines: ['zamiast', 'ą'], tone: 'no' }],
      note: 'Kodowanie wpisz po obu stronach.' }] },
    { plik: 'tde', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Przed kim to chroni?',
      alt: 'PESEL w bazie.',
      rows: [{ name: 'złodziej dysku', desc: 'TDE: nie odczyta', tag: 'chroni', tone: 'ok' }, { name: 'administrator bazy', desc: 'TDE: zapyta i zobaczy', tag: 'nie chroni', tone: 'no' }, { name: 'administrator bazy', desc: 'pole szyfruje aplikacja', tag: 'chroni', tone: 'ok' }],
      note: 'Najpierw „przed kim”, potem „czym”.' }] },
    { plik: 'aead', pytania: [65, 66], svg: ['warstwy', {
      title: 'Ukrywa czy pilnuje?',
      alt: 'Cztery tryby AES i ChaCha20.',
      rows: [{ name: 'ECB', desc: 'ukrywa słabo', tag: 'nie pilnuje', tone: 'no' }, { name: 'CBC, CTR', desc: 'ukrywa', tag: 'nie pilnuje', tone: 'host' }, { name: 'GCM', desc: 'ukrywa', tag: 'pilnuje', tone: 'ok' }, { name: 'ChaCha20-Poly1305', desc: 'ukrywa', tag: 'pilnuje', tone: 'ok' }],
      note: 'AEAD to jedno i drugie.' }] },
    { plik: 'iv', pytania: [67, 72, 79], svg: ['warstwy', {
      title: 'Czego chce tryb?',
      alt: 'IV i nonce są jawne.',
      rows: [{ name: 'CBC', desc: '16 bajtów, nie do zgadnięcia', tag: 'losowy', tone: 'host' }, { name: 'GCM', desc: '12 bajtów, nigdy drugi raz', tag: 'bez powtórek', tone: 'ok' }],
      note: 'Ten sam obiekt i to samo IV: Cannot reuse iv.' }] },
    { plik: 'format', pytania: [78, 89, 90, 96], svg: ['warstwy', {
      title: 'Co jest w polu?',
      alt: '11 znaków PESEL.',
      rows: [{ name: 'wersja', desc: 'jaki algorytm', tag: '1', tone: 'net' }, { name: 'id klucza', desc: 'którym kluczem otworzyć', tag: '4', tone: 'net' }, { name: 'nonce', desc: 'bez niego nic nie odczytasz', tag: '12', tone: 'host' }, { name: 'szyfrogram', desc: 'tyle co PESEL', tag: '11', tone: 'ok' }, { name: 'tag', desc: 'plomba', tag: '16', tone: 'ok' }],
      note: 'Razem 44 bajty, a w Base64 60 znaków.' }] },
    { plik: 'testy', pytania: [100], svg: ['warstwy', {
      title: 'Zaszyfruj dwa razy to samo',
      alt: 'Test na stały nonce.',
      rows: [{ name: 'stały nonce', desc: 'x: 7be1…, x: 7be1…', tag: 'takie same', tone: 'no' }, { name: 'losowy nonce', desc: 'x: 7be1…, x: 02cd…', tag: 'różne', tone: 'ok' }],
      note: 'Test „tam i z powrotem” tego nie wykryje.' }] },
  ],
  '02': [
    { plik: 'mitm', pytania: [1, 2, 3, 63, 64, 65, 81, 82], svg: ['przeplyw', {
      title: '100 zamienia się w 9100',
      alt: 'Dwa osobne uściski dłoni.',
      steps: [{ code: 'Alice', lines: ['przelew', '100 PLN'], tone: 'net' }, { code: 'Mallory', lines: ['ma klucz 1', 'i klucz 2'], tone: 'no' }, { code: 'Bob', lines: ['przelew', '9100 PLN'], tone: 'no' }, { code: 'z podpisem', lines: ['Mallory nie ma', 'ich kluczy'], tone: 'ok' }],
      note: 'Szyfrowanie działało. Tylko nie z tą osobą.' }] },
    { plik: 'fs', pytania: [4, 5, 6, 66, 67, 83, 84], svg: ['warstwy', {
      title: 'Nagranie i klucz skradziony po roku',
      alt: 'Co da się odczytać?',
      rows: [{ name: 'transport RSA', desc: 'klucz sesji jest w nagraniu', tag: 'wszystko', tone: 'no' }, { name: 'ECDHE', desc: 'jednorazowej pary już nie ma', tag: 'nic', tone: 'ok' }],
      note: 'W ECDHE klucz serwera tylko podpisuje.' }] },
    { plik: 'koperta', pytania: [7, 8, 9, 75, 86], svg: ['przeplyw', {
      title: 'Plik 5 MB dla odbiorcy',
      alt: 'RSA-2048 zmieści 190 bajtów.',
      steps: [{ code: 'losowy klucz', lines: ['AES,', '32 bajty'], tone: 'net' }, { code: 'AES-GCM', lines: ['zamyka', '5 MB'], tone: 'ok' }, { code: 'RSA-OAEP', lines: ['zamyka', '32 bajty'], tone: 'ok' }, { code: 'wysyłka', lines: ['klucz w kopercie', 'i plik'], tone: 'ok' }],
      note: 'Każdy szyfr robi to, w czym jest dobry.' }] },
    { plik: 'oaep', pytania: [10, 11, 12, 68, 69, 70, 85], svg: ['warstwy', {
      title: 'Ile zjada dopełnienie?',
      alt: 'RSA-2048, czyli 256 bajtów.',
      rows: [{ name: 'PKCS#1 v1.5', desc: '256 − 11 = 245', tag: 'stare, atak', tone: 'no' }, { name: 'OAEP, SHA-256', desc: '256 − 64 − 2 = 190', tag: 'do szyfrowania', tone: 'ok' }, { name: 'PSS', desc: 'nie szyfruje', tag: 'do podpisu', tone: 'net' }],
      note: 'Cipher.getInstance z samym „RSA” wybiera pierwsze.' }] },
    { plik: 'sila', pytania: [13, 14, 15, 73, 74], svg: ['warstwy', {
      title: 'Długość klucza to nie siła',
      alt: 'Bity klucza i bity bezpieczeństwa.',
      rows: [{ name: 'RSA-1024', desc: 'za mało', tag: 'ok. 80', tone: 'no' }, { name: 'RSA-2048', desc: 'jeszcze przyjmowane', tag: 'ok. 112', tone: 'host' }, { name: 'RSA-3072', desc: 'duży klucz', tag: 'ok. 128', tone: 'ok' }, { name: 'P-256, X25519', desc: 'mały klucz', tag: 'ok. 128', tone: 'ok' }],
      note: '256 bitów krzywej robi tyle, co 3072 bity RSA.' }] },
    { plik: 'kdf', pytania: [16, 17, 18, 76, 77, 92], svg: ['przeplyw', {
      title: 'Od sekretu do klucza',
      alt: 'HKDF-SHA256.',
      steps: [{ code: 'sekret', lines: ['32 bajty', 'z X25519'], tone: 'net' }, { code: '+ transkrypt', lines: ['ta', 'rozmowa'], tone: 'host' }, { code: '+ etykieta', lines: ['do czego', 'klucz'], tone: 'host' }, { code: 'klucze', lines: ['osobny', 'na kierunek'], tone: 'ok' }],
      note: 'Samo obcięcie sekretu tego nie robi.' }] },
    { plik: 'powtorka', pytania: [19, 20, 21, 80], svg: ['warstwy', {
      title: 'Dwa podpisy z tym samym r',
      alt: 'ECDSA: podpis to para (r, s).',
      rows: [{ name: 'umowa 1', desc: 'r = 5c1e…, s = 77ab…', tag: 'k', tone: 'net' }, { name: 'umowa 2', desc: 'r = 5c1e…, s = 09f3…', tag: 'to samo k!', tone: 'no' }, { name: 'Ed25519', desc: 'k liczone z klucza i treści', tag: 'bez losowania', tone: 'ok' }],
      note: 'Z takiej pary liczy się klucz prywatny.' }] },
    { plik: 'verify', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Podpis zły. I co dalej?',
      alt: 'v.verify(sig) = false',
      rows: [{ name: 'log.warn(…)', desc: 'i przetwarzamy dalej', tag: 'przeszło', tone: 'no' }, { name: 'throw', desc: 'danych nikt nie dotknął', tag: 'stop', tone: 'ok' }],
      note: 'verify() niczego samo nie zatrzyma.' }] },
    { plik: 'generowanie', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Ile trwa nowy klucz?',
      alt: 'Pomiar z labu, w milisekundach.',
      rows: [{ name: 'RSA-3072', desc: 'szuka wielkich liczb pierwszych', tag: '322,8', tone: 'no' }, { name: 'RSA-2048', desc: 'mniejsze liczby', tag: '92,7', tone: 'host' }, { name: 'P-256', desc: 'losuje jedną liczbę', tag: '14,5', tone: 'net' }, { name: 'Ed25519', desc: 'losuje 32 bajty', tag: '0,9', tone: 'ok' }],
      note: 'Klucz robi się raz, a nie przy każdym starcie.' }] },
    { plik: 'podpis', pytania: [28, 29, 30, 71, 72, 87, 88], svg: ['warstwy', {
      title: 'Mały podpis czy szybkie sprawdzanie?',
      alt: 'Pomiar z labu.',
      rows: [{ name: 'RSA-3072', desc: 'podpis 384 B', tag: '15 946 na s', tone: 'host' }, { name: 'RSA-PSS 2048', desc: 'podpis 256 B', tag: '30 238 na s', tone: 'host' }, { name: 'ECDSA P-256', desc: 'podpis 71 B', tag: '1 722 na s', tone: 'net' }, { name: 'Ed25519', desc: 'podpis 64 B', tag: '1 682 na s', tone: 'ok' }],
      note: 'Z prawej: ile podpisów sprawdzi w sekundę.' }] },
    { plik: 'dwa', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Jeden klucz, dwa zamki',
      alt: 'Klucz RSA wycieka.',
      rows: [{ name: 'wspólny klucz', desc: 'fałszywe tokeny i dane klientów', tag: 'oba naraz', tone: 'no' }, { name: 'dwa klucze', desc: 'tylko jedno z dwojga', tag: 'drugie całe', tone: 'ok' }],
      note: 'Osobny klucz do każdego zadania.' }] },
    { plik: 'obraz', pytania: [34, 35, 36, 98], svg: ['warstwy', {
      title: 'Czy usunięty plik zniknął?',
      alt: 'Warstwy obrazu.',
      rows: [{ name: 'warstwa 3', desc: 'COPY private.pem', tag: 'jest', tone: 'no' }, { name: 'warstwa 4', desc: 'RM private.pem', tag: 'nadal w 3', tone: 'no' }, { name: 'uruchomienie', desc: 'klucz z KMS lub sekretu', tag: 'poza obrazem', tone: 'ok' }],
      note: 'Ten z obrazu trzeba wymienić.' }] },
    { plik: 'wlasny', pytania: [37, 38, 39, 95], svg: ['warstwy', {
      title: 'TLS, HPKE czy własny?',
      alt: 'Czy obie strony są naraz?',
      rows: [{ name: 'usługa i usługa', desc: 'rozmawiają na żywo', tag: 'mTLS', tone: 'ok' }, { name: 'kolejka', desc: 'odbiorca może spać', tag: 'HPKE', tone: 'ok' }, { name: 'własny protokół', desc: 'sprawdził go tylko zespół', tag: 'nie', tone: 'no' }],
      note: 'TLS sprawdziły tysiące osób.' }] },
    { plik: 'certyfikat', pytania: [40, 41, 42, 93], svg: ['warstwy', {
      title: 'Kto jest po drugiej stronie?',
      alt: 'Trzy ustawienia klienta.',
      rows: [{ name: 'ufa wszystkiemu', desc: 'pośrednik też przejdzie', tag: 'MITM', tone: 'no' }, { name: 'zna urząd', desc: 'ale nie patrzy na nazwę', tag: 'cudzy przejdzie', tone: 'host' }, { name: 'urząd i nazwa', desc: 'certyfikat dla tego serwera', tag: 'dobrze', tone: 'ok' }],
      note: 'Własny urząd dodaj do truststore.' }] },
    { plik: 'punkt', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Punkt spoza krzywej',
      alt: 'Klucz publiczny przysłał ktoś obcy.',
      rows: [{ name: 'bez sprawdzenia', desc: 'liczy i odpowiada', tag: 'zdradza klucz', tone: 'no' }, { name: 'ze sprawdzeniem', desc: 'odrzuca przed liczeniem', tag: 'nic', tone: 'ok' }, { name: 'X25519', desc: 'atak nic nie daje', tag: 'z budowy', tone: 'ok' }],
      note: 'Złośliwe dane do testów ma Wycheproof.' }] },
    { plik: 'zakres', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co obejmuje podpis?',
      alt: 'Kwotę zmieniono z 100 na 900.',
      rows: [{ name: 'tylko nagłówek', desc: 'kwoty nikt nie podpisał', tag: 'zgodny', tone: 'no' }, { name: 'cała treść', desc: 'jeden zapis, jedna kolejność', tag: 'niezgodny', tone: 'ok' }],
      note: 'Czego nie ma w update(), to można zmieniać.' }] },
    { plik: 'kwant', pytania: [52, 53, 54, 79, 94], svg: ['warstwy', {
      title: 'Nagraj dziś, złam za lata',
      alt: 'Jak długo dane mają być tajne?',
      rows: [{ name: 'x25519', desc: 'komputer kwantowy złamie', tag: 'do odczytania', tone: 'no' }, { name: 'X25519MLKEM768', desc: 'trzeba złamać oba', tag: 'bezpieczne', tone: 'ok' }],
      note: 'W JDK 25 ta grupa jest pierwsza.' }] },
    { plik: 'nadawca', pytania: [55, 56, 57, 96], svg: ['warstwy', {
      title: 'Tajne, ale od kogo?',
      alt: 'Klucz publiczny ma każdy.',
      rows: [{ name: 'HPKE, tryb Base', desc: 'mógł to wysłać każdy', tag: 'nie wiadomo', tone: 'no' }, { name: 'HPKE, tryb Auth', desc: 'dołożony klucz nadawcy', tag: 'wiadomo', tone: 'ok' }, { name: 'z podpisem', desc: 'podpisał nadawca', tag: 'wiadomo', tone: 'ok' }],
      note: 'Szyfrowanie nie mówi, kto zaszyfrował.' }] },
    { plik: 'kolejnosc', pytania: [58, 59, 60, 89, 90], svg: ['warstwy', {
      title: 'Mój, twój. Czyli czyj?',
      alt: 'Skrót obu kluczy.',
      rows: [{ name: 'A: mój + twój', desc: 'kluczA + kluczB', tag: 'skrót 1', tone: 'no' }, { name: 'B: mój + twój', desc: 'kluczB + kluczA', tag: 'skrót 2', tone: 'no' }, { name: 'kto zaczął', desc: 'kluczA + kluczB u obu', tag: 'ten sam', tone: 'ok' }],
      note: 'Różny skrót to różny klucz.' }] },
    { plik: 'nazwy', pytania: [61, 62, 78], svg: ['warstwy', {
      title: 'X czy Ed?',
      alt: 'Nazwy, które się mylą.',
      rows: [{ name: 'X25519', desc: 'wspólny sekret', tag: 'uzgadnia', tone: 'net' }, { name: 'Ed25519', desc: 'potwierdza, kto to napisał', tag: 'podpisuje', tone: 'ok' }, { name: 'AES_256_GCM', desc: 'zamyka treść', tag: 'szyfruje', tone: 'host' }],
      note: 'Krzywa ta sama, zadania różne.' }] },
    { plik: 'test', pytania: [91, 99, 100], svg: ['warstwy', {
      title: 'Połącz się dwa razy',
      alt: 'Czy klucze są jednorazowe?',
      rows: [{ name: 'stały klucz', desc: 'a1f0…, potem a1f0…', tag: 'takie same', tone: 'no' }, { name: 'jednorazowy', desc: 'a1f0…, potem 5d92…', tag: 'różne', tone: 'ok' }],
      note: 'Wyniki do porównania weź z RFC i Wycheproof.' }] },
  ],
  '03': [
    { plik: 'random', pytania: [1, 2, 3, 61, 62, 64, 83], svg: ['przeplyw', {
      title: 'Z mojego tokenu mam Twój',
      alt: 'java.util.Random',
      steps: [{ code: 'mój token', lines: ['cf29…,', 'zwykły reset'], tone: 'net' }, { code: 'stan', lines: ['48 bitów,', '0,9 ms'], tone: 'no' }, { code: 'następny', lines: ['9c18…', 'policzony'], tone: 'no' }, { code: 'SecureRandom', lines: ['nic z tego', 'nie wynika'], tone: 'ok' }],
      note: 'Oba tokeny wyglądają na losowe.' }] },
    { plik: 'kod', pytania: [4, 5, 6, 81, 82, 93, 94], svg: ['warstwy', {
      title: 'Sześć cyfr: mało czy dużo?',
      alt: 'Milion możliwości.',
      rows: [{ name: 'bez limitu', desc: '50 prób na sekundę, 10 minut', tag: '3% na kod', tone: 'no' }, { name: '5 prób', desc: 'potem nowy kod', tag: '5 na milion', tone: 'ok' }],
      note: 'SecureRandom broni przed liczeniem, limit przed próbowaniem.' }] },
    { plik: 'baza', pytania: [7, 8, 9, 78, 84], svg: ['przeplyw', {
      title: 'Co leży w kolumnie token?',
      alt: 'Baza wyciekła.',
      steps: [{ code: 'link', lines: ['token', 'jHwS…'], tone: 'net' }, { code: 'SHA-256', lines: ['w jedną', 'stronę'], tone: 'ok' }, { code: 'baza', lines: ['d242…,', '15 minut'], tone: 'ok' }, { code: 'napastnik', lines: ['linku z tego', 'nie zrobi'], tone: 'ok' }],
      note: 'Do sprawdzenia wystarczy skrót.' }] },
    { plik: 'webhook', pytania: [10, 11, 12, 40, 41, 42, 100], svg: ['przeplyw', {
      title: 'Trzy bramki dla webhooka',
      alt: 'Płatność przyszła drugi raz.',
      steps: [{ code: 'podpis', lines: ['HMAC', 'się zgadza?'], tone: 'net' }, { code: 'czas', lines: ['młodsze niż', '5 minut?'], tone: 'host' }, { code: 'numer', lines: ['był już', 'w bazie?'], tone: 'host' }, { code: 'dopiero', lines: ['teraz', 'płatność'], tone: 'ok' }],
      note: 'Powtórka ma prawdziwy podpis.' }] },
    { plik: 'dopisz', pytania: [13, 14, 15, 70, 87, 88], svg: ['przeplyw', {
      title: 'Liczę skrót dalej',
      alt: 'md5(SEKRET + dane)',
      steps: [{ code: 'dane', lines: ['user=5,', 'skrót znany'], tone: 'net' }, { code: 'liczę dalej', lines: ['od tego', 'miejsca'], tone: 'no' }, { code: 'dopisek', lines: ['admin=1', 'i dobry skrót'], tone: 'no' }, { code: 'HMAC', lines: ['na końcu znowu', 'sekret'], tone: 'ok' }],
      note: 'Sekretu nikt nie musiał znać.' }] },
    { plik: 'czas', pytania: [16, 17, 18, 68, 69, 85, 86], svg: ['warstwy', {
      title: 'Zegar zdradza',
      alt: 'Porównanie 64 KB, lab.',
      rows: [{ name: 'equals, zły początek', desc: 'kończy od razu', tag: '32 ns', tone: 'no' }, { name: 'equals, zły koniec', desc: 'dochodzi do końca', tag: '1 660 ns', tone: 'no' }, { name: 'isEqual, początek', desc: 'zawsze całość', tag: '32 361 ns', tone: 'ok' }, { name: 'isEqual, koniec', desc: 'zawsze całość', tag: '32 417 ns', tone: 'ok' }],
      note: 'Wolniej, ale zawsze tak samo.' }] },
    { plik: 'sol', pytania: [19, 20, 21, 76, 89, 95], svg: ['warstwy', {
      title: 'Dwie osoby, jedno hasło',
      alt: 'Hasło „lato2026”.',
      rows: [{ name: 'sól wspólna', desc: 'a91f…, a91f…', tag: 'takie same', tone: 'no' }, { name: 'sól losowa', desc: 'a91f…, 3c07…', tag: 'różne', tone: 'ok' }],
      note: 'Sól jest jawna i leży obok skrótu.' }] },
    { plik: 'koszt', pytania: [22, 23, 24, 74, 75, 90], svg: ['warstwy', {
      title: 'Ile trwa jedna próba?',
      alt: 'PBKDF2, lab.',
      rows: [{ name: '1 000', desc: 'ponad 500 prób na sekundę', tag: '1,9 ms', tone: 'no' }, { name: '100 000', desc: 'około 22 próby', tag: '45,6 ms', tone: 'host' }, { name: '600 000', desc: 'około 5 prób', tag: '184,4 ms', tone: 'ok' }],
      note: 'Użytkownik czeka raz, napastnik miliardy razy.' }] },
    { plik: 'sesja', pytania: [25, 26, 27, 91, 92], svg: ['warstwy', {
      title: 'Zaloguj się dwa razy',
      alt: 'Identyfikator sesji.',
      rows: [{ name: 'id + czas', desc: '42-1766500000123, 42-1766500004870', tag: 'do zgadnięcia', tone: 'no' }, { name: 'SecureRandom', desc: 'q8Zt…, Vn3x…', tag: '128 bitów', tone: 'ok' }],
      note: 'Długi zapis to jeszcze nie losowość.' }] },
    { plik: 'start', pytania: [28, 29, 30, 63, 79], svg: ['warstwy', {
      title: 'Kto czeka na losowość?',
      alt: 'Świeża maszyna.',
      rows: [{ name: 'getInstanceStrong()', desc: 'Linux: może czekać', tag: 'stoi', tone: 'no' }, { name: 'new SecureRandom()', desc: 'bierze to, co jest', tag: 'rusza', tone: 'ok' }, { name: 'new Random()', desc: 'nie czeka, ale do zgadnięcia', tag: 'nie', tone: 'no' }],
      note: 'Zrzut wątków pokaże, gdzie stoi.' }] },
    { plik: 'ziarno', pytania: [31, 32, 33, 80], svg: ['warstwy', {
      title: 'Trzy uruchomienia programu',
      alt: 'SHA1PRNG i setSeed(42).',
      rows: [{ name: 'start 1', desc: '7, 91, 15', tag: 'ziarno 42', tone: 'no' }, { name: 'start 2', desc: '7, 91, 15', tag: 'ziarno 42', tone: 'no' }, { name: 'bez setSeed', desc: '63, 8, 40', tag: 'ziarno z systemu', tone: 'ok' }],
      note: 'To samo ziarno, ten sam ciąg.' }] },
    { plik: 'hkdf', pytania: [34, 35, 36, 73, 97, 98], svg: ['przeplyw', {
      title: 'Jeden klucz, trzy zadania',
      alt: 'HKDF.',
      steps: [{ code: 'główny', lines: ['leży', 'w KMS'], tone: 'net' }, { code: 'info: pola', lines: ['klucz', 'szyfrujący'], tone: 'ok' }, { code: 'info: indeks', lines: ['klucz', 'do szukania'], tone: 'ok' }, { code: 'info: linki', lines: ['klucz', 'do podpisu'], tone: 'ok' }],
      note: 'Wyciek jednego nie zdradza reszty.' }] },
    { plik: 'adres', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Gdzie zostaje token?',
      alt: 'Link z e-maila.',
      rows: [{ name: '/reset?token=jHwS…', desc: 'log serwera, proxy, analityka', tag: 'wszędzie', tone: 'no' }, { name: '/reset#token=jHwS…', desc: 'przeglądarka go nie wysyła', tag: 'nigdzie', tone: 'ok' }, { name: 'POST, treść', desc: 'zwykle poza logiem', tag: 'rzadko', tone: 'ok' }],
      note: 'Kto czyta logi, zmieni cudze hasło.' }] },
    { plik: 'uuid', pytania: [43, 44, 45, 65], svg: ['warstwy', {
      title: 'Spójrz na trzecią grupę',
      alt: 'Dwa UUID.',
      rows: [{ name: '2c5ea4c0-4067-11e9-…', desc: '1: zegar i karta sieciowa', tag: 'do zgadnięcia', tone: 'no' }, { name: '9b2f61d8-7c3a-4e15-…', desc: '4: losowe', tag: '122 bity', tone: 'ok' }],
      note: 'Niepowtarzalny to nie to samo co tajny.' }] },
    { plik: 'json', pytania: [46, 47, 48, 99], svg: ['warstwy', {
      title: 'Te same dane, inny podpis',
      alt: 'JSON zapisany na nowo.',
      rows: [{ name: 'przyszło', desc: '{„id”:7,„kwota”:100}', tag: 'podpis A', tone: 'net' }, { name: 'z obiektu', desc: '{„kwota”:100,„id”:7}', tag: 'podpis B', tone: 'no' }, { name: 'surowe bajty', desc: 'dokładnie to, co przyszło', tag: 'podpis A', tone: 'ok' }],
      note: 'Sprawdź podpis, zanim zamienisz na obiekt.' }] },
    { plik: 'pieprz', pytania: [49, 50, 51, 77, 96], svg: ['warstwy', {
      title: 'Gdzie leży pieprz?',
      alt: 'Ktoś ukradł kopię bazy.',
      rows: [{ name: 'ta sama baza', desc: 'ma skróty i pieprz', tag: 'łamie', tone: 'no' }, { name: 'inna tabela', desc: 'nadal ta sama kopia', tag: 'łamie', tone: 'no' }, { name: 'KMS', desc: 'ma same skróty', tag: 'nie ruszy', tone: 'ok' }],
      note: 'Sól obok, pieprz osobno.' }] },
    { plik: 'klasy', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Random w nazwie',
      alt: 'Do czego która?',
      rows: [{ name: 'Random', desc: 'gry, symulacje', tag: 'nie do tokenów', tone: 'no' }, { name: 'ThreadLocalRandom', desc: 'to samo, wiele wątków', tag: 'nie do tokenów', tone: 'no' }, { name: 'SecureRandom', desc: 'tokeny, klucze', tag: 'tak', tone: 'ok' }],
      note: 'Na oko ich wyników nie odróżnisz.' }] },
    { plik: 'bledy', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co mówi błąd?',
      alt: 'Trzy złe podpisy.',
      rows: [{ name: 'za krótki', desc: '„zły format”', tag: 'podpowiedź', tone: 'no' }, { name: 'dobry kształt', desc: '„zły podpis”', tag: 'podpowiedź', tone: 'no' }, { name: 'każdy', desc: '401 i nic więcej', tag: 'cisza', tone: 'ok' }],
      note: 'Prawdziwy powód zapisz w swoim logu.' }] },
    { plik: 'hmackey', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'HMAC z kluczem „secret”',
      alt: 'Napastnik próbuje u siebie.',
      rows: [{ name: 'słowo', desc: 'jest w każdym słowniku', tag: 'chwila', tone: 'no' }, { name: 'dłuższe słowo', desc: 'też w słowniku', tag: 'chwila', tone: 'no' }, { name: '32 losowe bajty', desc: '2²⁵⁶ możliwości', tag: 'nigdy', tone: 'ok' }],
      note: 'Klucz ma być z losowania, nie z głowy.' }] },
    { plik: 'bity', pytania: [66, 67], svg: ['warstwy', {
      title: 'Ile bitów?',
      alt: 'Ile możliwości trzeba sprawdzić.',
      rows: [{ name: '4 cyfry', desc: '10 tysięcy', tag: 'ok. 13', tone: 'no' }, { name: '6 cyfr', desc: 'milion', tag: 'ok. 20', tone: 'host' }, { name: 'UUID v4', desc: '6 bitów jest stałych', tag: '122', tone: 'ok' }, { name: '32 bajty', desc: '32 razy 8', tag: '256', tone: 'ok' }],
      note: 'Kilkanaście bitów wystarczy tylko z limitem prób.' }] },
    { plik: 'mac', pytania: [71, 72], svg: ['warstwy', {
      title: 'Kto umie podrobić?',
      alt: 'Sprawdzający i podpisujący.',
      rows: [{ name: 'SHA-256(dane)', desc: 'bez klucza', tag: 'każdy', tone: 'no' }, { name: 'HMAC', desc: 'wspólny klucz', tag: 'obie strony', tone: 'host' }, { name: 'podpis', desc: 'osobny klucz prywatny', tag: 'tylko autor', tone: 'ok' }],
      note: 'HMAC nie udowodni, która strona to wysłała.' }] },
  ],
  '04': [
    { plik: 'szybki', pytania: [1, 2, 3, 61, 62, 73, 81], svg: ['warstwy', {
      title: 'Ile trwa jedna próba?',
      alt: 'Lab: jeden wątek.',
      rows: [{ name: 'SHA-256', desc: '23 400 słów w 0,05 s', tag: '0,002 ms', tone: 'no' }, { name: 'Argon2id(SHA-256)', desc: 'ta sama lista: około 11 minut', tag: '28,1 ms', tone: 'ok' }],
      note: 'Karta graficzna robi SHA-256 miliardy razy na sekundę.' }] },
    { plik: 'sol', pytania: [4, 5, 6, 68, 82], svg: ['warstwy', {
      title: 'Anna i Bartek mają to samo hasło',
      alt: '„Lato2026!”',
      rows: [{ name: 'bez soli', desc: 'c900…, c900…', tag: 'łamiesz raz', tone: 'no' }, { name: 'z solą', desc: 'T9dG…, rBiw…', tag: 'łamiesz osobno', tone: 'ok' }],
      note: 'Skrót, który się powtarza, zdradza brak soli.' }] },
    { plik: 'etapy', pytania: [7, 8, 9, 72, 74, 85, 86, 96], svg: ['przeplyw', {
      title: 'Migracja bez pytania o hasło',
      alt: 'Dwa etapy.',
      steps: [{ code: 'SHA-256', lines: ['stary', 'skrót'], tone: 'no' }, { code: 'etap 1', lines: ['wszyscy:', 'Argon2id(skrót)'], tone: 'host' }, { code: 'etap 2', lines: ['po udanym', 'logowaniu'], tone: 'net' }, { code: '{argon2}', lines: ['wprost', 'z hasła'], tone: 'ok' }],
      note: 'Bartek się nie zalogował, a też jest chroniony.' }] },
    { plik: 'kopia', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Gdzie jeszcze leżą stare skróty?',
      alt: 'Tabela po migracji.',
      rows: [{ name: 'baza', desc: '{argon2}', tag: 'dobrze', tone: 'ok' }, { name: 'backup z maja', desc: 'SHA-256', tag: 'do łamania', tone: 'no' }, { name: 'serwer testowy', desc: 'kopia z marca, SHA-256', tag: 'do łamania', tone: 'no' }],
      note: 'Złodziejowi wystarczy najsłabsza kopia.' }] },
    { plik: 'istnieje', pytania: [13, 14, 15, 75, 87, 88, 98], svg: ['warstwy', {
      title: 'Czy jest takie konto?',
      alt: 'Czas odpowiedzi, lab.',
      rows: [{ name: 'konto jest', desc: 'liczy skrót', tag: '33 614 µs', tone: 'net' }, { name: 'konta nie ma', desc: 'nie ma czego liczyć', tag: '4 µs', tone: 'no' }, { name: 'nie ma, skrót na niby', desc: 'liczy i wyrzuca', tag: '28 719 µs', tone: 'ok' }],
      note: 'I zawsze ten sam komunikat.' }] },
    { plik: 'limit72', pytania: [16, 17, 18, 66, 89, 90], svg: ['warstwy', {
      title: 'Gdzie kończy się 72 bajty?',
      alt: 'bcrypt.',
      rows: [{ name: 'Łódź-hasło', desc: '10 znaków', tag: '14 bajtów', tone: 'net' }, { name: 'fraza ASCII', desc: '72 znaki', tag: '72 bajty', tone: 'ok' }, { name: 'same ą, ę, ł', desc: '36 znaków', tag: '72 bajty', tone: 'host' }, { name: 'fraza 80 bajtów', desc: 'wyjątek', tag: 'za długa', tone: 'no' }],
      note: 'Limit liczy bajty, a nie znaki.' }] },
    { plik: 'zalew', pytania: [19, 20, 21, 84], svg: ['przeplyw', {
      title: 'Limit przed liczeniem',
      alt: 'Tysiące prób na sekundę.',
      steps: [{ code: 'próba', lines: ['login', 'i hasło'], tone: 'net' }, { code: 'limit', lines: ['za dużo?', 'odmowa'], tone: 'ok' }, { code: 'Argon2id', lines: ['35 ms', 'i 16 MB'], tone: 'host' }, { code: 'wynik', lines: ['tak', 'albo nie'], tone: 'net' }],
      note: 'Złe hasło kosztuje serwer tyle samo, co dobre.' }] },
    { plik: 'koszt', pytania: [22, 23, 24, 65, 79], svg: ['warstwy', {
      title: 'Koszt bcrypt to potęga dwójki',
      alt: 'Widać go w skrócie.',
      rows: [{ name: '$2a$04$', desc: '2⁴ = 16 rund', tag: 'ok. 1 ms', tone: 'no' }, { name: '$2a$10$', desc: '2¹⁰ = 1024 rundy', tag: '65,6 ms', tone: 'ok' }, { name: '$2a$12$', desc: '2¹² = 4096 rund', tag: '264,3 ms', tone: 'ok' }],
      note: 'Każdy stopień to dwa razy dłużej.' }] },
    { plik: 'odwroc', pytania: [25, 26, 27, 40, 41, 42, 95], svg: ['warstwy', {
      title: 'Czy da się odczytać hasło?',
      alt: 'Pierwszy znak w kolumnie.',
      rows: [{ name: '{noop}', desc: 'leży wprost', tag: 'czytasz', tone: 'no' }, { name: 'AES', desc: 'klucz jest w konfiguracji', tag: 'odszyfrujesz', tone: 'no' }, { name: '{MD5}', desc: 'szybkie zgadywanie', tag: 'minuty', tone: 'no' }, { name: '{argon2}', desc: 'wolne zgadywanie', tag: 'drogo', tone: 'ok' }],
      note: 'Do logowania nikt nie musi go odczytać.' }] },
    { plik: 'log', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Najlepszy skrót i hasło w logu',
      alt: 'POST /login, poziom DEBUG.',
      rows: [{ name: 'treść żądania', desc: '{login: anna, password: Lato2026!}', tag: 'jawnie', tone: 'no' }, { name: 'bez treści', desc: 'login=anna, wynik=ok', tag: 'wystarczy', tone: 'ok' }],
      note: 'Maska chroni tylko pola, o których pamiętano.' }] },
    { plik: 'wzorzec', pytania: [31, 32, 33, 93, 94], svg: ['przeplyw', {
      title: 'Lato2026! spełnia wymagania',
      alt: 'I jest w każdym słowniku.',
      steps: [{ code: 'Lato', lines: ['słowo', 'z wielkiej'], tone: 'no' }, { code: '2026', lines: ['rok', 'bieżący'], tone: 'no' }, { code: '!', lines: ['znak', 'na końcu'], tone: 'no' }, { code: 'fraza', lines: ['Kot+Pies+', 'Rower+…'], tone: 'ok' }],
      note: 'Bez MFA co najmniej 15 znaków, z MFA 8.' }] },
    { plik: 'stuffing', pytania: [34, 35, 36, 77], svg: ['warstwy', {
      title: 'Hasło z cudzego wycieku',
      alt: 'Jedna próba na konto.',
      rows: [{ name: 'anna, ewa, filip…', desc: 'po jednej próbie', tag: 'limit nie widzi', tone: 'no' }, { name: 'jeden adres', desc: '400 kont w godzinę', tag: 'to widać', tone: 'host' }, { name: 'lista wycieków', desc: 'to hasło odpada od razu', tag: 'nie wejdzie', tone: 'ok' }, { name: 'MFA', desc: 'samo hasło nie wystarcza', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Twoja baza mogła wcale nie wyciec.' }] },
    { plik: 'pieprz', pytania: [37, 38, 39, 69, 91, 92], svg: ['warstwy', {
      title: 'Co ma napastnik?',
      alt: 'Pieprz broni tylko w jednym przypadku.',
      rows: [{ name: 'samą bazę', desc: 'pieprz jest w KMS', tag: 'nie złamie', tone: 'ok' }, { name: 'bazę z pieprzem', desc: 'leżał obok', tag: 'łamie', tone: 'no' }, { name: 'aplikację', desc: 'używa pieprzu razem z nią', tag: 'wejdzie', tone: 'no' }],
      note: 'Zaszyfrowany skrót można przełożyć na nowy pieprz.' }] },
    { plik: 'klient', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Co jest hasłem?',
      alt: 'Skrót policzony w przeglądarce.',
      rows: [{ name: 'serwer porównuje skrót', desc: 'skrót z bazy wystarczy', tag: 'wejdzie', tone: 'no' }, { name: 'serwer liczy skrót', desc: 'skrót z bazy nic nie da', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Hasło chroni w drodze TLS.' }] },
    { plik: 'rdzenie', pytania: [46, 47, 48, 83], svg: ['warstwy', {
      title: '40 logowań na sekundę',
      alt: 'Osiem rdzeni. 40 razy czas skrótu.',
      rows: [{ name: 'Argon2id', desc: '40 · 35,6 ms', tag: '1,42 rdzenia', tone: 'ok' }, { name: 'bcrypt 12', desc: '40 · 264,3 ms', tag: '10,6 rdzenia', tone: 'no' }],
      note: 'Mierz na serwerze, nie na laptopie.' }] },
    { plik: 'wybor', pytania: [49, 50, 51, 63, 64, 67], svg: ['warstwy', {
      title: 'Który algorytm?',
      alt: 'Zalecenia OWASP.',
      rows: [{ name: 'Argon2id', desc: '19 MiB, 2 przebiegi', tag: 'domyślnie', tone: 'ok' }, { name: 'scrypt', desc: 'N = 2¹⁷, r = 8', tag: 'gdy brak Argon2', tone: 'ok' }, { name: 'bcrypt', desc: 'koszt co najmniej 10', tag: 'stare systemy', tone: 'host' }, { name: 'PBKDF2', desc: '600 000 iteracji', tag: 'gdy FIPS', tone: 'host' }],
      note: 'Szybkie skróty nie są na tej liście.' }] },
    { plik: 'raport', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kto jeszcze nie wrócił?',
      alt: 'Rok po migracji.',
      rows: [{ name: '{argon2}', desc: 'logowali się', tag: '80%', tone: 'ok' }, { name: '{argon2-sha256}', desc: 'ani jednego logowania', tag: '20%', tone: 'host' }],
      note: 'Chronieni są wszyscy. Reszcie wyłącz konto albo hasło.' }] },
    { plik: 'sekret', pytania: [55, 56, 57, 78], svg: ['warstwy', {
      title: 'Kto to wymyślił?',
      alt: 'Człowiek czy generator?',
      rows: [{ name: 'hasło', desc: 'jest w słowniku', tag: 'Argon2id', tone: 'host' }, { name: 'klucz API', desc: '256 losowych bitów', tag: 'SHA-256', tone: 'ok' }],
      note: 'Losowego klucza nie trzeba spowalniać.' }] },
    { plik: 'unicode', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Dwa razy „ó”',
      alt: 'Na ekranie bez różnicy.',
      rows: [{ name: 'laptop', desc: 'ó jako jeden znak: C3 B3', tag: 'skrót A', tone: 'net' }, { name: 'telefon', desc: 'o i kreska: 6F CC 81', tag: 'skrót B', tone: 'no' }, { name: 'NFKC', desc: 'najpierw jeden zapis', tag: 'ten sam skrót', tone: 'ok' }],
      note: 'Tak samo przy rejestracji i przy logowaniu.' }] },
    { plik: 'prefiks', pytania: [70, 71, 97], svg: ['przeplyw', {
      title: 'Jedna kolumna, wiele formatów',
      alt: 'DelegatingPasswordEncoder.',
      steps: [{ code: '{bcrypt}', lines: ['prefiks', 'mówi czym'], tone: 'net' }, { code: 'matches', lines: ['hasło', 'dobre?'], tone: 'ok' }, { code: 'upgrade', lines: ['zapis', 'stary?'], tone: 'host' }, { code: '{argon2}', lines: ['zapisz', 'od nowa'], tone: 'ok' }],
      note: 'Sprawdź w teście, czy zapis naprawdę się zmienił.' }] },
    { plik: 'gpu', pytania: [80], svg: ['warstwy', {
      title: 'Tysiące rdzeni i jedna pamięć',
      alt: 'Karta z 24 GB.',
      rows: [{ name: 'SHA-256', desc: 'prawie bez pamięci', tag: 'wszystkie naraz', tone: 'no' }, { name: 'Argon2id', desc: 'po 16 MB na próbę', tag: 'do 1500 naraz', tone: 'ok' }],
      note: 'Pamięć kończy się szybciej niż rdzenie.' }] },
    { plik: 'slabe', pytania: [99, 100], svg: ['warstwy', {
      title: 'Czy Lato2026! jest już bezpieczne?',
      alt: 'Lista 23 400 słów, jedno konto.',
      rows: [{ name: 'SHA-256', desc: 'przed migracją', tag: '0,05 s', tone: 'no' }, { name: 'Argon2id', desc: 'po migracji', tag: 'ok. 11 minut', tone: 'host' }, { name: 'z MFA', desc: 'hasło to za mało', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Słabe hasło zostaje słabe.' }] },
  ],
  '05': [
    { plik: 'kto', pytania: [4, 5, 6, 40, 41, 42, 61, 62, 63, 81, 82], svg: ['warstwy', {
      title: 'Kto co zobaczy?',
      alt: 'PESEL w bazie.',
      rows: [{ name: 'złodziej dysku', desc: 'szyfrowany dysk wystarczy', tag: 'krzaczki', tone: 'ok' }, { name: 'złodziej kopii', desc: 'TDE albo szyfrowana kopia', tag: 'krzaczki', tone: 'ok' }, { name: 'administrator', desc: 'dysk i TDE otwarte', tag: 'PESEL', tone: 'no' }, { name: 'administrator', desc: 'szyfruje aplikacja', tag: 'krzaczki', tone: 'ok' }, { name: 'SQL injection', desc: 'aplikacja odszyfruje za niego', tag: 'PESEL', tone: 'no' }],
      note: 'SQLi zatrzymują zapytania z parametrami.' }] },
    { plik: 'kopia', pytania: [1, 2, 3], svg: ['warstwy', {
      title: 'Kopia w publicznym zasobniku',
      alt: 'Dwa zamki.',
      rows: [{ name: 'bez zamków', desc: 'pobierasz i czytasz', tag: 'PESEL', tone: 'no' }, { name: 'zamknięta kopia', desc: 'potrzebny klucz KMS', tag: 'krzaczki', tone: 'ok' }, { name: 'zamknięta kolumna', desc: 'nawet gdy kopia otwarta', tag: 'krzaczki', tone: 'ok' }],
      note: 'Jeden zamek może zawieść.' }] },
    { plik: 'log', pytania: [7, 8, 9, 71, 85, 86], svg: ['przeplyw', {
      title: 'Jak klucz trafił do logu?',
      alt: 'pgcrypto i log_statement=all.',
      steps: [{ code: 'aplikacja', lines: ['PESEL i klucz', 'w zapytaniu'], tone: 'no' }, { code: 'baza', lines: ['szyfruje', 'i loguje'], tone: 'no' }, { code: 'log', lines: ['PESEL i klucz', 'jawnie'], tone: 'no' }, { code: 'dobrze', lines: ['zaszyfruj', 'przed wysłaniem'], tone: 'ok' }],
      note: 'Czego baza nie dostanie, tego nie zapisze.' }] },
    { plik: 'sslmode', pytania: [10, 11, 12, 72, 73, 83, 84], svg: ['warstwy', {
      title: 'O co pyta każdy tryb?',
      alt: 'JDBC do PostgreSQL.',
      rows: [{ name: 'disable', desc: 'o nic', tag: 'jawnie', tone: 'no' }, { name: 'require', desc: 'czy szyfrujemy?', tag: 'każdy serwer', tone: 'no' }, { name: 'verify-ca', desc: 'czy zna go nasz urząd?', tag: 'każdy z urzędu', tone: 'host' }, { name: 'verify-full', desc: 'urząd i nazwa', tag: 'tylko ten', tone: 'ok' }],
      note: 'require szyfruje także rozmowę z oszustem.' }] },
    { plik: 'san', pytania: [13, 14, 15, 74], svg: ['warstwy', {
      title: 'Ta sama maszyna, inny adres',
      alt: 'W certyfikacie: localhost.',
      rows: [{ name: 'localhost', desc: 'jest w certyfikacie', tag: 'połączono', tone: 'ok' }, { name: '127.0.0.1', desc: 'nie ma go w certyfikacie', tag: 'odrzucono', tone: 'no' }],
      note: 'Łącz się po nazwie, zamiast wyłączać sprawdzanie.' }] },
    { plik: 'kafka', pytania: [16, 17, 18, 77, 97], svg: ['warstwy', {
      title: 'Gdzie dane są jawne?',
      alt: 'Zdarzenie z PESEL.',
      rows: [{ name: 'PLAINTEXT', desc: 'w sieci i na brokerze', tag: 'wszędzie', tone: 'no' }, { name: 'SSL', desc: 'na dysku brokera', tag: 'na brokerze', tone: 'host' }, { name: 'szyfr aplikacji', desc: 'tylko u odbiorcy', tag: 'nigdzie', tone: 'ok' }],
      note: 'TLS kończy się na brokerze.' }] },
    { plik: 'kontekst', pytania: [19, 20, 21, 66, 67, 89, 90], svg: ['warstwy', {
      title: 'Do czego jest ten klucz?',
      alt: 'Blob z kontekstem: klient, pesel.',
      rows: [{ name: 'klient, pesel', desc: 'ten sam kontekst', tag: 'klucz', tone: 'ok' }, { name: 'inna tabela', desc: 'InvalidCiphertext', tag: 'odmowa', tone: 'no' }, { name: 'rola raportów', desc: 'nie ma prawa do Decrypt', tag: 'odmowa', tone: 'ok' }],
      note: 'Kontekst widać potem w CloudTrail.' }] },
    { plik: 'zapomnij', pytania: [22, 23, 24, 68, 88, 93, 94], svg: ['warstwy', {
      title: 'Usuń Annę z trzydziestu kopii',
      alt: 'Każdy klient ma swój klucz.',
      rows: [{ name: 'baza', desc: 'klucz Anny zniszczony', tag: 'krzaczki', tone: 'ok' }, { name: '30 kopii', desc: 'klucz Anny zniszczony', tag: 'krzaczki', tone: 'ok' }, { name: 'hurtownia, CSV', desc: 'jawna kopia', tag: 'nadal jest', tone: 'no' }],
      note: 'Klucz nie działa na to, czego nim nie zamknięto.' }] },
    { plik: 'wylaczony', pytania: [25, 26, 27, 69], svg: ['warstwy', {
      title: 'Wyłączony czy usunięty?',
      alt: 'DisabledException.',
      rows: [{ name: 'wyłączony', desc: 'włączysz z powrotem', tag: 'chwila', tone: 'host' }, { name: 'czeka na usunięcie', desc: 'od 7 do 30 dni', tag: 'da się cofnąć', tone: 'host' }, { name: 'usunięty', desc: 'dane i kopie przepadły', tag: 'bez odwrotu', tone: 'no' }],
      note: 'Dlatego potrzebne są dwie osoby i alarm.' }] },
    { plik: 'koperta', pytania: [28, 29, 30, 64, 65, 70, 91], svg: ['przeplyw', {
      title: 'Co zmienia rotacja?',
      alt: 'Dwa klucze.',
      steps: [{ code: '2 TB danych', lines: ['zamyka', 'DEK'], tone: 'ok' }, { code: 'DEK', lines: ['zamyka', 'KEK w KMS'], tone: 'net' }, { code: 'nowy KEK', lines: ['nowy blob:', '116 bajtów'], tone: 'ok' }, { code: 'dane', lines: ['nikt ich', 'nie ruszał'], tone: 'ok' }],
      note: 'Zmieniasz zamek w sejfiku, a nie koperty.' }] },
    { plik: 'cache', pytania: [31, 32, 33, 76, 80, 95, 96], svg: ['warstwy', {
      title: 'Ile pytań do KMS?',
      alt: '2000 wierszy na sekundę, 20 kluczy.',
      rows: [{ name: 'bez pamiętania', desc: 'jedno na wiersz', tag: '2000 na s', tone: 'no' }, { name: 'pamięć 5 minut', desc: '20 na 300 sekund', tag: '0,07 na s', tone: 'ok' }],
      note: 'Nie pamiętaj dłużej, bo klucz leży jawnie.' }] },
    { plik: 'przeplyw', pytania: [34, 35, 36, 98], svg: ['przeplyw', {
      title: 'Dokąd idzie PESEL?',
      alt: 'Baza zamknięta, a co dalej?',
      steps: [{ code: 'baza', lines: ['same', 'krzaczki'], tone: 'ok' }, { code: 'nocny CSV', lines: ['jawny', 'PESEL'], tone: 'no' }, { code: 'udział', lines: ['kto ma', 'dostęp?'], tone: 'no' }, { code: 'lepiej', lines: ['końcówka', 'albo token'], tone: 'ok' }],
      note: 'Dla biura zamknij plik jego kluczem publicznym.' }] },
    { plik: 'repo', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kto ma klucz?',
      alt: 'Klucz do kolumny PESEL.',
      rows: [{ name: 'plik w repozytorium', desc: 'każdy, kto pobrał kod', tag: 'za wielu', tone: 'no' }, { name: 'historia repozytorium', desc: 'usunięty rok temu', tag: 'nadal jest', tone: 'no' }, { name: 'KMS', desc: 'tylko rola aplikacji', tag: 'jeden', tone: 'ok' }],
      note: 'Klucz, który był w kodzie, wymień.' }] },
    { plik: 'szukaj', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'WHERE pesel = ?',
      alt: 'Dwie kolumny.',
      rows: [{ name: 'pesel_ct', desc: 'co wiersz inaczej', tag: 'nie znajdzie', tone: 'no' }, { name: 'pesel_idx', desc: 'HMAC, zawsze tak samo', tag: 'znajdzie', tone: 'ok' }],
      note: 'Działa tylko dla całego numeru.' }] },
    { plik: 'mesh', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'PERMISSIVE czy STRICT?',
      alt: 'Połączenie bez mTLS.',
      rows: [{ name: 'PERMISSIVE', desc: 'przyjmie jedno i drugie', tag: 'wpuszcza', tone: 'no' }, { name: 'STRICT', desc: 'przyjmie tylko mTLS', tag: 'odrzuca', tone: 'ok' }],
      note: 'Pierwszy jest tylko na czas wdrażania.' }] },
    { plik: 'czyj', pytania: [49, 50, 51, 78], svg: ['warstwy', {
      title: 'Czyj jest klucz?',
      alt: 'Oba napisy: Encryption enabled.',
      rows: [{ name: 'dostawcy', desc: 'nie wyłączysz, nie zobaczysz użyć', tag: 'bez kontroli', tone: 'host' }, { name: 'Twój (CMK)', desc: 'zasady, dziennik, wyłącznik', tag: 'rządzisz Ty', tone: 'ok' }],
      note: 'Oba chronią przed kradzieżą dysku.' }] },
    { plik: 'plaintext', pytania: [52, 53, 54, 100], svg: ['warstwy', {
      title: 'Co wpadło do logu?',
      alt: 'Odpowiedź GenerateDataKey.',
      rows: [{ name: 'Plaintext', desc: 'jawny klucz do danych', tag: 'wymień klucz', tone: 'no' }, { name: 'CiphertextBlob', desc: 'zamknięty, bez KMS nic', tag: 'może być', tone: 'ok' }, { name: 'KeyId', desc: 'tylko nazwa', tag: 'wystarczy', tone: 'ok' }],
      note: 'Tej odpowiedzi nie loguj wcale.' }] },
    { plik: 'replika', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Drugie połączenie',
      alt: 'Każde ma swoje ustawienie.',
      rows: [{ name: 'aplikacja i baza', desc: 'sslmode=verify-full', tag: 'zamknięte', tone: 'ok' }, { name: 'baza i replika', desc: 'primary_conninfo bez sslmode', tag: 'otwarte', tone: 'no' }],
      note: 'Tą drugą drogą idą wszystkie dane.' }] },
    { plik: 'wersje', pytania: [58, 59, 60, 92], svg: ['warstwy', {
      title: 'Kopia z marca, klucz z marca',
      alt: 'Rotacja co rok.',
      rows: [{ name: 'klucz v1', desc: 'już nie szyfruje, ale otwiera', tag: 'zostaje', tone: 'ok' }, { name: 'klucz v2', desc: 'szyfruje nowe', tag: 'używany', tone: 'ok' }, { name: 'v1 usunięty', desc: 'kopia z marca', tag: 'nie do otwarcia', tone: 'no' }],
      note: 'Stary klucz żyje tak długo, jak ostatnia kopia.' }] },
    { plik: 'stany', pytania: [79], svg: ['warstwy', {
      title: 'Gdzie są dane?',
      alt: 'Trzy stany.',
      rows: [{ name: 'w spoczynku', desc: 'dysk, kopia, archiwum', tag: 'szyfr na dysku', tone: 'net' }, { name: 'w tranzycie', desc: 'sieć, kolejka', tag: 'TLS', tone: 'net' }, { name: 'w użyciu', desc: 'pamięć podczas liczenia', tag: 'enklawa', tone: 'host' }],
      note: 'Trzeci chroni się najtrudniej.' }] },
    { plik: 'limit', pytania: [87], svg: ['warstwy', {
      title: '50 milionów wierszy, jeden klucz',
      alt: 'AES-GCM, losowy nonce.',
      rows: [{ name: 'jest', desc: '50 000 000', tag: 'ok. 1%', tone: 'ok' }, { name: 'limit', desc: '2³² = 4 294 967 296', tag: '100%', tone: 'host' }],
      note: 'Osobne klucze robi się dla usuwania, nie dla limitu.' }] },
    { plik: 'test', pytania: [75, 99], svg: ['warstwy', {
      title: 'Co ma się nie udać?',
      alt: 'Test serwera.',
      rows: [{ name: 'sslmode=verify-full', desc: 'TLSv1.3', tag: 'połączono', tone: 'ok' }, { name: 'sslmode=disable', desc: 'hostssl tego nie wpuści', tag: 'odmowa', tone: 'ok' }, { name: 'sslmode=disable', desc: 'a jednak działa', tag: 'błąd serwera', tone: 'no' }],
      note: 'Udane połączenie z TLS nie dowodzi, że jest wymagany.' }] },
  ],
  '06': [
    { plik: 'logi', pytania: [1, 2, 3, 79, 92], svg: ['warstwy', {
      title: 'Zapisano klienta…',
      alt: 'Trzy sposoby.',
      rows: [{ name: 'log.info(„{}”, klient)', desc: 'toString() z PESEL-em', tag: 'wyciek', tone: 'no' }, { name: 'z maską', desc: 'klient *******234*', tag: 'druga linia', tone: 'host' }, { name: 'klient.id()', desc: 'klient id=1001', tag: 'nic do ukrycia', tone: 'ok' }],
      note: 'Czego nie zapisano, to nie wycieknie.' }] },
    { plik: 'suma', pytania: [4, 5, 6, 67, 68, 72, 81, 97], svg: ['warstwy', {
      title: 'Które liczby ukryć?',
      alt: 'Długość nie wystarczy.',
      rows: [{ name: '85010112345', desc: 'suma się zgadza: PESEL', tag: 'ukryj', tone: 'no' }, { name: '12345678901', desc: 'suma się nie zgadza', tag: 'zostaw', tone: 'ok' }, { name: '4111 1111 1111 1111', desc: 'Luhn się zgadza: karta', tag: 'ukryj', tone: 'no' }, { name: '6123456789012345', desc: 'Luhn się nie zgadza', tag: 'zostaw', tone: 'ok' }],
      note: 'Sprawdzaj też to, czego maska ma nie ruszać.' }] },
    { plik: 'proxy', pytania: [7, 8, 9, 82], svg: ['warstwy', {
      title: 'Kto zapisał token?',
      alt: 'GET /api i access log.',
      rows: [{ name: '/api?token=eyJ…', desc: 'proxy zapisuje pełny adres', tag: 'w logu', tone: 'no' }, { name: 'Authorization', desc: 'nagłówka zwykle nie zapisuje', tag: 'poza logiem', tone: 'ok' }],
      note: 'Aplikacja nic nie zapisała, a token i tak wyciekł.' }] },
    { plik: 'skrot', pytania: [10, 11, 12, 64, 65, 66, 83, 84], svg: ['warstwy', {
      title: 'Policzę wszystkie PESEL-e',
      alt: 'Lat 1950–2009 jest 219 milionów numerów.',
      rows: [{ name: 'SHA-256, znany rok', desc: '3,2 mln prób', tag: '1,67 s', tone: 'no' }, { name: 'SHA-256, wszystkie', desc: '219 mln prób', tag: '114 s', tone: 'no' }, { name: 'HMAC', desc: 'nie ma klucza', tag: 'ani jednej próby', tone: 'ok' }],
      note: 'SHA-256 nie jest złamany. To PESEL-i jest mało.' }] },
    { plik: 'testy', pytania: [13, 14, 15, 89, 90], svg: ['przeplyw', {
      title: 'Kopia do testów',
      alt: 'Klient 1001 w dwóch tabelach.',
      steps: [{ code: 'klient', lines: ['Anna Nowak', '→ Ewa Lis'], tone: 'net' }, { code: 'zamówienie', lines: ['Anna Nowak', '→ Ewa Lis'], tone: 'ok' }, { code: 'losowo', lines: ['Anna Nowak', '→ Jan Kot'], tone: 'no' }, { code: 'skutek', lines: ['zamówienie', 'bez klienta'], tone: 'no' }],
      note: 'Zamieniaj zawsze tak samo.' }] },
    { plik: 'pci', pytania: [16, 17, 18, 71, 85, 86, 99], svg: ['przeplyw', {
      title: 'Którędy idzie numer karty?',
      alt: 'Formularz operatora.',
      steps: [{ code: 'klient', lines: ['wpisuje', '4111…'], tone: 'net' }, { code: 'operator', lines: ['dostaje', 'numer'], tone: 'ok' }, { code: 'sklep', lines: ['dostaje', 'token'], tone: 'ok' }, { code: 'baza', lines: ['token', 'i 1111'], tone: 'ok' }],
      note: 'Czego nie masz, tego audytor nie sprawdza.' }] },
    { plik: 'cvv', pytania: [19, 20, 21, 69, 70], svg: ['warstwy', {
      title: 'Co wolno zachować?',
      alt: 'Po autoryzacji.',
      rows: [{ name: 'PAN na ekranie', desc: '411111******1111', tag: 'początek, koniec', tone: 'ok' }, { name: 'PAN w bazie', desc: 'nieczytelny: token lub szyfr', tag: 'wolno', tone: 'host' }, { name: 'CVV', desc: 'nawet zaszyfrowany', tag: 'nie wolno', tone: 'no' }],
      note: 'Do następnej płatności służy token.' }] },
    { plik: 'token', pytania: [22, 23, 24, 88], svg: ['warstwy', {
      title: 'Karta czy token?',
      alt: '16 cyfr i te same cztery na końcu.',
      rows: [{ name: '4111111111111111', desc: 'Luhn się zgadza', tag: 'karta', tone: 'no' }, { name: '9520980103121111', desc: 'Luhn celowo zepsuty', tag: 'token', tone: 'ok' }],
      note: 'Skaner odróżni je bez pytania.' }] },
    { plik: 'maska', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Co zostało po masce?',
      alt: 'PESEL 85010112345.',
      rows: [{ name: '8501011****', desc: 'urodziny: 1 stycznia 1985', tag: 'zdradza', tone: 'no' }, { name: '*******234*', desc: 'kawałek środka', tag: 'mało mówi', tone: 'ok' }],
      note: 'Patrz na to, co widać, a nie ile jest gwiazdek.' }] },
    { plik: 'telemetria', pytania: [28, 29, 30, 55, 56, 57], svg: ['warstwy', {
      title: 'Gdzie jeszcze jest e-mail?',
      alt: 'Nie tylko w logach.',
      rows: [{ name: 'ślad', desc: 'user.email=jan@…', tag: 'usuń', tone: 'no' }, { name: 'metryka', desc: 'logins{email=jan@…}', tag: 'usuń', tone: 'no' }, { name: 'metryka', desc: 'logins{plan=pro}', tag: 'zostaw', tone: 'ok' }],
      note: 'Każdy e-mail to też nowa seria w Prometheusie.' }] },
    { plik: 'wyjatek', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Jak hasło trafia do błędu?',
      alt: 'Jeden brakujący cudzysłów.',
      steps: [{ code: 'żądanie', lines: ['zepsuty', 'JSON'], tone: 'net' }, { code: 'parser', lines: ['nie umiem', 'przeczytać:'], tone: 'host' }, { code: 'log błędów', lines: ['cała treść', 'z hasłem'], tone: 'no' }, { code: 'dobrze', lines: ['„błąd JSON,', 'znak 41”'], tone: 'ok' }],
      note: 'Zapisz miejsce, a nie treść.' }] },
    { plik: 'klucz', pytania: [34, 35, 36, 100], svg: ['przeplyw', {
      title: 'Kto ma klucz do pseudonimów?',
      alt: 'Dwa zespoły.',
      steps: [{ code: 'PESEL', lines: ['zespół', 'danych'], tone: 'net' }, { code: 'HMAC', lines: ['klucz', 'w KMS'], tone: 'host' }, { code: '0f1f…', lines: ['trafia', 'do hurtowni'], tone: 'ok' }, { code: 'analityk', lines: ['liczy ludzi,', 'nie zna ich'], tone: 'ok' }],
      note: 'Z kluczem policzyłby każdy PESEL.' }] },
    { plik: 'trojka', pytania: [37, 38, 39, 80, 95], svg: ['warstwy', {
      title: 'Bez nazwiska, a wiadomo kto',
      alt: 'Trzy zwykłe kolumny.',
      rows: [{ name: 'płeć', desc: 'połowa kraju', tag: 'miliony osób', tone: 'ok' }, { name: 'i data urodzenia', desc: 'ten sam dzień', tag: 'setki osób', tone: 'host' }, { name: 'i kod pocztowy', desc: 'ta sama okolica', tag: 'często jedna', tone: 'no' }, { name: 'po uogólnieniu', desc: 'kobieta, 40–49, region', tag: 'tysiące osób', tone: 'ok' }],
      note: 'Policz, ile osób ma tę samą trójkę.' }] },
    { plik: 'lsb', pytania: [40, 41, 42, 74, 75, 76, 78], svg: ['warstwy', {
      title: 'Ostatni bit niebieskiego',
      alt: 'Jeden piksel niesie jeden bit.',
      rows: [{ name: 'przed', desc: '1010011|0', tag: '166', tone: 'net' }, { name: 'po schowaniu 1', desc: '1010011|1', tag: '167', tone: 'no' }, { name: 'zapis na nowo', desc: 'ostatni bit znowu inny', tag: 'dane przepadły', tone: 'ok' }],
      note: 'Odcienia innego o 1 na 256 oko nie zauważy.' }] },
    { plik: 'ikona', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Kod w ikonie',
      alt: 'Obrazek sam nic nie zrobi.',
      steps: [{ code: 'program', lines: ['już', 'działa'], tone: 'no' }, { code: 'ikona', lines: ['czyta', 'piksele'], tone: 'host' }, { code: 'kod', lines: ['składa', 'z bitów'], tone: 'no' }, { code: 'EDR', lines: ['widzi, że', 'uruchamia'], tone: 'ok' }],
      note: 'Patrz na zachowanie, a nie na sam plik.' }] },
    { plik: 'koszt', pytania: [46, 47, 48, 73, 91, 98], svg: ['warstwy', {
      title: 'Ile kosztuje maska?',
      alt: '8,15 µs na linię.',
      rows: [{ name: '1 000 linii na s', desc: '1000 · 8,15 µs', tag: '0,8% rdzenia', tone: 'ok' }, { name: '20 000 linii na s', desc: '20 000 · 8,15 µs', tag: '16% rdzenia', tone: 'host' }, { name: 'zły wzorzec', desc: 'jedna bardzo długa linia', tag: 'wątek stoi', tone: 'no' }],
      note: 'Wzorzec kompiluj raz.' }] },
    { plik: 'rotacja', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ten sam człowiek, nowy pseudonim',
      alt: 'Klucz zmieniono w lipcu.',
      rows: [{ name: 'czerwiec', desc: '0f1f…', tag: 'klucz 1', tone: 'net' }, { name: 'lipiec', desc: '83b2…', tag: 'klucz 2', tone: 'no' }, { name: 'tabela', desc: '0f1f… to 83b2…', tag: 'łączy', tone: 'ok' }],
      note: 'Tabelę pilnuj tak jak klucza.' }] },
    { plik: 'skarbiec', pytania: [52, 53, 54, 61, 87], svg: ['warstwy', {
      title: 'Wszystko w jednym miejscu',
      alt: 'Gdzie jest ryzyko?',
      rows: [{ name: 'skradzione tokeny', desc: 'wylosowane, nic nie znaczą', tag: 'spokój', tone: 'ok' }, { name: 'awaria skarbca', desc: 'nikt nie zamieni tokenu', tag: 'płatności stoją', tone: 'no' }, { name: 'włamanie do skarbca', desc: 'są tam numery kart', tag: 'najgorzej', tone: 'no' }],
      note: 'Dlatego potrzebne są kopie i mocna ochrona.' }] },
    { plik: 'rodo', pytania: [58, 59, 60, 62, 63, 96], svg: ['warstwy', {
      title: 'Czy da się wrócić do osoby?',
      alt: 'Pytanie z RODO.',
      rows: [{ name: 'szyfrogram', desc: 'kluczem', tag: 'tak', tone: 'no' }, { name: 'token', desc: 'w skarbcu', tag: 'tak', tone: 'no' }, { name: 'HMAC', desc: 'kluczem', tag: 'tak', tone: 'no' }, { name: '„312 osób w regionie”', desc: 'nie ma czego cofnąć', tag: 'nie', tone: 'ok' }],
      note: 'Trzy razy „tak” to nadal dane osobowe.' }] },
    { plik: 'chi', pytania: [77, 94], svg: ['warstwy', {
      title: 'Równo znaczy podejrzanie',
      alt: 'Ile pikseli ma sąsiednie odcienie?',
      rows: [{ name: 'zwykłe zdjęcie', desc: '166: 120, 167: 85', tag: 'chi² 1,07', tone: 'ok' }, { name: 'schowane dane', desc: '166: 103, 167: 102', tag: 'chi² 0,12', tone: 'no' }],
      note: 'Schowane bity wyrównują każdą parę.' }] },
    { plik: 'pojemnosc', pytania: [93], svg: ['przeplyw', {
      title: 'Ile się zmieści?',
      alt: 'Zdjęcie 4000 na 3000.',
      steps: [{ code: 'piksele', lines: ['12', 'milionów'], tone: 'net' }, { code: 'razy 3', lines: ['36 mln', 'bitów'], tone: 'net' }, { code: 'przez 8', lines: ['4,5 mln', 'bajtów'], tone: 'host' }, { code: '4,5 MB', lines: ['w jednym', 'zdjęciu'], tone: 'no' }],
      note: 'Bity na bajty: podziel przez 8.' }] },
  ],
  '07': [
    { plik: 'gdzie', pytania: [1, 2, 3, 4, 5, 6, 91], svg: ['warstwy', {
      title: 'Usunięty, a nadal jest',
      alt: 'Klucz AES w dwóch miejscach.',
      rows: [{ name: 'Git, dziś', desc: 'pliku już nie ma', tag: 'czysto', tone: 'ok' }, { name: 'Git, historia', desc: 'commit sprzed roku', tag: 'klucz', tone: 'no' }, { name: 'obraz, warstwa 4', desc: 'ENV AES_KEY=…', tag: 'klucz', tone: 'no' }, { name: 'obraz, warstwa 5', desc: 'przykrywa czwartą', tag: 'nadal w 4', tone: 'no' }, { name: 'uruchomienie', desc: 'z menedżera sekretów', tag: 'poza obrazem', tone: 'ok' }],
      note: 'Klucz, który tam był, trzeba wymienić.' }] },
    { plik: 'wersje', pytania: [7, 8, 9, 73, 74], svg: ['przeplyw', {
      title: 'Dwa klucze obok siebie',
      alt: 'Przy każdym rekordzie numer.',
      steps: [{ code: 'rekord 1', lines: ['v1,', 'stary'], tone: 'net' }, { code: 'rekord 2', lines: ['v2,', 'nowy'], tone: 'ok' }, { code: 'zapis', lines: ['zawsze', 'v2'], tone: 'ok' }, { code: 'odczyt', lines: ['ten,', 'co przy danych'], tone: 'net' }],
      note: 'Bez numeru trzeba by zmienić wszystko naraz.' }] },
    { plik: 'kopie', pytania: [10, 11, 12, 95, 96], svg: ['warstwy', {
      title: 'Kopia żyje 7 lat',
      alt: 'A klucz?',
      rows: [{ name: 'klucz usunięty po roku', desc: 'sześć lat kopii', tag: 'nie do otwarcia', tone: 'no' }, { name: 'klucz trzymany 7 lat', desc: 'każda kopia', tag: 'do otwarcia', tone: 'ok' }],
      note: '30 dni to tylko czas na cofnięcie pomyłki.' }] },
    { plik: 'shamir', pytania: [13, 14, 15, 69, 70, 71], svg: ['warstwy', {
      title: 'Pięć części, trzy wystarczą',
      alt: 'Klucz awaryjny, lab.',
      rows: [{ name: '1', desc: 'jeden punkt', tag: 'nic', tone: 'no' }, { name: '1 + 2', desc: 'pasuje nieskończenie wiele krzywych', tag: 'nic', tone: 'no' }, { name: '1 + 2 + 3', desc: 'jedna parabola', tag: 'klucz', tone: 'ok' }, { name: '2 + 4 + 5', desc: 'ta sama parabola', tag: 'klucz', tone: 'ok' }],
      note: 'Dwie osoby mogą odejść.' }] },
    { plik: 'role', pytania: [16, 17, 18, 89], svg: ['warstwy', {
      title: 'Kto ustala, kto używa?',
      alt: 'Dwa prawa do klucza.',
      rows: [{ name: 'ta sama osoba', desc: 'zmieni zasady i odczyta', tag: 'może wszystko', tone: 'no' }, { name: 'administrator', desc: 'tylko zasady', tag: 'nie odczyta', tone: 'ok' }, { name: 'aplikacja', desc: 'tylko odczyt', tag: 'nie zmieni zasad', tone: 'ok' }],
      note: 'Zmiana zasad powinna budzić alarm.' }] },
    { plik: 'hsm', pytania: [19, 20, 21, 61, 62, 66, 83], svg: ['warstwy', {
      title: 'Pokaż mi klucz',
      alt: 'Pytania do HSM.',
      rows: [{ name: 'getEncoded()', desc: 'null', tag: 'nie powiem', tone: 'ok' }, { name: 'odczyt VALUE', desc: 'CKR_ATTRIBUTE_SENSITIVE', tag: 'nie wolno', tone: 'ok' }, { name: 'zaszyfruj to', desc: 'gotowy szyfrogram', tag: 'proszę', tone: 'net' }, { name: 'extractable=true', desc: 'klucz wychodzi', tag: 'błąd ustawień', tone: 'no' }],
      note: 'Masz uchwyt, a nie klucz.' }] },
    { plik: 'pin', pytania: [22, 23, 24, 63], svg: ['warstwy', {
      title: 'Skarbiec i wycieraczka',
      alt: 'PIN do HSM.',
      rows: [{ name: 'pkcs11.pin=4711', desc: 'w pliku obok aplikacji', tag: 'pod wycieraczką', tone: 'no' }, { name: 'z sejfu', desc: 'tylko dla tej usługi', tag: 'przy starcie', tone: 'ok' }, { name: 'zły PIN', desc: 'CKR_PIN_INCORRECT', tag: 'po kilku blokada', tone: 'net' }],
      note: 'Dłuższy PIN w tym samym pliku nic nie zmienia.' }] },
    { plik: 'wydajnosc', pytania: [25, 26, 27, 75, 76, 85, 86], svg: ['warstwy', {
      title: '5000 rekordów na sekundę',
      alt: 'Sieciowy HSM: 2 ms na operację.',
      rows: [{ name: 'każdy rekord', desc: '5000 · 2 ms', tag: '10 s na sekundę', tone: 'no' }, { name: 'jeden klucz danych', desc: '1 · 2 ms na wiele minut', tag: 'prawie nic', tone: 'ok' }],
      note: 'HSM pilnuje, a procesor pracuje.' }] },
    { plik: 'naduzycie', pytania: [28, 29, 30, 84], svg: ['przeplyw', {
      title: 'Klucz bezpieczny, dane nie',
      alt: 'Aplikacja została przejęta.',
      steps: [{ code: 'napastnik', lines: ['siedzi', 'w aplikacji'], tone: 'no' }, { code: 'prosi', lines: ['odszyfruj', '40 000 razy'], tone: 'no' }, { code: 'KMS', lines: ['rola dobra,', 'odszyfrowuje'], tone: 'host' }, { code: 'limit', lines: ['za dużo:', 'stop i alarm'], tone: 'ok' }],
      note: 'Każda prośba z osobna wygląda poprawnie.' }] },
    { plik: 'usuniecie', pytania: [31, 32, 33, 72, 90], svg: ['przeplyw', {
      title: 'Od pomyłki do straty',
      alt: 'ScheduleKeyDeletion.',
      steps: [{ code: 'dzień 0', lines: ['druga osoba:', 'czy na pewno?'], tone: 'ok' }, { code: 'dzień 1', lines: ['alarm', 'do zespołu'], tone: 'ok' }, { code: 'do dnia 30', lines: ['można', 'cofnąć'], tone: 'host' }, { code: 'dzień 30', lines: ['klucza i danych', 'nie ma'], tone: 'no' }],
      note: 'Do pierwszego kroku potrzeba dwojga ludzi.' }] },
    { plik: 'jwks', pytania: [34, 35, 36, 82, 92], svg: ['przeplyw', {
      title: 'Zmiana bez wylogowania',
      alt: 'Klucze w JWKS.',
      steps: [{ code: 'A', lines: ['podpisuje', 'A'], tone: 'net' }, { code: 'A, B', lines: ['podpisuje', 'nadal A'], tone: 'host' }, { code: 'A, B', lines: ['podpisuje', 'już B'], tone: 'ok' }, { code: 'B', lines: ['A znika,', 'tokeny wygasły'], tone: 'ok' }],
      note: 'Klucz robiony przy starcie psuje to przy każdym restarcie.' }] },
    { plik: 'partner', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Partner zmieni klucz w środę',
      alt: 'A my w poniedziałek.',
      rows: [{ name: 'jedna data', desc: 'dwa dni błędów', tag: 'odrzucone', tone: 'no' }, { name: 'dwa klucze', desc: 'dobry jest stary i nowy', tag: 'przyjęte', tone: 'ok' }],
      note: 'Wpisz też datę, kiedy stary znika.' }] },
    { plik: 'cert', pytania: [40, 41, 42, 80], svg: ['warstwy', {
      title: 'Ile razy w roku?',
      alt: 'Najdłuższa ważność certyfikatu.',
      rows: [{ name: '398 dni', desc: 'dawniej', tag: 'raz', tone: 'net' }, { name: '200 dni', desc: 'od marca 2026', tag: '2 razy', tone: 'host' }, { name: '100 dni', desc: 'od marca 2027', tag: '4 razy', tone: 'host' }, { name: '47 dni', desc: 'od marca 2029', tag: '8 razy', tone: 'no' }],
      note: 'Ręcznie już się nie da. ACME odnawia samo.' }] },
    { plik: 'etcd', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Sekret w kopii etcd',
      alt: 'cGFzc3dvcmQ=',
      rows: [{ name: 'Base64', desc: 'każdy odczyta: password', tag: 'jawnie', tone: 'no' }, { name: 'klucz z KMS', desc: 'bez KMS same krzaczki', tag: 'zamknięte', tone: 'ok' }, { name: 'stare sekrety', desc: 'trzeba zapisać jeszcze raz', tag: 'nadal jawne', tone: 'host' }],
      note: 'Uprawnienia nie chronią pliku z kopią.' }] },
    { plik: 'haslo', pytania: [46, 47, 48, 77], svg: ['warstwy', {
      title: 'Jak długo działa skradzione hasło?',
      alt: 'Hasło do bazy.',
      rows: [{ name: 'stałe', desc: 'od wdrożenia, sześć lat', tag: 'aż ktoś zmieni', tone: 'no' }, { name: 'z Vault', desc: 'użytkownik na godzinę', tag: 'do 60 minut', tone: 'ok' }],
      note: 'Data zmiany mówi więcej niż długość.' }] },
    { plik: 'tpm', pytania: [49, 50, 51, 67, 97], svg: ['warstwy', {
      title: 'Klucz mieszka na płycie głównej',
      alt: 'BitLocker i TPM.',
      rows: [{ name: 'dysk w innym laptopie', desc: 'nie ma tego układu', tag: 'nie otworzy', tone: 'ok' }, { name: 'nowa płyta główna', desc: 'też nie ma tego układu', tag: 'nie otworzy', tone: 'no' }, { name: 'klucz odzyskiwania', desc: 'kopia w katalogu firmy', tag: 'otworzy', tone: 'ok' }, { name: 'zalogowany', desc: 'dysk już otwarty', tag: 'nie chroni', tone: 'no' }],
      note: 'Złodzieja i serwisanta TPM traktuje tak samo.' }] },
    { plik: 'udzialy', pytania: [52, 53, 54, 87, 88], svg: ['warstwy', {
      title: 'Komu dać pięć części?',
      alt: 'Wystarczą trzy.',
      rows: [{ name: 'IT, IT, IT, HR, zarząd', desc: 'IT złoży samo', tag: 'źle', tone: 'no' }, { name: 'pięć działów', desc: 'IT, HR, prawo, zarząd, bank', tag: 'dobrze', tone: 'ok' }],
      note: 'Po złożeniu zrób nowy klucz i nowe części.' }] },
    { plik: 'uzycie', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Kto używa tego klucza?',
      alt: 'Zanim go wyłączysz.',
      steps: [{ code: 'logi KMS', lines: ['co najmniej', 'miesiąc'], tone: 'net' }, { code: 'lista', lines: ['trzy usługi', 'i raport'], tone: 'host' }, { code: 'wyłącz', lines: ['na próbę,', 'da się cofnąć'], tone: 'host' }, { code: 'usuń', lines: ['gdy nikt', 'nie zawoła'], tone: 'ok' }],
      note: 'Raport miesięczny nie odezwie się wczoraj.' }] },
    { plik: 'wyciek', pytania: [58, 59, 60, 99, 100], svg: ['przeplyw', {
      title: 'Wyciekł klucz do danych',
      alt: 'Lista, zanim się pali.',
      steps: [{ code: 'odetnij', lines: ['role', 'i hasła'], tone: 'no' }, { code: 'nowy DEK', lines: ['nie tylko', 'ReEncrypt'], tone: 'host' }, { code: 'przeszyfruj', lines: ['wszystkie', 'dane'], tone: 'host' }, { code: '72 godziny', lines: ['zgłoszenie', 'do UODO'], tone: 'ok' }],
      note: 'ReEncrypt zmienia zamek, a złodziej ma już zawartość.' }] },
    { plik: 'okres', pytania: [68, 81, 93, 94], svg: ['warstwy', {
      title: 'Co wypada pierwsze?',
      alt: 'Klucz do kolumny PESEL.',
      rows: [{ name: 'zasada', desc: '365 dni', tag: 'rok', tone: 'ok' }, { name: 'limit GCM', desc: '2³² : 500 mln na rok', tag: 'ok. 8,6 roku', tone: 'net' }],
      note: 'Klucz starzeje się przez ludzi i kopie.' }] },
    { plik: 'nazwy', pytania: [64, 65, 78, 79], svg: ['warstwy', {
      title: 'Cztery nazwy, które się mylą',
      alt: 'Co do czego?',
      rows: [{ name: 'PKCS#11', desc: 'rozmowa programu z HSM', tag: 'interfejs', tone: 'net' }, { name: 'SunPKCS11', desc: 'ta rozmowa w Javie', tag: 'dostawca', tone: 'net' }, { name: 'FIPS 140-3', desc: 'czy moduł jest dobry', tag: 'certyfikat', tone: 'ok' }, { name: 'BYOK', desc: 'własny klucz do KMS', tag: 'import', tone: 'host' }],
      note: 'Kod zostaje, a sprzęt da się zmienić.' }] },
    { plik: 'ca', pytania: [98], svg: ['warstwy', {
      title: 'HSM podpisze wszystko',
      alt: 'Klucz urzędu certyfikacji.',
      rows: [{ name: 'kradzież klucza', desc: 'klucz nie wychodzi', tag: 'zatrzyma', tone: 'ok' }, { name: 'zły certyfikat', desc: 'prosi operator z prawem', tag: 'podpisze', tone: 'no' }],
      note: 'Dlatego przy urzędzie potrzeba kilku osób.' }] },
  ],
  '08': [
    { plik: 'polnoc', pytania: [1, 2, 3, 68, 69, 84], svg: ['warstwy', {
      title: 'Kto patrzy na datę?',
      alt: 'notAfter minął o północy.',
      rows: [{ name: 'serwer', desc: 'wysyła jak zwykle', tag: 'cisza w logu', tone: 'no' }, { name: 'klient', desc: 'certificate expired', tag: 'odrzuca', tone: 'no' }, { name: 'sonda', desc: '„zostało 15 dni”', tag: 'alarm przed', tone: 'ok' }],
      note: 'Serwer sam niczego nie zgłosi.' }] },
    { plik: 'pamiec', pytania: [4, 5, 6, 67, 70, 83, 96], svg: ['warstwy', {
      title: 'Nowy na dysku, stary w pamięci',
      alt: 'Numer certyfikatu i numer procesu.',
      rows: [{ name: 'bez przeładowania', desc: 'numer f686…, PID 17124', tag: 'stary', tone: 'no' }, { name: 'reload-on-update', desc: 'numer 5e14…, PID 17124', tag: 'nowy', tone: 'ok' }, { name: 'restart', desc: 'numer 5e14…, PID 20418', tag: 'nowy, z przerwą', tone: 'host' }],
      note: 'Patrz na to, co dostaje klient, a nie na plik.' }] },
    { plik: 'lancuch', pytania: [7, 8, 9, 71, 78, 89, 90], svg: ['przeplyw', {
      title: 'Brakuje jednego stopnia',
      alt: 'PKIX path building failed.',
      steps: [{ code: 'api.firma.pl', lines: ['wysyła', 'serwer'], tone: 'ok' }, { code: 'pośredni', lines: ['nikt go', 'nie wysłał'], tone: 'no' }, { code: 'główny', lines: ['jest w', 'truststore'], tone: 'ok' }, { code: 'skutek', lines: ['Java: brak', 'drogi'], tone: 'no' }],
      note: 'fullchain.pem ma oba, cert.pem tylko pierwszy.' }] },
    { plik: 'ct', pytania: [10, 11, 12, 65, 74, 85, 99], svg: ['warstwy', {
      title: 'Skąd ten certyfikat?',
      alt: 'Spis CT, vpn.firma.pl.',
      rows: [{ name: 'api.firma.pl', desc: 'nasz urząd, nasz klucz', tag: 'znany', tone: 'ok' }, { name: 'vpn.firma.pl', desc: 'inny urząd, wczoraj', tag: 'kto to zrobił?', tone: 'no' }, { name: 'usługa w klastrze', desc: 'nasze prywatne CA', tag: 'nie ma w spisie', tone: 'host' }],
      note: 'Kto dostał certyfikat, ten rządzi nazwą.' }] },
    { plik: 'acme', pytania: [13, 14, 15, 63, 64], svg: ['warstwy', {
      title: 'Udowodnij, że to Twoja domena',
      alt: 'Dwa sposoby.',
      rows: [{ name: 'HTTP-01', desc: 'plik na porcie 80', tag: 'jedna nazwa', tone: 'host' }, { name: 'DNS-01', desc: 'wpis TXT w DNS', tag: 'także *.firma.pl', tone: 'ok' }],
      note: 'Zapora na porcie 80 zatrzyma tylko pierwszy.' }] },
    { plik: 'petla', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Prosi w kółko',
      alt: 'Limit w urzędzie.',
      steps: [{ code: 'start', lines: ['nie ma', 'certyfikatu'], tone: 'net' }, { code: 'zamów', lines: ['dostał', 'nowy'], tone: 'ok' }, { code: 'zapis', lines: ['nie udał', 'się'], tone: 'no' }, { code: 'restart', lines: ['i znowu', 'od początku'], tone: 'no' }],
      note: 'Próby rób na serwerze testowym urzędu.' }] },
    { plik: 'pin', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Co aplikacja zna na pamięć?',
      alt: 'Po odnowieniu certyfikatu.',
      rows: [{ name: 'certyfikat serwera', desc: 'zmienia się co miesiąc', tag: 'odrzuca', tone: 'no' }, { name: 'klucz urzędu', desc: 'zmienia się rzadko', tag: 'działa', tone: 'ok' }, { name: 'i klucz zapasowy', desc: 'gdy urząd się zmieni', tag: 'działa', tone: 'ok' }],
      note: 'Poprawkę każdy użytkownik musi sam pobrać.' }] },
    { plik: 'wildcard', pytania: [22, 23, 24, 31, 32, 33], svg: ['warstwy', {
      title: 'Ile serwerów ma ten klucz?',
      alt: 'Jeden z nich zhakowano.',
      rows: [{ name: '*.firma.pl', desc: 'ten sam klucz wszędzie', tag: '40 z 40', tone: 'no' }, { name: 'osobne', desc: 'każda usługa ma swój', tag: '1 z 40', tone: 'ok' }],
      note: 'Klucza, który gdzieś leżał, nie wystarczy usunąć.' }] },
    { plik: 'stary', pytania: [25, 26, 27, 87], svg: ['przeplyw', {
      title: 'Stare urządzenie zostaje',
      alt: 'Nie zna ACME.',
      steps: [{ code: 'klient', lines: ['łączy się', 'przez TLS'], tone: 'net' }, { code: 'nowe proxy', lines: ['ACME', 'odnawia samo'], tone: 'ok' }, { code: 'stary sprzęt', lines: ['stoi', 'z tyłu'], tone: 'host' }, { code: 'usługa', lines: ['działa', 'jak dotąd'], tone: 'ok' }],
      note: 'Zabezpiecz też odcinek w środku.' }] },
    { plik: 'wewnatrz', pytania: [28, 29, 30, 79, 88], svg: ['warstwy', {
      title: 'Kto wystawi, kto przypilnuje?',
      alt: 'Usługi w klastrze.',
      rows: [{ name: 'api.firma.pl', desc: 'publiczny urząd', tag: 'widać z sieci', tone: 'ok' }, { name: 'orders.svc', desc: 'tylko własny urząd', tag: 'widać w środku', tone: 'host' }],
      note: 'Druga sonda musi stać wewnątrz.' }] },
    { plik: 'rekey', pytania: [34, 35, 36, 77], svg: ['warstwy', {
      title: 'Nowa data, stary klucz',
      alt: 'Klucz skopiowano w 2023.',
      rows: [{ name: 'bez rekey', desc: 'klucz 04:a1… co roku ten sam', tag: 'działa do dziś', tone: 'no' }, { name: 'z rekey', desc: 'klucz inny za każdym razem', tag: 'do odnowienia', tone: 'ok' }],
      note: 'Numer seryjny zmienia się zawsze i nic nie mówi.' }] },
    { plik: 'zegar', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Jeszcze nieważny?',
      alt: 'Certyfikat od 12:00.',
      rows: [{ name: 'klient, 12:01', desc: 'dobry zegar', tag: 'ważny', tone: 'ok' }, { name: 'klient, 11:58', desc: 'spóźnia się 2 minuty', tag: 'jeszcze nie', tone: 'no' }, { name: 'początek od 11:55', desc: 'zapas wpisany przez urząd', tag: 'ważny', tone: 'ok' }],
      note: 'Odrzuca część klientów? Sprawdź ich zegary.' }] },
    { plik: 'caa', pytania: [40, 41, 42, 66, 86], svg: ['warstwy', {
      title: 'Kto może wystawić?',
      alt: 'firma.pl CAA.',
      rows: [{ name: 'brak wpisu', desc: 'każdy urząd na świecie', tag: 'może', tone: 'no' }, { name: 'issue letsencrypt.org', desc: 'tylko ten jeden', tag: 'może', tone: 'ok' }, { name: 'iodef', desc: 'dokąd zgłosić próbę', tag: 'e-mail', tone: 'net' }],
      note: 'Czyta to urząd, a nie przeglądarka.' }] },
    { plik: 'restart', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Restart czy reload?',
      alt: 'W środku dnia.',
      rows: [{ name: 'restart', desc: 'trwające połączenia zerwane', tag: 'przerwa', tone: 'no' }, { name: 'reload', desc: 'stare kończą się spokojnie', tag: 'nic nie widać', tone: 'ok' }],
      note: 'W skrypcie to jedno słowo.' }] },
    { plik: 'jar', pytania: [46, 47, 48, 95], svg: ['warstwy', {
      title: 'W środku czy obok?',
      alt: 'Osiem odnowień w roku.',
      rows: [{ name: 'classpath:keystore.p12', desc: 'w środku JAR-a', tag: 'osiem wydań', tone: 'no' }, { name: 'file:/tls/tls.crt', desc: 'obok programu', tag: 'zero wydań', tone: 'ok' }],
      note: 'W repozytorium klucz widziałby każdy.' }] },
    { plik: 'zaufaj', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Naprawa, która psuje',
      alt: 'Partner zapomniał odnowić.',
      rows: [{ name: 'ufaj wszystkim', desc: 'partner działa, oszust też', tag: 'otwarte', tone: 'no' }, { name: 'poczekaj na partnera', desc: 'godzina bez usługi', tag: 'zamknięte', tone: 'ok' }],
      note: 'Test tego nie pokaże, bo wszystko działa.' }] },
    { plik: 'ocsp', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Kto pyta o odwołanie?',
      alt: 'OCSP.',
      steps: [{ code: 'klient', lines: ['pyta', 'urząd'], tone: 'no' }, { code: 'urząd', lines: ['odpowiada', 'wolno'], tone: 'no' }, { code: 'stapling', lines: ['serwer pyta', 'raz'], tone: 'ok' }, { code: 'klient', lines: ['odpowiedź ma', 'od razu'], tone: 'ok' }],
      note: 'Część urzędów porzuciła już OCSP.' }] },
    { plik: 'spis', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Czego nie ma w arkuszu?',
      alt: 'Skan i arkusz obok siebie.',
      rows: [{ name: 'www.firma.pl', desc: 'arkusz: tak, sieć: tak', tag: 'w porządku', tone: 'ok' }, { name: 'test.firma.pl', desc: 'arkusz: nie, sieć: tak', tag: 'zapomniany', tone: 'no' }, { name: 'stary.firma.pl', desc: 'arkusz: tak, sieć: nie', tag: 'do usunięcia', tone: 'host' }],
      note: 'Spis ma się robić sam.' }] },
    { plik: 'alarm', pytania: [58, 59, 60, 75, 91, 92], svg: ['warstwy', {
      title: 'Kiedy obudzić człowieka?',
      alt: 'Certyfikat na 47 dni.',
      rows: [{ name: 'zostało 15 dni', desc: 'automat odnawia', tag: 'spokój', tone: 'ok' }, { name: 'zostało 14 dni', desc: 'powinien był odnowić', tag: 'sprawdź dziś', tone: 'host' }, { name: 'zostało 7 dni', desc: 'coś jest nie tak', tag: 'sprawdź teraz', tone: 'no' }, { name: 'przy 24 godzinach', desc: 'pilnuj też samego urzędu', tag: 'awaria CA', tone: 'no' }],
      note: 'Drugi alarm: odnowienie się nie udało.' }] },
    { plik: 'harmonogram', pytania: [61, 62, 72, 81, 82], svg: ['warstwy', {
      title: 'Ile pracy przy 300 certyfikatach?',
      alt: 'Odnowienie po dwóch trzecich czasu, 30 minut każde.',
      rows: [{ name: '398 dni', desc: '1,4 raza w roku', tag: '207 h', tone: 'ok' }, { name: '200 dni, 2026', desc: '2,7 raza', tag: '412 h', tone: 'host' }, { name: '100 dni, 2027', desc: '5,5 raza', tag: '821 h', tone: 'host' }, { name: '47 dni, 2029', desc: '11,7 raza', tag: '1750 h', tone: 'no' }],
      note: '1750 godzin to cały etat.' }] },
    { plik: 'kradziez', pytania: [73, 93, 94], svg: ['warstwy', {
      title: 'Skradziono klucz. Kiedy koniec?',
      alt: 'Klient nie sprawdza odwołań.',
      rows: [{ name: 'odwołanie', desc: 'klient nie zapytał', tag: 'działa dalej', tone: 'no' }, { name: 'ważny 398 dni', desc: 'zostało 300', tag: '300 dni', tone: 'no' }, { name: 'ważny 7 dni', desc: 'zostały 4', tag: '4 dni', tone: 'ok' }],
      note: 'Datę sprawdza każdy klient.' }] },
    { plik: 'przedluza', pytania: [97, 98], svg: ['przeplyw', {
      title: 'Złodziej też umie odnowić',
      alt: 'step ca renew.',
      steps: [{ code: 'skradziony', lines: ['klucz', 'i certyfikat'], tone: 'no' }, { code: 'odnów', lines: ['mam ważny', 'certyfikat'], tone: 'no' }, { code: 'i znowu', lines: ['bez', 'końca'], tone: 'no' }, { code: 'platforma', lines: ['to nie ten', 'serwer'], tone: 'ok' }],
      note: 'Pytaj „kim jesteś”, a nie tylko „czy masz klucz”.' }] },
    { plik: 'narzedzia', pytania: [76, 80, 100], svg: ['warstwy', {
      title: 'Kto co robi?',
      alt: 'Trzy pojęcia.',
      rows: [{ name: 'cert-manager', desc: 'zamawia i odnawia w klastrze', tag: 'program', tone: 'net' }, { name: 'ARI', desc: 'urząd mówi, kiedy odnowić', tag: 'podpowiedź', tone: 'net' }, { name: 'CBOM', desc: 'jaki algorytm, jaki klucz', tag: 'spis pod PQC', tone: 'host' }],
      note: 'ARI bywa ważne, gdy urząd coś masowo odwołuje.' }] },
  ],
  '09': [
    { plik: 'suma', pytania: [1, 2, 3, 69, 85, 86], svg: ['warstwy', {
      title: 'Podmieniono plik na serwerze',
      alt: 'Napastnik ma cały serwer.',
      rows: [{ name: 'plik i suma obok', desc: 'podmienił oba', tag: 'nic nie widać', tone: 'no' }, { name: 'przez HTTPS', desc: 'dowiezie podmieniony', tag: 'nic nie widać', tone: 'no' }, { name: 'podpisany spis sum', desc: 'klucza tam nie ma', tag: 'widać', tone: 'ok' }],
      note: 'Klucz do sprawdzania też nie może leżeć obok.' }] },
    { plik: 'nonce', pytania: [4, 5, 6, 8, 65, 66, 67, 83, 84], svg: ['przeplyw', {
      title: 'Dwa podpisy i klucz na wierzchu',
      alt: 'ECDSA, to samo k.',
      steps: [{ code: 'r = r', lines: ['to samo r,', 'to samo k'], tone: 'no' }, { code: 'k', lines: ['z różnicy', 'podpisów'], tone: 'no' }, { code: 'klucz', lines: ['z k', 'i podpisu'], tone: 'no' }, { code: 'fałszywka', lines: ['podpis', 'poprawny'], tone: 'no' }],
      note: 'Wystarczą publiczne podpisy, bez żadnego włamania.' }] },
    { plik: 'firmware', pytania: [7, 9], svg: ['warstwy', {
      title: 'Podpis dobry, plik zły',
      alt: 'Klucz ma ktoś jeszcze.',
      rows: [{ name: 'producent', desc: 'podpisuje swoim kluczem', tag: 'przyjęte', tone: 'ok' }, { name: 'napastnik', desc: 'podpisuje tym samym kluczem', tag: 'przyjęte', tone: 'no' }, { name: 'po wymianie klucza', desc: 'stary klucz już się nie liczy', tag: 'odrzucone', tone: 'ok' }],
      note: 'Klucza wypalonego w układzie nie wymienisz.' }] },
    { plik: 'strict', pytania: [10, 11, 12, 59, 60, 71, 72, 87, 88], svg: ['warstwy', {
      title: 'Co widzi skrypt?',
      alt: 'jarsigner -verify, kod wyjścia.',
      rows: [{ name: 'plik dopisany', desc: 'bez -strict', tag: '0', tone: 'no' }, { name: 'plik dopisany', desc: 'z -strict', tag: '16', tone: 'ok' }, { name: 'nieznany wydawca', desc: 'z -strict', tag: '4', tone: 'ok' }, { name: 'plik zmieniony', desc: 'zawsze', tag: '1', tone: 'ok' }],
      note: 'Ostrzeżenia w tekście skrypt nie czyta.' }] },
    { plik: 'klucz', pytania: [13, 14, 15, 99], svg: ['warstwy', {
      title: 'Skąd wziąć klucz do sprawdzenia?',
      alt: 'Token albo webhook.',
      rows: [{ name: 'z wiadomości', desc: 'napastnik dołączył swój', tag: 'zawsze pasuje', tone: 'no' }, { name: 'z adresu w żądaniu', desc: 'napastnik podał swój', tag: 'zawsze pasuje', tone: 'no' }, { name: 'z własnych ustawień', desc: 'kid tylko wybiera', tag: 'pasuje dobry', tone: 'ok' }],
      note: 'I przeczytaj wynik verify().' }] },
    { plik: 'klaster', pytania: [16, 17, 18, 89], svg: ['przeplyw', {
      title: 'Kto stoi w drzwiach?',
      alt: 'Od kodu do klastra.',
      steps: [{ code: 'CI', lines: ['buduje', 'i podpisuje'], tone: 'ok' }, { code: 'rejestr', lines: ['przyjmie', 'każdy obraz'], tone: 'host' }, { code: 'kontroler', lines: ['czy to nasz', 'workflow?'], tone: 'ok' }, { code: 'klaster', lines: ['uruchamia', 'tylko nasze'], tone: 'ok' }],
      note: 'Podpis, którego nikt nie sprawdza, nic nie daje.' }] },
    { plik: 'gdzie', pytania: [19, 20, 21, 43, 44, 45], svg: ['warstwy', {
      title: 'Skąd można ukraść klucz?',
      alt: 'Klucz do podpisywania programów.',
      rows: [{ name: 'plik .pfx', desc: 'laptop, kopia, poczta', tag: 'łatwo', tone: 'no' }, { name: 'sekret w CI', desc: 'kod z obcego forka', tag: 'łatwo', tone: 'no' }, { name: 'HSM', desc: 'klucz nie wychodzi', tag: 'nie da się', tone: 'ok' }, { name: 'keyless', desc: 'certyfikat na 10 minut', tag: 'nie ma czego', tone: 'ok' }],
      note: 'Do podpisu dopuść tylko chronioną gałąź.' }] },
    { plik: 'czas', pytania: [22, 23, 24, 74], svg: ['przeplyw', {
      title: 'Certyfikat wygasł w 2025',
      alt: 'Wydanie z 2023.',
      steps: [{ code: '2023', lines: ['podpis', 'i znacznik czasu'], tone: 'ok' }, { code: '2025', lines: ['certyfikat', 'wygasa'], tone: 'host' }, { code: '2026', lines: ['bez znacznika:', 'odrzucone'], tone: 'no' }, { code: '2026', lines: ['ze znacznikiem:', 'przyjęte'], tone: 'ok' }],
      note: 'Data w pliku się nie liczy, bo każdy może ją wpisać.' }] },
    { plik: 'dwa', pytania: [25, 26, 27, 68, 93, 94], svg: ['warstwy', {
      title: 'Jedno zlecenie, dwa podpisy',
      alt: 'ECDSA: (r, s) oraz (r, n−s).',
      rows: [{ name: 'po bajtach podpisu', desc: 'inne bajty', tag: 'zapłacone 2 razy', tone: 'no' }, { name: 'po numerze zlecenia', desc: 'numer 881 już był', tag: 'zapłacone raz', tone: 'ok' }],
      note: 'Drugi podpis zrobi każdy, bez klucza.' }] },
    { plik: 'sha1', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Dwa pliki, jeden skrót',
      alt: 'Podpis dotyczy skrótu.',
      rows: [{ name: 'SHA-1', desc: 'umiemy zrobić taką parę', tag: 'podpis pasuje', tone: 'no' }, { name: 'SHA-256', desc: 'nikt nie umie', tag: 'nie pasuje', tone: 'ok' }],
      note: 'Dłuższy klucz RSA tego nie naprawi.' }] },
    { plik: 'kto', pytania: [31, 32, 33, 77], svg: ['warstwy', {
      title: 'Czy ktoś podpisał, czy my?',
      alt: 'cosign verify, tryb keyless.',
      rows: [{ name: 'bez nazwy', desc: 'podpisało obce repozytorium', tag: 'przyjęte', tone: 'no' }, { name: 'z --certificate-…', desc: 'podpisało obce repozytorium', tag: 'odrzucone', tone: 'ok' }, { name: 'z --certificate-…', desc: 'podpisało firma/api', tag: 'przyjęte', tone: 'ok' }],
      note: 'Certyfikat dostanie tu każdy, kto się zaloguje.' }] },
    { plik: 'xml', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Sprawdził jedno, przeczytał drugie',
      alt: 'SAML z dwoma elementami.',
      steps: [{ code: 'Assertion 1', lines: ['anna,', 'podpis dobry'], tone: 'ok' }, { code: 'Assertion 2', lines: ['admin,', 'bez podpisu'], tone: 'no' }, { code: 'weryfikacja', lines: ['patrzy', 'na pierwszy'], tone: 'host' }, { code: 'program', lines: ['czyta', 'drugi'], tone: 'no' }],
      note: 'Używaj dokładnie tego, co sprawdzono.' }] },
    { plik: 'cofnij', pytania: [37, 38, 39, 95, 96], svg: ['warstwy', {
      title: 'Prawdziwa, ale stara',
      alt: 'Aktualizacja, mam wersję 5.',
      rows: [{ name: 'wersja 6', desc: 'podpis dobry', tag: 'instaluj', tone: 'ok' }, { name: 'wersja 3 z dziurą', desc: 'podpis też dobry', tag: 'odmów', tone: 'no' }, { name: 'wersja 6, inny klucz', desc: 'podpis zły', tag: 'odmów', tone: 'no' }],
      note: 'Podpis mówi „od nas”, a nie „najnowsza”.' }] },
    { plik: 'maven', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Z czym porównać bibliotekę?',
      alt: 'Pośrednik oddał zmieniony JAR.',
      rows: [{ name: 'z niczym', desc: 'build przechodzi', tag: 'w produkcji', tone: 'no' }, { name: 'ze skrótem pośrednika', desc: 'też zmieniony', tag: 'w produkcji', tone: 'no' }, { name: 'ze spisem w repo', desc: 'inny skrót', tag: 'build stoi', tone: 'ok' }],
      note: 'Błąd musi zatrzymać build, a nie tylko go wypisać.' }] },
    { plik: 'wynik', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Kto przeczyta odpowiedź?',
      alt: 'v.verify(sig);',
      rows: [{ name: 'dobry podpis', desc: 'true', tag: 'przetworzone', tone: 'ok' }, { name: 'zły, wynik pominięty', desc: 'false', tag: 'przetworzone', tone: 'no' }, { name: 'zły, jest if', desc: 'false', tag: 'odrzucone', tone: 'ok' }],
      note: 'Test tylko z dobrym podpisem tego nie pokaże.' }] },
    { plik: 'wlasna', pytania: [49, 50, 51, 64], svg: ['warstwy', {
      title: 'Skąd bierze się k?',
      alt: 'Dwa podpisy tej samej treści.',
      rows: [{ name: 'ECDSA w JDK', desc: 'losowe k', tag: 'różne podpisy', tone: 'host' }, { name: 'Ed25519', desc: 'wyliczone z klucza i treści', tag: 'takie same', tone: 'ok' }, { name: 'własny kod', desc: 'stałe k jak w PS3', tag: 'klucz znany', tone: 'no' }],
      note: 'Testy pokażą, że podpis działa, a nie że jest bezpieczny.' }] },
    { plik: 'digest', pytania: [52, 53, 54, 80, 90], svg: ['warstwy', {
      title: 'Naklejka i odcisk palca',
      alt: 'Obraz podpisany w poniedziałek.',
      rows: [{ name: 'api:latest, pon.', desc: 'wskazuje obraz A', tag: 'podpisany', tone: 'ok' }, { name: 'api:latest, wt.', desc: 'wskazuje obraz B', tag: 'inny obraz', tone: 'no' }, { name: 'api@sha256:a1…', desc: 'zawsze obraz A', tag: 'podpisany', tone: 'ok' }],
      note: 'Podpisuj i wdrażaj to samo.' }] },
    { plik: 'sbom', pytania: [55, 56, 57, 78], svg: ['warstwy', {
      title: 'Które wydania mają tę bibliotekę?',
      alt: 'Rano ogłoszono podatność.',
      rows: [{ name: 'bez spisu', desc: 'rozpakuj każde wydanie', tag: 'kilka dni', tone: 'no' }, { name: 'SBOM przy wydaniu', desc: 'przeszukaj spisy', tag: 'minuta', tone: 'ok' }, { name: 'SLSA', desc: 'kto i z czego zbudował', tag: 'inne pytanie', tone: 'net' }],
      note: 'Spis ma powstawać przy każdym buildzie.' }] },
    { plik: 'swiadek', pytania: [58, 61, 70], svg: ['warstwy', {
      title: 'Kto ręczy za autora?',
      alt: 'Trzy sposoby sprawdzenia.',
      rows: [{ name: 'MAC', desc: 'klucz mają obie strony', tag: 'któraś z dwóch', tone: 'host' }, { name: 'podpis, sam dla siebie', desc: 'nikt znany nie ręczy', tag: 'jakiś autor', tone: 'host' }, { name: 'podpis i zaufane CA', desc: 'urząd zna autora', tag: 'ten autor', tone: 'ok' }],
      note: 'Żaden z nich nie ukrywa treści.' }] },
    { plik: 'liczby', pytania: [62, 63, 79, 81, 82], svg: ['warstwy', {
      title: 'Cztery algorytmy, lab',
      alt: 'Podpis i sprawdzanie na sekundę.',
      rows: [{ name: 'Ed25519', desc: '64 B', tag: '1 504', tone: 'net' }, { name: 'ECDSA P-256', desc: '72 B', tag: '1 607', tone: 'net' }, { name: 'RSA-PSS 3072', desc: '384 B', tag: '16 199', tone: 'ok' }, { name: 'ML-DSA-65', desc: '3309 B', tag: '10 386', tone: 'host' }],
      note: 'Na 30 lat: ML-DSA, FIPS 204.' }] },
    { plik: 'jar', pytania: [73, 75], svg: ['warstwy', {
      title: 'Co jest w META-INF?',
      alt: 'Każdy pilnuje poprzedniego.',
      rows: [{ name: 'MANIFEST.MF', desc: 'skrót każdego pliku', tag: 'pilnuje plików', tone: 'net' }, { name: 'RELEASE.SF', desc: 'skrót manifestu', tag: 'pilnuje spisu', tone: 'net' }, { name: 'RELEASE.EC', desc: 'podpis i certyfikat', tag: 'pilnuje skrótu', tone: 'ok' }],
      note: 'Jedna zmiana w pliku psuje cały ciąg.' }] },
    { plik: 'rekor', pytania: [76, 91, 92], svg: ['warstwy', {
      title: 'Po co publiczna księga?',
      alt: 'Rekor.',
      rows: [{ name: 'Twój wpis, 10:02', desc: 'release.yml', tag: 'to my', tone: 'ok' }, { name: 'Twój wpis, 03:14', desc: 'nikt nie wydawał', tag: 'kto to?', tone: 'no' }, { name: 'sieć odcięta', desc: 'własny klucz, decyzja na piśmie', tag: 'można pominąć', tone: 'host' }],
      note: '„Bo nie przechodzi” to nie powód.' }] },
    { plik: 'migracja', pytania: [97, 98], svg: ['przeplyw', {
      title: 'Najpierw czytać, potem pisać',
      alt: 'Z SHA-1 na nowe.',
      steps: [{ code: 'spis', lines: ['gdzie', 'co jest'], tone: 'net' }, { code: 'czytają', lines: ['stare', 'i nowe'], tone: 'ok' }, { code: 'piszą', lines: ['już tylko', 'nowe'], tone: 'ok' }, { code: 'koniec', lines: ['starych nikt', 'nie przyjmie'], tone: 'ok' }],
      note: 'Odwrotna kolejność odrzuci własne tokeny.' }] },
    { plik: 'powtorka', pytania: [100], svg: ['warstwy', {
      title: 'Ten sam webhook drugi raz',
      alt: 'Podpis jest dobry.',
      rows: [{ name: 'id 77, 12:00', desc: 'nowy', tag: 'przyjęty', tone: 'ok' }, { name: 'id 77, 12:01', desc: 'numer już był', tag: 'odrzucony', tone: 'no' }, { name: 'id 77, 18:00', desc: 'za stary', tag: 'odrzucony', tone: 'no' }],
      note: 'Czas i numer muszą być w podpisanej treści.' }] },
  ],
  '10': [
    { plik: 'rowne', pytania: [1, 2, 3, 61, 62, 77, 88, 97, 98], svg: ['warstwy', {
      title: 'Kto ma ten sam PESEL?',
      alt: 'Kolumna w bazie, dwa rekordy.',
      rows: [{ name: 'AES, czyli ECB', desc: '2b9f… i 2b9f…', tag: 'widać', tone: 'no' }, { name: 'GCM, losowy nonce', desc: '81c0… i f37a…', tag: 'nie widać', tone: 'ok' }, { name: 'HMAC do szukania', desc: '5d2e… i 5d2e…', tag: 'widać, że równe', tone: 'host' }],
      note: 'Do szukania osobna kolumna i osobny klucz.' }] },
    { plik: 'flip', pytania: [4, 5, 6, 63, 83, 84], svg: ['przeplyw', {
      title: 'Z user na root bez klucza',
      alt: 'AES-CBC bez MAC.',
      steps: [{ code: 'IV', lines: ['zmień', '4 bajty'], tone: 'no' }, { code: 'blok 1', lines: ['odszyfruj', 'jak zwykle'], tone: 'host' }, { code: 'XOR', lines: ['user staje się', 'root'], tone: 'no' }, { code: 'GCM', lines: ['tag się', 'nie zgadza'], tone: 'ok' }],
      note: 'Losowy IV ukrywa treść, ale nie pilnuje zmian.' }] },
    { plik: 'oracle', pytania: [7, 8, 9, 46, 47, 48, 64, 66, 78, 85, 86, 99, 100], svg: ['przeplyw', {
      title: 'Serwer, który podpowiada',
      alt: 'Padding oracle, 8 911 pytań.',
      steps: [{ code: 'zmień bajt', lines: ['wyślij', 'ciasteczko'], tone: 'no' }, { code: '500', lines: ['końcówka', 'zła'], tone: 'host' }, { code: '403', lines: ['końcówka', 'dobra: 1 bajt'], tone: 'no' }, { code: 'powtórz', lines: ['cały tekst', 'w 6 minut'], tone: 'no' }],
      note: 'Zawsze ta sama odpowiedź i nie ma czego słuchać.' }] },
    { plik: 'klucz', pytania: [10, 11, 12, 95], svg: ['warstwy', {
      title: 'Kto widzi klucz?',
      alt: 'KEY = „Lab17-SekretKey!”',
      rows: [{ name: 'repozytorium', desc: 'także stare commity', tag: 'każdy w zespole', tone: 'no' }, { name: 'app.jar', desc: 'dekompilacja, minuta', tag: 'kto ma JAR', tone: 'no' }, { name: 'KMS', desc: 'rola tej usługi', tag: 'tylko usługa', tone: 'ok' }],
      note: 'Znaleziony klucz trzeba wymienić, a nie tylko usunąć.' }] },
    { plik: 'token', pytania: [13, 14, 15, 70, 87], svg: ['warstwy', {
      title: 'Jaki będzie następny token?',
      alt: 'Reset hasła.',
      rows: [{ name: 'new Random()', desc: '48 bitów stanu', tag: 'da się policzyć', tone: 'no' }, { name: 'Math.random()', desc: 'pod spodem Random', tag: 'da się policzyć', tone: 'no' }, { name: 'SecureRandom', desc: '32 bajty', tag: 'nie da się', tone: 'ok' }],
      note: 'Napastnik prosi o reset cudzego hasła i sam zna link.' }] },
    { plik: 'ufaj', pytania: [16, 17, 18, 93, 94], svg: ['warstwy', {
      title: 'Komu wierzy klient?',
      alt: 'Partner i ktoś po drodze.',
      rows: [{ name: 'trust-all', desc: 'partner: tak, obcy: tak', tag: 'podsłuch', tone: 'no' }, { name: 'zwykły truststore', desc: 'partner: nie, obcy: nie', tag: 'nie działa', tone: 'host' }, { name: 'plus CA partnera', desc: 'partner: tak, obcy: nie', tag: 'dobrze', tone: 'ok' }],
      note: 'Sprawdzaj z obcym certyfikatem: ma się nie udać.' }] },
    { plik: 'hasla', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Co widać po wycieku?',
      alt: 'Dwie osoby, jedno hasło.',
      rows: [{ name: 'MD5 bez soli', desc: '5f4d… i 5f4d…', tag: 'równe i szybkie', tone: 'no' }, { name: 'Argon2id', desc: '$argon2id$… różne', tag: 'różne i wolne', tone: 'ok' }],
      note: 'Nowy hash da się policzyć tylko przy logowaniu.' }] },
    { plik: 'ecbrsa', pytania: [22, 23, 24, 68, 89, 90], svg: ['warstwy', {
      title: 'Trzy razy ECB w nazwie',
      alt: 'Co jest naprawdę źle?',
      rows: [{ name: 'AES/ECB/PKCS5Padding', desc: 'ECB znaczy ECB', tag: 'źle', tone: 'no' }, { name: 'RSA/ECB/PKCS1Padding', desc: 'zły jest PKCS1', tag: 'źle', tone: 'no' }, { name: 'RSA/ECB/OAEPPadding', desc: 'ECB nic nie znaczy', tag: 'dobrze', tone: 'ok' }],
      note: 'Reguła ma mieć w teście także dobry kod.' }] },
    { plik: 'sast', pytania: [25, 26, 67, 79, 81, 82], svg: ['warstwy', {
      title: 'Zielono, czyli dobrze?',
      alt: '14 błędów, lab.',
      rows: [{ name: 'gotowy zestaw', desc: 'trafił w 8 metod', tag: '6 pominął', tone: 'no' }, { name: 'własne reguły', desc: 'pisane pod te błędy', tag: '14 z 14', tone: 'ok' }],
      note: 'Zielone znaczy: nic z tej listy.' }] },
    { plik: 'regula', pytania: [27, 80], svg: ['przeplyw', {
      title: 'Błąd, który nie wraca',
      alt: 'Od znaleziska do reguły.',
      steps: [{ code: 'przegląd', lines: ['znaleziono', 'stały IV'], tone: 'no' }, { code: 'poprawka', lines: ['w tym', 'miejscu'], tone: 'host' }, { code: 'reguła', lines: ['szuka', 'wszędzie'], tone: 'ok' }, { code: 'test', lines: ['pilnuje', 'reguły'], tone: 'ok' }],
      note: 'Za rok nikt nie będzie pamiętał przeglądu.' }] },
    { plik: 'nosem', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kto zgasił alarm?',
      alt: 'Dwa komentarze w kodzie.',
      rows: [{ name: '// nosemgrep', desc: 'bez powodu, bez zgody', tag: 'sprawdź', tone: 'no' }, { name: '// nosemgrep: OAEP', desc: 'powód i druga osoba', tag: 'w porządku', tone: 'ok' }],
      note: 'Zakaz wyjątków skończy się wyłączeniem narzędzia.' }] },
    { plik: 'testowy', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Co jedzie do wydania?',
      alt: 'setHostnameVerifier(… → true)',
      rows: [{ name: 'src/main', desc: 'razem z programem', tag: 'w produkcji', tone: 'no' }, { name: 'src/test', desc: 'reguły też tu patrzą', tag: 'zostaje', tone: 'ok' }],
      note: 'Przeszukaj całość, a nie tylko ostatnią zmianę.' }] },
    { plik: 'stare', pytania: [34, 35, 36, 37, 38, 39], svg: ['warstwy', {
      title: 'Za krótkie, żeby chronić',
      alt: 'Długość klucza.',
      rows: [{ name: 'DES', desc: '56 bitów', tag: 'da się zgadnąć', tone: 'no' }, { name: 'RSA 1024', desc: 'duży budżet', tag: 'da się rozłożyć', tone: 'no' }, { name: 'AES-256, RSA 3072', desc: 'nikt nie umie', tag: 'dobrze', tone: 'ok' }],
      note: 'Klucza się nie wydłuża. Robi się nowy.' }] },
    { plik: 'czas', pytania: [40, 41, 42, 69], svg: ['warstwy', {
      title: 'Ile trwa „nie”?',
      alt: 'Pierwszy zły znak na miejscu…',
      rows: [{ name: 'equals, pierwszym', desc: 'kończy od razu', tag: 'krótko', tone: 'no' }, { name: 'equals, trzydziestym', desc: 'sprawdza 30 znaków', tag: 'dłużej', tone: 'no' }, { name: 'isEqual', desc: 'zawsze wszystkie', tag: 'tyle samo', tone: 'ok' }],
      note: 'Testy tego nie pokażą, bo wynik jest poprawny.' }] },
    { plik: 'pbkdf2', pytania: [43, 44, 45, 71], svg: ['warstwy', {
      title: 'Ile kosztuje jedna próba?',
      alt: 'PBEKeySpec(…, …, iteracje, …)',
      rows: [{ name: '1 000', desc: '600 razy taniej', tag: 'za mało', tone: 'no' }, { name: '600 000', desc: 'PBKDF2 z SHA-256', tag: 'dobrze', tone: 'ok' }],
      note: 'Zapisz tę liczbę obok pliku.' }] },
    { plik: 'pozorna', pytania: [49, 50, 51, 91, 92], svg: ['warstwy', {
      title: 'Alarm zniknął. A problem?',
      alt: 'Po trzech poprawkach.',
      rows: [{ name: 'ECB', desc: 'równe widać, zmian nie', tag: 'alarm', tone: 'no' }, { name: 'CBC, IV z zer', desc: 'równe widać, zmian nie', tag: 'cisza', tone: 'no' }, { name: 'CBC, losowy IV', desc: 'równych nie, zmian nie', tag: 'połowa', tone: 'host' }, { name: 'GCM, losowy nonce', desc: 'równych nie, zmiany tak', tag: 'dobrze', tone: 'ok' }],
      note: 'Zaszyfruj to samo dwa razy i zmień jeden bajt.' }] },
    { plik: 'sha1', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Jak rozstać się z SHA-1?',
      alt: 'Podpisy z partnerem.',
      steps: [{ code: 'zapytaj', lines: ['czy naprawdę', 'wymaga?'], tone: 'net' }, { code: 'oba', lines: ['SHA-1', 'i SHA-256'], tone: 'host' }, { code: 'data', lines: ['uzgodniona', 'na piśmie'], tone: 'host' }, { code: 'koniec', lines: ['tylko', 'SHA-256'], tone: 'ok' }],
      note: 'Bez daty SHA-1 zostanie na zawsze.' }] },
    { plik: 'testy', pytania: [55, 56, 57, 65, 96], svg: ['warstwy', {
      title: 'Który test coś mówi?',
      alt: 'Szyfrowanie ciasteczka.',
      rows: [{ name: 'zaszyfruj, odszyfruj', desc: 'ECB, CBC i GCM przejdą', tag: 'nic nie mówi', tone: 'no' }, { name: 'zmień jeden bajt', desc: 'przejdzie tylko GCM', tag: 'mówi wszystko', tone: 'ok' }],
      note: 'Oczekuj AEADBadTagException.' }] },
    { plik: 'rsa', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Czy końcówka jest dobra?',
      alt: 'RSA, które szyfruje klucz.',
      rows: [{ name: 'PKCS1Padding', desc: 'serwer mówi tak albo nie', tag: 'klucz wycieka', tone: 'no' }, { name: 'OAEP', desc: 'psuje się cały', tag: 'nic nie mówi', tone: 'ok' }],
      note: 'Dłuższy klucz tego nie zmieni.' }] },
    { plik: 'narzedzia', pytania: [74, 75], svg: ['warstwy', {
      title: 'Skąd wziął się IV?',
      alt: 'Stała w innej klasie.',
      rows: [{ name: 'wzorzec', desc: 'widzi jedną linię', tag: 'nie wie', tone: 'no' }, { name: 'CodeQL', desc: 'idzie za wartością', tag: '„z tej stałej”', tone: 'ok' }, { name: 'SpotBugs', desc: 'czyta skompilowane klasy', tag: 'ma swoje reguły', tone: 'net' }, { name: 'gitleaks', desc: 'szuka tylko sekretów', tag: 'inne zadanie', tone: 'host' }],
      note: 'Każde widzi co innego, więc używa się kilku.' }] },
    { plik: 'numery', pytania: [72, 73], svg: ['warstwy', {
      title: 'Dwa rodzaje numerów',
      alt: 'Do raportu.',
      rows: [{ name: 'CWE-295', desc: 'zły certyfikat przyjęty', tag: 'konkretny błąd', tone: 'net' }, { name: 'A02, rok 2021', desc: 'błędy w kryptografii', tag: 'cała grupa', tone: 'net' }, { name: 'A04, rok 2025', desc: 'ta sama grupa', tag: 'nowy numer', tone: 'host' }],
      note: 'Przy numerze OWASP podawaj rok.' }] },
    { plik: 'cbc', pytania: [76], svg: ['warstwy', {
      title: 'CBC w TLS',
      alt: 'Łatano, aż usunięto.',
      rows: [{ name: 'Lucky13', desc: 'wystarczył czas odpowiedzi', tag: 'łatka', tone: 'no' }, { name: 'POODLE', desc: 'wystarczyło SSL 3.0', tag: 'łatka', tone: 'no' }, { name: 'TLS 1.3', desc: 'CBC nie ma', tag: 'spokój', tone: 'ok' }],
      note: 'Został tylko AEAD.' }] },
  ],
  '11': [
    { plik: 'nagraj', pytania: [1, 2, 3, 71, 82], svg: ['przeplyw', {
      title: 'Nagraj dziś, otwórz kiedyś',
      alt: 'Ruch VPN z X25519.',
      steps: [{ code: '2026', lines: ['nagranie', 'na dysku'], tone: 'no' }, { code: '2030', lines: ['nadal', 'zamknięte'], tone: 'host' }, { code: 'kiedyś', lines: ['komputer', 'kwantowy'], tone: 'no' }, { code: 'potem', lines: ['treść', 'jest jawna'], tone: 'no' }],
      note: 'Podpisu nie da się podrobić wstecz, a nagranie da się otworzyć.' }] },
    { plik: 'hello', pytania: [4, 5, 6, 67, 68, 83, 100], svg: ['warstwy', {
      title: 'Czemu to się nie mieści?',
      alt: 'ClientHello, lab. Pakiet: ok. 1460 B.',
      rows: [{ name: 'x25519', desc: '32 B klucza', tag: '323 B', tone: 'ok' }, { name: 'hybryda', desc: '1184 + 32 = 1216 B klucza', tag: '1563 B', tone: 'host' }, { name: 'stary pośrednik', desc: 'czeka na jeden pakiet', tag: 'zrywa', tone: 'no' }],
      note: 'Napraw urządzenie, zamiast wyłączać hybrydę wszystkim.' }] },
    { plik: 'hrr', pytania: [7, 8, 9, 69, 84], svg: ['przeplyw', {
      title: 'Nie ten klucz przysłałeś',
      alt: 'Serwer umie tylko secp256r1.',
      steps: [{ code: 'klient', lines: ['hybryda', 'i x25519'], tone: 'net' }, { code: 'serwer', lines: ['poproszę', 'secp256r1'], tone: 'no' }, { code: 'klient', lines: ['secp256r1,', 'druga próba'], tone: 'host' }, { code: 'serwer', lines: ['połączono,', 'ale później'], tone: 'ok' }],
      note: 'Dopisz na serwerze to, co klient wysyła od razu.' }] },
    { plik: 'spis', pytania: [10, 11, 12, 76], svg: ['warstwy', {
      title: 'Gdzie mamy RSA?',
      alt: 'Skan 51 plików, lab.',
      rows: [{ name: 'do wymiany', desc: 'RSA, ECDSA, X25519', tag: '25', tone: 'no' }, { name: 'zostaje', desc: 'AES, SHA-256', tag: '43', tone: 'ok' }, { name: 'zależy od TLS', desc: 'sprawdź ustawienia', tag: '10', tone: 'host' }, { name: 'słabe już dziś', desc: 'DES, MD5', tag: '6', tone: 'no' }, { name: 'gotowe', desc: 'ML-KEM, ML-DSA', tag: '2', tone: 'ok' }],
      note: 'Poza kodem są jeszcze SSH, VPN, sprzęt i partnerzy.' }] },
    { plik: 'rozmiar', pytania: [13, 14, 15, 16, 17, 18, 75, 91, 92], svg: ['warstwy', {
      title: 'Czy podpis się zmieści?',
      alt: 'Zapisany w Base64.',
      rows: [{ name: 'Ed25519', desc: '64 B', tag: '88 znaków', tone: 'ok' }, { name: 'ML-DSA-65', desc: '3309 : 3 · 4', tag: '4412 znaków', tone: 'host' }, { name: 'VARCHAR(128)', desc: 'na 4412 znaków', tag: 'za mała', tone: 'no' }, { name: 'limit proxy 8 KB', desc: 'token i ciasteczka', tag: 'blisko', tone: 'host' }],
      note: 'Podpisu nie da się skompresować.' }] },
    { plik: 'dlugo', pytania: [19, 20, 21, 49, 50, 51], svg: ['warstwy', {
      title: 'Do kiedy ma działać?',
      alt: 'Kupione w 2026.',
      rows: [{ name: 'token', desc: '15 minut', tag: 'spokojnie', tone: 'ok' }, { name: 'urządzenie, 15 lat', desc: 'do 2041, klucz w ROM', tag: 'po 2035', tone: 'no' }, { name: 'root CA, 20 lat', desc: 'do 2046, P-256', tag: 'po 2035', tone: 'no' }],
      note: 'Klucza w ROM nie wymienisz.' }] },
    { plik: 'wlasny', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Skąd wziąć ML-KEM?',
      alt: 'Kto to poprawi?',
      rows: [{ name: 'plik z GitHuba', desc: 'wynik dobry, czas zdradza', tag: 'nikt', tone: 'no' }, { name: 'JDK 24 i nowsze', desc: 'jest w środku', tag: 'ktoś łata', tone: 'ok' }, { name: 'OpenSSL 3.5', desc: 'jest w środku', tag: 'ktoś łata', tone: 'ok' }],
      note: 'KyberSlash znaleziono w wielu bibliotekach.' }] },
    { plik: 'hybryda', pytania: [25, 26, 27, 80, 97, 98], svg: ['warstwy', {
      title: 'Dwa zamki',
      alt: 'Co trzeba złamać?',
      rows: [{ name: 'tylko X25519', desc: 'komputer kwantowy', tag: 'otwarte', tone: 'no' }, { name: 'tylko ML-KEM', desc: 'gdyby padł jak SIKE', tag: 'otwarte', tone: 'no' }, { name: 'oba, jeden padł', desc: 'drugi trzyma', tag: 'zamknięte', tone: 'ok' }],
      note: 'SIKE i Rainbow padły na zwykłych komputerach.' }] },
    { plik: 'dostawca', pytania: [28, 29, 30, 55, 57, 95], svg: ['warstwy', {
      title: 'A druga strona?',
      alt: 'Połączenie jest tak dobre jak słabszy.',
      rows: [{ name: 'my: hybryda', desc: 'partner: hybryda', tag: 'hybryda', tone: 'ok' }, { name: 'my: hybryda', desc: 'partner: x25519', tag: 'x25519', tone: 'host' }, { name: 'sprzęt bez aktualizacji', desc: 'nigdy się nie nauczy', tag: 'x25519', tone: 'no' }],
      note: 'Datę wpisz do umowy, najlepiej przy odnowieniu.' }] },
    { plik: 'archiwum', pytania: [31, 32, 33, 88], svg: ['przeplyw', {
      title: 'AES dobry, klucz pod RSA',
      alt: 'Kopia zapasowa.',
      steps: [{ code: 'dane', lines: ['AES-256,', 'zostają'], tone: 'ok' }, { code: 'klucz', lines: ['zamknięty', 'przez RSA'], tone: 'no' }, { code: 'nowy zamek', lines: ['AES-256', 'lub ML-KEM'], tone: 'ok' }, { code: 'stary', lines: ['zniszcz', 'kopię'], tone: 'host' }],
      note: 'Terabajtów danych nie trzeba ruszać.' }] },
    { plik: 'ssh', pytania: [34, 35, 36, 79], svg: ['warstwy', {
      title: 'Co wybiera SSH?',
      alt: 'sshd -T, linia kexalgorithms.',
      rows: [{ name: 'curve25519-sha256', desc: 'tylko klasyczne', tag: 'da się nagrać', tone: 'no' }, { name: 'mlkem768x25519-sha256', desc: 'klasyczne i nowe', tag: 'hybryda', tone: 'ok' }],
      note: 'OpenSSH 10 używa go bez ustawień, gdy umieją obie strony.' }] },
    { plik: 'jvm', pytania: [37, 38, 39, 66, 70, 86], svg: ['warstwy', {
      title: 'Która lista grup obowiązuje?',
      alt: 'Zmierzone na dwóch poprawkach.',
      rows: [{ name: 'JDK 25.0.2', desc: 'x25519, secp256r1…', tag: 'bez hybrydy', tone: 'host' }, { name: 'JDK 25.0.5', desc: 'X25519MLKEM768, x25519…', tag: 'hybryda', tone: 'ok' }, { name: '=secp256r1', desc: '-Djdk.tls.namedGroups', tag: 'tylko ta jedna', tone: 'no' }],
      note: 'Parametr zastępuje całą listę.' }] },
    { plik: 'plan', pytania: [40, 41, 42, 78], svg: ['przeplyw', {
      title: 'Plan z datami',
      alt: 'Czego chcą UE i NIST.',
      steps: [{ code: '2026', lines: ['spis', 'i pierwsze kroki'], tone: 'net' }, { code: '2030', lines: ['najważniejsze', 'systemy'], tone: 'host' }, { code: 'po 2030', lines: ['bez', 'RSA-2048'], tone: 'host' }, { code: 'po 2035', lines: ['bez RSA', 'i krzywych'], tone: 'no' }],
      note: 'Audytor pyta, czy wiesz co i kiedy.' }] },
    { plik: 'milczy', pytania: [43, 44, 45, 74], svg: ['warstwy', {
      title: 'Zepsuta paczka i cisza',
      alt: 'ML-KEM, zmieniony bajt.',
      rows: [{ name: 'decapsulate()', desc: 'inny klucz, bez wyjątku', tag: 'cisza', tone: 'host' }, { name: 'AES-GCM', desc: 'zły klucz', tag: 'odrzuca', tone: 'ok' }, { name: 'test', desc: 'porównaj klucze', tag: 'mają być różne', tone: 'ok' }],
      note: 'Wyjątek byłby podpowiedzią dla napastnika.' }] },
    { plik: 'grover', pytania: [46, 47, 48, 61, 62, 87], svg: ['warstwy', {
      title: 'Co robi komputer kwantowy?',
      alt: 'Dwa algorytmy.',
      rows: [{ name: 'RSA, krzywe', desc: 'Shor', tag: 'łamie', tone: 'no' }, { name: 'AES-128', desc: 'Grover, w teorii 64 bity', tag: 'mniejszy zapas', tone: 'host' }, { name: 'AES-256', desc: 'Grover, w teorii 128 bitów', tag: 'zostaje', tone: 'ok' }],
      note: 'ML-KEM ustala klucz, a dane nadal szyfruje AES.' }] },
    { plik: 'postep', pytania: [52, 53, 54, 56, 96], svg: ['warstwy', {
      title: 'Ile już zrobiono?',
      alt: 'Dwie liczby co tydzień.',
      rows: [{ name: 'połączenia z hybrydą', desc: 'ServerHello mówi, co wybrano', tag: 'ma rosnąć', tone: 'ok' }, { name: 'RSA w spisie', desc: 'CBOM z buildu', tag: 'ma maleć', tone: 'ok' }, { name: 'liczba serwerów', desc: 'nie mówi, co na nich działa', tag: 'nic nie mówi', tone: 'no' }],
      note: 'ClientHello pokaże tylko to, co proponował klient.' }] },
    { plik: 'dns', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Podpis większy niż pakiet',
      alt: 'Odpowiedź DNS, zwykle do 1232 B.',
      rows: [{ name: 'ECDSA P-256', desc: '64 B', tag: 'mieści się', tone: 'ok' }, { name: 'ML-DSA-44', desc: '2420 B', tag: 'przejście na TCP', tone: 'no' }],
      note: 'Część sieci blokuje TCP dla DNS.' }] },
    { plik: 'fips', pytania: [63, 64, 65, 73], svg: ['warstwy', {
      title: '203, 204, 205',
      alt: 'Ustalić klucz czy podpisać?',
      rows: [{ name: 'FIPS 203', desc: 'ML-KEM, 1088 B', tag: 'ustala klucz', tone: 'net' }, { name: 'FIPS 204', desc: 'ML-DSA, 3309 B', tag: 'podpis', tone: 'ok' }, { name: 'FIPS 205', desc: 'SLH-DSA, od 8 KB', tag: 'podpis', tone: 'ok' }],
      note: '205 stoi tylko na skrótach, dlatego jest duży i ostrożny.' }] },
    { plik: 'mosca', pytania: [72, 81], svg: ['warstwy', {
      title: 'x + y i 9 lat',
      alt: 'Ile tajne, ile trwa zmiana.',
      rows: [{ name: 'token', desc: '0 + 2 = 2', tag: 'zdążysz', tone: 'ok' }, { name: 'plany handlowe', desc: '5 + 3 = 8', tag: 'zdążysz', tone: 'host' }, { name: 'PESEL', desc: '15 + 3 = 18', tag: 'już za późno', tone: 'no' }, { name: 'medyczne', desc: '30 + 4 = 34', tag: 'już za późno', tone: 'no' }],
      note: 'Za późno znaczy: zacznij od tych.' }] },
    { plik: 'wersja', pytania: [77, 89, 90], svg: ['warstwy', {
      title: 'Format, który da się zmienić',
      alt: 'Własny protokół.',
      rows: [{ name: '{ct}', desc: 'jaki to algorytm?', tag: 'nikt nie wie', tone: 'no' }, { name: '{v:1, ct}', desc: 'X25519', tag: 'stare urządzenia', tone: 'host' }, { name: '{v:2, ct}', desc: 'HKDF z obu sekretów', tag: 'nowe urządzenia', tone: 'ok' }],
      note: 'Obie wersje działają obok siebie.' }] },
    { plik: 'wspolne', pytania: [85], svg: ['warstwy', {
      title: 'Czy mają coś wspólnego?',
      alt: 'Klient i serwer.',
      rows: [{ name: 'tylko hybryda', desc: 'serwer: tylko x25519', tag: 'alert 40', tone: 'no' }, { name: 'hybryda i x25519', desc: 'serwer: tylko x25519', tag: 'x25519', tone: 'ok' }],
      note: 'Powtórka pomaga tylko wtedy, gdy klient zna też inną grupę.' }] },
    { plik: 'gotowi', pytania: [93, 94], svg: ['przeplyw', {
      title: 'JDK gotowy, a reszta?',
      alt: 'Droga od klienta do usługi.',
      steps: [{ code: 'przeglądarka', lines: ['umie', 'hybrydę'], tone: 'ok' }, { code: 'stary LB', lines: ['umie tylko', 'x25519'], tone: 'no' }, { code: 'usługa', lines: ['JDK 25.0.5,', 'hybryda'], tone: 'ok' }, { code: 'kopie, SSH', lines: ['osobne', 'zadanie'], tone: 'host' }],
      note: 'Hybryda kończy się tam, gdzie kończy się TLS.' }] },
    { plik: 'koszt', pytania: [99], svg: ['warstwy', {
      title: '3000 połączeń na sekundę',
      alt: 'Ile rdzenia zajmą?',
      rows: [{ name: 'ML-KEM-768', desc: '3000 : 43 675', tag: '7%', tone: 'ok' }, { name: 'X25519', desc: '3000 : 2 775', tag: '108%', tone: 'host' }],
      note: 'Nowa część jest w tym pomiarze tańsza od starej.' }] },
  ],
  '12': [
    { plik: 'admin', pytania: [1, 2, 3, 61, 62, 63, 75], svg: ['przeplyw', {
      title: 'Jak powstał ADMIN?',
      alt: 'Jeden token i słownik.',
      steps: [{ code: 'token', lines: ['nagłówek', 'mówi HS256'], tone: 'net' }, { code: 'słownik', lines: ['4 241 prób,', '32 ms'], tone: 'no' }, { code: 'sekret', lines: ['medportal2024', 'znaleziony'], tone: 'no' }, { code: 'podpis', lines: ['rola ADMIN,', 'przyjęty'], tone: 'no' }],
      note: 'Unieważnij wszystkie, bo nie wiadomo, które są fałszywe.' }] },
    { plik: 'kopia', pytania: [4, 5, 6, 88], svg: ['warstwy', {
      title: 'Co da się przeczytać z kopii?',
      alt: 'Zrzut bazy na forum.',
      rows: [{ name: 'hasła', desc: 'SHA-256 bez soli', tag: '73% kont', tone: 'no' }, { name: 'dane pacjentów', desc: 'CTR, stały nonce', tag: 'wszystko', tone: 'no' }, { name: 'po poprawce', desc: 'Argon2id i GCM', tag: 'nic', tone: 'ok' }],
      note: 'Od tego zależy zgłoszenie, a 72 godziny już biegną.' }] },
    { plik: 'sol', pytania: [7, 8, 9, 22, 23, 24, 76, 86], svg: ['warstwy', {
      title: 'Co robi sól, a co koszt?',
      alt: 'Dwa konta z tym samym hasłem.',
      rows: [{ name: 'SHA-256', desc: 'równe skróty', tag: 'miliardy na s', tone: 'no' }, { name: 'SHA-256 z solą', desc: 'różne skróty', tag: 'miliardy na s', tone: 'host' }, { name: 'Argon2id z solą', desc: 'różne skróty', tag: 'kilka na s', tone: 'ok' }],
      note: 'Sól rozdziela konta, a koszt spowalnia próby.' }] },
    { plik: 'strumien', pytania: [10, 11, 12, 66, 67, 68, 83, 84], svg: ['przeplyw', {
      title: 'Jeden rekord otwiera wszystkie',
      alt: 'AES-CTR, stały nonce.',
      steps: [{ code: 'mój tekst', lines: ['znam go,', '92 bajty'], tone: 'net' }, { code: 'mój szyfrogram', lines: ['XOR', 'z tekstem'], tone: 'host' }, { code: 'strumień', lines: ['ten sam', 'u wszystkich'], tone: 'no' }, { code: 'cudzy rekord', lines: ['XOR ze', 'strumieniem'], tone: 'no' }],
      note: 'Losowy nonce daje każdemu inny strumień: 0/400.' }] },
    { plik: 'mitm', pytania: [13, 14, 15, 70, 71, 82], svg: ['przeplyw', {
      title: 'Klucz oddany obcemu',
      alt: 'Klient ufa wszystkim.',
      steps: [{ code: 'klient', lines: ['do', 'partnera'], tone: 'net' }, { code: 'zły DNS', lines: ['trafia', 'do obcego'], tone: 'no' }, { code: 'certyfikat', lines: ['obcy,', 'przyjęty'], tone: 'no' }, { code: 'nagłówek', lines: ['Bearer', 'pk_live_…'], tone: 'no' }],
      note: 'Z dobrym truststore kończy się przed nagłówkiem.' }] },
    { plik: 'przeszyfruj', pytania: [16, 17, 18, 77, 93, 94], svg: ['przeplyw', {
      title: 'Zmiana bez przerwy',
      alt: '2 miliony rekordów.',
      steps: [{ code: 'czytaj', lines: ['v1', 'i v2'], tone: 'net' }, { code: 'pisz', lines: ['tylko', 'v2'], tone: 'ok' }, { code: 'w tle', lines: ['v1 na v2', 'partiami'], tone: 'host' }, { code: 'koniec', lines: ['v1: zero,', 'także w kopiach'], tone: 'ok' }],
      note: 'Dopóki jest jeden rekord v1, naprawa trwa.' }] },
    { plik: 'sesje', pytania: [19, 20, 21, 92], svg: ['warstwy', {
      title: 'Kiedy znika stary token?',
      alt: 'Zmiana klucza w poniedziałek.',
      rows: [{ name: 'stary klucz został', desc: 'token na 30 dni', tag: 'za miesiąc', tone: 'no' }, { name: 'klucz usunięty', desc: 'kid 1 nie ma w JWKS', tag: 'od razu', tone: 'ok' }, { name: 'token na 15 minut', desc: 'sam wygasa', tag: 'po kwadransie', tone: 'ok' }],
      note: 'Nowy klucz: najpierw pokaż, potem podpisuj.' }] },
    { plik: 'raport', pytania: [25, 26, 27, 79, 87], svg: ['warstwy', {
      title: 'Co wpisać do raportu?',
      alt: 'Dowód, który nie jest wyciekiem.',
      rows: [{ name: '550517*****', desc: '400/400 rekordów', tag: 'wystarczy', tone: 'ok' }, { name: 'pełny PESEL', desc: 'trafi na wiele skrzynek', tag: 'nowy wyciek', tone: 'no' }, { name: 'sama liczba CVSS', desc: 'i co teraz?', tag: 'za mało', tone: 'host' }],
      note: 'Dla zarządu: co grozi, co robimy, do kiedy.' }] },
    { plik: 'retest', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Zamknięte czy sprawdzone?',
      alt: 'Ten sam atak jeszcze raz.',
      rows: [{ name: 'F1, słownik', desc: 'znaleziony', tag: 'teraz: nic', tone: 'ok' }, { name: 'F3, PESEL', desc: '400/400', tag: 'teraz: 0/400', tone: 'ok' }, { name: 'F4, obcy serwer', desc: 'połączono', tag: 'teraz: wyjątek', tone: 'ok' }],
      note: 'Bez tego jest tylko słowo „zrobione”.' }] },
    { plik: 'klucz', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Baza zamknięta, klucz obok',
      alt: 'application.properties',
      rows: [{ name: 'w repozytorium', desc: 'ma go każdy, kto ma kod', tag: 'jak bez klucza', tone: 'no' }, { name: 'w KMS', desc: 'prosi rola aplikacji', tag: 'zamknięte', tone: 'ok' }],
      note: 'Klucz z historii trzeba wymienić.' }] },
    { plik: 'aad', pytania: [34, 35, 36, 69], svg: ['warstwy', {
      title: 'Cudzy wynik w moim rekordzie',
      alt: 'Szyfrogram z 5 wklejony do 6.',
      rows: [{ name: 'bez AAD', desc: 'odczyta się bez błędu', tag: 'cudze dane', tone: 'no' }, { name: 'AAD = patient:5', desc: 'w rekordzie 6 tag się nie zgadza', tag: 'odrzucone', tone: 'ok' }],
      note: 'Numer pozostaje jawny, ale nie da się go podmienić.' }] },
    { plik: 'alg', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kto wybiera algorytm?',
      alt: 'Token z nagłówkiem HS256.',
      rows: [{ name: 'nagłówek', desc: 'klucz publiczny jako sekret', tag: 'każdy podpisze', tone: 'no' }, { name: 'ustawienia', desc: 'dozwolony tylko jeden', tag: 'odrzucone', tone: 'ok' }],
      note: 'Klucz publiczny zna każdy.' }] },
    { plik: 'mfa', pytania: [40, 41, 42, 64], svg: ['warstwy', {
      title: 'Hasło już wyciekło',
      alt: '220 z 300 kont.',
      rows: [{ name: 'bez MFA', desc: 'hasło wystarczy', tag: 'w środku', tone: 'no' }, { name: 'MFA dostępne', desc: 'lekarz nie włączył', tag: 'w środku', tone: 'no' }, { name: 'MFA obowiązkowe', desc: 'brak drugiego składnika', tag: 'zatrzymany', tone: 'ok' }],
      note: 'I tak zmień hasło, bo działa też na innych stronach.' }] },
    { plik: 'zegar', pytania: [43, 44, 45, 73], svg: ['przeplyw', {
      title: '72 godziny',
      alt: 'Od stwierdzenia naruszenia.',
      steps: [{ code: '0 h', lines: ['stwierdzono', 'wyciek'], tone: 'no' }, { code: '24 h', lines: ['ostrzeżenie', 'do CSIRT'], tone: 'host' }, { code: '72 h', lines: ['zgłoszenie', 'do UODO'], tone: 'host' }, { code: 'później', lines: ['uzupełnij', 'szczegóły'], tone: 'ok' }],
      note: 'Zgłosić można z niepełnymi danymi.' }] },
    { plik: 'zmianaca', pytania: [46, 47, 48, 95], svg: ['warstwy', {
      title: 'Partner zmienia urząd',
      alt: 'W środę o 12:00.',
      rows: [{ name: 'tylko stary', desc: 'po 12:00 nie działa', tag: 'trust-all?', tone: 'no' }, { name: 'stary i nowy', desc: 'działa przed i po', tag: 'spokój', tone: 'ok' }, { name: 'potem tylko nowy', desc: 'stary usunięty', tag: 'porządek', tone: 'ok' }],
      note: 'Bundle wczyta się sam, bez wydania.' }] },
    { plik: 'cbom', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Jakich algorytmów używacie?',
      alt: 'Trzy odpowiedzi.',
      rows: [{ name: '„chyba AES”', desc: 'tyle pamięta zespół', tag: 'zgadywanie', tone: 'no' }, { name: 'Excel', desc: 'stan z zeszłego roku', tag: 'nieaktualne', tone: 'host' }, { name: 'CBOM z CI', desc: 'stan z ostatniego buildu', tag: 'odpowiedź', tone: 'ok' }],
      note: 'Szukaj getInstance i ustawień TLS.' }] },
    { plik: 'pqc', pytania: [52, 53, 54, 80, 99, 100], svg: ['warstwy', {
      title: 'Tajne przez 20 lat?',
      alt: 'Wyniki badań wysłane w 2026.',
      rows: [{ name: 'x25519', desc: 'nagranie czeka', tag: 'za mało?', tone: 'no' }, { name: 'X25519MLKEM768', desc: 'dwa zamki', tag: 'chronione', tone: 'ok' }, { name: 'partner bez hybrydy', desc: 'ServerHello: x25519', tag: 'jak wyżej', tone: 'host' }],
      note: 'W ServerHello widać, co naprawdę wybrano.' }] },
    { plik: 'regula', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Czego szuka skaner?',
      alt: 'new IvParameterSpec(new byte[16])',
      rows: [{ name: 'reguła na ECB', desc: 'CTR to nie ECB', tag: 'cisza', tone: 'no' }, { name: 'reguła na IV', desc: 'same zera, tryb dowolny', tag: 'alarm', tone: 'ok' }],
      note: 'Każdą regułę sprawdź na złym przykładzie.' }] },
    { plik: 'firma', pytania: [58, 59, 60, 96], svg: ['warstwy', {
      title: 'Gdzie jeszcze jest ten błąd?',
      alt: 'Po audycie jednego programu.',
      rows: [{ name: 'MedPortal', desc: 'poprawiony', tag: 'czysto', tone: 'ok' }, { name: 'rejestracja', desc: 'ten sam wzór', tag: 'znaleziony', tone: 'no' }, { name: 'następny projekt', desc: 'reguła w CI', tag: 'nie przejdzie', tone: 'ok' }],
      note: 'E-mail do zespołów pomaga przez tydzień.' }] },
    { plik: 'waga', pytania: [72, 74, 81], svg: ['warstwy', {
      title: 'Co najpierw?',
      alt: 'Ile napastnik musi mieć?',
      rows: [{ name: 'F3, dane pacjentów', desc: 'kopia i własny rekord', tag: 'krytyczna', tone: 'no' }, { name: 'F1, token ADMIN', desc: 'jeden token', tag: 'krytyczna', tone: 'no' }, { name: 'F2, hasła', desc: 'kopia bazy', tag: 'wysoka', tone: 'host' }, { name: 'F4, klucz API', desc: 'miejsce na drodze ruchu', tag: 'wysoka', tone: 'host' }],
      note: 'Zdrowie to dane z artykułu 9.' }] },
    { plik: 'czas', pytania: [65, 85], svg: ['warstwy', {
      title: '10 milionów haseł, 300 kont',
      alt: 'Jedna karta graficzna.',
      rows: [{ name: 'SHA-256 bez soli', desc: '10 mln : 10 mld na s', tag: '0,001 s', tone: 'no' }, { name: 'PBKDF2 z solą', desc: '10 mln · 300 : 4000 na s', tag: '8,7 doby', tone: 'ok' }],
      note: 'Serwerowi jedno logowanie zajmuje 144 ms.' }] },
    { plik: 'kto', pytania: [78, 91], svg: ['warstwy', {
      title: 'Kto umie podpisać token?',
      alt: 'Pięć usług, które sprawdzają.',
      rows: [{ name: 'HS256', desc: 'wydawca i pięć usług', tag: '6 miejsc', tone: 'no' }, { name: 'Ed25519, ES256', desc: 'tylko wydawca', tag: '1 miejsce', tone: 'ok' }],
      note: 'Wbudowany dekoder Spring Security zna ES256.' }] },
    { plik: 'testy', pytania: [89, 90], svg: ['warstwy', {
      title: 'Test, który ma się nie udać',
      alt: 'Przy każdym buildzie.',
      rows: [{ name: 'zaszyfruj 2 razy', desc: 'wyniki różne', tag: 'inaczej błąd', tone: 'ok' }, { name: 'zmień bajt', desc: 'wyjątek', tag: 'inaczej błąd', tone: 'ok' }, { name: 'obcy certyfikat', desc: 'wyjątek', tag: 'inaczej błąd', tone: 'ok' }],
      note: 'Test z prawdziwym partnerem przejdzie też z trust-all.' }] },
    { plik: 'lekcje', pytania: [97, 98], svg: ['warstwy', {
      title: 'Gdzie o tym było?',
      alt: 'Ustalenie i lekcja.',
      rows: [{ name: 'F1, tokeny', desc: '17/03, 17/09', tag: 'MAC, podpisy', tone: 'net' }, { name: 'F2, hasła', desc: '17/04', tag: 'Argon2id', tone: 'net' }, { name: 'F3, dane', desc: '17/01, 17/05', tag: 'AEAD, AAD', tone: 'net' }, { name: 'F4, klient', desc: '17/08, 17/10', tag: 'CA, reguły', tone: 'net' }],
      note: 'Klucze do wszystkiego: 17/07.' }] },
  ],
};
