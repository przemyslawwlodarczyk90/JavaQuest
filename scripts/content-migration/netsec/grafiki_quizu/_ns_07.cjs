module.exports = {
  '01': [
    { plik: 'nonce', pytania: [1, 2, 3, 71, 97, 98], svg: ['przeplyw', {
      title: 'Jak wyciekł PIN?',
      alt: 'Ten sam klucz i nonce dają ten sam ciąg, a XOR go usuwa.',
      steps: [{ code: 'C1', lines: ['P1 ⊕ ciąg', 'nieznany PIN'], tone: 'net' }, { code: 'C2', lines: ['P2 ⊕ ciąg', 'PIN 0000'], tone: 'net' }, { code: 'C1 ⊕ C2', lines: ['ciąg znika:', 'P1 ⊕ P2'], tone: 'no' }, { code: '⊕ P2', lines: ['zostaje P1:', 'PIN 4821'], tone: 'no' }],
      note: 'Klucz AES nie był napastnikowi potrzebny.' }] },
    { plik: 'ecb', pytania: [4, 5, 6, 77], svg: ['warstwy', {
      title: 'Co widać w ECB?',
      alt: 'Ten sam blok danych daje zawsze ten sam wynik.',
      rows: [{ name: 'ECB: AAA AAA BBB', desc: 'x7f x7f 9c2', tag: 'widać powtórkę', tone: 'no' }, { name: 'GCM: AAA AAA BBB', desc: '3e1 b08 5d4', tag: 'nic nie widać', tone: 'ok' }],
      note: 'Cipher.getInstance z samym AES wybiera ECB.' }] },
    { plik: 'haslo', pytania: [7, 8, 9, 75], svg: ['warstwy', {
      title: 'Ile kosztuje jedna próba?',
      alt: 'Wolna funkcja prawie nie przeszkadza Tobie, a napastnikowi bardzo.',
      rows: [{ name: 'SHA-256', desc: 'jedno krótkie obliczenie', tag: 'zgaduje szybko', tone: 'no' }, { name: 'PBKDF2', desc: '600 000 powtórzeń', tag: 'zgaduje wolno', tone: 'ok' }, { name: 'sól', desc: 'to samo hasło, inny klucz', tag: 'osobno każde', tone: 'ok' }],
      note: 'Argon2id i scrypt zużywają też dużo pamięci.' }] },
    { plik: 'pfs', pytania: [10, 11, 12, 61, 66], svg: ['przeplyw', {
      title: 'Czy stare nagranie da się otworzyć?',
      alt: 'Zależy od tego, jak ustalono klucz rozmowy.',
      steps: [{ code: 'RSA', lines: ['sekret szedł siecią', 'zamknięty kluczem'], tone: 'host' }, { code: 'wyciek klucza', lines: ['otwiera', 'stare nagrania'], tone: 'no' }, { code: 'ECDHE', lines: ['jednorazowe klucze', 'już skasowane'], tone: 'ok' }, { code: 'wyciek klucza', lines: ['stare nagrania', 'bezpieczne'], tone: 'ok' }],
      note: 'Po wycieku i tak wymień klucz: grozi podszycie.' }] },
    { plik: 'aead', pytania: [13, 14, 15, 62, 80, 96], svg: ['przeplyw', {
      title: 'Plomba na rekordzie',
      alt: 'Tag obejmuje szyfrogram i jawny nagłówek.',
      steps: [{ code: 'nadawca', lines: ['nagłówek + treść', '→ tag'], tone: 'net' }, { code: 'po drodze', lines: ['ktoś zmienia', '1 bit'], tone: 'no' }, { code: 'odbiorca', lines: ['tag', 'nie pasuje'], tone: 'host' }, { code: 'wynik', lines: ['odrzuca', 'całość'], tone: 'ok' }],
      note: 'Aplikacja nie dostaje ani bajtu zmienionych danych.' }] },
    { plik: 'czas', pytania: [16, 17, 18, 76], svg: ['warstwy', {
      title: 'Czas zdradza podpis',
      alt: 'Arrays.equals kończy pracę na pierwszej różnicy.',
      rows: [{ name: 'zły 1. bajt', desc: '1 porównanie', tag: 'najkrócej', tone: 'no' }, { name: 'dobre 3 bajty', desc: '4 porównania', tag: 'trochę dłużej', tone: 'no' }, { name: 'isEqual', desc: 'zawsze wszystkie bajty', tag: 'tyle samo', tone: 'ok' }],
      note: 'Dotyczy tylko porównywania sekretów.' }] },
    { plik: 'paczka', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Dlaczego sam skrót nie wystarcza?',
      alt: 'Włamywacz podmieni plik i skrót leżący obok.',
      steps: [{ code: 'serwer', lines: ['plik i skrót', 'podmienione'], tone: 'no' }, { code: 'skrót', lines: ['pasuje', 'do złego pliku'], tone: 'host' }, { code: 'podpis', lines: ['bez klucza', 'nie do zrobienia'], tone: 'ok' }, { code: 'klient', lines: ['odrzuca', 'paczkę'], tone: 'ok' }],
      note: 'Klucz do podpisu trzymaj poza tym serwerem.' }] },
    { plik: 'hybryda', pytania: [28, 29, 30, 72, 74], svg: ['przeplyw', {
      title: 'Nagraj dziś, otwórz za 10 lat',
      alt: 'Hybryda wymaga złamania dwóch metod naraz.',
      steps: [{ code: 'dziś', lines: ['ktoś zapisuje', 'cały ruch'], tone: 'host' }, { code: 'za lata', lines: ['komputer', 'kwantowy'], tone: 'no' }, { code: 'samo X25519', lines: ['złamane:', 'dane jawne'], tone: 'no' }, { code: '+ ML-KEM-768', lines: ['drugi zamek', 'nadal trzyma'], tone: 'ok' }],
      note: 'Java proponuje X25519MLKEM768 domyślnie od JDK 27.' }] },
    { plik: 'losowe', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Random czy SecureRandom?',
      alt: 'Liczy się źródło, a nie to, czy wynik wygląda losowo.',
      rows: [{ name: 'Random', desc: 'następna liczba z poprzedniej', tag: 'do zgadnięcia', tone: 'no' }, { name: 'czas systemowy', desc: 'znany co do sekundy', tag: 'do zgadnięcia', tone: 'no' }, { name: 'SecureRandom', desc: 'losowość z systemu', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Token: co najmniej 16 losowych bajtów.' }] },
    { plik: 'aad', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Szyfrogram u innego klienta',
      alt: 'Identyfikator w AAD wiąże szyfrogram z właścicielem.',
      steps: [{ code: 'klient A', lines: ['szyfrogram', 'saldo 500'], tone: 'net' }, { code: 'napastnik', lines: ['przenosi', 'do klienta B'], tone: 'no' }, { code: 'bez AAD', lines: ['odczyt', 'bez błędu'], tone: 'no' }, { code: 'z AAD', lines: ['tag', 'nie pasuje'], tone: 'ok' }],
      note: 'AAD jest jawne, ale nie da się go zmienić.' }] },
    { plik: 'dlugosci', pytania: [40, 41, 42, 63, 64], svg: ['warstwy', {
      title: '12, 16 czy 32?',
      alt: 'Trzy długości, które najłatwiej pomylić.',
      rows: [{ name: 'nonce GCM', desc: '96 bitów, jawny, bez powtórek', tag: '12 B', tone: 'host' }, { name: 'tag GCM', desc: '128 bitów', tag: '16 B', tone: 'ok' }, { name: 'SHA-256, X25519', desc: '256 bitów', tag: '32 B', tone: 'net' }],
      note: 'W GCMParameterSpec długość tagu podaje się w bitach: 128.' }] },
    { plik: 'limit', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Kiedy zmienić klucz?',
      alt: 'Losowe nonce przy ogromnej liczbie wiadomości zaczną się powtarzać.',
      rows: [{ name: '1000 wiadomości', desc: 'powtórka prawie niemożliwa', tag: 'spokojnie', tone: 'ok' }, { name: '2³², ok. 4 mld', desc: 'granica z NIST SP 800-38D', tag: 'zmień klucz', tone: 'host' }, { name: 'dalej tym samym', desc: 'jedna powtórka wystarczy', tag: 'ryzyko', tone: 'no' }],
      note: 'Nowy klucz zaczyna liczenie od zera.' }] },
    { plik: 'podpis', pytania: [52, 53, 54, 70, 99, 100], svg: ['przeplyw', {
      title: 'Co robi verify?',
      alt: 'Podpis pasuje tylko do jednego skrótu.',
      steps: [{ code: 'wiadomość', lines: ['SHA-256:', '32 B'], tone: 'net' }, { code: 'podpis', lines: ['r i s:', '32 + 32 = 64 B'], tone: 'net' }, { code: 'zmiana słowa', lines: ['inny', 'skrót'], tone: 'no' }, { code: 'verify', lines: ['zwraca', 'false'], tone: 'ok' }],
      note: 'Wynik false trzeba sprawdzić: sam nic nie zatrzyma.' }] },
    { plik: 'hkdf', pytania: [55, 56, 57, 67, 93, 94], svg: ['przeplyw', {
      title: 'Jeden sekret, wiele kluczy',
      alt: 'Etykieta mówi, do czego służy klucz.',
      steps: [{ code: 'sekret ECDHE', lines: ['niczego', 'nie szyfruje'], tone: 'host' }, { code: 'Extract', lines: ['sól + sekret', '→ PRK'], tone: 'net' }, { code: 'Expand', lines: ['etykieta klienta', '→ klucz 1'], tone: 'ok' }, { code: 'Expand', lines: ['etykieta serwera', '→ klucz 2'], tone: 'ok' }],
      note: 'Poznanie jednego klucza nie zdradza drugiego.' }] },
    { plik: 'rekord', pytania: [79, 95], svg: ['skala', {
      title: '25 bajtów po zaszyfrowaniu',
      alt: 'GCM nie dopełnia danych, dokłada tylko tag.',
      parts: [{ label: 'szyfrogram', sub: '25 B, tyle co tekst', tone: 'net' }, { label: 'tag', sub: '16 B', tone: 'ok' }],
      marks: [],
      note: '25 + 16 = 41 B' }] },
    { plik: 'dh1', pytania: [78, 81, 82], svg: ['warstwy', {
      title: 'DH: p = 23, g = 5',
      alt: 'Dwie liczby idą siecią, a sekretu nikt nie wysyła.',
      rows: [{ name: 'A = 8', desc: 'Alicja: 5 do potęgi 6, reszta z 23', tag: 'jawne', tone: 'net' }, { name: 'B = 19', desc: 'Bob: 5 do potęgi 15, reszta z 23', tag: 'jawne', tone: 'net' }, { name: 'sekret u Alicji', desc: '19 do potęgi 6, reszta z 23', tag: '2', tone: 'ok' }, { name: 'sekret u Boba', desc: '8 do potęgi 15, reszta z 23', tag: '2', tone: 'ok' }],
      note: 'a = 6 i b = 15 zostają tajne.' }] },
    { plik: 'dh2', pytania: [83, 84], svg: ['warstwy', {
      title: 'DH: p = 23, g = 5',
      alt: 'Dwie liczby idą siecią, a sekretu nikt nie wysyła.',
      rows: [{ name: 'A = 4', desc: 'Alicja: 5 do potęgi 4, reszta z 23', tag: 'jawne', tone: 'net' }, { name: 'B = 10', desc: 'Bob: 5 do potęgi 3, reszta z 23', tag: 'jawne', tone: 'net' }, { name: 'sekret u Alicji', desc: '10 do potęgi 4, reszta z 23', tag: '18', tone: 'ok' }, { name: 'sekret u Boba', desc: '4 do potęgi 3, reszta z 23', tag: '18', tone: 'ok' }],
      note: 'a = 4 i b = 3 zostają tajne.' }] },
    { plik: 'dh3', pytania: [85, 86], svg: ['warstwy', {
      title: 'DH: p = 29, g = 2',
      alt: 'Dwie liczby idą siecią, a sekretu nikt nie wysyła.',
      rows: [{ name: 'A = 3', desc: 'Alicja: 2 do potęgi 5, reszta z 29', tag: 'jawne', tone: 'net' }, { name: 'B = 19', desc: 'Bob: 2 do potęgi 9, reszta z 29', tag: 'jawne', tone: 'net' }, { name: 'sekret u Alicji', desc: '19 do potęgi 5, reszta z 29', tag: '21', tone: 'ok' }, { name: 'sekret u Boba', desc: '3 do potęgi 9, reszta z 29', tag: '21', tone: 'ok' }],
      note: 'a = 5 i b = 9 zostają tajne.' }] },
    { plik: 'dh4', pytania: [87, 88], svg: ['warstwy', {
      title: 'DH: p = 97, g = 5',
      alt: 'Dwie liczby idą siecią, a sekretu nikt nie wysyła.',
      rows: [{ name: 'A = 71', desc: 'Alicja: 5 do potęgi 11, reszta z 97', tag: 'jawne', tone: 'net' }, { name: 'B = 93', desc: 'Bob: 5 do potęgi 20, reszta z 97', tag: 'jawne', tone: 'net' }, { name: 'sekret u Alicji', desc: '93 do potęgi 11, reszta z 97', tag: '73', tone: 'ok' }, { name: 'sekret u Boba', desc: '71 do potęgi 20, reszta z 97', tag: '73', tone: 'ok' }],
      note: 'a = 11 i b = 20 zostają tajne.' }] },
    { plik: 'dh5', pytania: [89, 90], svg: ['warstwy', {
      title: 'DH: p = 47, g = 5',
      alt: 'Dwie liczby idą siecią, a sekretu nikt nie wysyła.',
      rows: [{ name: 'A = 43', desc: 'Alicja: 5 do potęgi 13, reszta z 47', tag: 'jawne', tone: 'net' }, { name: 'B = 11', desc: 'Bob: 5 do potęgi 7, reszta z 47', tag: 'jawne', tone: 'net' }, { name: 'sekret u Alicji', desc: '11 do potęgi 13, reszta z 47', tag: '19', tone: 'ok' }, { name: 'sekret u Boba', desc: '43 do potęgi 7, reszta z 47', tag: '19', tone: 'ok' }],
      note: 'a = 13 i b = 7 zostają tajne.' }] },
  ],
};
