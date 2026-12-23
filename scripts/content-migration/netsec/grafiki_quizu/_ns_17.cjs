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
};
