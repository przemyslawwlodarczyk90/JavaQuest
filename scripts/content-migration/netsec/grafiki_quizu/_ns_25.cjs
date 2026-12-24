module.exports = {
  '01': [
    { plik: 'capital', pytania: [1, 2, 3, 75], svg: ['przeplyw', {
      title: 'Trzy małe błędy',
      alt: 'Capital One, 2019.',
      steps: [{ code: 'SSRF', lines: ['WAF idzie tam,', 'gdzie mu każą'], tone: 'no' }, { code: 'IMDSv1', lines: ['oddaje klucze', 'bez pytania'], tone: 'no' }, { code: 'rola', lines: ['czyta', '700 bucketów'], tone: 'no' }, { code: 'usuń dowolny', lines: ['i historia', 'się kończy'], tone: 'ok' }],
      note: 'AWS działał zgodnie z opisem, to ustawienia były klienta.' }] },
    { plik: 'gdzieklucz', pytania: [4, 5, 6, 58, 59, 60], svg: ['warstwy', {
      title: 'Gdzie znaleziono klucz?',
      alt: 'Stały klucz AWS.',
      rows: [{ name: 'prywatne repozytorium', desc: 'Uber, konto bez MFA', tag: 'ukradziony', tone: 'no' }, { name: 'warstwa obrazu', desc: 'skasowany w następnej linii', tag: 'nadal tam jest', tone: 'no' }, { name: 'nigdzie', desc: 'rola albo OIDC', tag: 'nie ma czego', tone: 'ok' }],
      note: 'Częstsza wymiana zostawia klucz ważny do następnej.' }] },
    { plik: 'drzwi', pytania: [7, 8, 9, 10, 11, 12, 97], svg: ['warstwy', {
      title: 'Ile czasu stały otworem?',
      alt: 'Publiczne dane.',
      rows: [{ name: 'Accenture', desc: '4 buckety, zauważył badacz', tag: 'pomyłka', tone: 'no' }, { name: 'Toyota', desc: 'nikt nie patrzył', tag: '10 lat', tone: 'no' }, { name: 'Block Public Access', desc: 'jeden wyłącznik na konto', tag: 'nie otworzysz', tone: 'ok' }, { name: 'CSPM co dzień', desc: 'zauważy następnego ranka', tag: '1 dzień', tone: 'ok' }],
      note: 'Brak oczu zrobił z pomyłki dziesięć lat.' }] },
    { plik: 'haslo', pytania: [13, 14, 15, 76], svg: ['warstwy', {
      title: 'Co wystarczyło, żeby wejść?',
      alt: 'Snowflake, 2024.',
      rows: [{ name: 'hasło z laptopa', desc: 'klient bez MFA', tag: 'wszedł', tone: 'no' }, { name: 'hasło i MFA', desc: 'drugiego składnika nie ma', tag: 'stop', tone: 'ok' }, { name: 'hasło spoza sieci', desc: 'adres spoza listy', tag: 'stop', tone: 'ok' }],
      note: 'Samej usługi nikt nie złamał.' }] },
    { plik: 'dostawca', pytania: [16, 17, 18, 43, 44, 45, 65, 95, 96], svg: ['warstwy', {
      title: 'Gdy zawodzi dostawca',
      alt: 'Storm-0558.',
      rows: [{ name: 'klucz Microsoftu', desc: 'ukradziony, podrabia tokeny', tag: 'nie Twój wpływ', tone: 'no' }, { name: 'Twoje MFA', desc: 'token powstał już po logowaniu', tag: 'nie pomogło', tone: 'host' }, { name: 'Twoje logi', desc: 'kto otwierał które wiadomości', tag: 'wiesz, czy Ty', tone: 'ok' }],
      note: 'Logi włączone dzisiaj nie opowiedzą o zeszłym miesiącu.' }] },
    { plik: 'bilety', pytania: [19, 20, 21, 82], svg: ['warstwy', {
      title: 'Co znalazł włamywacz u dostawcy?',
      alt: 'CircleCI, 2023.',
      rows: [{ name: 'stały klucz AWS', desc: 'ważny do wymiany', tag: 'działa', tone: 'no' }, { name: 'OIDC', desc: 'nic nie leży na miejscu', tag: 'pusto', tone: 'ok' }],
      note: 'Każda strona ma tu swoją część winy.' }] },
    { plik: 'konsola', pytania: [22, 23, 24, 52, 53, 54, 94, 98], svg: ['warstwy', {
      title: 'Drzwi na ulicę',
      alt: 'Tesla i Jenkins.',
      rows: [{ name: 'panel z publicznym IP', desc: 'skanery sprawdzają wszystkie', tag: 'znaleziony', tone: 'no' }, { name: 'inny port', desc: 'znajdą kilka godzin później', tag: 'znaleziony', tone: 'host' }, { name: 'za VPN i logowaniem', desc: 'z ulicy go nie widać', tag: 'bezpieczny', tone: 'ok' }],
      note: 'Kopanie zdradza też rachunek za procesory.' }] },
    { plik: 'ssrf', pytania: [25, 26, 27, 66, 80, 87, 88], svg: ['przeplyw', {
      title: 'Aplikacja jako posłaniec',
      alt: 'SSRF i metadane.',
      steps: [{ code: 'obcy', lines: ['„pobierz mi', '169.254…”'], tone: 'no' }, { code: 'aplikacja', lines: ['idzie, bo', 'umie'], tone: 'host' }, { code: 'metadane', lines: ['oddają', 'klucze'], tone: 'no' }, { code: 'sprawdź adres', lines: ['wewnętrzny?', 'odmów'], tone: 'ok' }],
      note: 'Sprawdzaj też adres, na który odsyła przekierowanie.' }] },
    { plik: 'dwatryby', pytania: [67, 68, 69, 70, 83, 84], svg: ['warstwy', {
      title: 'Pytanie i prośba o bilet',
      alt: 'IMDSv1 i IMDSv2.',
      rows: [{ name: 'v1: GET', desc: 'odpowiada każdemu', tag: '200 i klucze', tone: 'no' }, { name: 'v2: GET bez biletu', desc: 'SSRF umie tylko tyle', tag: '401', tone: 'ok' }, { name: 'v2: PUT z nagłówkiem', desc: 'umie to aplikacja na maszynie', tag: '200 i bilet', tone: 'ok' }, { name: 'v2: PUT przez proxy', desc: 'zdradza go X-Forwarded-For', tag: '403', tone: 'ok' }],
      note: 'Oba żądania SSRF doszły i oba się odbiły.' }] },
    { plik: 'wsrodku', pytania: [28, 29, 30, 99, 100], svg: ['warstwy', {
      title: 'Kto stoi w środku?',
      alt: 'IMDSv2 i RCE.',
      rows: [{ name: 'SSRF', desc: 'umie tylko GET', tag: 'bez biletu', tone: 'ok' }, { name: 'RCE', desc: 'umie to co aplikacja', tag: 'dostanie bilet', tone: 'no' }, { name: 'rola z s3:*', desc: 'RCE bierze wszystko', tag: 'duża strata', tone: 'no' }, { name: 'rola z 1 prefiksem', desc: 'RCE bierze jeden katalog', tag: 'mała strata', tone: 'ok' }],
      note: 'Tu granicą jest już tylko rola.' }] },
    { plik: 'krok', pytania: [31, 32, 33, 71, 79], svg: ['przeplyw', {
      title: 'O krok za daleko',
      alt: 'Hop limit 1.',
      steps: [{ code: 'IMDS', lines: ['odpowiedź,', '1 krok'], tone: 'net' }, { code: 'instancja', lines: ['odpowiedź', 'doszła'], tone: 'ok' }, { code: 'kontener', lines: ['krok dalej,', 'nie doszła'], tone: 'no' }, { code: 'rola poda', lines: ['IRSA albo', 'Pod Identity'], tone: 'ok' }],
      note: 'Powrót do IMDSv1 naprawi pobieranie i otworzy drogę SSRF.' }] },
    { plik: 'proxy', pytania: [34, 35, 36], svg: ['warstwy', {
      title: '„Nie” ma sens',
      alt: 'X-Forwarded-For.',
      rows: [{ name: 'aplikacja', desc: 'PUT prosto do IMDS', tag: '200', tone: 'ok' }, { name: 'ktoś przez proxy', desc: 'PUT z X-Forwarded-For', tag: '403', tone: 'ok' }, { name: 'proxy tnie nagłówek', desc: 'wyłącza to zabezpieczenie', tag: '200, źle', tone: 'no' }],
      note: 'Pośrednik nie powinien prosić o klucze.' }] },
    { plik: 'kto', pytania: [37, 38, 39, 46, 47, 48, 61, 62, 63, 77, 78, 85, 86, 91, 92], svg: ['warstwy', {
      title: 'Kto za co odpowiada?',
      alt: 'Im wyżej, tym więcej robi dostawca.',
      rows: [{ name: 'SaaS', desc: 'uprawnienia, dane, udostępnianie', tag: '5 z 12', tone: 'ok' }, { name: 'FaaS', desc: 'to samo i Twój kod', tag: '7 z 12', tone: 'ok' }, { name: 'Kubernetes', desc: 'to samo i wymiana węzłów', tag: '9 z 12', tone: 'host' }, { name: 'IaaS', desc: 'to samo i cały system', tag: '9 z 12', tone: 'no' }],
      note: 'Zera nie ma nigdzie.' }] },
    { plik: 'link', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Kto otworzy ten link?',
      alt: 'Udostępnianie w SaaS.',
      rows: [{ name: 'każdy z linkiem', desc: 'także ten, komu go przesłano', tag: 'cały świat', tone: 'no' }, { name: 'osoby w firmie', desc: 'trzeba się zalogować', tag: 'firma', tone: 'host' }, { name: 'wskazane osoby', desc: 'trzy nazwiska', tag: 'trzy osoby', tone: 'ok' }],
      note: 'Usługa zrobiła dokładnie to, o co ją poproszono.' }] },
    { plik: 'wyniesione', pytania: [49, 50, 51, 74], svg: ['przeplyw', {
      title: 'Klucze poza domem',
      alt: 'GuardDuty.',
      steps: [{ code: 'EC2', lines: ['dostaje', 'klucze'], tone: 'ok' }, { code: 'obcy adres', lines: ['używa', 'tych kluczy'], tone: 'no' }, { code: 'GuardDuty', lines: ['alarm:', 'spoza AWS'], tone: 'ok' }, { code: 'Ty', lines: ['unieważnij', 'sesje'], tone: 'ok' }],
      note: 'Restart maszyny nie unieważni kluczy, które ktoś już ma.' }] },
    { plik: 'konta', pytania: [55, 56, 57, 72, 73, 89, 90, 93], svg: ['warstwy', {
      title: 'Zakaz z góry',
      alt: 'SCP i konta.',
      rows: [{ name: 'produkcja', desc: 'wszystko ustawione', tag: 'bezpieczna', tone: 'ok' }, { name: 'test, bez SCP', desc: 'publiczny bucket', tag: 'tędy weszli', tone: 'no' }, { name: 'test, ze SCP', desc: 'nie da się ustawić', tag: 'bezpieczny', tone: 'ok' }, { name: 'konto z jutra', desc: 'SCP już je obejmuje', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Włamywacz nie pyta, które konto jest ważne.' }] },
    { plik: 'osiem', pytania: [64, 81], svg: ['warstwy', {
      title: 'Osiem włamań',
      alt: 'Po czyjej stronie był błąd?',
      rows: [{ name: 'klient', desc: 'ustawienia, klucze, brak MFA', tag: '7', tone: 'no' }, { name: 'dostawca', desc: 'Storm-0558', tag: '1', tone: 'host' }],
      note: 'Najczęściej wystarczyło jedno ustawienie.' }] },
  ],
};
