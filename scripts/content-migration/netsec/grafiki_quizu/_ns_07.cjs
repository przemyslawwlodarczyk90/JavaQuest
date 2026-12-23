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
  '02': [
    { plik: 'przebieg', pytania: [52, 53, 54, 61, 69, 84], svg: ['przeplyw', {
      title: 'Jeden obieg i można pytać',
      alt: 'Klient od razu wysyła połowę klucza.',
      steps: [{ code: 'ClientHello', lines: ['połowa klucza,', 'SNI, ALPN: jawne'], tone: 'net' }, { code: 'ServerHello', lines: ['połowa klucza:', 'jawne'], tone: 'net' }, { code: 'serwer', lines: ['ALPN, certyfikat,', 'podpis, Finished'], tone: 'ok' }, { code: 'klient', lines: ['Finished', 'i żądanie'], tone: 'ok' }],
      note: 'Zielone kroki są już zaszyfrowane.' }] },
    { plik: 'widac', pytania: [1, 2, 3, 66, 73, 97, 98], svg: ['warstwy', {
      title: 'Co widać z boku?',
      alt: 'Od ServerHello wszystko w TLS 1.3 jest zaszyfrowane.',
      rows: [{ name: 'SNI, lista ALPN', desc: 'w ClientHello', tag: '1.2 i 1.3: jawne', tone: 'host' }, { name: 'certyfikat', desc: 'w 1.3 idzie po ustaleniu kluczy', tag: 'tylko w 1.2', tone: 'no' }, { name: 'wybrany ALPN', desc: 'w 1.3 w EncryptedExtensions', tag: 'tylko w 1.2', tone: 'no' }, { name: 'treść', desc: 'zawsze zaszyfrowana', tag: 'nigdy', tone: 'ok' }],
      note: 'Rozmiary, czasy i adresy widać w obu wersjach.' }] },
    { plik: 'wersja', pytania: [4, 5, 6, 63, 71], svg: ['warstwy', {
      title: 'Gdzie jest prawdziwa wersja?',
      alt: 'Nagłówek celowo udaje TLS 1.2.',
      rows: [{ name: 'nagłówek rekordu', desc: '0x0303, czyli 1.2', tag: 'atrapa', tone: 'no' }, { name: 'ClientHello', desc: 'supported_versions: 1.3, 1.2', tag: 'możliwości', tone: 'host' }, { name: 'ServerHello', desc: 'supported_versions: 0304', tag: 'to wybrano', tone: 'ok' }],
      note: 'Reguła ma czytać ServerHello.' }] },
    { plik: 'hrr', pytania: [7, 8, 9, 65, 93, 94], svg: ['przeplyw', {
      title: 'Skąd drugie ClientHello?',
      alt: 'Klient przygotował klucz do innej grupy, niż chciał serwer.',
      steps: [{ code: 'ClientHello', lines: ['połowa klucza', 'dla x25519'], tone: 'net' }, { code: 'serwer', lines: ['chcę', 'secp384r1'], tone: 'host' }, { code: 'ClientHello 2', lines: ['połowa klucza', 'dla secp384r1'], tone: 'net' }, { code: 'dalej', lines: ['zwykły przebieg', '+1 obieg'], tone: 'ok' }],
      note: 'Przy RTT 40 ms tracisz 40 ms.' }] },
    { plik: 'nazwa', pytania: [10, 11, 12, 95, 96], svg: ['warstwy', {
      title: 'Certyfikat prawdziwy, ale nie dla niej',
      alt: 'Klient porównuje nazwę z adresu z listą SAN.',
      rows: [{ name: 'api.atlas.test', desc: 'jest na liście SAN', tag: 'zgoda', tone: 'ok' }, { name: 'admin.atlas.test', desc: 'nie ma na liście SAN', tag: 'odmowa', tone: 'no' }],
      note: 'Java: No subject alternative DNS name matching…' }] },
    { plik: 'mitm', pytania: [13, 14, 15, 67], svg: ['przeplyw', {
      title: 'Szyfrowanie bez sprawdzania',
      alt: 'Klient ufa każdemu, więc rozmawia z oszustem.',
      steps: [{ code: 'klient', lines: ['trust all:', 'bierze każdy'], tone: 'host' }, { code: 'oszust', lines: ['własny', 'certyfikat'], tone: 'no' }, { code: 'oszust', lines: ['czyta', 'i podaje dalej'], tone: 'no' }, { code: 'serwer', lines: ['nic', 'nie zauważa'], tone: 'net' }],
      note: 'Własny CA dodaj do osobnego truststore.' }] },
    { plik: 'sni', pytania: [16, 17, 18, 55, 56, 57], svg: ['warstwy', {
      title: 'Skąd serwer wie, który certyfikat?',
      alt: 'Wybiera go po nazwie z SNI, zanim powstaną klucze.',
      rows: [{ name: 'https://api.atlas.test', desc: 'SNI: api.atlas.test', tag: 'właściwy', tone: 'ok' }, { name: 'https://198.51.100.20', desc: 'brak SNI', tag: 'domyślny', tone: 'no' }, { name: 'ECH', desc: 'nazwa zaszyfrowana', tag: 'trzeba wsparcia', tone: 'net' }],
      note: 'Zwykłe SNI widzi też dostawca Internetu.' }] },
    { plik: 'wspolne', pytania: [19, 20, 21, 22, 23, 24], svg: ['warstwy', {
      title: 'Szukamy części wspólnej',
      alt: 'Serwer wybiera tylko z tego, co znają obie strony.',
      rows: [{ name: 'szyfry się powtarzają', desc: 'AES-GCM jest na obu listach', tag: 'działa', tone: 'ok' }, { name: 'brak wspólnego', desc: 'alert handshake_failure', tag: 'odmowa', tone: 'no' }, { name: 'ALPN bez h2', desc: 'serwer zna tylko http/1.1', tag: 'wolniej', tone: 'host' }],
      note: 'Brak h2 nie daje błędu, więc łatwo go przeoczyć.' }] },
    { plik: 'koszt', pytania: [25, 26, 27, 62, 99, 100], svg: ['warstwy', {
      title: 'Kiedy wyjdzie żądanie? RTT 40 ms',
      alt: 'Najpierw TCP, potem TLS.',
      rows: [{ name: 'gotowe połączenie', desc: 'bez powitania', tag: '0 ms', tone: 'ok' }, { name: 'TLS 1.3 z 0-RTT', desc: '40 + 0', tag: '40 ms', tone: 'ok' }, { name: 'TLS 1.3', desc: '40 + 40', tag: '80 ms', tone: 'net' }, { name: 'TLS 1.2', desc: '40 + 80', tag: '120 ms', tone: 'no' }],
      note: 'Dlatego używaj jednego HttpClient i jego puli.' }] },
    { plik: 'klucze', pytania: [28, 29, 30, 59, 72, 91, 92], svg: ['warstwy', {
      title: 'Który sekret co otwiera?',
      alt: 'Nazwa mówi, kto wysłał i na jakim etapie.',
      rows: [{ name: 'SERVER_HANDSHAKE', desc: 'certyfikat, podpis, Finished', tag: 'powitanie', tone: 'net' }, { name: 'CLIENT_HANDSHAKE', desc: 'Finished klienta', tag: 'powitanie', tone: 'net' }, { name: 'SERVER_TRAFFIC_0', desc: 'bilety, odpowiedź HTTP', tag: 'dane', tone: 'host' }, { name: 'CLIENT_TRAFFIC_0', desc: 'żądanie HTTP', tag: 'dane', tone: 'host' }],
      note: 'Plik kluczy i nagranie razem dają całą treść.' }] },
    { plik: 'zgodnosc', pytania: [31, 32, 33, 70], svg: ['przeplyw', {
      title: 'Atrapa dla starych zapór',
      alt: 'change_cipher_spec w TLS 1.3 niczego nie przełącza.',
      steps: [{ code: 'TLS 1.2', lines: ['CCS przełącza', 'na szyfrowanie'], tone: 'net' }, { code: 'TLS 1.3', lines: ['CCS nic', 'nie zmienia'], tone: 'host' }, { code: 'stara zapora', lines: ['widzi znany', 'przebieg'], tone: 'ok' }, { code: 'bez CCS', lines: ['zapora może', 'zerwać'], tone: 'no' }],
      note: 'Docelowo zaktualizuj zaporę, a nie obniżaj TLS.' }] },
    { plik: 'finished', pytania: [37, 38, 39, 68], svg: ['przeplyw', {
      title: 'Kto zmienił rozmowę?',
      alt: 'Finished to skrót wszystkiego, co powiedziano.',
      steps: [{ code: 'klient', lines: ['skrót swojej', 'wersji'], tone: 'net' }, { code: 'pośrednik', lines: ['zmienił', 'ClientHello'], tone: 'no' }, { code: 'serwer', lines: ['skrót innej', 'wersji'], tone: 'host' }, { code: 'Finished', lines: ['nie pasuje:', 'koniec'], tone: 'ok' }],
      note: 'Porównaj nagrania z obu stron pośrednika.' }] },
    { plik: 'jdk', pytania: [40, 41, 42, 74], svg: ['warstwy', {
      title: 'Od kiedy Java zna TLS 1.3?',
      alt: 'W ósemce klient dostał go później niż serwer.',
      rows: [{ name: '8u202', desc: 'nie ma go w ogóle', tag: 'brak', tone: 'no' }, { name: '8u261', desc: 'jest, ale klient go nie włącza', tag: 'trzeba ustawić', tone: 'host' }, { name: '8u341', desc: 'klient włącza go sam', tag: 'domyślnie', tone: 'ok' }, { name: '11 i nowsze', desc: 'od pierwszego wydania', tag: 'domyślnie', tone: 'ok' }],
      note: 'W OpenJDK domyślny klient ósemki jest od 8u352.' }] },
    { plik: 'udzial', pytania: [46, 47, 48, 64, 78, 81], svg: ['warstwy', {
      title: 'Ile miejsca zajmie połowa klucza?',
      alt: 'Duże udziały mogą nie zmieścić się w jednym pakiecie.',
      rows: [{ name: 'x25519', desc: 'jak w labie', tag: '32 B', tone: 'ok' }, { name: 'ffdhe3072', desc: 'stara grupa DH', tag: '384 B', tone: 'host' }, { name: 'X25519MLKEM768', desc: 'hybryda postkwantowa', tag: '1216 B', tone: 'no' }],
      note: 'supported_groups to tylko lista nazw, bez kluczy.' }] },
    { plik: 'podpis', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Skąd wolny serwer?',
      alt: 'Serwer podpisuje przy każdym nowym powitaniu.',
      rows: [{ name: 'RSA 4096', desc: 'serwer: powoli, klient: szybko', tag: 'obciąża serwer', tone: 'no' }, { name: 'ECDSA P-256', desc: 'serwer: szybko', tag: 'odciąża', tone: 'ok' }],
      note: 'Zmierz: openssl speed rsa4096 ecdsap256' }] },
    { plik: 'rekordy', pytania: [58, 60, 79, 85, 86], svg: ['warstwy', {
      title: 'Co jest w zaszyfrowanych rekordach?',
      alt: 'Rekordy serwera z labu po kolei.',
      rows: [{ name: 'EncryptedExtensions', desc: 'wybrany ALPN', tag: '32 B', tone: 'net' }, { name: 'Certificate', desc: 'największy', tag: '452 B', tone: 'host' }, { name: 'CertificateVerify', desc: 'podpis', tag: '95 B', tone: 'net' }, { name: 'Finished', desc: 'skrót rozmowy', tag: '69 B', tone: 'net' }, { name: '2 × NewSessionTicket', desc: 'bilety na przyszłość', tag: 'po 250 B', tone: 'ok' }, { name: 'odpowiedź HTTP', desc: 'dane', tag: '57 B', tone: 'ok' }, { name: 'close_notify', desc: 'koniec', tag: '19 B', tone: 'brak' }],
      note: 'Bez pliku kluczy każdy wygląda jak application_data.' }] },
    { plik: 'fin384', pytania: [80, 87], svg: ['skala', {
      title: 'Finished z SHA-384',
      alt: 'Skrót i trzy małe dodatki.',
      parts: [{ label: 'nagłówek', sub: '4 B', tone: 'net' }, { label: 'HMAC-SHA-384', sub: '48 B', tone: 'ok' }, { label: 'typ', sub: '1 B', tone: 'host' }, { label: 'tag', sub: '16 B', tone: 'net' }],
      marks: [],
      note: '4 + 48 + 1 + 16 = 69 B' }] },
    { plik: 'fin256', pytania: [88], svg: ['skala', {
      title: 'Finished z SHA-256',
      alt: 'Zmienia się tylko długość skrótu.',
      parts: [{ label: 'nagłówek', sub: '4 B', tone: 'net' }, { label: 'HMAC-SHA-256', sub: '32 B', tone: 'ok' }, { label: 'typ', sub: '1 B', tone: 'host' }, { label: 'tag', sub: '16 B', tone: 'net' }],
      marks: [],
      note: '4 + 32 + 1 + 16 = 53 B' }] },
    { plik: 'zadanie', pytania: [89, 90], svg: ['skala', {
      title: 'Żądanie w rekordzie TLS 1.3',
      alt: 'Treść się nie wydłuża, dochodzi 17 bajtów.',
      parts: [{ label: 'GET /health …', sub: '46 B', tone: 'ok' }, { label: 'typ', sub: '1 B', tone: 'host' }, { label: 'tag', sub: '16 B', tone: 'net' }],
      marks: [],
      note: '46 + 1 + 16 = 63 B' }] },
  ],
  '03': [
    { plik: 'wylacz', pytania: [1, 2, 3, 43, 44, 45, 93, 94], svg: ['przeplyw', {
      title: 'Jak bezpiecznie wyłączyć TLS 1.0?',
      alt: 'Najpierw dane, potem zmiana, na końcu dowód.',
      steps: [{ code: 'log', lines: ['dodaj wersję', 'TLS'], tone: 'net' }, { code: 'wynik', lines: ['0,1% TLSv1:', 'jeden partner'], tone: 'host' }, { code: 'zmiana', lines: ['po umówionym', 'terminie'], tone: 'no' }, { code: 'dowód', lines: ['skan: odmowa,', 'log: zero'], tone: 'ok' }],
      note: 'Sama zmiana w pliku niczego nie dowodzi.' }] },
    { plik: 'nazwa1', pytania: [68, 81, 82], svg: ['skala', {
      title: 'TLS_RSA_WITH_AES_128_CBC_SHA',
      alt: 'Każdy człon mówi coś innego.',
      parts: [{ label: 'RSA', sub: 'ustala klucz: źle', tone: 'no' }, { label: 'AES_128', sub: 'szyfr i klucz', tone: 'net' }, { label: 'CBC', sub: 'tryb: źle', tone: 'no' }, { label: 'SHA', sub: 'HMAC-SHA1: źle', tone: 'no' }],
      marks: [],
      note: 'Brak forward secrecy i brak AEAD: usuń.' }] },
    { plik: 'nazwa2', pytania: [4, 5, 6, 69, 83, 84, 90], svg: ['skala', {
      title: 'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256',
      alt: 'RSA na drugim miejscu tylko podpisuje.',
      parts: [{ label: 'ECDHE', sub: 'ustala klucz: dobrze', tone: 'ok' }, { label: 'RSA', sub: 'podpis', tone: 'net' }, { label: 'AES_128_GCM', sub: 'AEAD: dobrze', tone: 'ok' }, { label: 'SHA256', sub: 'tworzenie kluczy', tone: 'net' }],
      marks: [],
      note: 'Forward secrecy i AEAD: zostaw.' }] },
    { plik: 'nazwa3', pytania: [12, 85, 86], svg: ['skala', {
      title: 'TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA384',
      alt: 'Klucz ustalany dobrze, ale tryb jest zły.',
      parts: [{ label: 'ECDHE', sub: 'ustala klucz: dobrze', tone: 'ok' }, { label: 'RSA', sub: 'podpis', tone: 'net' }, { label: 'AES_256_CBC', sub: 'tryb: źle', tone: 'no' }, { label: 'SHA384', sub: 'HMAC', tone: 'net' }],
      marks: [],
      note: 'Forward secrecy jest, AEAD nie ma: usuń.' }] },
    { plik: 'nazwa4', pytania: [87, 88], svg: ['skala', {
      title: 'TLS_DHE_RSA_WITH_AES_128_GCM_SHA256',
      alt: 'Szyfr dobry, wymiana wolniejsza.',
      parts: [{ label: 'DHE', sub: 'dobrze, ale wolno', tone: 'host' }, { label: 'RSA', sub: 'podpis', tone: 'net' }, { label: 'AES_128_GCM', sub: 'AEAD: dobrze', tone: 'ok' }, { label: 'SHA256', sub: 'tworzenie kluczy', tone: 'net' }],
      marks: [],
      note: 'Zwykle wybiera się ECDHE.' }] },
    { plik: 'partner', pytania: [7, 8, 9, 72, 73, 97], svg: ['przeplyw', {
      title: 'Partner zna tylko TLS 1.0',
      alt: 'Stare TLS zamknij w jednym małym miejscu.',
      steps: [{ code: 'aplikacja', lines: ['TLS 1.3', 'jak zawsze'], tone: 'ok' }, { code: 'proxy', lines: ['osobna sieć,', 'data końca'], tone: 'host' }, { code: 'partner', lines: ['TLS 1.0', 'tylko tutaj'], tone: 'no' }, { code: 'cała JVM', lines: ['odblokowana:', 'wszyscy słabsi'], tone: 'no' }],
      note: 'Najlepsza naprawa to aktualizacja u partnera.' }] },
    { plik: 'ataki', pytania: [13, 34, 35, 36, 63, 64, 65, 66, 67], svg: ['warstwy', {
      title: 'Który atak na co patrzy?',
      alt: 'Nazwa łatwiejsza do zapamiętania, gdy znasz wskazówkę.',
      rows: [{ name: 'POODLE', desc: 'odpowiedzi na złe dopełnienie', tag: 'SSLv3, CBC', tone: 'no' }, { name: 'BEAST', desc: 'znany z góry wektor startowy', tag: 'TLS 1.0', tone: 'no' }, { name: 'CRIME', desc: 'długość po kompresji', tag: 'kompresja', tone: 'no' }, { name: 'Lucky13', desc: 'czas sprawdzania', tag: 'CBC + HMAC', tone: 'no' }, { name: 'Logjam', desc: 'za małe liczby', tag: 'DH 1024', tone: 'no' }, { name: 'Sweet32', desc: 'powtórki małych bloków', tag: '3DES', tone: 'no' }],
      note: 'TLS 1.3 usunął wszystkie te słabe miejsca.' }] },
    { plik: 'obnizanie', pytania: [16, 17, 18, 70], svg: ['przeplyw', {
      title: 'Jak zmusić klienta do słabszej wersji?',
      alt: 'Wystarczy zepsuć pierwszą próbę.',
      steps: [{ code: 'klient', lines: ['próba 1:', 'TLS 1.3'], tone: 'net' }, { code: 'napastnik', lines: ['zrywa', 'połączenie'], tone: 'no' }, { code: 'klient', lines: ['próba 2:', 'TLS 1.0'], tone: 'host' }, { code: 'SCSV', lines: ['serwer widzi', 'i odmawia'], tone: 'ok' }],
      note: 'Najlepiej, gdy klient w ogóle nie schodzi niżej.' }] },
    { plik: 'wartownik', pytania: [19, 20, 21, 71, 80, 91, 92], svg: ['skala', {
      title: 'Ostrzeżenie w ServerHello.random',
      alt: 'Ostatnie 8 z 32 bajtów to napis.',
      parts: [{ label: '24 B', sub: 'losowe', tone: 'net' }, { label: '44 4f 57 4e 47 52 44', sub: 'D O W N G R D', tone: 'no' }, { label: '01', sub: 'wybrano TLS 1.2', tone: 'host' }],
      marks: [],
      note: 'Random jest podpisany, więc nikt go po drodze nie zmieni.' }] },
    { plik: 'kto', pytania: [22, 23, 24, 74, 78, 99, 100], svg: ['warstwy', {
      title: 'Kto się połączy?',
      alt: 'Ta sama ocena A, a inny zasięg.',
      rows: [{ name: 'strict: 1.3', desc: 'nowe klienty', tag: 'bez starszych', tone: 'host' }, { name: 'modern: 1.2 i 1.3', desc: 'nowe i starsze', tag: 'zwykle najlepsze', tone: 'ok' }, { name: 'legacy: 1.0–1.2', desc: 'także napastnik', tag: 'ocena F', tone: 'no' }],
      note: 'Intermediate z Mozilli odpowiada serwerowi modern.' }] },
    { plik: 'kolejnosc', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Dlaczego wygrywa CBC?',
      alt: 'Serwer bierze pierwszy zestaw ze swojej listy, który zna klient.',
      rows: [{ name: '1. ECDHE + CBC', desc: 'klient go zna', tag: 'wybrany', tone: 'no' }, { name: '2. ECDHE + GCM', desc: 'klient go zna', tag: 'nieużyty', tone: 'brak' }, { name: 'po usunięciu CBC', desc: 'zostaje GCM', tag: 'wybrany', tone: 'ok' }],
      note: 'ssl_prefer_server_ciphers on: rządzi lista serwera.' }] },
    { plik: 'nazwy', pytania: [14, 52, 53, 54], svg: ['warstwy', {
      title: 'Jeden zestaw, dwie nazwy',
      alt: 'Raport używa nazw IANA, a nginx nazw OpenSSL.',
      rows: [{ name: 'AES128-SHA', desc: 'TLS_RSA_WITH_AES_128_CBC_SHA', tag: 'usuń', tone: 'no' }, { name: 'DES-CBC3-SHA', desc: 'TLS_RSA_WITH_3DES_EDE_CBC_SHA', tag: 'usuń', tone: 'no' }, { name: 'ECDHE-RSA-AES128-…', desc: 'TLS_ECDHE_RSA_WITH_AES_128_…', tag: 'zostaw', tone: 'ok' }],
      note: 'openssl ciphers -stdname pokaże obie.' }] },
    { plik: 'robot', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Jak zgadnąć sekret pytaniami?',
      alt: 'Różne odpowiedzi serwera zdradzają treść.',
      steps: [{ code: 'napastnik', lines: ['nagrany', 'sekret RSA'], tone: 'no' }, { code: 'pytanie', lines: ['zmieniona', 'kopia'], tone: 'net' }, { code: 'serwer', lines: ['„źle” albo', '„inaczej źle”'], tone: 'host' }, { code: 'po wielu próbach', lines: ['sekret', 'znany'], tone: 'no' }],
      note: 'Bez wymiany RSA nie ma o co pytać.' }] },
    { plik: 'legacy', pytania: [76, 77, 89], svg: ['warstwy', {
      title: 'Skąd ocena F?',
      alt: 'Pięć rodzajów wad naraz.',
      rows: [{ name: 'wersje', desc: '1.0 i 1.1 włączone', tag: 'wada 1', tone: 'no' }, { name: 'wymiana RSA', desc: 'brak forward secrecy', tag: 'wada 2', tone: 'no' }, { name: 'CBC z HMAC', desc: 'brak AEAD', tag: 'wada 3', tone: 'no' }, { name: 'SHA-1', desc: 'słaby skrót', tag: 'wada 4', tone: 'no' }, { name: 'TLS 1.3', desc: 'nie ma', tag: 'wada 5', tone: 'no' }],
      note: 'Jeden dobry zestaw nie pomoże: liczy się najsłabszy.' }] },
    { plik: 'jawny', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co zapora wie o nazwie?',
      alt: 'W TLS 1.2 nazwa jest widoczna w dwóch miejscach.',
      rows: [{ name: 'TLS 1.2', desc: 'SNI i certyfikat', tag: '2 źródła', tone: 'no' }, { name: 'TLS 1.3', desc: 'samo SNI', tag: '1 źródło', tone: 'host' }, { name: 'TLS 1.3 z ECH', desc: 'nic, zostaje adres IP', tag: '0 źródeł', tone: 'ok' }],
      note: 'Treść jest ukryta w każdej wersji.' }] },
    { plik: 'czas', pytania: [61, 95, 96], svg: ['warstwy', {
      title: 'Kiedy wyjdzie żądanie? RTT 60 ms',
      alt: 'TCP zajmuje jeden obieg, TLS jeden albo dwa.',
      rows: [{ name: 'TLS 1.2', desc: '60 + 60 + 60', tag: '180 ms', tone: 'no' }, { name: 'TLS 1.3', desc: '60 + 60', tag: '120 ms', tone: 'ok' }, { name: 'różnica', desc: 'jeden obieg', tag: '60 ms', tone: 'net' }],
      note: 'Na gotowym połączeniu różnicy nie ma.' }] },
    { plik: 'wyjatek', pytania: [58, 59, 60, 98], svg: ['przeplyw', {
      title: 'Wyjątek, który się nie kończy',
      alt: 'Data zmusza do powrotu do tematu.',
      steps: [{ code: 'zgoda', lines: ['„na chwilę”', 'bez daty'], tone: 'no' }, { code: '3 lata', lines: ['nikt', 'nie pyta'], tone: 'no' }, { code: 'dobry wpis', lines: ['właściciel', 'i termin'], tone: 'ok' }, { code: 'termin', lines: ['partner gotowy', 'albo rozmowa'], tone: 'ok' }],
      note: 'Do tego izolacja, żeby wyjątek szkodził najmniej.' }] },
  ],
  '04': [
    { plik: 'ogniwo', pytania: [1, 2, 3, 65, 78, 81, 82, 99, 100], svg: ['warstwy', {
      title: 'Gdzie urywa się droga?',
      alt: 'Serwer wysłał tylko certyfikat strony.',
      rows: [{ name: 'api.atlas.test', desc: 'przysłał serwer', tag: 'jest', tone: 'ok' }, { name: 'Atlas Issuing CA 1', desc: 'miał przysłać serwer', tag: 'brakuje', tone: 'no' }, { name: 'Atlas Root CA', desc: 'w truststore klienta', tag: 'jest', tone: 'ok' }],
      note: 'Chrome sam dociągnie środek, Java nie.' }] },
    { plik: 'san', pytania: [4, 5, 6, 61, 85, 86], svg: ['warstwy', {
      title: 'Kto sprawdza CN? Adres api.atlas.test',
      alt: 'Wynik zależy od tego, co jest w SAN.',
      rows: [{ name: 'CN=api, brak SAN', desc: 'przeglądarka', tag: 'odmowa', tone: 'no' }, { name: 'CN=api, brak SAN', desc: 'Java 25: sięga po CN', tag: 'łączy się', tone: 'host' }, { name: 'CN=api, SAN=old', desc: 'Java 25: patrzy tylko na SAN', tag: 'odmowa', tone: 'no' }, { name: 'SAN=api', desc: 'wszyscy', tag: 'łączy się', tone: 'ok' }],
      note: 'Zawsze wpisuj nazwę do SAN.' }] },
    { plik: 'data', pytania: [7, 8, 9, 83, 84], svg: ['przeplyw', {
      title: 'Co chroni przed wygaśnięciem?',
      alt: 'Automat pracuje, alert pilnuje automatu.',
      steps: [{ code: 'automat', lines: ['odnawia', 'wcześniej'], tone: 'ok' }, { code: 'usługa', lines: ['wczytuje', 'nowy plik'], tone: 'net' }, { code: 'alert', lines: ['30 dni przed,', 'gdy się nie uda'], tone: 'host' }, { code: 'notAfter', lines: ['bez tego:', 'awaria'], tone: 'no' }],
      note: 'Sprawdzaj certyfikat z serwera, a nie z dysku.' }] },
    { plik: 'cel', pytania: [10, 11, 12, 64, 87, 88], svg: ['warstwy', {
      title: 'Do czego wolno użyć certyfikatu?',
      alt: 'Decyduje pole extendedKeyUsage.',
      rows: [{ name: 'serverAuth', desc: 'serwer TLS', tag: 'tego szukaj', tone: 'ok' }, { name: 'clientAuth', desc: 'klient w mTLS', tag: 'kod 26', tone: 'no' }, { name: 'codeSigning', desc: 'podpis programu', tag: 'nie dla TLS', tone: 'brak' }, { name: 'emailProtection', desc: 'poczta', tag: 'nie dla TLS', tone: 'brak' }],
      note: 'Prawdziwy dokument, ale do innego celu.' }] },
    { plik: 'falszca', pytania: [13, 14, 15, 62, 75, 76, 89, 90], svg: ['warstwy', {
      title: 'Kto podpisał? Liczymy od dołu',
      alt: 'Podpis się zgadza, ale podpisujący nie miał prawa.',
      rows: [{ name: 'głębokość 0: liść', desc: 'api.atlas.test, pola w porządku', tag: 'dobrze', tone: 'ok' }, { name: 'głębokość 1: wystawca', desc: 'CA:FALSE, zwykły certyfikat', tag: 'kod 79', tone: 'no' }, { name: 'głębokość 2: CA', desc: 'Atlas Issuing CA 1', tag: 'dobrze', tone: 'ok' }],
      note: 'Obejrzyj certyfikat z podanej głębokości.' }] },
    { plik: 'gwiazdka', pytania: [16, 17, 18, 68, 97], svg: ['warstwy', {
      title: 'Do czego pasuje *.atlas.test?',
      alt: 'Gwiazdka zastępuje dokładnie jeden człon.',
      rows: [{ name: 'api.atlas.test', desc: 'api = jeden człon', tag: 'pasuje', tone: 'ok' }, { name: 'a.b.atlas.test', desc: 'a.b = dwa człony', tag: 'nie pasuje', tone: 'no' }, { name: 'atlas.test', desc: 'zero członów', tag: 'nie pasuje', tone: 'no' }],
      note: 'Brakujące nazwy dopisz do SAN.' }] },
    { plik: 'ip', pytania: [19, 20, 21, 69], svg: ['warstwy', {
      title: 'Adres https://10.1.30.5',
      alt: 'Klient szuka dokładnie tego, co wpisano.',
      rows: [{ name: 'DNS:api.atlas.test', desc: 'to nazwa, a nie numer', tag: 'odmowa', tone: 'no' }, { name: 'CN=10.1.30.5', desc: 'nie to pole', tag: 'odmowa', tone: 'no' }, { name: 'IP:10.1.30.5', desc: 'właściwy typ wpisu', tag: 'działa', tone: 'ok' }],
      note: 'Wygodniej łączyć się po nazwie.' }] },
    { plik: 'rotacja', pytania: [22, 23, 24, 80], svg: ['przeplyw', {
      title: 'Co się stanie po wymianie certyfikatu?',
      alt: 'Zależy, komu ufa klient.',
      steps: [{ code: 'ufa liściowi', lines: ['stary liść', 'na liście'], tone: 'host' }, { code: 'nowy liść', lines: ['klient go', 'nie zna: błąd'], tone: 'no' }, { code: 'ufa CA', lines: ['root', 'na liście'], tone: 'net' }, { code: 'nowy liść', lines: ['to samo CA:', 'działa'], tone: 'ok' }],
      note: 'W truststore trzymaj CA, a nie liść.' }] },
    { plik: 'cacerts', pytania: [25, 26, 27, 66], svg: ['warstwy', {
      title: 'Gdzie dodać własne CA?',
      alt: 'Aktualizacja JDK przynosi nowy plik cacerts.',
      rows: [{ name: 'cacerts w JDK 21', desc: 'z Twoim CA', tag: 'działa', tone: 'host' }, { name: 'cacerts w JDK 25', desc: 'nowy plik, bez Twojego CA', tag: 'błąd PKIX', tone: 'no' }, { name: 'atlas-trust.p12', desc: 'osobny plik aplikacji', tag: 'działa dalej', tone: 'ok' }],
      note: 'Własny truststore zastępuje domyślny.' }] },
    { plik: 'kolejnosc', pytania: [28, 29, 30, 95, 96], svg: ['warstwy', {
      title: 'Co wkleić do fullchain.pem?',
      alt: 'Klient zaczyna od pierwszego.',
      rows: [{ name: '1. leaf.pem', desc: 'certyfikat strony', tag: 'serwer', tone: 'ok' }, { name: '2. inter.pem', desc: 'kto go podpisał', tag: 'serwer', tone: 'ok' }, { name: 'root.pem', desc: 'punkt zaufania', tag: 'klient', tone: 'net' }, { name: 'root.key', desc: 'klucz tajny', tag: 'sejf', tone: 'no' }],
      note: 'Odwrotna kolejność psuje połączenie.' }] },
    { plik: 'pathlen', pytania: [31, 32, 33, 63], svg: ['warstwy', {
      title: 'Ile CA może stać niżej?',
      alt: 'pathlen:0 oznacza zero.',
      rows: [{ name: 'Atlas Root CA', desc: 'bez limitu', tag: 'może CA', tone: 'ok' }, { name: 'Atlas Issuing CA 1', desc: 'pathlen:0', tag: 'tylko liście', tone: 'host' }, { name: 'nowe pod-CA', desc: 'o jeden poziom za dużo', tag: 'odrzucone', tone: 'no' }],
      note: 'Nowe CA powinien podpisać root.' }] },
    { plik: 'zegar', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Certyfikat z przyszłości',
      alt: 'Zegar klienta spóźnia się o 5 minut.',
      steps: [{ code: 'notBefore', lines: ['ważny od', '12:00'], tone: 'net' }, { code: 'serwer', lines: ['jest 12:01,', 'wysyła'], tone: 'ok' }, { code: 'klient', lines: ['u niego 11:56:', 'odmowa'], tone: 'no' }, { code: '5 minut później', lines: ['działa', 'samo'], tone: 'host' }],
      note: 'Datę sprawdza zegar klienta.' }] },
    { plik: 'sha1', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Jeden słaby podpis wystarczy',
      alt: 'Sprawdź podpis każdego ogniwa.',
      rows: [{ name: 'liść', desc: 'SHA-256', tag: 'dobrze', tone: 'ok' }, { name: 'pośredni', desc: 'SHA-1', tag: 'odrzucony', tone: 'no' }, { name: 'root z listy JDK', desc: 'podpisu nie trzeba sprawdzać', tag: 'zaufany', tone: 'net' }],
      note: 'Przy prywatnym CA Java sama nie odrzuci SHA-1.' }] },
    { plik: 'role', pytania: [40, 41, 42, 72, 79], svg: ['warstwy', {
      title: 'Kto co ma?',
      alt: 'Zaufania nie da się przysłać.',
      rows: [{ name: 'root', desc: 'u klienta, klucz w sejfie', tag: '10 lat', tone: 'net' }, { name: 'pośredni', desc: 'przysyła serwer', tag: '5 lat', tone: 'ok' }, { name: 'liść', desc: 'przysyła serwer', tag: '13 miesięcy', tone: 'ok' }, { name: 'root z serwera', desc: 'klient i tak patrzy na swoją listę', tag: 'bez znaczenia', tone: 'brak' }],
      note: 'Lata pochodzą z laboratorium.' }] },
    { plik: 'srodowiska', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Ten sam program, inne CA',
      alt: 'Lista zaufanych musi pasować do miejsca.',
      rows: [{ name: 'test', desc: 'certyfikat: CA testowe, ufa: testowe', tag: 'działa', tone: 'ok' }, { name: 'produkcja', desc: 'certyfikat: CA firmowe, ufa: testowe', tag: 'błąd PKIX', tone: 'no' }, { name: 'po poprawie', desc: 'certyfikat: CA firmowe, ufa: firmowe', tag: 'działa', tone: 'ok' }],
      note: 'Truststore podawaj w konfiguracji.' }] },
    { plik: 'przypiety', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'CA zmienia pośredni',
      alt: 'Droga nadal jest dobra, ale nie dla każdego.',
      rows: [{ name: 'ufa root', desc: 'nowy pośredni ma podpis roota', tag: 'działa', tone: 'ok' }, { name: 'przypięty stary', desc: 'zna tylko stary odcisk', tag: 'odmowa', tone: 'no' }],
      note: 'Wymieniony odcisk zawiedzie przy następnej zmianie.' }] },
    { plik: 'aki', pytania: [49, 50, 51, 71], svg: ['przeplyw', {
      title: 'Dwa CA o tej samej nazwie',
      alt: 'Rozróżnia je numer klucza.',
      steps: [{ code: 'liść', lines: ['AKI:', '7B 21'], tone: 'net' }, { code: 'Atlas CA', lines: ['SKI:', '7B 21'], tone: 'ok' }, { code: 'Atlas CA', lines: ['SKI:', 'C4 09'], tone: 'no' }, { code: 'wybór', lines: ['zgadza się', 'pierwszy'], tone: 'ok' }],
      note: 'Numery są przykładowe.' }] },
    { plik: 'klucz', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co potrafi klucz, a na co ma zgodę?',
      alt: 'W powitaniu serwer musi podpisać.',
      rows: [{ name: 'digitalSignature', desc: 'wolno podpisywać', tag: 'działa', tone: 'ok' }, { name: 'keyEncipherment', desc: 'wolno szyfrować klucz, nie podpisywać', tag: 'odmowa', tone: 'no' }, { name: 'keyCertSign', desc: 'wolno podpisywać certyfikaty', tag: 'tylko dla CA', tone: 'net' }],
      note: 'keyUsage i EKU to dwa różne pola.' }] },
    { plik: 'gniazdo', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kto sprawdza nazwę sam?',
      alt: 'Serwer pokazuje certyfikat dla old.atlas.test.',
      rows: [{ name: 'HttpClient', desc: 'sprawdza nazwę', tag: 'odmowa', tone: 'ok' }, { name: 'SSLSocket', desc: 'sprawdza tylko łańcuch', tag: 'łączy się', tone: 'no' }, { name: 'SSLSocket + "HTTPS"', desc: 'sprawdza też nazwę', tag: 'odmowa', tone: 'ok' }],
      note: 'Odmowa jest tu dobrym wynikiem.' }] },
    { plik: 'limit', pytania: [58, 59, 60, 70, 91, 92, 93, 94], svg: ['warstwy', {
      title: 'Jak długo może żyć publiczny certyfikat?',
      alt: 'Limity CA/Browser Forum.',
      rows: [{ name: 'do 14.03.2026', desc: 'laboratoryjne 395 dni by się zmieściło', tag: '398 dni', tone: 'no' }, { name: 'od 15.03.2026', desc: 'obecny limit', tag: '200 dni', tone: 'host' }, { name: 'od 15.03.2027', desc: 'następny krok', tag: '100 dni', tone: 'host' }, { name: 'od 15.03.2029', desc: 'co 32 dni: 12 odnowień w roku', tag: '47 dni', tone: 'ok' }],
      note: 'Prywatnego CA te limity nie dotyczą.' }] },
    { plik: 'kody', pytania: [67, 73, 74], svg: ['warstwy', {
      title: 'Kod openssl i słowa z Javy',
      alt: 'Po słowie poznasz, co sprawdzić.',
      rows: [{ name: '20', desc: 'path building failed', tag: 'brak ogniwa', tone: 'no' }, { name: '10', desc: 'NotAfter', tag: 'data', tone: 'no' }, { name: '62', desc: 'No subject alternative…', tag: 'nazwa', tone: 'no' }, { name: '26', desc: 'Extended key usage', tag: 'cel', tone: 'no' }, { name: '79', desc: 'not a CA certificate', tag: 'wystawca', tone: 'no' }],
      note: 'Kod 62 wymaga opcji -verify_hostname.' }] },
  ],
  '05': [
    { plik: 'wyciek', pytania: [1, 2, 3, 4, 5, 6, 99, 100], svg: ['przeplyw', {
      title: 'Klucz wyciekł. Co po kolei?',
      alt: 'Stary klucz ma przestać cokolwiek otwierać.',
      steps: [{ code: 'nowy klucz', lines: ['i nowy', 'certyfikat'], tone: 'ok' }, { code: 'wdrożenie', lines: ['serwer używa', 'nowego'], tone: 'net' }, { code: 'odwołanie', lines: ['stary:', 'keyCompromise'], tone: 'no' }, { code: 'przegląd CT', lines: ['inne certyfikaty', 'z tym kluczem?'], tone: 'host' }],
      note: 'Opcja --reuse-key zostawia stary klucz.' }] },
    { plik: 'nieznany', pytania: [7, 8, 9, 97, 98], svg: ['warstwy', {
      title: 'Obcy certyfikat dla login.atlas.test',
      alt: 'CT wykrywa, CAA zapobiega.',
      rows: [{ name: 'wpis w CT', desc: 'kto wydał i kiedy', tag: 'ślad', tone: 'net' }, { name: 'pytanie w firmie', desc: 'może zamówił inny zespół', tag: 'ustal', tone: 'host' }, { name: 'CA, które wydało', desc: 'tylko ono może odwołać', tag: 'zgłoś', tone: 'no' }, { name: 'rekord CAA', desc: 'lista dozwolonych CA i kont', tag: 'na przyszłość', tone: 'ok' }],
      note: 'CAA nie cofa certyfikatów już wydanych.' }] },
    { plik: 'hardfail', pytania: [10, 11, 12, 65, 95, 96], svg: ['warstwy', {
      title: 'Responder milczy. Co robi klient?',
      alt: 'Trzy ustawienia, trzy wyniki.',
      rows: [{ name: 'hard-fail', desc: 'brak odpowiedzi = odmowa', tag: 'awaria usługi', tone: 'no' }, { name: 'soft-fail', desc: 'brak odpowiedzi = zgoda', tag: 'bez ochrony', tone: 'host' }, { name: 'stapling', desc: 'odpowiedź przynosi serwer', tag: 'działa', tone: 'ok' }],
      note: 'Przy soft-fail licz braki odpowiedzi.' }] },
    { plik: 'crl', pytania: [13, 14, 15, 82], svg: ['przeplyw', {
      title: 'Dlaczego odwołany nadal działa?',
      alt: 'Klient ma starą listę.',
      steps: [{ code: 'dzień 0', lines: ['klient pobiera', 'listę'], tone: 'net' }, { code: 'dzień 1', lines: ['CA odwołuje', 'numer 2002'], tone: 'host' }, { code: 'dni 1–7', lines: ['lista klienta:', 'brak 2002'], tone: 'no' }, { code: 'dzień 7', lines: ['nowa lista:', 'odmowa'], tone: 'ok' }],
      note: '7 dni to ustawienie z laboratorium.' }] },
    { plik: 'wyzwania', pytania: [16, 17, 18, 72, 73, 88, 90], svg: ['warstwy', {
      title: 'Czym udowodnić, że domena jest moja?',
      alt: 'Każde wyzwanie dowodzi czego innego.',
      rows: [{ name: 'HTTP-01', desc: 'plik na serwerze, port 80', tag: 'jedna nazwa', tone: 'net' }, { name: 'TLS-ALPN-01', desc: 'specjalny certyfikat, port 443', tag: 'jedna nazwa', tone: 'net' }, { name: 'DNS-01', desc: 'rekord _acme-challenge', tag: 'także *.domena', tone: 'ok' }],
      note: 'Gwiazdka wymaga dowodu z DNS.' }] },
    { plik: 'token', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Co może zrobić skradziony token DNS?',
      alt: 'Im mniejsza strefa, tym mniejsza szkoda.',
      rows: [{ name: 'cała strefa', desc: 'adres strony, poczta, certyfikaty', tag: 'przejęta domena', tone: 'no' }, { name: 'mała strefa ACME', desc: 'tylko certyfikaty', tag: 'mniejsza szkoda', tone: 'host' }],
      note: '_acme-challenge wskazuje na małą strefę przez CNAME.' }] },
    { plik: 'alert', pytania: [22, 23, 24, 93], svg: ['warstwy', {
      title: 'Certyfikat na 47 dni',
      alt: 'Zapas jest tylko wtedy, gdy ktoś zauważy błąd.',
      rows: [{ name: 'dzień 31', desc: 'automat odnawia', tag: '2/3 ważności', tone: 'ok' }, { name: 'dzień 31: błąd', desc: 'zostaje 16 dni na naprawę', tag: 'alert o błędzie', tone: 'host' }, { name: 'dzień 33', desc: 'zostaje 14 dni', tag: 'drugi alert', tone: 'host' }, { name: 'dzień 47', desc: 'nikt nie zareagował', tag: 'awaria', tone: 'no' }],
      note: 'Alert mierzy certyfikat z działającego serwera.' }] },
    { plik: 'prywatnosc', pytania: [25, 26, 27, 63, 66, 67], svg: ['warstwy', {
      title: 'Kto wie, jaką stronę otwierasz?',
      alt: 'Zależy, kto pyta o odwołanie.',
      rows: [{ name: 'OCSP', desc: 'pyta przeglądarka', tag: 'CA widzi', tone: 'no' }, { name: 'stapling', desc: 'pyta serwer, raz dla wszystkich', tag: 'CA nie widzi', tone: 'ok' }, { name: 'CRLSets, CRLite', desc: 'lista jest już na komputerze', tag: 'CA nie widzi', tone: 'ok' }],
      note: 'Chrome używa CRLSets, Firefox CRLite.' }] },
    { plik: 'sct', pytania: [28, 29, 30, 69], svg: ['przeplyw', {
      title: 'Skąd bierze się SCT?',
      alt: 'To pokwitowanie z jawnego dziennika.',
      steps: [{ code: 'CA', lines: ['zgłasza', 'certyfikat'], tone: 'net' }, { code: 'dzienniki', lines: ['dają', 'pokwitowania'], tone: 'host' }, { code: 'certyfikat', lines: ['zawiera', 'kilka SCT'], tone: 'ok' }, { code: 'bez SCT', lines: ['Chrome', 'odmawia'], tone: 'no' }],
      note: 'Sprawdź: openssl x509 -text' }] },
    { plik: 'przekierowanie', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Dokąd trafia pytanie CA?',
      alt: 'Ścieżka ACME musi zostać na miejscu.',
      steps: [{ code: 'CA', lines: ['pyta o plik', 'na api'], tone: 'net' }, { code: 'serwer', lines: ['odsyła', 'na www2'], tone: 'host' }, { code: 'www2', lines: ['nie ma', 'tokenu'], tone: 'no' }, { code: 'wyjątek', lines: ['ścieżka ACME', 'bez odsyłania'], tone: 'ok' }],
      note: 'Przejście z http na https nie przeszkadza.' }] },
    { plik: 'swiat', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Skąd pyta CA?',
      alt: 'Zapora wpuszcza tylko Polskę.',
      rows: [{ name: 'test z biura', desc: 'z Polski', tag: 'przechodzi', tone: 'ok' }, { name: 'CA: inne kraje', desc: 'zapora odrzuca', tag: 'pada', tone: 'no' }, { name: 'DNS-01', desc: 'nie wchodzi na serwer', tag: 'przechodzi', tone: 'ok' }],
      note: 'Test z biura nie pokaże tego błędu.' }] },
    { plik: 'staging', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Gdzie testować wydawanie?',
      alt: 'Ten sam protokół, inne limity.',
      rows: [{ name: 'produkcja CA', desc: 'mały limit na tydzień', tag: 'nie do testów', tone: 'no' }, { name: 'staging CA', desc: 'duży limit, brak zaufania', tag: 'do testów', tone: 'ok' }],
      note: 'Zachowuj certyfikat między uruchomieniami.' }] },
    { plik: 'spis', pytania: [40, 41, 42, 58, 59, 60], svg: ['warstwy', {
      title: 'Gdzie szukać zapomnianych?',
      alt: 'Każde źródło coś pomija.',
      rows: [{ name: 'skan sieci', desc: 'co teraz działa', tag: 'bez wyłączonych', tone: 'net' }, { name: 'rejestr CA', desc: 'co wydało Twoje CA', tag: 'bez obcych', tone: 'net' }, { name: 'dzienniki CT', desc: 'co wydały publiczne CA', tag: 'bez wewnętrznych', tone: 'net' }],
      note: 'Połącz je i przypisz każdemu właściciela.' }] },
    { plik: 'merkle', pytania: [43, 44, 45, 70, 71, 83, 84, 85, 86], svg: ['warstwy', {
      title: 'Dowód dla wpisu 5 z 7',
      alt: 'Na każdym piętrze dokładasz sąsiada.',
      rows: [{ name: 'korzeń', desc: 'musi wyjść ae5fc261…', tag: 'porównaj', tone: 'ok' }, { name: 'piętro 3', desc: '+ skrót wpisów 0–3', tag: '0x01, sąsiad 3', tone: 'net' }, { name: 'piętro 2', desc: '+ wpis 6', tag: '0x01, sąsiad 2', tone: 'net' }, { name: 'piętro 1', desc: '+ wpis 4', tag: '0x01, sąsiad 1', tone: 'net' }, { name: 'liść: wpis 5', desc: 'skrót samego wpisu', tag: '0x00', tone: 'host' }],
      note: 'Czytaj od dołu. Numerujemy od zera.' }] },
    { plik: 'podobna', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Czyja to nazwa?',
      alt: 'Kłódka nie mówi, czy strona jest uczciwa.',
      rows: [{ name: 'login.atlas.test', desc: 'Twoja domena', tag: 'CAA działa', tone: 'ok' }, { name: 'atlas-login-secure.…', desc: 'cudza domena', tag: 'CAA nie działa', tone: 'no' }],
      note: 'Szukaj w CT także nazw podobnych.' }] },
    { plik: 'stapling', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Odpowiedź OCSP też się starzeje',
      alt: 'Patrz na Next Update.',
      rows: [{ name: 'This Update', desc: 'od kiedy ważna', tag: 'początek', tone: 'net' }, { name: 'przed Next Update', desc: 'serwer pobiera nową', tag: 'działa', tone: 'ok' }, { name: 'po Next Update', desc: 'serwer podaje starą', tag: 'odrzucona', tone: 'no' }],
      note: 'Restart pomaga tylko na jeden okres.' }] },
    { plik: 'powod', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co mówi powód odwołania?',
      alt: 'Numer jest ten sam, wiadomość inna.',
      rows: [{ name: 'keyCompromise', desc: 'obcy ma klucz', tag: 'pilne', tone: 'no' }, { name: 'superseded', desc: 'zwykła wymiana', tag: 'spokojnie', tone: 'net' }, { name: 'cessationOfOperation', desc: 'usługa zamknięta', tag: 'spokojnie', tone: 'net' }, { name: 'unspecified', desc: 'nic nie mówi', tag: 'unikaj', tone: 'host' }],
      note: 'Po wycieku podaj keyCompromise.' }] },
    { plik: 'dwaklucze', pytania: [55, 56, 57, 77], svg: ['warstwy', {
      title: 'Dwa różne klucze',
      alt: 'Każdy otwiera co innego.',
      rows: [{ name: 'klucz serwera', desc: 'podszycie się pod stronę', tag: 'chroń', tone: 'no' }, { name: 'klucz konta ACME', desc: 'zamawianie certyfikatów', tag: 'też chroń', tone: 'no' }, { name: 'CAA z accounturi', desc: 'wpuszcza tylko jedno konto', tag: 'ogranicza', tone: 'ok' }],
      note: 'Klucz z repozytorium trzeba wymienić.' }] },
    { plik: 'statusy', pytania: [61, 62, 78, 79, 81], svg: ['warstwy', {
      title: 'CRL i OCSP o old-api.atlas.test',
      alt: 'Wyniki z laboratorium.',
      rows: [{ name: 'openssl z CRL', desc: 'numer 2002 jest na liście', tag: 'kod 23', tone: 'no' }, { name: 'OCSP', desc: 'powód: keyCompromise', tag: 'revoked', tone: 'no' }, { name: 'OCSP dla api', desc: 'nie ma go na liście', tag: 'good', tone: 'ok' }],
      note: 'Bez -crl_check openssl nie zajrzy do listy.' }] },
    { plik: 'txt', pytania: [74, 87, 89], svg: ['przeplyw', {
      title: 'Z czego powstaje odpowiedź?',
      alt: 'HTTP-01 bierze tekst, DNS-01 jego skrót.',
      steps: [{ code: 'token', lines: ['evaGxf…', 'od CA'], tone: 'net' }, { code: '+ odcisk', lines: ['oKIywv…', 'klucza konta'], tone: 'host' }, { code: 'HTTP-01', lines: ['token.odcisk', 'bez zmian'], tone: 'ok' }, { code: 'DNS-01', lines: ['SHA-256:', 'ZaJgFt…'], tone: 'ok' }],
      note: 'Sam token w DNS to częsty błąd.' }] },
    { plik: 'odcisk', pytania: [75, 80, 91, 92], svg: ['przeplyw', {
      title: 'Jak powstaje odcisk klucza?',
      alt: 'Ten sam klucz musi dać ten sam tekst.',
      steps: [{ code: 'pola', lines: ['e, kty, n', 'alfabetycznie'], tone: 'net' }, { code: 'tekst', lines: ['JSON', 'bez spacji'], tone: 'net' }, { code: 'SHA-256', lines: ['skrót:', '32 bajty'], tone: 'host' }, { code: 'base64url', lines: ['odcisk:', 'NzbLsX…'], tone: 'ok' }],
      note: 'Spacja zmieni cały wynik.' }] },
    { plik: 'limit', pytania: [68, 76, 94], svg: ['warstwy', {
      title: 'Certyfikaty są coraz krótsze',
      alt: '40 domen, odnowienie co 31 dni: 480 rocznie.',
      rows: [{ name: 'ogólny limit', desc: '2026: 200, 2027: 100', tag: '2029: 47 dni', tone: 'host' }, { name: 'Let’s Encrypt', desc: 'od lutego 2027: 64', tag: '2028: 45 dni', tone: 'host' }, { name: 'na życzenie', desc: 'Let’s Encrypt', tag: '6 dni', tone: 'ok' }],
      note: 'Bez automatu się nie da.' }] },
  ],
  '06': [
    { plik: 'wybor', pytania: [1, 2, 3, 4, 5, 6, 64, 81, 83, 85, 87], svg: ['warstwy', {
      title: 'Jaki certyfikat poda serwer?',
      alt: 'Decyduje nazwa z SNI.',
      rows: [{ name: 'api.atlas.test', desc: 'znana nazwa', tag: 'api', tone: 'ok' }, { name: 'admin.atlas.test', desc: 'znana nazwa', tag: 'admin', tone: 'ok' }, { name: 'reports.atlas.test', desc: 'nazwa bez certyfikatu', tag: 'default', tone: 'no' }, { name: '198.51.100.20', desc: 'numer IP, więc bez SNI', tag: 'default', tone: 'no' }],
      note: 'Certyfikat default nie pasuje do szukanej nazwy.' }] },
    { plik: 'obcy', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Co zobaczy skaner bez nazwy?',
      alt: 'Certyfikat dostaje każdy, przed logowaniem.',
      rows: [{ name: 'certyfikat zbiorczy', desc: '40 wewnętrznych nazw', tag: 'mapa firmy', tone: 'no' }, { name: 'odmowa', desc: 'ssl_reject_handshake on', tag: 'nic', tone: 'ok' }],
      note: 'Klient z właściwą nazwą nie zauważy zmiany.' }] },
    { plik: 'grpc', pytania: [10, 11, 12, 58, 59, 60], svg: ['przeplyw', {
      title: 'Kto naprawdę ustala h2?',
      alt: 'Ten, kto kończy TLS.',
      steps: [{ code: 'gRPC', lines: ['oferuje', 'tylko h2'], tone: 'net' }, { code: 'pośrednik', lines: ['nie zna', 'h2'], tone: 'no' }, { code: 'aplikacja', lines: ['zna h2, ale', 'nikt nie pyta'], tone: 'host' }, { code: 'naprawa', lines: ['h2 w pośredniku', 'albo passthrough'], tone: 'ok' }],
      note: 'Pytaj adres, z którym łączy się klient.' }] },
    { plik: 'alpn', pytania: [13, 14, 15, 40, 41, 42, 67, 69, 79, 89, 90, 91, 92, 93, 94], svg: ['warstwy', {
      title: 'Serwer zna h2 i http/1.1',
      alt: 'Wybiera serwer, ale tylko z listy klienta.',
      rows: [{ name: '[h2, http/1.1]', desc: 'oba wspólne, serwer woli h2', tag: 'h2', tone: 'ok' }, { name: '[http/1.1]', desc: 'jeden wspólny', tag: 'http/1.1', tone: 'ok' }, { name: '[spdy/3]', desc: 'nic wspólnego', tag: 'brak ALPN', tone: 'no' }],
      note: 'W laboratorium brak ALPN nie zerwał połączenia.' }] },
    { plik: 'farma', pytania: [16, 17, 18, 95, 96], svg: ['warstwy', {
      title: 'Kto otworzy bilet z serwera 1?',
      alt: 'Każda instancja ma własny klucz.',
      rows: [{ name: 'serwer 1', desc: 'to jego klucz', tag: 'wznowienie', tone: 'ok' }, { name: 'serwer 2', desc: 'inny klucz', tag: 'od zera', tone: 'no' }, { name: 'serwer 3', desc: 'inny klucz', tag: 'od zera', tone: 'no' }, { name: 'serwer 4', desc: 'inny klucz', tag: 'od zera', tone: 'no' }],
      note: '8 połączeń: średnio 2 wznowienia.' }] },
    { plik: 'stek', pytania: [19, 73], svg: ['warstwy', {
      title: 'Co otworzy skradziony klucz biletów?',
      alt: 'Zależy od wersji TLS.',
      rows: [{ name: 'TLS 1.2 z biletem', desc: 'sekret rozmowy jest w bilecie', tag: 'odczyta', tone: 'no' }, { name: 'TLS 1.3: dane 0-RTT', desc: 'chroni je tylko bilet', tag: 'odczyta', tone: 'no' }, { name: 'TLS 1.3: reszta', desc: 'chroni ją nowe ECDHE', tag: 'nie odczyta', tone: 'ok' }],
      note: 'Dlatego klucz trzeba często zmieniać.' }] },
    { plik: 'rotacja', pytania: [20, 21], svg: ['przeplyw', {
      title: 'Jak wymieniać klucz biletów?',
      alt: 'Dwa klucze naraz, stary tylko do otwierania.',
      steps: [{ code: 'klucz A', lines: ['zamyka', 'i otwiera'], tone: 'ok' }, { code: 'nowy klucz B', lines: ['B zamyka,', 'A tylko otwiera'], tone: 'net' }, { code: 'po chwili', lines: ['A', 'skasowany'], tone: 'no' }, { code: 'dalej', lines: ['B zamyka', 'i otwiera'], tone: 'ok' }],
      note: 'Zostawiony stary klucz nadal otworzy nagrania.' }] },
    { plik: 'zerortt', pytania: [22, 23, 24, 74, 75, 76, 100], svg: ['przeplyw', {
      title: 'Skąd druga płatność?',
      alt: 'Napastnik nie musi rozumieć danych.',
      steps: [{ code: 'klient', lines: ['POST /payments', 'w 0-RTT'], tone: 'net' }, { code: 'napastnik', lines: ['nagrywa i wysyła', 'drugi raz'], tone: 'no' }, { code: 'serwer', lines: ['płaci', 'dwa razy'], tone: 'no' }, { code: 'z ochroną', lines: ['425:', 'powtórz później'], tone: 'ok' }],
      note: 'Nagłówek Early-Data: 1 trzeba odczytać.' }] },
    { plik: 'metody', pytania: [46, 47, 48, 99], svg: ['warstwy', {
      title: 'Co wolno wysłać w 0-RTT?',
      alt: 'Liczy się skutek, a nie nazwa metody.',
      rows: [{ name: 'GET /reports', desc: 'tylko czyta', tag: 'wolno', tone: 'ok' }, { name: 'GET /export?generate', desc: 'uruchamia zadanie', tag: '425', tone: 'no' }, { name: 'PUT /profile', desc: 'zmienia dane', tag: '425', tone: 'no' }, { name: 'POST /payments', desc: 'płaci', tag: '425', tone: 'no' }],
      note: 'Sprawdź w kodzie, co robi GET.' }] },
    { plik: 'opcja', pytania: [25, 26, 27, 82, 84, 86, 88], svg: ['warstwy', {
      title: 'Czy serwer dostał nazwę?',
      alt: 'Certyfikat domyślny ma dwie różne przyczyny.',
      rows: [{ name: 'łączenie po nazwie', desc: 'SNI wysyła się samo', tag: 'tak', tone: 'ok' }, { name: 'łączenie po IP', desc: 'numeru nie ma w SNI', tag: 'nie', tone: 'no' }, { name: 'enableSNI…=false', desc: 'Java milczy', tag: 'nie', tone: 'no' }, { name: 'nieznana nazwa', desc: 'doszła, ale brak certyfikatu', tag: 'tak', tone: 'host' }],
      note: 'Opcję JVM pokaże jcmd <pid> VM.command_line.' }] },
    { plik: 'ech', pytania: [28, 29, 30, 31, 32, 33, 65, 66], svg: ['warstwy', {
      title: 'Co widzi zapora?',
      alt: 'Z ECH zostaje tylko nazwa dostawcy.',
      rows: [{ name: 'zwykłe SNI', desc: 'api.atlas.test', tag: 'pełna nazwa', tone: 'no' }, { name: 'ECH: na zewnątrz', desc: 'nazwa wspólna dostawcy', tag: 'ogólna nazwa', tone: 'host' }, { name: 'ECH: w środku', desc: 'api.atlas.test', tag: 'ukryta', tone: 'ok' }],
      note: 'Klucz do ECH leży w DNS, w rekordzie HTTPS.' }] },
    { plik: 'l4l7', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co widzi balancer?',
      alt: 'L4 przepuszcza, L7 otwiera.',
      rows: [{ name: 'L4: adres i port', desc: 'widać', tag: 'może wybierać', tone: 'ok' }, { name: 'L4: nazwa z SNI', desc: 'widać', tag: 'może wybierać', tone: 'ok' }, { name: 'L4: ścieżka /api', desc: 'zaszyfrowana', tag: 'nie widzi', tone: 'no' }, { name: 'L7: ścieżka /api', desc: 'balancer otwiera TLS', tag: 'może wybierać', tone: 'ok' }],
      note: 'Za L7 trzeba zaszyfrować ruch jeszcze raz.' }] },
    { plik: 'srodek', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Gdzie kończy się kłódka?',
      alt: 'Klient nie wie, co jest dalej.',
      steps: [{ code: 'klient', lines: ['TLS', 'do balancera'], tone: 'ok' }, { code: 'balancer', lines: ['otwiera', 'i czyta'], tone: 'host' }, { code: 'dalej HTTP', lines: ['hasła', 'widać'], tone: 'no' }, { code: 'dalej TLS', lines: ['znów', 'zaszyfrowane'], tone: 'ok' }],
      note: 'Test od strony klienta tego nie pokaże.' }] },
    { plik: 'nowycert', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Dlaczego klient nie widzi nowego certyfikatu?',
      alt: 'Przy wznowieniu certyfikatu się nie wysyła.',
      steps: [{ code: '10:00', lines: ['klient dostaje', 'bilet na 1 h'], tone: 'net' }, { code: '10:10', lines: ['serwer ma', 'nowy certyfikat'], tone: 'host' }, { code: 'do 11:00', lines: ['wznowienie:', 'bez certyfikatu'], tone: 'no' }, { code: 'po 11:00', lines: ['pełne powitanie:', 'widzi nowy'], tone: 'ok' }],
      note: 'Nowy klucz biletów wymusi to od razu.' }] },
    { plik: 'dwie', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Dwie domeny, jedna aplikacja',
      alt: 'Ktoś musi wybrać certyfikat po nazwie.',
      rows: [{ name: 'proxy z SNI', desc: 'wybiera od ręki', tag: 'zwykle najlepiej', tone: 'ok' }, { name: 'dwa porty', desc: 'każdy ma swój certyfikat', tag: 'trzeba znać port', tone: 'host' }, { name: 'jeden certyfikat', desc: 'obie nazwy w SAN', tag: 'nazwy są jawne', tone: 'host' }],
      note: 'Ruch za proxy też zabezpiecz.' }] },
    { plik: 'telefon', pytania: [52, 53, 54, 70, 71, 72, 98], svg: ['warstwy', {
      title: 'Ile pracy przy każdym połączeniu?',
      alt: 'Bilet to przepustka na następny raz.',
      rows: [{ name: 'pełne powitanie', desc: 'certyfikat, podpis, ECDHE', tag: 'najwięcej', tone: 'no' }, { name: 'wznowienie', desc: 'bez certyfikatu i podpisu', tag: 'mniej', tone: 'host' }, { name: 'gotowe połączenie', desc: 'bez powitania', tag: 'najmniej', tone: 'ok' }],
      note: 'Bilet w TLS 1.3 żyje najwyżej 7 dni.' }] },
    { plik: 'curl', pytania: [55, 56, 57, 80], svg: ['warstwy', {
      title: 'Jak sprawdzić jeden adres IP?',
      alt: 'Nazwa musi zostać w SNI.',
      rows: [{ name: 'curl https://IP', desc: 'bez nazwy', tag: 'zły certyfikat', tone: 'no' }, { name: 'curl -k https://IP', desc: 'nie sprawdza niczego', tag: 'nic nie dowodzi', tone: 'no' }, { name: '-H Host: api', desc: 'nazwa dopiero po TLS', tag: 'za późno', tone: 'no' }, { name: '--resolve', desc: 'nazwa i wybrany adres', tag: 'jak u klienta', tone: 'ok' }],
      note: 'curl --resolve api.atlas.test:443:IP' }] },
    { plik: 'bajty', pytania: [77, 78, 97], svg: ['warstwy', {
      title: 'Ile wysłał serwer?',
      alt: 'Pomiar z laboratorium.',
      rows: [{ name: 'pełne powitanie', desc: 'z certyfikatem i podpisem', tag: '1430 B', tone: 'no' }, { name: 'wznowienie', desc: 'bez nich', tag: '592 B', tone: 'ok' }, { name: 'różnica', desc: '838 / 1430', tag: '58,6%', tone: 'net' }],
      note: '592 / 1430 = 41,4%: tyle zostało.' }] },
    { plik: 'gdzie', pytania: [61, 68], svg: ['warstwy', {
      title: 'Kto widzi SNI i ALPN w TLS 1.3?',
      alt: 'Klucze powstają po ServerHello.',
      rows: [{ name: 'ClientHello', desc: 'SNI i lista ALPN', tag: 'jawne', tone: 'no' }, { name: 'ServerHello', desc: 'połowa klucza', tag: 'jawne', tone: 'no' }, { name: 'EncryptedExtensions', desc: 'wybrany ALPN', tag: 'ukryte', tone: 'ok' }, { name: 'Certificate', desc: 'certyfikat', tag: 'ukryte', tone: 'ok' }],
      note: 'W TLS 1.2 wybór ALPN i certyfikat są jawne.' }] },
  ],
  '07': [
    { plik: 'dwapliki', pytania: [61, 62, 66, 91, 92], svg: ['warstwy', {
      title: 'Keystore czy truststore?',
      alt: 'Kim jestem, a komu ufam.',
      rows: [{ name: 'keystore', desc: 'klucz prywatny i certyfikat', tag: 'kim jestem', tone: 'no' }, { name: 'truststore', desc: 'certyfikaty CA', tag: 'komu ufam', tone: 'ok' }, { name: 'PrivateKeyEntry', desc: 'wpis z kluczem', tag: 'w keystore', tone: 'no' }, { name: 'trustedCertEntry', desc: 'wpis bez klucza', tag: 'w truststore', tone: 'ok' }],
      note: 'Keystore jest tajny, truststore nie.' }] },
    { plik: 'ca', pytania: [1, 2, 3, 75, 81, 82], svg: ['warstwy', {
      title: 'Czy cacerts zna wystawcę?',
      alt: 'Wystawca: Atlas Internal CA.',
      rows: [{ name: 'cacerts', desc: 'same publiczne CA', tag: 'nie zna', tone: 'no' }, { name: 'app-trust.p12', desc: 'Atlas Internal CA', tag: 'zna', tone: 'ok' }],
      note: 'Certyfikat serwera jest w porządku.' }] },
    { plik: 'rotacja', pytania: [4, 5, 6, 76, 87, 88, 95, 96], svg: ['przeplyw', {
      title: 'Kto przeżyje wymianę certyfikatu?',
      alt: 'Wynik z laboratorium.',
      steps: [{ code: 'przed: liść', lines: ['klient zna', 'ten certyfikat'], tone: 'host' }, { code: 'po: liść', lines: ['nowy certyfikat:', 'nie zna'], tone: 'no' }, { code: 'przed: CA', lines: ['zna', 'wystawcę'], tone: 'ok' }, { code: 'po: CA', lines: ['ten sam wystawca:', 'zna'], tone: 'ok' }],
      note: 'Różnicy nie widać aż do dnia wymiany.' }] },
    { plik: 'zastapil', pytania: [7, 8, 9, 84, 97], svg: ['warstwy', {
      title: 'Własny truststore zastępuje domyślny',
      alt: 'Nie dodaje się do niego.',
      rows: [{ name: 'tylko cacerts', desc: '118 publicznych', tag: 'Internet', tone: 'host' }, { name: 'tylko plik firmy', desc: '1 firmowe', tag: 'usługi firmowe', tone: 'host' }, { name: 'połączony', desc: '118 + 1 = 119', tag: 'wszystko', tone: 'ok' }],
      note: 'Bezpieczniej: osobny zbiór dla każdej integracji.' }] },
    { plik: 'setdefault', pytania: [10, 11, 12, 79], svg: ['warstwy', {
      title: 'Jedna biblioteka, cała Java',
      alt: 'SSLContext.setDefault działa na wszystkich.',
      rows: [{ name: 'biblioteka HTTP', desc: 'ustawia „ufaj każdemu”', tag: 'źródło', tone: 'no' }, { name: 'klient banku', desc: 'bierze ustawienie domyślne', tag: 'nie sprawdza', tone: 'no' }, { name: 'klient z własnym', desc: 'ma swój SSLContext', tag: 'sprawdza', tone: 'ok' }],
      note: 'Szukaj setDefault i pustego checkServerTrusted.' }] },
    { plik: 'obraz', pytania: [13, 14, 15, 73], svg: ['przeplyw', {
      title: 'Dlaczego CA zniknęło?',
      alt: 'cacerts należy do JDK.',
      steps: [{ code: 'obraz 1', lines: ['cacerts', '+ CA firmy'], tone: 'ok' }, { code: 'nowe JDK', lines: ['czysty', 'cacerts'], tone: 'host' }, { code: 'obraz 2', lines: ['CA firmy', 'nie ma'], tone: 'no' }, { code: 'osobny plik', lines: ['JDK go', 'nie rusza'], tone: 'ok' }],
      note: 'Osobny plik dołącz z konfiguracji.' }] },
    { plik: 'lancuch', pytania: [19, 20, 21, 70, 99, 100], svg: ['przeplyw', {
      title: 'Co wyśle serwer?',
      alt: 'Dokładnie to, co ma przy kluczu.',
      steps: [{ code: 'długość 1', lines: ['sam', 'liść'], tone: 'no' }, { code: 'klient', lines: ['zna root,', 'brak środka'], tone: 'no' }, { code: '-certfile', lines: ['dodaje', 'pośredni'], tone: 'net' }, { code: 'długość 2', lines: ['łańcuch', 'jest pełny'], tone: 'ok' }],
      note: 'Sprawdź: keytool -list -v' }] },
    { plik: 'haslo', pytania: [16, 17, 18, 22, 23, 24, 64, 65], svg: ['warstwy', {
      title: 'Kiedy hasło ma znaczenie?',
      alt: 'Zależy, co jest w pliku.',
      rows: [{ name: 'cacerts', desc: 'jawne certyfikaty CA', tag: 'bez hasła', tone: 'ok' }, { name: 'keystore, changeit', desc: 'klucz prywatny', tag: 'każdy otworzy', tone: 'no' }, { name: 'hasło w repozytorium', desc: 'klucz prywatny', tag: 'każdy otworzy', tone: 'no' }, { name: 'hasło z sekretów', desc: 'klucz prywatny', tag: 'chroni', tone: 'ok' }],
      note: 'Od JDK 9 domyślny format to PKCS12.' }] },
    { plik: 'ktory', pytania: [25, 26, 27, 68, 93, 94], svg: ['przeplyw', {
      title: 'Który plik naprawdę otwiera Java?',
      alt: 'Zespół poprawił nie ten.',
      steps: [{ code: 'zespół', lines: ['dodał CA do', '/app/trust.p12'], tone: 'host' }, { code: 'zmienna', lines: ['wskazuje', '/etc/ca/…'], tone: 'no' }, { code: 'debug', lines: ['trustStore is:', '/etc/ca/…'], tone: 'net' }, { code: 'naprawa', lines: ['jedno miejsce', 'z ustawieniem'], tone: 'ok' }],
      note: 'W logu szukaj „Picked up JAVA_TOOL_OPTIONS”.' }] },
    { plik: 'biblioteki', pytania: [28, 29, 30, 31, 32, 33], svg: ['warstwy', {
      title: 'Skąd bierze CA każda biblioteka?',
      alt: 'Ustawienie Javy nie działa na wszystkich.',
      rows: [{ name: 'HttpClient', desc: 'javax.net.ssl.trustStore', tag: 'ustawienie Javy', tone: 'ok' }, { name: 'PostgreSQL', desc: 'sslrootcert w adresie bazy', tag: 'własne', tone: 'host' }, { name: 'Kafka', desc: 'ssl.truststore.location', tag: 'własne', tone: 'host' }],
      note: 'Sprawdź dokumentację każdego sterownika.' }] },
    { plik: 'przeladuj', pytania: [34, 35, 36, 72], svg: ['przeplyw', {
      title: 'Nowy plik to nie nowy certyfikat',
      alt: 'Aplikacja czyta go przy starcie.',
      steps: [{ code: 'start', lines: ['wczytuje', 'stary plik'], tone: 'net' }, { code: 'dzień 30', lines: ['na dysku', 'jest nowy'], tone: 'host' }, { code: 'bez zmian', lines: ['klient widzi', 'stary'], tone: 'no' }, { code: 'reload', lines: ['serwer bierze', 'nowy'], tone: 'ok' }],
      note: 'Działa dla serwerów Tomcat i Netty.' }] },
    { plik: 'nazwa', pytania: [37, 38, 39, 74], svg: ['warstwy', {
      title: 'Dwa osobne pytania',
      alt: 'Certyfikat dla old.atlas.test, zaufane CA.',
      rows: [{ name: 'kto podpisał?', desc: 'SSLSocket pyta sam', tag: 'zgoda', tone: 'ok' }, { name: 'dla kogo?', desc: 'SSLSocket sam nie pyta', tag: 'pominięte', tone: 'no' }, { name: 'dla kogo?', desc: 'po ustawieniu "HTTPS"', tag: 'odmowa', tone: 'ok' }],
      note: 'HttpClient zadaje oba pytania sam.' }] },
    { plik: 'warstwy', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czy klucz zniknął z obrazu?',
      alt: 'Każda warstwa zostaje w rejestrze.',
      rows: [{ name: 'warstwa 3', desc: 'rm server.p12', tag: 'ukrywa', tone: 'host' }, { name: 'warstwa 2', desc: 'COPY server.p12', tag: 'nadal jest', tone: 'no' }, { name: 'warstwa 1', desc: 'system i JDK', tag: 'bez kluczy', tone: 'net' }],
      note: 'Klucz podaj dopiero przy starcie.' }] },
    { plik: 'osobno', pytania: [43, 44, 45, 98], svg: ['warstwy', {
      title: 'Kto może udawać bank?',
      alt: 'Każde CA z listy może podpisać każdą nazwę.',
      rows: [{ name: 'jeden wspólny plik', desc: 'CA partnera działa wszędzie', tag: 'partner może', tone: 'no' }, { name: 'pakiet partnera', desc: 'tylko klient partnera', tag: 'nie może', tone: 'ok' }, { name: 'pakiet banku', desc: 'tylko klient banku', tag: 'bez partnera', tone: 'ok' }],
      note: 'Mniej zaufanych to mniejsza szkoda.' }] },
    { plik: 'noweca', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Jak zmienić CA bez awarii?',
      alt: 'Najpierw klienci, potem serwer.',
      steps: [{ code: '1. klienci', lines: ['stare CA', '+ nowe CA'], tone: 'ok' }, { code: '2. serwer', lines: ['certyfikat', 'z nowego CA'], tone: 'net' }, { code: '3. klienci', lines: ['usuwają', 'stare CA'], tone: 'ok' }, { code: 'odwrotnie', lines: ['klienci nie', 'znają nowego'], tone: 'no' }],
      note: 'Porównuj odcisk, bo nazwy mogą być te same.' }] },
    { plik: 'testy', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co wykryje test?',
      alt: 'Produkcja nie zna CA firmy.',
      rows: [{ name: 'trust all', desc: 'przyjmie każdy certyfikat', tag: 'nic nie wykryje', tone: 'no' }, { name: 'dobre CA', desc: 'ma się połączyć', tag: 'sprawdza drogę', tone: 'ok' }, { name: 'obce CA', desc: 'ma odmówić', tag: 'sprawdza ochronę', tone: 'ok' }],
      note: 'Potrzebne są oba testy: zgoda i odmowa.' }] },
    { plik: 'odcisk', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Czy to na pewno nasze CA?',
      alt: 'Drugi kanał musi być niezależny.',
      steps: [{ code: 'Wi-Fi', lines: ['plik mógł ktoś', 'podmienić'], tone: 'no' }, { code: 'SHA-256', lines: ['policz', 'odcisk'], tone: 'net' }, { code: 'telefon', lines: ['porównaj', 'z kimś z CA'], tone: 'host' }, { code: 'zapis', lines: ['odcisk, data,', 'kto sprawdził'], tone: 'ok' }],
      note: 'Odcisk z tej samej strony nic nie daje.' }] },
    { plik: 'lista', pytania: [55, 56, 57, 77, 78], svg: ['warstwy', {
      title: 'Kogo zostawić na liście?',
      alt: 'Lista jest tak dobra jak najsłabszy wpis.',
      rows: [{ name: 'CA firmy', desc: 'usługi wewnętrzne', tag: 'zostaw', tone: 'ok' }, { name: 'publiczne CA', desc: 'tylko gdy łączysz się z Internetem', tag: 'sprawdź', tone: 'host' }, { name: 'CA testowe', desc: 'słabo strzeżone', tag: 'usuń', tone: 'no' }],
      note: 'Liczba publicznych CA zależy od wydania JDK.' }] },
    { plik: 'jfr', pytania: [58, 59, 60, 80], svg: ['warstwy', {
      title: 'Co zapisze JFR?',
      alt: 'Te zdarzenia są domyślnie wyłączone.',
      rows: [{ name: 'jdk.TLSHandshake', desc: 'adres, wersja, szyfr', tag: 'połączenie', tone: 'ok' }, { name: 'jdk.X509Certificate', desc: 'wystawca, data ważności', tag: 'certyfikat', tone: 'ok' }, { name: 'jdk.SocketRead', desc: 'czas czytania', tag: 'nie o TLS', tone: 'brak' }],
      note: 'Oba łączy pole certificateId.' }] },
    { plik: 'klienci', pytania: [83, 85, 86, 89, 90], svg: ['warstwy', {
      title: 'Skąd klient wie, komu ufać?',
      alt: 'Czterej klienci, którym się udało.',
      rows: [{ name: '-D…trustStore', desc: 'plik wskazany opcją', tag: 'cała Java', tone: 'host' }, { name: 'app-trust.p12 w kodzie', desc: 'plik wczytany w kodzie', tag: 'jeden klient', tone: 'ok' }, { name: 'merged', desc: 'cacerts + CA firmy w pamięci', tag: 'jeden klient', tone: 'ok' }, { name: 'sam liść', desc: 'jeden certyfikat', tag: 'do rotacji', tone: 'no' }],
      note: 'Opcja -D nie działa na klienta z własnym plikiem.' }] },
  ],
  '08': [
    { plik: 'slowo', pytania: [61, 81, 83, 85, 87, 89, 91, 93, 95], svg: ['warstwy', {
      title: 'Kto przerwał rozmowę?',
      alt: 'Szukaj słów „Received fatal alert”.',
      rows: [{ name: 'nie ma ich', desc: 'Java odrzuciła certyfikat', tag: 'klient', tone: 'net' }, { name: 'są', desc: 'alert przyszedł z drugiej strony', tag: 'serwer', tone: 'host' }],
      note: 'Kto zgłasza błąd, nie zawsze go popełnił.' }] },
    { plik: 'komunikaty', pytania: [62, 69, 70, 71], svg: ['warstwy', {
      title: 'Jedno słowo, jedna przyczyna',
      alt: 'Certyfikat odrzuciła Java.',
      rows: [{ name: 'path building', desc: 'brak drogi do zaufanego CA', tag: 'łańcuch', tone: 'no' }, { name: 'validity check', desc: 'minęła albo jeszcze nie nadeszła', tag: 'data', tone: 'no' }, { name: 'No subject alternative', desc: 'inna nazwa niż w adresie', tag: 'nazwa', tone: 'no' }, { name: 'Extended key usage', desc: 'wydany do czego innego', tag: 'cel', tone: 'no' }],
      note: 'Szczegóły są niżej, pod „Caused by”.' }] },
    { plik: 'alerty', pytania: [64, 65, 66, 67, 68, 78], svg: ['warstwy', {
      title: 'Co mówi alert?',
      alt: 'Druga strona widzi tylko to jedno słowo.',
      rows: [{ name: 'protocol_version', desc: 'brak wspólnej wersji', tag: '70', tone: 'no' }, { name: 'handshake_failure', desc: 'brak wspólnych ustawień', tag: '40', tone: 'no' }, { name: 'certificate_required', desc: 'klient nic nie pokazał', tag: '116', tone: 'no' }, { name: 'unknown_ca', desc: 'nieznany urząd', tag: '48', tone: 'no' }, { name: 'unrecognized_name', desc: 'nieznana nazwa', tag: '112', tone: 'no' }, { name: 'certificate_unknown', desc: 'inny kłopot z certyfikatem', tag: '46', tone: 'no' }],
      note: 'Numery pochodzą z listy alertów TLS.' }] },
    { plik: 'pkix', pytania: [4, 5, 6, 7, 8, 9, 72, 97, 98], svg: ['warstwy', {
      title: 'PKIX: ten sam komunikat, trzy przyczyny',
      alt: 'Rozstrzyga openssl -showcerts.',
      rows: [{ name: 'obcy issuer, 1 sztuka', desc: 'brak pośredniego', tag: 'napraw serwer', tone: 'no' }, { name: 'issuer = subject', desc: 'podpisał sam siebie', tag: 'inny certyfikat', tone: 'no' }, { name: 'pełny łańcuch', desc: 'klient nie zna roota', tag: 'truststore', tone: 'host' }],
      note: 'Komunikat Javy jest za każdym razem taki sam.' }] },
    { plik: 'droga', pytania: [1, 2, 3, 80], svg: ['warstwy', {
      title: 'Ten sam adres, inna droga',
      alt: 'Sprawdzaj z miejsca, gdzie działa aplikacja.',
      rows: [{ name: 'laptop', desc: 'inne proxy, DNS i lista CA', tag: 'inny obraz', tone: 'host' }, { name: 'staging', desc: 'prosto do API', tag: 'działa', tone: 'ok' }, { name: 'produkcja', desc: 'przez proxy z innym certyfikatem', tag: 'PKIX', tone: 'no' }],
      note: 'Użyj -showcerts i -servername.' }] },
    { plik: 'data', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Gdzie sprawdzić datę?',
      alt: 'Klient widzi tylko to, co podaje serwer.',
      rows: [{ name: 'plik na dysku', desc: 'nowy: ważny', tag: 'uspokaja', tone: 'host' }, { name: 'serwer w pamięci', desc: 'stary: wygasł o 01:00', tag: 'prawda', tone: 'no' }],
      note: 'openssl s_client … | openssl x509 -noout -dates' }] },
    { plik: 'zegar', pytania: [13, 14, 15], svg: ['przeplyw', {
      title: 'Certyfikat z przyszłości',
      alt: 'Zegar klienta stoi w tyle.',
      steps: [{ code: 'CA', lines: ['wydało', '22 grudnia'], tone: 'net' }, { code: 'serwer', lines: ['dziś jest', '23 grudnia'], tone: 'ok' }, { code: 'klient', lines: ['u niego jest', '21 grudnia'], tone: 'no' }, { code: 'NTP', lines: ['pilnuje', 'zegara'], tone: 'ok' }],
      note: 'Porównuj czas w GMT.' }] },
    { plik: 'nazwa', pytania: [16, 17, 18, 19, 20, 21], svg: ['warstwy', {
      title: 'Czego szuka klient?',
      alt: 'W SAN jest tylko DNS:api.atlas.test.',
      rows: [{ name: 'api.atlas.test', desc: 'jest na liście', tag: 'działa', tone: 'ok' }, { name: 'old-api.atlas.test', desc: 'nie ma na liście', tag: 'błąd nazwy', tone: 'no' }, { name: '10.1.30.5', desc: 'brak wpisu IP', tag: 'błąd nazwy', tone: 'no' }],
      note: 'Sam rekord DNS nie naprawi certyfikatu.' }] },
    { plik: 'wersje', pytania: [25, 26, 27, 92], svg: ['warstwy', {
      title: 'Czy mają wspólną wersję?',
      alt: 'Serwer zna najwyżej TLS 1.2.',
      rows: [{ name: 'klient: tylko 1.3', desc: 'nic wspólnego', tag: 'odmowa', tone: 'no' }, { name: 'klient: 1.2 i 1.3', desc: 'wspólne 1.2', tag: 'działa', tone: 'ok' }, { name: 'klient: 1.0', desc: 'nie rób tego', tag: 'słabe', tone: 'no' }],
      note: 'Sprawdź: -tls1_3 i -tls1_2' }] },
    { plik: 'szyfry', pytania: [28, 29, 30, 94], svg: ['warstwy', {
      title: 'Szyfr i klucz muszą do siebie pasować',
      alt: 'TLS 1.2, serwer ma klucz RSA.',
      rows: [{ name: 'ECDHE_ECDSA_…', desc: 'wymaga klucza EC', tag: 'nie pasuje', tone: 'no' }, { name: 'ECDHE_RSA_…', desc: 'wymaga klucza RSA', tag: 'pasuje', tone: 'ok' }],
      note: 'Klient powinien znać oba rodzaje.' }] },
    { plik: 'mtls', pytania: [31, 32, 33, 76, 96], svg: ['przeplyw', {
      title: 'Gdzie urywa się mTLS?',
      alt: 'Klient też musi się przedstawić.',
      steps: [{ code: 'serwer', lines: ['pokazuje', 'certyfikat'], tone: 'ok' }, { code: 'serwer', lines: ['prosi o', 'certyfikat klienta'], tone: 'net' }, { code: 'klient', lines: ['nie ma', 'keystore'], tone: 'no' }, { code: 'serwer', lines: ['certificate_', 'required'], tone: 'no' }],
      note: 'Truststore nie zastąpi keystore.' }] },
    { plik: 'obceca', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co pokazał klient?',
      alt: 'Dwa różne alerty.',
      rows: [{ name: 'nic', desc: 'brak keystore', tag: 'cert. required', tone: 'no' }, { name: 'certyfikat z obcego CA', desc: 'serwer nie zna urzędu', tag: 'unknown_ca', tone: 'no' }, { name: 'certyfikat z listy', desc: 'serwer zna urząd', tag: 'działa', tone: 'ok' }],
      note: 'Lista: Acceptable client certificate CA names.' }] },
    { plik: 'instancje', pytania: [37, 38, 39, 100], svg: ['warstwy', {
      title: 'Dlaczego błąd co trzeci raz?',
      alt: 'Balancer rozdziela po kolei.',
      rows: [{ name: 'instancja 1', desc: 'nowy certyfikat', tag: 'działa', tone: 'ok' }, { name: 'instancja 2', desc: 'nowy certyfikat', tag: 'działa', tone: 'ok' }, { name: 'instancja 3', desc: 'stary certyfikat', tag: 'expired', tone: 'no' }],
      note: 'Sprawdź każdą osobno, z tą samą nazwą.' }] },
    { plik: 'sni', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Co zrobi serwer z nieznaną nazwą?',
      alt: 'Zależy od ustawień.',
      rows: [{ name: 'odmówi', desc: 'alert unrecognized_name', tag: 'jasny błąd', tone: 'ok' }, { name: 'poda domyślny', desc: 'cudzy certyfikat', tag: 'błąd nazwy', tone: 'host' }],
      note: 'Porównaj SNI z listą nazw na serwerze.' }] },
    { plik: 'trustall', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Co daje „trust all”?',
      alt: 'Błąd znika razem z ochroną.',
      steps: [{ code: 'przed', lines: ['zły certyfikat:', 'odmowa'], tone: 'ok' }, { code: 'hotfix', lines: ['nikt nie', 'sprawdza'], tone: 'no' }, { code: 'napastnik', lines: ['podaje', 'własny'], tone: 'no' }, { code: 'Java', lines: ['łączy się', 'z napastnikiem'], tone: 'no' }],
      note: 'Usuń, napraw przyczynę, dodaj regułę w CI.' }] },
    { plik: 'plik', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Którą listę czyta Java?',
      alt: 'CA dodano do innego pliku.',
      rows: [{ name: '/app/trust.p12', desc: 'tu dodano CA', tag: 'nikt nie czyta', tone: 'host' }, { name: '/etc/ca/old.p12', desc: 'wskazany przez zmienną', tag: 'bez nowego CA', tone: 'no' }],
      note: 'W logu szukaj „trustStore is:”.' }] },
    { plik: 'proxy', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto podpisał certyfikat Google?',
      alt: 'Proxy otwiera ruch i zamyka go własnym kluczem.',
      rows: [{ name: 'w domu', desc: 'publiczne CA', tag: 'bez proxy', tone: 'ok' }, { name: 'w firmie', desc: 'CA firmy', tag: 'jest proxy', tone: 'no' }, { name: 'przeglądarka', desc: 'zna CA firmy z systemu', tag: 'działa', tone: 'ok' }, { name: 'Java', desc: 'ma własną listę', tag: 'PKIX', tone: 'no' }],
      note: 'CA proxy dodaj tylko na laptopach.' }] },
    { plik: 'ogniwo', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Które ogniwo wygasło?',
      alt: 'Każde ma własną datę.',
      rows: [{ name: 'liść', desc: 'do 2027-03-01', tag: 'ważny', tone: 'ok' }, { name: 'pośredni', desc: 'do 2026-12-20', tag: 'wygasł', tone: 'no' }, { name: 'root', desc: 'do 2036-11-01', tag: 'ważny', tone: 'ok' }],
      note: 'openssl x509 czyta tylko pierwszy z pliku.' }] },
    { plik: 'java8', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Java 8 to wiele wersji',
      alt: 'Serwer zostawił tylko TLS 1.3.',
      rows: [{ name: '8u202', desc: 'nie zna 1.3', tag: 'odmowa', tone: 'no' }, { name: '8u261', desc: 'zna, ale klient ma wyłączone', tag: 'trzeba włączyć', tone: 'host' }, { name: '8u341 i nowsze', desc: 'klient używa sam', tag: 'działa', tone: 'ok' }],
      note: 'W zgłoszeniu podaj pełny numer.' }] },
    { plik: 'zgloszenie', pytania: [58, 59, 60, 99], svg: ['warstwy', {
      title: 'Co wpisać do zgłoszenia?',
      alt: 'Te dane wystarczą na początek.',
      rows: [{ name: 'wyjątek', desc: 'całość, razem z „Caused by”', tag: 'kto i co', tone: 'ok' }, { name: 's_client -showcerts', desc: 'z hosta aplikacji', tag: 'co wysłał serwer', tone: 'ok' }, { name: 'wersja Javy', desc: 'pełny numer', tag: 'co umie klient', tone: 'ok' }, { name: 'jak często', desc: 'zawsze czy co n-ty raz', tag: 'gdzie szukać', tone: 'ok' }],
      note: 'Kluczy i haseł nie wysyłaj.' }] },
    { plik: 'kto', pytania: [75, 82, 84, 86, 88, 90], svg: ['warstwy', {
      title: 'Kto ma to naprawić?',
      alt: 'Prawie zawsze właściciel serwera.',
      rows: [{ name: 'brak pośredniego', desc: 'plik fullchain', tag: 'serwer', tone: 'no' }, { name: 'wygasł', desc: 'odnowienie', tag: 'serwer', tone: 'no' }, { name: 'zły cel', desc: 'certyfikat z serverAuth', tag: 'serwer', tone: 'no' }, { name: 'zła nazwa', desc: 'SAN albo adres', tag: 'serwer / klient', tone: 'host' }, { name: 'samopodpisany', desc: 'inny CA albo zaufanie', tag: 'serwer / klient', tone: 'host' }],
      note: 'Klient nie naprawi cudzego łańcucha.' }] },
    { plik: 'narzedzia', pytania: [63, 73, 74], svg: ['warstwy', {
      title: 'Co pokaże narzędzie?',
      alt: 'Każde patrzy z innego miejsca.',
      rows: [{ name: 's_client -showcerts', desc: 'co wysłał serwer', tag: 'sieć', tone: 'ok' }, { name: 'javax.net.debug', desc: 'co zrobiła z tym Java', tag: 'klient', tone: 'ok' }, { name: 'keytool -list', desc: 'co jest w pliku', tag: 'dysk', tone: 'host' }],
      note: 'W skryptach dodaj -verify_return_error.' }] },
  ],
  '09': [
    { plik: 'alerty', pytania: [1, 2, 3, 4, 5, 6, 10, 11, 12, 63, 64, 65, 66], svg: ['warstwy', {
      title: 'Co było nie tak z certyfikatem klienta?',
      alt: 'Każdy błąd ma własny alert.',
      rows: [{ name: 'nic nie wysłał', desc: 'brak keystore albo nie to CA', tag: 'cert. required', tone: 'no' }, { name: 'obce CA', desc: 'serwer nie zna wystawcy', tag: 'unknown_ca', tone: 'no' }, { name: 'minęła data', desc: 'rotacja nie zadziałała', tag: 'cert. expired', tone: 'no' }, { name: 'tylko serverAuth', desc: 'zły cel', tag: 'unsupported_cert', tone: 'no' }],
      note: 'Wyniki z laboratorium, TLS 1.3.' }] },
    { plik: 'dwaprogi', pytania: [13, 14, 15, 73, 76, 77, 78, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92], svg: ['warstwy', {
      title: 'Dwa progi: kto to i co mu wolno',
      alt: 'Sześciu klientów z laboratorium.',
      rows: [{ name: '4 złe certyfikaty', desc: 'nie przeszły TLS', tag: 'alert', tone: 'no' }, { name: 'billing', desc: 'przeszedł TLS, nie ma roli', tag: '403', tone: 'host' }, { name: 'reports', desc: 'przeszedł TLS, może czytać', tag: 'dostęp', tone: 'ok' }],
      note: 'Aplikacja widzi tylko tych, którzy przeszli TLS.' }] },
    { plik: 'rotacja', pytania: [7, 8, 9, 93, 94], svg: ['przeplyw', {
      title: 'Certyfikat na 24 godziny',
      alt: 'Zapas to 8 godzin.',
      steps: [{ code: '0 h', lines: ['nowy', 'certyfikat'], tone: 'ok' }, { code: '16 h', lines: ['próba', 'odnowienia'], tone: 'net' }, { code: '16–24 h', lines: ['czas na', 'naprawę'], tone: 'host' }, { code: '24 h', lines: ['koniec:', 'odmowa'], tone: 'no' }],
      note: '30 usług × 1,5 = 45 odnowień dziennie.' }] },
    { plik: 'ktowejdzie', pytania: [16, 17, 18, 70, 95], svg: ['warstwy', {
      title: 'Kogo wpuści truststore serwera?',
      alt: 'Każde CA z listy może wpuścić, kogo chce.',
      rows: [{ name: 'cacerts', desc: 'ponad 100 publicznych CA', tag: 'obcy wejdą', tone: 'no' }, { name: 'tylko CA usług', desc: 'jedno, Twoje', tag: 'tylko swoi', tone: 'ok' }],
      note: 'Test z dobrym klientem tego nie wykryje.' }] },
    { plik: 'tozsamosc', pytania: [19, 20, 21, 68, 69, 71, 75, 96], svg: ['warstwy', {
      title: 'Skąd wziąć nazwę usługi?',
      alt: 'Spring Security domyślnie bierze CN.',
      rows: [{ name: 'CN=reports', desc: 'dowolny napis', tag: 'słabe', tone: 'no' }, { name: 'SAN URI', desc: 'spiffe://atlas.test/ns/app/sa/reports', tag: 'dobre', tone: 'ok' }, { name: 'nagłówek', desc: 'wpisuje sam klient', tag: 'nic nie warte', tone: 'no' }],
      note: 'SPIFFE ID: domena, przestrzeń, konto.' }] },
    { plik: 'tryby', pytania: [22, 23, 24, 67], svg: ['warstwy', {
      title: 'Klient przychodzi bez certyfikatu',
      alt: 'Zależy od client-auth.',
      rows: [{ name: 'need', desc: 'serwer kończy w TLS', tag: 'odmowa', tone: 'ok' }, { name: 'want + reguła', desc: 'aplikacja wymaga tożsamości', tag: '401 lub 403', tone: 'ok' }, { name: 'want bez reguły', desc: 'nikt nie pyta', tag: 'otwarte', tone: 'no' }, { name: 'none', desc: 'serwer nawet nie prosi', tag: 'otwarte', tone: 'no' }],
      note: 'Sprawdź: wywołaj adres bez certyfikatu.' }] },
    { plik: 'naglowek', pytania: [25, 26, 27, 72, 97, 98], svg: ['przeplyw', {
      title: 'Kto wpisał nagłówek?',
      alt: 'Aplikacja tego nie odróżni.',
      steps: [{ code: 'przez nginx', lines: ['sprawdza i', 'nadpisuje'], tone: 'ok' }, { code: 'aplikacja', lines: ['ufa', 'nagłówkowi'], tone: 'net' }, { code: 'z boku', lines: ['napastnik wpisuje', 'co chce'], tone: 'no' }, { code: 'zamknięte', lines: ['NetworkPolicy', 'lub mTLS'], tone: 'ok' }],
      note: 'Trzeba i nadpisywać, i zamknąć boczną drogę.' }] },
    { plik: 'zmianaca', pytania: [28, 29, 30, 79], svg: ['przeplyw', {
      title: 'Jak zmienić CA usług?',
      alt: 'Serwery pierwsze, usuwanie ostatnie.',
      steps: [{ code: '1. serwery', lines: ['stare CA', '+ nowe CA'], tone: 'ok' }, { code: '2. klienci', lines: ['nowe certyfikaty', 'po kolei'], tone: 'net' }, { code: '3. serwery', lines: ['usuń', 'stare CA'], tone: 'ok' }, { code: 'za wcześnie', lines: ['stary klient:', 'unknown_ca'], tone: 'no' }],
      note: 'Stare certyfikaty są wtedy nadal ważne.' }] },
    { plik: 'przeladuj', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto zauważy nowy plik?',
      alt: 'Spring Boot z reload-on-update.',
      rows: [{ name: 'serwer Tomcat, Netty', desc: 'bierze nowy sam', tag: 'działa', tone: 'ok' }, { name: 'klient HTTP', desc: 'pamięta certyfikat ze startu', tag: 'stary', tone: 'no' }, { name: 'klient od nowa', desc: 'kod w addBundleUpdateHandler', tag: 'działa', tone: 'ok' }, { name: 'sidecar', desc: 'robi to poza aplikacją', tag: 'działa', tone: 'ok' }],
      note: 'Klienta trzeba zbudować jeszcze raz.' }] },
    { plik: 'slad', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co zapisać w logu?',
      alt: 'Szukamy, kto zatwierdził wypłatę.',
      rows: [{ name: '10.244.3.17', desc: 'adres poda, już nie istnieje', tag: 'nic nie mówi', tone: 'no' }, { name: 'numer certyfikatu', desc: 'zmienia się przy rotacji', tag: 'trudne', tone: 'host' }, { name: 'SPIFFE ID', desc: 'zawsze to samo', tag: 'kto to był', tone: 'ok' }],
      note: 'Dodaj pole przez MDC.' }] },
    { plik: 'istio', pytania: [37, 38, 39, 74], svg: ['warstwy', {
      title: 'Co przyjmie sidecar?',
      alt: 'PeerAuthentication w Istio.',
      rows: [{ name: 'PERMISSIVE', desc: 'mTLS i zwykły ruch', tag: 'na przejście', tone: 'host' }, { name: 'STRICT', desc: 'tylko mTLS', tag: 'cel', tone: 'ok' }, { name: 'DISABLE', desc: 'bez mTLS', tag: 'wyłączone', tone: 'no' }, { name: 'UNSET', desc: 'ustawienie z góry', tag: 'sprawdź', tone: 'net' }],
      note: 'Ustawienie bliższe aplikacji wygrywa.' }] },
    { plik: 'cicho', pytania: [40, 41, 42, 61, 99, 100], svg: ['przeplyw', {
      title: 'Dlaczego klient nic nie wysłał?',
      alt: 'Serwer mówi, jakie CA przyjmie.',
      steps: [{ code: 'serwer', lines: ['chcę CA:', 'Partner Root'], tone: 'net' }, { code: 'klient', lines: ['mam od:', 'Atlas'], tone: 'host' }, { code: 'klient', lines: ['nie pasuje:', 'pusta lista'], tone: 'no' }, { code: 'serwer', lines: ['certificate_', 'required'], tone: 'no' }],
      note: 'unknown_ca przyszłoby, gdyby coś wysłał.' }] },
    { plik: 'klucze', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Jaki klucz jest dość długi?',
      alt: 'Liczby RSA i EC to różne skale.',
      rows: [{ name: 'RSA 1024', desc: 'za krótki', tag: 'wymień', tone: 'no' }, { name: 'RSA 2048', desc: 'minimum', tag: 'dobry', tone: 'ok' }, { name: 'EC P-256', desc: 'krótki, szybki, mocny', tag: 'dobry', tone: 'ok' }],
      note: 'Klucza nie da się wydłużyć, trzeba nowy.' }] },
    { plik: 'baza', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Cztery ustawienia sterownika PostgreSQL',
      alt: 'Dwa mówią, kim jesteś. Dwa, komu ufasz.',
      rows: [{ name: 'sslcert', desc: 'certyfikat aplikacji', tag: 'kim jestem', tone: 'ok' }, { name: 'sslkey', desc: 'klucz aplikacji (PK8)', tag: 'kim jestem', tone: 'ok' }, { name: 'sslrootcert', desc: 'CA bazy', tag: 'komu ufam', tone: 'net' }, { name: 'sslmode=verify-full', desc: 'sprawdź CA i nazwę', tag: 'komu ufam', tone: 'net' }],
      note: 'Hasło nie zastąpi certyfikatu.' }] },
    { plik: 'wspolny', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Pięć usług, jeden keystore',
      alt: 'W logu wszystkie wyglądają tak samo.',
      rows: [{ name: 'wspólny', desc: 'kto to zrobił?', tag: 'nie wiadomo', tone: 'no' }, { name: 'wspólny', desc: 'odebrać prawo jednej?', tag: 'nie da się', tone: 'no' }, { name: 'osobne', desc: 'kto to zrobił?', tag: 'wiadomo', tone: 'ok' }, { name: 'osobne', desc: 'odebrać prawo jednej?', tag: 'można', tone: 'ok' }],
      note: 'Porównaj odciski certyfikatów.' }] },
    { plik: 'kradziez', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Jak długo działa skradziony klucz?',
      alt: 'Serwer nie sprawdza odwołań.',
      rows: [{ name: 'certyfikat na 30 dni', desc: 'działa do końca', tag: 'do 30 dni', tone: 'no' }, { name: 'certyfikat na 24 h', desc: 'działa do końca', tag: 'do 24 h', tone: 'host' }, { name: 'blokada w aplikacji', desc: 'odmowa dla tej tożsamości', tag: 'od razu', tone: 'ok' }],
      note: 'Odetnij też możliwość pobrania nowego.' }] },
    { plik: 'wdwiestrony', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Czy sprawdzają się obie strony?',
      alt: 'W klastrze wszyscy mają to samo CA.',
      rows: [{ name: 'serwer pyta klienta', desc: 'kto to?', tag: 'jest', tone: 'ok' }, { name: 'klient pyta serwer', desc: 'kto podpisał?', tag: 'jest', tone: 'ok' }, { name: 'klient pyta serwer', desc: 'czy to ta usługa?', tag: 'brak', tone: 'no' }],
      note: 'Podstaw serwer z inną nazwą i sprawdź.' }] },
    { plik: 'testy', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Jakim klientem testować?',
      alt: 'Zamek sprawdza się złym kluczem.',
      rows: [{ name: 'dobry', desc: 'ma przejść', tag: '200', tone: 'net' }, { name: 'bez certyfikatu', desc: 'sprawdza need', tag: 'odmowa w TLS', tone: 'ok' }, { name: 'z obcego CA', desc: 'sprawdza truststore', tag: 'odmowa w TLS', tone: 'ok' }, { name: 'bez roli', desc: 'sprawdza uprawnienia', tag: '403', tone: 'ok' }],
      note: 'Sam dobry klient przejdzie i przez otwarte drzwi.' }] },
    { plik: 'przebieg', pytania: [62, 80], svg: ['przeplyw', {
      title: 'Kiedy klient dowie się o odmowie?',
      alt: 'W TLS 1.3 dopiero przy czytaniu.',
      steps: [{ code: 'serwer', lines: ['prosi o', 'certyfikat'], tone: 'net' }, { code: 'klient', lines: ['certyfikat, podpis,', 'Finished'], tone: 'ok' }, { code: 'klient', lines: ['„gotowe”,', 'wysyła żądanie'], tone: 'host' }, { code: 'serwer', lines: ['odmowa', 'przy odczycie'], tone: 'no' }],
      note: 'Podpis dowodzi, że klient ma klucz.' }] },
  ],
  '10': [
    { plik: 'petla', pytania: [1, 2, 3, 71, 76, 83, 84, 99], svg: ['przeplyw', {
      title: 'Skąd się bierze pętla?',
      alt: 'Klient cały czas używa HTTPS.',
      steps: [{ code: 'klient', lines: ['https://…/secure', 'do proxy'], tone: 'ok' }, { code: 'proxy', lines: ['odszyfrowuje,', 'dalej http'], tone: 'net' }, { code: 'aplikacja', lines: ['widzi http:', '„wróć po https”'], tone: 'no' }, { code: 'klient', lines: ['wraca na ten', 'sam adres'], tone: 'no' }],
      note: 'Lekarstwo: aplikacja czyta X-Forwarded-Proto.' }] },
    { plik: 'schemat', pytania: [4, 5, 6, 13, 14, 15, 52, 53, 54], svg: ['warstwy', {
      title: 'Co psuje się, gdy aplikacja widzi http?',
      alt: 'Jedna przyczyna, kilka objawów.',
      rows: [{ name: 'linki', desc: 'http://api.atlas.test/…', tag: 'jawny krok', tone: 'no' }, { name: 'po zalogowaniu', desc: 'Location: http://…/home', tag: 'jawny krok', tone: 'no' }, { name: 'ciasteczko', desc: 'bez Secure', tag: 'może wyciec', tone: 'no' }, { name: 'forward headers', desc: 'aplikacja widzi https', tag: 'naprawia trzy', tone: 'ok' }],
      note: 'Łatanie każdego objawu osobno nie wystarczy.' }] },
    { plik: 'adres', pytania: [7, 8, 9, 77], svg: ['warstwy', {
      title: 'Jaki adres widzi aplikacja?',
      alt: 'Do aplikacji łączy się proxy.',
      rows: [{ name: 'bez zaufania', desc: 'adres z gniazda, czyli proxy', tag: '127.0.0.1', tone: 'no' }, { name: 'z zaufaniem', desc: 'X-Forwarded-For od proxy', tag: '203.0.113.50', tone: 'ok' }],
      note: 'Wynik z laboratorium.' }] },
    { plik: 'komuwierzyc', pytania: [10, 11, 12, 43, 44, 45, 70, 80], svg: ['warstwy', {
      title: 'Komu uwierzy aplikacja?',
      alt: 'Tomcat: internal-proxies.',
      rows: [{ name: '.*', desc: 'każdemu', tag: 'każdy oszuka', tone: 'no' }, { name: 'domyślnie', desc: 'adresom prywatnym i lokalnym', tag: 'swoim', tone: 'host' }, { name: 'adresy proxy', desc: 'tylko Twoim', tag: 'najlepiej', tone: 'ok' }],
      note: 'Balancer z publicznym IP trzeba dopisać.' }] },
    { plik: 'hsts', pytania: [16, 17, 18, 66], svg: ['warstwy', {
      title: 'Użytkownik wpisuje adres bez https',
      alt: 'Kto zamieni http na https?',
      rows: [{ name: 'samo 301', desc: 'serwer, po jawnym pytaniu', tag: 'ryzyko', tone: 'no' }, { name: 'HSTS, kolejny raz', desc: 'przeglądarka, od razu', tag: 'bezpiecznie', tone: 'ok' }, { name: 'HSTS, pierwszy raz', desc: 'jeszcze nie zna strony', tag: 'ryzyko', tone: 'host' }, { name: 'lista preload', desc: 'przeglądarka zna ją od zera', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'HSTS liczy się tylko z odpowiedzi po HTTPS.' }] },
    { plik: 'subdomeny', pytania: [19, 20, 21, 22, 23, 24, 98], svg: ['warstwy', {
      title: 'Kogo obejmie includeSubDomains?',
      alt: 'Każdą nazwę pod domeną.',
      rows: [{ name: 'www.atlas.test', desc: 'ma HTTPS', tag: 'działa', tone: 'ok' }, { name: 'api.atlas.test', desc: 'ma HTTPS', tag: 'działa', tone: 'ok' }, { name: 'intranet.atlas.test', desc: 'tylko HTTP', tag: 'przestaje', tone: 'no' }, { name: 'stara.atlas.test', desc: 'tylko HTTP, zapomniana', tag: 'przestaje', tone: 'no' }],
      note: 'Najpierw HTTPS wszędzie, potem to słowo.' }] },
    { plik: 'tryby', pytania: [25, 26, 27, 28, 29, 30, 61, 62, 63, 95, 96, 100], svg: ['warstwy', {
      title: 'Trzy tryby TLS na proxy',
      alt: 'Kto widzi treść i co jest szyfrowane?',
      rows: [{ name: 'terminacja', desc: 'WAF działa, dalej jawnie', tag: 'pół drogi', tone: 'host' }, { name: 'passthrough', desc: 'WAF ślepy, szyfr do końca', tag: 'cała droga', tone: 'net' }, { name: 're-encryption', desc: 'WAF działa, szyfr od nowa', tag: 'cała droga', tone: 'ok' }],
      note: 'Przy re-encryption sprawdzaj certyfikat aplikacji.' }] },
    { plik: 'acme', pytania: [31, 32, 33, 79], svg: ['warstwy', {
      title: 'Czy urząd dostanie plik?',
      alt: 'HTTP-01 zaczyna się na porcie 80.',
      rows: [{ name: 'plik z portu 80', desc: 'wyjątek w nginx', tag: 'tak', tone: 'ok' }, { name: '301 na https', desc: 'plik jest i tam', tag: 'tak', tone: 'ok' }, { name: '301 na https', desc: 'odpowiada aplikacja: 404', tag: 'nie', tone: 'no' }, { name: '301 na port 8443', desc: 'urząd tam nie pójdzie', tag: 'nie', tone: 'no' }],
      note: 'Certyfikatu po drodze Let’s Encrypt nie sprawdza.' }] },
    { plik: 'reload', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Certyfikat nowy, a w sieci stary',
      alt: 'nginx trzyma go w pamięci.',
      steps: [{ code: 'certbot', lines: ['nowy plik', 'na dysku'], tone: 'ok' }, { code: 'nginx', lines: ['nadal stary', 'w pamięci'], tone: 'no' }, { code: 'reload', lines: ['czyta plik', 'od nowa'], tone: 'net' }, { code: 'sieć', lines: ['widać nową', 'datę'], tone: 'ok' }],
      note: 'Reload nie zrywa połączeń.' }] },
    { plik: 'spring', pytania: [37, 38, 39, 75], svg: ['warstwy', {
      title: 'Czy Spring Boot zauważy nowy plik?',
      alt: 'Certyfikat serwera, Tomcat lub Netty.',
      rows: [{ name: 'server.ssl.key-store', desc: 'czyta raz, na starcie', tag: 'restart', tone: 'no' }, { name: 'SSL bundle 3.1', desc: 'bez przeładowania', tag: 'restart', tone: 'no' }, { name: 'SSL bundle 3.2+', desc: 'reload-on-update: true', tag: 'sam', tone: 'ok' }],
      note: 'Trzeba i wersji, i ustawienia.' }] },
    { plik: 'h2', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Gdzie wybiera się HTTP/2?',
      alt: 'Tylko na odcinku do proxy.',
      steps: [{ code: 'klient', lines: ['umiem h2', 'i http/1.1'], tone: 'net' }, { code: 'proxy', lines: ['ALPN:', 'wybiera h2'], tone: 'ok' }, { code: 'proxy', lines: ['do aplikacji', 'osobno'], tone: 'host' }, { code: 'aplikacja', lines: ['może mieć', 'http/1.1'], tone: 'host' }],
      note: 'Pytaj proxy: openssl s_client -alpn h2.' }] },
    { plik: 'xff', pytania: [46, 47, 48, 93, 94], svg: ['przeplyw', {
      title: 'Który adres to klient?',
      alt: 'Czytaj od prawej i skreślaj swoje.',
      steps: [{ code: 'fałszywy wpis', lines: ['klient mógł', 'dodać sam'], tone: 'no' }, { code: '203.0.113.50', lines: ['pierwszy obcy:', 'to klient'], tone: 'ok' }, { code: '198.51.100.7', lines: ['CDN,', 'skreśl'], tone: 'host' }, { code: '10.20.0.11', lines: ['nginx, dzwoni', 'do aplikacji'], tone: 'host' }],
      note: 'Kolejność na liście: najstarszy wpis z lewej.' }] },
    { plik: 'port80', pytania: [55, 56, 57, 72], svg: ['warstwy', {
      title: 'Co odpowiada port 80?',
      alt: 'curl -I http://domena/',
      rows: [{ name: '200', desc: 'cała strona jawnie', tag: 'źle', tone: 'no' }, { name: '301 na https', desc: 'tylko odsyła', tag: 'dobrze', tone: 'ok' }, { name: 'brak odpowiedzi', desc: 'stare linki nie działają', tag: 'bezpiecznie', tone: 'host' }],
      note: 'Przeglądarka z HSTS tego nie pokaże.' }] },
    { plik: 'naglowki', pytania: [64, 65, 69], svg: ['warstwy', {
      title: 'Co proxy mówi aplikacji?',
      alt: 'Każdy nagłówek odpowiada na inne pytanie.',
      rows: [{ name: 'X-Forwarded-Proto', desc: 'http czy https?', tag: 'schemat', tone: 'ok' }, { name: 'X-Forwarded-For', desc: 'kto dzwoni?', tag: 'adres klienta', tone: 'net' }, { name: 'X-Forwarded-Host', desc: 'pod jaką nazwą?', tag: 'host', tone: 'host' }, { name: 'Forwarded', desc: 'wszystko naraz', tag: 'RFC 7239', tone: 'brak' }],
      note: 'Aplikacja musi chcieć je czytać.' }] },
    { plik: 'login', pytania: [81, 82, 85, 86, 87, 88, 89, 90, 91, 92], svg: ['przeplyw', {
      title: '/login bez zaufania do proxy',
      alt: 'Kod mówi, kto odpowiedział.',
      steps: [{ code: '302', lines: ['backend: idź na', 'http://…/home'], tone: 'no' }, { code: '301', lines: ['proxy: wróć', 'na https'], tone: 'host' }, { code: '200', lines: ['backend:', 'strona'], tone: 'ok' }, { code: 'z zaufaniem', lines: ['od razu https:', '302 i 200'], tone: 'ok' }],
      note: 'Drugi krok poszedł jawnie, choć wynik był dobry.' }] },
    { plik: 'sek', pytania: [67, 97], svg: ['warstwy', {
      title: 'max-age w dniach',
      alt: '86400 sekund to jedna doba.',
      rows: [{ name: '300', desc: '5 minut', tag: 'na próbę', tone: 'net' }, { name: '86400', desc: '1 dzień', tag: 'na próbę', tone: 'net' }, { name: '2592000', desc: '30 dni', tag: 'za mało', tone: 'host' }, { name: '31536000', desc: '365 dni', tag: 'preload', tone: 'ok' }],
      note: 'Zaczynaj od małej liczby.' }] },
    { plik: 'linter', pytania: [49, 50, 51, 74, 78], svg: ['warstwy', {
      title: 'Sześć braków w działającej stronie',
      alt: 'Tyle znalazł linter w konfiguracji nginx.',
      rows: [{ name: 'TLS', desc: 'stare 1.0 i 1.1, brak 1.3', tag: '2', tone: 'no' }, { name: 'dla przeglądarki', desc: 'brak HSTS, brak łańcucha', tag: '2', tone: 'no' }, { name: 'do aplikacji', desc: 'brak nagłówka, jawny ruch', tag: '2', tone: 'no' }],
      note: 'Strona się otwierała, więc nikt nie widział.' }] },
    { plik: 'kto', pytania: [58, 59, 60, 73], svg: ['warstwy', {
      title: 'Kto odnawia certyfikat?',
      alt: 'Święta, w biurze nikogo nie ma.',
      rows: [{ name: 'człowiek', desc: 'ma urlop', tag: 'wygasa', tone: 'no' }, { name: 'automat bez alertu', desc: 'psuje się po cichu', tag: 'kiedyś wygaśnie', tone: 'host' }, { name: 'automat z alertem', desc: 'odnawia albo woła', tag: 'działa', tone: 'ok' }],
      note: 'Caddy robi to sam, od pierwszego dnia.' }] },
  ],
  '11': [
    { plik: 'macierz', pytania: [73, 74, 75, 77, 81, 83, 85, 87, 89], svg: ['warstwy', {
      title: 'Ile rotacji przeżył pin?',
      alt: 'v1: klucz A, I1. v2: klucz B, I1. v3: klucz C, I2.',
      rows: [{ name: 'liść A', desc: 'v1 tak, v2 nie, v3 nie', tag: '1 z 3', tone: 'no' }, { name: 'liść A + B', desc: 'v1 tak, v2 tak, v3 nie', tag: '2 z 3', tone: 'host' }, { name: 'pośredni I1', desc: 'v1 tak, v2 tak, v3 nie', tag: '2 z 3', tone: 'host' }, { name: 'root partnera', desc: 'v1 tak, v2 tak, v3 tak', tag: '3 z 3', tone: 'ok' }],
      note: 'Im wyżej w łańcuchu, tym trwalszy pin.' }] },
    { plik: 'mitm', pytania: [7, 8, 9, 70, 76, 82, 84, 86, 88, 90], svg: ['warstwy', {
      title: 'Certyfikat napastnika od innego zaufanego CA',
      alt: 'Nazwa i data się zgadzają.',
      rows: [{ name: 'bez pinningu', desc: 'CA jest zaufane', tag: 'przechodzi', tone: 'no' }, { name: 'z pinem', desc: 'klucza nie ma na liście', tag: 'odmowa', tone: 'ok' }, { name: 'truststore partnera', desc: 'obcego CA nie ma na liście', tag: 'odmowa', tone: 'ok' }],
      note: 'Każdy z pinów w laboratorium go zatrzymał.' }] },
    { plik: 'awaria', pytania: [1, 2, 3, 64, 80, 91], svg: ['przeplyw', {
      title: 'Dzień zmiany klucza',
      alt: 'Aplikacja jest już w telefonach.',
      steps: [{ code: 'wczoraj', lines: ['serwer: A', 'pin: A'], tone: 'ok' }, { code: 'dziś', lines: ['serwer: B', 'pin: A'], tone: 'no' }, { code: 'z zapasem', lines: ['serwer: B', 'piny: A, B'], tone: 'ok' }, { code: 'potem', lines: ['usuń A,', 'dodaj nowy zapas'], tone: 'net' }],
      note: 'Zapas musi być na liście przed zmianą.' }] },
    { plik: 'posredni', pytania: [4, 5, 6, 37, 38, 39, 69, 92, 99], svg: ['warstwy', {
      title: 'CA podpisało innym pośrednim',
      alt: 'Klucz partnera się nie zmienił.',
      rows: [{ name: 'pin R10', desc: 'teraz podpisuje R11', tag: 'pada', tone: 'no' }, { name: 'pin R11', desc: 'do następnej zmiany', tag: 'pada później', tone: 'host' }, { name: 'pin roota', desc: 'został ten sam', tag: 'działa', tone: 'ok' }, { name: 'truststore z rootem', desc: 'został ten sam', tag: 'działa', tone: 'ok' }],
      note: 'Publiczne CA zmieniają pośrednie regularnie.' }] },
    { plik: 'doklejony', pytania: [12, 51, 78], svg: ['przeplyw', {
      title: 'Z czym porównać pin?',
      alt: 'Łańcuch [Mitm, I1], JDK 25.',
      steps: [{ code: 'napastnik', lines: ['dokleja jawny', 'certyfikat I1'], tone: 'no' }, { code: 'Java', lines: ['pomija zbędny:', 'walidacja ok'], tone: 'host' }, { code: 'lista z serwera', lines: ['I1 jest:', 'pin pasuje'], tone: 'no' }, { code: 'ścieżka Javy', lines: ['I1 nie ma:', 'odmowa'], tone: 'ok' }],
      note: 'Serwer może przysłać, co chce.' }] },
    { plik: 'kolejnosc', pytania: [10, 11, 65, 96], svg: ['warstwy', {
      title: 'Wygasły certyfikat z dobrym kluczem',
      alt: 'Dwa zamki, nie jeden.',
      rows: [{ name: 'tylko pin', desc: 'klucz się zgadza', tag: 'przyjęty', tone: 'no' }, { name: 'walidacja, potem pin', desc: 'data minęła', tag: 'odrzucony', tone: 'ok' }],
      note: 'Pin nie wie nic o dacie ani nazwie.' }] },
    { plik: 'inspekcja', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Kto podpisał certyfikat serwera?',
      alt: 'Ta sama aplikacja, dwie sieci.',
      rows: [{ name: 'sieć domowa', desc: 'CA partnera', tag: 'działa', tone: 'ok' }, { name: 'sieć firmowa', desc: 'CA firmy, proxy otwiera szyfr', tag: 'odmowa', tone: 'no' }],
      note: 'Dla pinningu inspekcja wygląda jak atak.' }] },
    { plik: 'spki', pytania: [19, 20, 21, 61, 62, 63], svg: ['warstwy', {
      title: 'Odnowienie z tym samym kluczem',
      alt: 'Co się zmienia?',
      rows: [{ name: 'daty i numer', desc: 'są w certyfikacie', tag: 'nowe', tone: 'host' }, { name: 'pin certyfikatu', desc: 'liczony z całości', tag: 'inny', tone: 'no' }, { name: 'pin klucza (SPKI)', desc: 'liczony z samego klucza', tag: 'ten sam', tone: 'ok' }],
      note: 'Nowy klucz zmieni oba piny.' }] },
    { plik: 'raport', pytania: [22, 23, 24, 79], svg: ['warstwy', {
      title: 'Kto wie, że pin nie pasuje?',
      alt: 'Odmawia klient.',
      rows: [{ name: 'serwer', desc: 'widzi tylko rozłączenie', tag: 'nie wie', tone: 'no' }, { name: 'klient bez licznika', desc: 'odmówił po cichu', tag: 'nikt nie wie', tone: 'no' }, { name: 'klient z licznikiem', desc: 'tls.pin.mismatch', tag: 'alert', tone: 'ok' }],
      note: 'Skok u wszystkich to zwykle rotacja.' }] },
    { plik: 'hpkp', pytania: [25, 26, 27, 43, 44, 45, 66, 67, 68], svg: ['przeplyw', {
      title: 'Dlaczego HPKP zniknął?',
      alt: 'Przeglądarka pamiętała piny miesiącami.',
      steps: [{ code: 'nagłówek', lines: ['piny', 'na 60 dni'], tone: 'net' }, { code: 'błąd', lines: ['zły pin lub', 'zgubiony klucz'], tone: 'no' }, { code: 'odwiedzający', lines: ['strona', 'zamknięta'], tone: 'no' }, { code: 'dziś', lines: ['CAA i CT:', 'błąd da się cofnąć'], tone: 'ok' }],
      note: 'Napastnik mógł też podać własne piny.' }] },
    { plik: 'zapas', pytania: [28, 29, 30, 98], svg: ['warstwy', {
      title: 'Co musi istnieć przy zapasowym pinie?',
      alt: 'Pin to tylko połowa zapasu.',
      rows: [{ name: 'pin w aplikacji', desc: 'przyjmie klucz B', tag: 'jest', tone: 'ok' }, { name: 'klucz prywatny B', desc: 'serwer musi go mieć', tag: 'w sejfie', tone: 'ok' }, { name: 'procedura', desc: 'kto i jak go użyje', tag: 'spisana', tone: 'net' }],
      note: 'Pin bez klucza nikogo nie uratuje.' }] },
    { plik: 'opis', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Trzy skróty w kodzie, czyje?',
      alt: 'Ze skrótu nie da się tego odczytać.',
      rows: [{ name: 'oLIlMTVF…', desc: 'pasuje do I1', tag: 'pośredni', tone: 'ok' }, { name: 'hFTP9uDl…', desc: 'pasuje do roota', tag: 'zapas', tone: 'ok' }, { name: 'E662pWD/…', desc: 'pasuje do A', tag: 'stary liść', tone: 'host' }],
      note: 'Policz odciski partnera i porównaj.' }] },
    { plik: 'gdzie', pytania: [34, 35, 36, 46, 47, 48, 100], svg: ['warstwy', {
      title: 'Gdzie pin ma sens?',
      alt: 'Pytanie: kto wybiera listę zaufanych?',
      rows: [{ name: 'backend', desc: 'truststore z CA partnera', tag: 'bez pinu', tone: 'ok' }, { name: 'mTLS z własnym CA', desc: 'truststore już jest wąski', tag: 'bez pinu', tone: 'ok' }, { name: 'aplikacja mobilna', desc: 'urządzenie nie jest Twoje', tag: 'pin z zapasem', tone: 'host' }, { name: 'przeglądarka', desc: 'CAA i CT', tag: 'bez pinu', tone: 'net' }],
      note: 'Truststore nie wymaga kodu.' }] },
    { plik: 'iot', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Co żyje dłużej: urządzenie czy pin?',
      alt: 'Urządzenie bez aktualizacji.',
      rows: [{ name: 'liść', desc: 'kilka tygodni lub miesięcy', tag: 'za krótko', tone: 'no' }, { name: 'pośredni', desc: 'kilka lat', tag: 'za krótko', tone: 'no' }, { name: 'root', desc: 'kilkanaście lat i więcej', tag: 'najdłużej', tone: 'ok' }],
      note: 'Nawet root potrzebuje drogi aktualizacji.' }] },
    { plik: 'testy', pytania: [16, 17, 18, 49, 50, 95], svg: ['warstwy', {
      title: 'Który test dowodzi pinningu?',
      alt: 'Testuj paczkę, którą dostają ludzie.',
      rows: [{ name: 'dobry certyfikat', desc: 'przejdzie i bez pinningu', tag: 'nic nie mówi', tone: 'no' }, { name: 'obcy, CA nieznane', desc: 'odpada w walidacji', tag: 'nic nie mówi', tone: 'no' }, { name: 'obcy, CA zaufane', desc: 'zatrzyma go tylko pin', tag: 'dowód', tone: 'ok' }],
      note: 'Oczekuj błędu „Pin mismatch”.' }] },
    { plik: 'android', pytania: [52, 53, 54, 71], svg: ['warstwy', {
      title: 'Stara wersja aplikacji za trzy lata',
      alt: 'Klucze serwera dawno się zmieniły.',
      rows: [{ name: 'bez expiration', desc: 'nadal pilnuje starych pinów', tag: 'nie działa', tone: 'no' }, { name: 'po expiration', desc: 'zwykła walidacja', tag: 'działa', tone: 'host' }, { name: 'nowa wersja', desc: 'nowe piny i nowa data', tag: 'działa', tone: 'ok' }],
      note: 'Po dacie nie ma pinningu, to kompromis.' }] },
    { plik: 'tlsa', pytania: [55, 56, 57, 72], svg: ['przeplyw', {
      title: 'Zmiana klucza w poczcie z DANE',
      alt: 'Kolejność jest ważna.',
      steps: [{ code: '1. DNS', lines: ['dodaj TLSA', 'nowego klucza'], tone: 'ok' }, { code: '2. czekaj', lines: ['minie', 'TTL'], tone: 'net' }, { code: '3. serwer', lines: ['nowy', 'certyfikat'], tone: 'ok' }, { code: '4. DNS', lines: ['usuń', 'stary TLSA'], tone: 'ok' }],
      note: 'Bez DNSSEC rekord TLSA jest pomijany.' }] },
    { plik: 'uzytkownicy', pytania: [93, 94], svg: ['przeplyw', {
      title: '2 mln instalacji i zmiana za 30 dni',
      alt: 'Nowa wersja wychodzi dziś.',
      steps: [{ code: '14. dzień', lines: ['ma ją', '80%'], tone: 'net' }, { code: '30. dzień', lines: ['zmiana klucza,', 'brak: do 20%'], tone: 'no' }, { code: '60. dzień', lines: ['ma ją', '95%'], tone: 'net' }, { code: 'wynik', lines: ['20% z 2 mln', '= 400 tys.'], tone: 'no' }],
      note: 'Zapas wydaj wiele miesięcy wcześniej.' }] },
    { plik: 'base64', pytania: [97], svg: ['przeplyw', {
      title: 'Dlaczego 44 znaki?',
      alt: 'Base64: 3 bajty dają 4 znaki.',
      steps: [{ code: 'SHA-256', lines: ['32', 'bajty'], tone: 'net' }, { code: 'grupy', lines: ['32 / 3', '→ 11'], tone: 'net' }, { code: 'znaki', lines: ['11 × 4', '= 44'], tone: 'ok' }, { code: 'koniec', lines: ['ostatni', 'znak to ='], tone: 'host' }],
      note: 'Szesnastkowo byłoby 64.' }] },
    { plik: 'srodowiska', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Jedna aplikacja, dwa środowiska',
      alt: 'Każde ma inne CA.',
      rows: [{ name: 'piny na stałe', desc: 'test ma inne CA', tag: 'test nie działa', tone: 'no' }, { name: 'pinning wyłączony', desc: 'test działa', tag: 'brak ochrony', tone: 'no' }, { name: 'piny z konfiguracji', desc: 'osobna lista, podpisana', tag: 'działa', tone: 'ok' }],
      note: 'Kto zmieni listę, ten decyduje o zaufaniu.' }] },
  ],
  '12': [
    { plik: 'przyczyny', pytania: [25, 26, 27, 52, 53, 61, 71, 72, 73, 86], svg: ['warstwy', {
      title: 'Dwa takie same błędy, trzy przyczyny',
      alt: 'Co, u kogo i kto naprawia?',
      rows: [{ name: 'baza: PKIX', desc: 'truststore ma pośredni zamiast roota', tag: 'Ty', tone: 'no' }, { name: 'partner: PKIX', desc: 'serwer nie wysyła pośredniego', tag: 'partner', tone: 'no' }, { name: 'partner, później', desc: 'certyfikat klienta wygasł', tag: 'Ty', tone: 'no' }],
      note: 'Ten sam komunikat, różne naprawy.' }] },
    { plik: 'ukryta', pytania: [7, 8, 65, 66, 74, 87, 88], svg: ['przeplyw', {
      title: 'Awaria schowana pod awarią',
      alt: 'Drugi próg widać dopiero po pierwszym.',
      steps: [{ code: '1. próg', lines: ['Java sprawdza', 'partnera: PKIX'], tone: 'no' }, { code: 'naprawa', lines: ['partner dodaje', 'pośredni'], tone: 'ok' }, { code: '2. próg', lines: ['partner sprawdza', 'Ciebie: expired'], tone: 'no' }, { code: 'naprawa', lines: ['nowy certyfikat', 'klienta'], tone: 'ok' }],
      note: 'Po każdej naprawie sprawdź całość jeszcze raz.' }] },
    { plik: 'zaufanie', pytania: [1, 2, 3, 19, 20, 21, 24, 62, 63, 77, 83, 84], svg: ['warstwy', {
      title: 'Komu ufać: pośredniemu czy rootowi?',
      alt: 'Baza zmieniła Issuing 1 na Issuing 2.',
      rows: [{ name: 'Issuing 1', desc: 'działał do piątku', tag: 'pada dziś', tone: 'no' }, { name: 'Issuing 2', desc: 'do następnej zmiany', tag: 'pada później', tone: 'host' }, { name: 'Atlas DB Root', desc: 'podpisuje wszystkie', tag: 'działa', tone: 'ok' }],
      note: 'Pośredni ma przysłać serwer.' }] },
    { plik: 'lancuch', pytania: [4, 5, 6, 64, 81, 82, 85], svg: ['warstwy', {
      title: 'Co wysłał serwer?',
      alt: 'openssl s_client -showcerts',
      rows: [{ name: 'baza', desc: '0: liść, 1: Issuing 2', tag: 'pełny', tone: 'ok' }, { name: 'partner', desc: '0: liść, dalej nic', tag: 'brak 1', tone: 'no' }],
      note: 'Partnera naprawia łańcuch, bazę truststore.' }] },
    { plik: 'sslmode', pytania: [10, 11, 12, 34, 35, 36, 67, 68, 69, 91], svg: ['warstwy', {
      title: 'Co sprawdza sslmode?',
      alt: 'Sterownik PostgreSQL.',
      rows: [{ name: 'require', desc: 'szyfr', tag: 'nikogo', tone: 'no' }, { name: 'verify-ca', desc: 'szyfr, CA', tag: 'połowa', tone: 'host' }, { name: 'verify-full', desc: 'szyfr, CA, nazwa', tag: 'wszystko', tone: 'ok' }],
      note: 'Przy require hasło może dostać obcy.' }] },
    { plik: 'trustall', pytania: [13, 14, 15, 92], svg: ['warstwy', {
      title: 'Trzy wyjścia w poniedziałek rano',
      alt: 'Naprawa truststore trwała 45 minut.',
      rows: [{ name: 'wyłączyć sprawdzanie', desc: 'działa, także dla napastnika', tag: 'groźne', tone: 'no' }, { name: 'wstrzymać wypłaty', desc: 'dokończysz je po naprawie', tag: 'bezpieczne', tone: 'host' }, { name: 'naprawić przyczynę', desc: 'Issuing 1 → Atlas DB Root', tag: 'trwałe', tone: 'ok' }],
      note: 'Wykradzionych danych nie da się cofnąć.' }] },
    { plik: 'job', pytania: [16, 17, 18, 76, 89, 90], svg: ['przeplyw', {
      title: 'Kiedy powinien zadzwonić alert?',
      alt: 'Certyfikat klienta, listopad.',
      steps: [{ code: '12.11', lines: ['zostało', '14 dni'], tone: 'ok' }, { code: '25.11', lines: ['job odnowienia', 'padł'], tone: 'host' }, { code: '26.11', lines: ['certyfikat', 'wygasł'], tone: 'no' }, { code: '30.11', lines: ['ktoś zauważył,', '4 dni później'], tone: 'no' }],
      note: 'Dwa alerty: mało dni i nieudany job.' }] },
    { plik: 'cofnac', pytania: [22, 23, 78], svg: ['warstwy', {
      title: 'Kto odczuł rotację bazy?',
      alt: 'Zmiana była ta sama dla wszystkich.',
      rows: [{ name: 'inne zespoły', desc: 'ufają rootowi', tag: 'działa', tone: 'ok' }, { name: 'usługa wypłat', desc: 'ufa Issuing 1', tag: 'PKIX', tone: 'no' }],
      note: 'Naprawia się klienta, a nie cofa bazę.' }] },
    { plik: 'test', pytania: [28, 29, 30, 75, 93, 94], svg: ['warstwy', {
      title: 'Który test złapie którą przyczynę?',
      alt: 'Prawdziwe połączenie, prawdziwy truststore.',
      rows: [{ name: 'połącz z bazą', desc: 'pośredni w truststore', tag: '1. przyczyna', tone: 'ok' }, { name: 'połącz z partnerem', desc: 'brak łańcucha', tag: '2. przyczyna', tone: 'ok' }, { name: 'sprawdź datę', desc: 'wygasły certyfikat klienta', tag: '3. przyczyna', tone: 'ok' }, { name: 'test z atrapą', desc: 'nie dotyka TLS', tag: 'żadnej', tone: 'no' }],
      note: 'Uruchamiaj też co kilka minut, nie tylko przy wdrożeniu.' }] },
    { plik: 'klucz', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Pierwsza linia klucza',
      alt: 'Czy sterownik PostgreSQL go przeczyta?',
      rows: [{ name: 'BEGIN RSA PRIVATE KEY', desc: 'PKCS#1', tag: 'nie', tone: 'no' }, { name: 'BEGIN PRIVATE KEY', desc: 'PKCS#8 w PEM', tag: 'od 42.7.9', tone: 'host' }, { name: 'nieczytelne znaki', desc: 'PKCS#8 w DER', tag: 'tak', tone: 'ok' }],
      note: 'Zmieniasz opakowanie, klucz zostaje ten sam.' }] },
    { plik: 'przeladuj', pytania: [9, 40, 41, 42], svg: ['przeplyw', {
      title: 'Nowy plik to nie koniec',
      alt: 'Klient HTTP pamięta certyfikat ze startu.',
      steps: [{ code: 'plik', lines: ['nowy', 'certyfikat'], tone: 'ok' }, { code: 'Spring', lines: ['zauważa', 'zmianę'], tone: 'net' }, { code: 'kod', lines: ['buduje klienta', 'od nowa'], tone: 'ok' }, { code: 'bez tego', lines: ['klient pokazuje', 'stary'], tone: 'no' }],
      note: 'Serwer Tomcat lub Netty odświeża się sam.' }] },
    { plik: 'czas', pytania: [43, 44, 45, 97, 98], svg: ['przeplyw', {
      title: 'Gdzie uciekły 62 h 50 min?',
      alt: 'Od pierwszego błędu do końca naprawy.',
      steps: [{ code: 'pt 20:00', lines: ['pierwszy', 'błąd'], tone: 'no' }, { code: '60 h', lines: ['nikt nie', 'patrzy'], tone: 'no' }, { code: 'pn 8:00', lines: ['ktoś', 'zauważył'], tone: 'host' }, { code: 'pn 10:50', lines: ['naprawione', 'po 2 h 50 min'], tone: 'ok' }],
      note: 'Skracaj najpierw czas do alertu.' }] },
    { plik: 'dlugosc', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Jak długo działa wykradziony klucz?',
      alt: 'Do końca ważności certyfikatu.',
      rows: [{ name: '5 lat', desc: 'nikt nie pamięta wymiany', tag: '5 lat', tone: 'no' }, { name: 'krótki, ręcznie', desc: 'ktoś zapomni', tag: 'awaria', tone: 'host' }, { name: 'krótki, automat, alert', desc: 'wymienia się sam', tag: 'krótko', tone: 'ok' }],
      note: 'Długi certyfikat tylko odkłada kłopot.' }] },
    { plik: 'srodowiska', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ten sam kod, inny plik',
      alt: 'Staging działa, produkcja nie.',
      rows: [{ name: 'trust.p12, staging', desc: 'zawiera root', tag: 'działa', tone: 'ok' }, { name: 'trust.p12, produkcja', desc: 'zawiera pośredni', tag: 'PKIX', tone: 'no' }],
      note: 'Porównaj treść plików, a nie ich nazwy.' }] },
    { plik: 'przeglad', pytania: [55, 56, 57, 95, 96], svg: ['warstwy', {
      title: 'Co leży w truststore?',
      alt: 'Porównaj wystawcę z właścicielem.',
      rows: [{ name: 'root', desc: 'issuer = subject, CA:TRUE', tag: 'zostaw', tone: 'ok' }, { name: 'pośredni', desc: 'issuer inny, CA:TRUE', tag: 'zamień na root', tone: 'host' }, { name: 'liść', desc: 'CA:FALSE', tag: 'zamień na root', tone: 'no' }],
      note: 'Skrypt sprawdzi tak wszystkie usługi.' }] },
    { plik: 'nazwa', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Nowy certyfikat, inna nazwa',
      alt: 'Partner zna usługę po SAN URI.',
      rows: [{ name: 'klucz', desc: 'ma być nowy', tag: 'dobrze', tone: 'ok' }, { name: 'daty', desc: 'mają być nowe', tag: 'dobrze', tone: 'ok' }, { name: 'SAN URI', desc: 'zmienił się przy okazji', tag: 'odmowa', tone: 'no' }],
      note: 'TLS przechodzi, pada zgoda na działanie.' }] },
    { plik: 'procesy', pytania: [31, 32, 33, 54, 99, 100], svg: ['warstwy', {
      title: 'Co zmienić, żeby nie wróciło?',
      alt: 'Każda przyczyna ma własne lekarstwo.',
      rows: [{ name: 'truststore', desc: 'przegląd: same rooty', tag: '1. przyczyna', tone: 'ok' }, { name: 'zmiany u partnera', desc: 'zapowiedź i test po zmianie', tag: '2. przyczyna', tone: 'ok' }, { name: 'certyfikat klienta', desc: 'alert dat i joba', tag: '3. przyczyna', tone: 'ok' }],
      note: 'Każde zadanie ma właściciela i termin.' }] },
    { plik: 'minuty', pytania: [70, 79], svg: ['przeplyw', {
      title: 'Pierwsze pięć minut',
      alt: 'Najpierw zobacz, potem zmieniaj.',
      steps: [{ code: 'baza', lines: ['s_client', '-starttls postgres'], tone: 'net' }, { code: 'partner', lines: ['s_client', '-showcerts'], tone: 'net' }, { code: 'truststore', lines: ['komu ufa', 'aplikacja?'], tone: 'net' }, { code: 'keystore', lines: ['do kiedy', 'ważny?'], tone: 'net' }],
      note: 'Restart i cofanie zacierają ślady.' }] },
  ],
};
