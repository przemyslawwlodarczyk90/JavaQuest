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
  '02': [
    { plik: 'gwiazdka', pytania: [1, 2, 3, 64, 65, 82, 89], svg: ['warstwy', {
      title: 'Co otwiera gwiazdka?',
      alt: 'Odczyt z S3.',
      rows: [{ name: 'Resource: *', desc: 'każdy bucket, też z kopią', tag: 'za dużo', tone: 'no' }, { name: 'sklep-zalaczniki/*', desc: 'także eksport/klienci.csv', tag: 'za dużo', tone: 'host' }, { name: '…/faktury/*', desc: 'jeden katalog', tag: 'w sam raz', tone: 'ok' }],
      note: 'Szeroka polityka wpuściła 9 z 9 nadużyć, minimalna żadnego.' }] },
    { plik: 'usluga', pytania: [4, 5, 6, 66, 67, 69, 81], svg: ['warstwy', {
      title: 'Co kryje się w s3:*?',
      alt: 'Wildcard akcji.',
      rows: [{ name: 'GetObject, PutObject', desc: 'aplikacja robi to codziennie', tag: 'potrzebne', tone: 'ok' }, { name: 'PutBucketPolicy', desc: 'zmienia zamki w drzwiach', tag: 'po co?', tone: 'no' }, { name: 'DeleteBucket', desc: 'usuwa bucket', tag: 'po co?', tone: 'no' }, { name: 'nowa akcja za rok', desc: 'wejdzie sama, bez pytania', tag: 'nieznana', tone: 'no' }],
      note: 'Przez 90 dni aplikacja użyła tylko 8 akcji.' }] },
    { plik: 'klucz', pytania: [7, 8, 9, 90], svg: ['przeplyw', {
      title: 'Zabrać klucz, zostawić dane',
      alt: 'KMS.',
      steps: [{ code: 'kms:*', lines: ['wolno też', 'usunąć klucz'], tone: 'no' }, { code: 'czekanie', lines: ['od 7', 'do 30 dni'], tone: 'host' }, { code: 'klucz znika', lines: ['dane', 'to szum'], tone: 'no' }, { code: 'Twoja rola', lines: ['odszyfruj', 'i nic więcej'], tone: 'ok' }],
      note: 'Kopia zaszyfrowana tym samym kluczem też przepada.' }] },
    { plik: 'passrole', pytania: [10, 11, 12, 68, 73], svg: ['przeplyw', {
      title: 'Pożyczona przepustka',
      alt: 'PassRole i RunInstances.',
      steps: [{ code: 'deweloper', lines: ['nie ma', 'praw admina'], tone: 'ok' }, { code: 'tworzy EC2', lines: ['podaje jej', 'rolę admina'], tone: 'no' }, { code: 'loguje się', lines: ['i bierze', 'jej klucze'], tone: 'no' }, { code: 'obrona', lines: ['jedna rola,', 'jedna usługa'], tone: 'ok' }],
      note: 'Każde z tych uprawnień osobno wygląda niewinnie.' }] },
    { plik: 'pudelko', pytania: [13, 14, 15, 70, 72], svg: ['warstwy', {
      title: 'Pudełko czy to, co w środku?',
      alt: 'ARN w S3.',
      rows: [{ name: 'arn:aws:s3:::bucket', desc: 'ListBucket', tag: 'pudełko', tone: 'net' }, { name: 'arn:aws:s3:::bucket/*', desc: 'GetObject, PutObject', tag: 'pliki', tone: 'ok' }, { name: 'GetObject na pudełku', desc: 'adres nigdy nie pasuje', tag: 'Deny', tone: 'no' }],
      note: 'AWS przyjmie taką politykę bez słowa, linter nie.' }] },
    { plik: 'literowka', pytania: [16, 17, 18, 71, 91, 92], svg: ['warstwy', {
      title: 'Jedna litera',
      alt: 'aws:RequestedRegon.',
      rows: [{ name: 'Allow, StringEquals', desc: 'klucza nie ma, nie pasuje', tag: 'nikt nie wejdzie', tone: 'no' }, { name: 'Deny, StringNotEquals', desc: 'klucza nie ma, więc pasuje', tag: 'nikt nie wejdzie', tone: 'no' }, { name: 'linter przed wdrożeniem', desc: '„nie znam takiego klucza”', tag: 'minuta', tone: 'ok' }],
      note: 'JSON jest przy tym całkiem poprawny.' }] },
    { plik: 'regiony', pytania: [19, 20, 21, 58, 59, 60, 85], svg: ['warstwy', {
      title: 'Zakaz z wyjątkami',
      alt: 'SCP regionów.',
      rows: [{ name: 'EC2 w eu-central-1', desc: 'region z listy', tag: 'wolno', tone: 'ok' }, { name: 'EC2 w us-east-1', desc: 'region spoza listy', tag: 'zakaz', tone: 'ok' }, { name: 'IAM bez wyjątku', desc: 'działa z us-east-1', tag: 'firma stoi', tone: 'no' }, { name: 'IAM w NotAction', desc: 'zakaz go nie dotyczy', tag: 'wolno', tone: 'ok' }],
      note: 'Otwarcie całego us-east-1 zdjęłoby ochronę.' }] },
    { plik: 'kamera', pytania: [22, 23, 24, 74], svg: ['warstwy', {
      title: 'Kto może wyłączyć kamerę?',
      alt: 'SCP i CloudTrail.',
      rows: [{ name: 'admin bez SCP', desc: 'może wszystko', tag: 'wyłączy', tone: 'no' }, { name: 'admin ze SCP', desc: 'jawny zakaz z góry', tag: 'nie wyłączy', tone: 'ok' }, { name: 'rola bezpieczeństwa', desc: 'wyjątek po ARN', tag: 'wyłączy', tone: 'host' }],
      note: 'Alarm powie dopiero, że kamery już nie ma.' }] },
    { plik: 'granica', pytania: [25, 26, 27, 28, 29, 30, 83, 84, 87, 88], svg: ['warstwy', {
      title: '„Wszystko”, ale do 3. piętra',
      alt: 'Rola z Allow * i granicą.',
      rows: [{ name: 's3:GetObject', desc: 'polityka tak, granica tak', tag: 'Allow', tone: 'ok' }, { name: 'ec2:RunInstances', desc: 'polityka tak, granica milczy', tag: 'Deny', tone: 'no' }, { name: 'iam:CreateUser', desc: 'polityka tak, granica zabrania', tag: 'Deny', tone: 'no' }],
      note: 'Liczy się część wspólna, a milczenie to też „nie”.' }] },
    { plik: 'tagi', pytania: [31, 32, 33, 34, 35, 36, 75, 95, 96], svg: ['warstwy', {
      title: 'Tag jak kolor opaski',
      alt: 'ABAC, tabela zespołu płatności.',
      rows: [{ name: 'rola: platnosci', desc: 'taki sam tag', tag: 'Allow', tone: 'ok' }, { name: 'rola: sklep', desc: 'inny tag', tag: 'Deny', tone: 'no' }, { name: 'rola bez tagu', desc: 'nie ma czego porównać', tag: 'Deny', tone: 'no' }],
      note: 'Kto może zmienić tag, sam wybiera sobie zespół.' }] },
    { plik: 'zastepca', pytania: [37, 38, 39, 79, 97, 98], svg: ['przeplyw', {
      title: 'Uczciwy, ale oszukany',
      alt: 'Confused deputy.',
      steps: [{ code: 'obcy klient', lines: ['podaje adres', 'Waszej roli'], tone: 'no' }, { code: 'dostawca', lines: ['wchodzi', 'w dobrej wierze'], tone: 'host' }, { code: 'bez hasła', lines: ['rola', 'go wpuszcza'], tone: 'no' }, { code: 'ExternalId', lines: ['hasło obcego', 'nie pasuje'], tone: 'ok' }],
      note: 'Numer konta dostawcy jest dla wszystkich klientów ten sam.' }] },
    { plik: 'notaction', pytania: [40, 41, 42], svg: ['warstwy', {
      title: '„Wszystko oprócz”',
      alt: 'NotAction.',
      rows: [{ name: 'Allow + NotAction', desc: 'wolno też to, co powstanie', tag: 'groźne', tone: 'no' }, { name: 'Deny + NotAction', desc: 'zakaz z listą wyjątków', tag: 'rozsądne', tone: 'ok' }, { name: 'Allow + Action', desc: 'wolno to, co wypisano', tag: 'najlepsze', tone: 'ok' }],
      note: 'To samo słowo, a sens zależy od Effect.' }] },
    { plik: 'kwartal', pytania: [43, 44, 45, 76], svg: ['przeplyw', {
      title: 'Czego nie widać w 90 dni?',
      alt: 'Generowanie polityki.',
      steps: [{ code: 'logi', lines: ['90 dni,', '8 akcji'], tone: 'ok' }, { code: 'polityka', lines: ['tylko to,', 'co widać'], tone: 'host' }, { code: 'raport', lines: ['raz w roku,', 'odmowa'], tone: 'no' }, { code: 'kod i testy', lines: ['dopisz', 'rzadkie akcje'], tone: 'ok' }],
      note: 'Powrót do gwiazdki naprawi raport i otworzy resztę.' }] },
    { plik: 'szuflada', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Uprawnienia tylko rosną',
      alt: 'Przegląd.',
      steps: [{ code: 'rok 1', lines: ['potrzebne', '10'], tone: 'ok' }, { code: 'rok 2', lines: ['doszło 15,', 'nic nie zabrano'], tone: 'host' }, { code: 'rok 3', lines: ['nikt nie wie,', 'po co są'], tone: 'no' }, { code: 'co kwartał', lines: ['lista', 'nieużywanych'], tone: 'ok' }],
      note: 'Zapytany zespół zawsze powie: lepiej zostawić.' }] },
    { plik: 'wersja', pytania: [49, 50, 51, 93, 94], svg: ['przeplyw', {
      title: 'Sam sobie przepustkę',
      alt: 'CreatePolicyVersion.',
      steps: [{ code: 'rola CI', lines: ['mało wolno', 'i jedno iam'], tone: 'host' }, { code: 'nowa wersja', lines: ['Allow *', 'i gotowe'], tone: 'no' }, { code: 'minutę później', lines: ['wolno', 'wszystko'], tone: 'no' }, { code: 'granica', lines: ['wyżej', 'nie wejdzie'], tone: 'ok' }],
      note: 'Jedno uprawnienie iam bywa warte tyle co wszystkie.' }] },
    { plik: 'sesja', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Wycinek na jedno zadanie',
      alt: 'Polityka sesji.',
      rows: [{ name: 'bez --policy', desc: 'cała rola', tag: 'za dużo', tone: 'no' }, { name: 'krótszy czas', desc: 'cała rola, ale na 15 minut', tag: 'nadal za dużo', tone: 'host' }, { name: 'z --policy', desc: 'tylko odczyt S3', tag: 'w sam raz', tone: 'ok' }],
      note: 'Wycinek nigdy nie da więcej niż sama rola.' }] },
    { plik: 'stale', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Klucz czy bilet?',
      alt: 'Początek identyfikatora.',
      rows: [{ name: 'AKIA…', desc: 'użytkownik, ważny do usunięcia', tag: 'na lata', tone: 'no' }, { name: 'wymiana co 90 dni', desc: 'złodziej ma do 90 dni', tag: 'nadal długo', tone: 'host' }, { name: 'ASIA…', desc: 'rola, wymienia się sam', tag: 'na godziny', tone: 'ok' }],
      note: 'Aplikacja nie jest człowiekiem, więc nie potrzebuje konta.' }] },
    { plik: 'kolejnosc', pytania: [61, 62, 63, 77, 78, 86], svg: ['warstwy', {
      title: 'Kto rozdaje, a kto zabiera?',
      alt: 'Rodzaje polityk.',
      rows: [{ name: 'przy roli', desc: 'lista na przepustce', tag: 'daje', tone: 'ok' }, { name: 'przy zasobie', desc: 'lista na drzwiach, z Principal', tag: 'daje', tone: 'ok' }, { name: 'SCP, RCP', desc: 'regulamin budynku', tag: 'tylko ogranicza', tone: 'host' }, { name: 'granica, sesja', desc: '„najwyżej tyle”', tag: 'tylko ogranicza', tone: 'host' }, { name: 'jawne Deny', desc: 'gdziekolwiek stoi', tag: 'wygrywa', tone: 'no' }],
      note: 'SCP nie działa na koncie zarządzającym.' }] },
    { plik: 'konta', pytania: [80], svg: ['warstwy', {
      title: 'Ile zgód potrzeba?',
      alt: 'Dostęp do zasobu.',
      rows: [{ name: 'to samo konto', desc: 'przy roli albo przy zasobie', tag: 'jedna', tone: 'ok' }, { name: 'dwa konta', desc: 'przy roli i przy zasobie', tag: 'dwie', tone: 'host' }],
      note: 'SCP i granice obowiązują przy tym dalej.' }] },
    { plik: 'ci', pytania: [99, 100], svg: ['warstwy', {
      title: 'Trzy pytania przed wdrożeniem',
      alt: 'Polityki w CI.',
      rows: [{ name: 'ValidatePolicy', desc: 'czy jest poprawna?', tag: 'literówki', tone: 'ok' }, { name: 'no-new-access', desc: 'czy daje więcej niż stara?', tag: 'rozszerzenie', tone: 'ok' }, { name: 'SimulateCustom', desc: 'czy ta akcja przejdzie?', tag: 'Allow lub Deny', tone: 'ok' }],
      note: 'Żadne z nich nie dotyka prawdziwych danych.' }] },
  ],
  '03': [
    { plik: 'mfa', pytania: [1, 2, 3], svg: ['warstwy', {
      title: 'Drugi składnik',
      alt: 'ConsoleLogin, D1.',
      rows: [{ name: 'Success, MFA: No', desc: 'wystarczyło hasło', tag: 'luka', tone: 'no' }, { name: 'Failure ×12', desc: 'ktoś zgaduje hasła', tag: 'alarm', tone: 'host' }, { name: 'Success, MFA: Yes', desc: 'hasło i drugi składnik', tag: 'dobrze', tone: 'ok' }],
      note: 'Prośba w mailu zawsze zostawi kogoś bez MFA.' }] },
    { plik: 'kamera', pytania: [4, 5, 6, 64, 65, 76, 79, 81], svg: ['przeplyw', {
      title: 'Kto wyłącza kamerę',
      alt: 'D2.',
      steps: [{ code: 'Level6', lines: ['trzy próby,', 'trzy odmowy'], tone: 'host' }, { code: 'DeleteTrail', lines: ['root,', 'udane'], tone: 'no' }, { code: 'EventBridge', lines: ['alarm', 'od razu'], tone: 'ok' }, { code: 'inne konto', lines: ['nagrywa', 'dalej'], tone: 'ok' }],
      note: 'Włączenie kamery z powrotem nie odda straconych minut.' }] },
    { plik: 'klamka', pytania: [7, 8, 9, 82, 93, 94], svg: ['warstwy', {
      title: 'Szarpanie za klamkę',
      alt: 'CreateAccessKey.',
      rows: [{ name: 'AccessDenied ×25', desc: 'ktoś próbuje dorobić klucz', tag: 'alarm', tone: 'no' }, { name: 'OK, rola pipeline', desc: 'tak ma być', tag: 'cisza', tone: 'ok' }, { name: 'OK, ktoś inny', desc: 'klucz już dorobiony', tag: 'wyłącz klucz', tone: 'no' }],
      note: 'Zdarzenia IAM trafiają do us-east-1, tam postaw regułę.' }] },
    { plik: 'root', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Za ostre narzędzie',
      alt: 'Konto root.',
      rows: [{ name: 'codzienna praca', desc: 'żadna polityka IAM go nie zatrzyma', tag: 'nie', tone: 'no' }, { name: 'rzecz tylko dla roota', desc: 'raz w roku, z kluczem sprzętowym', tag: 'tak', tone: 'ok' }, { name: 'każde użycie', desc: 'dzwoni do bezpieczeństwa', tag: 'alarm', tone: 'host' }],
      note: 'Rola admina daje się ograniczyć, root nie.' }] },
    { plik: 'adresy', pytania: [13, 14, 15, 49, 50, 51, 66, 83, 84], svg: ['warstwy', {
      title: 'Ile adresów ma jeden klucz?',
      alt: 'D5.',
      rows: [{ name: 'aplikacja', desc: 'NAT i CI', tag: 'kilka', tone: 'ok' }, { name: 'klucz Level6', desc: 'leży w internecie', tag: '1839', tone: 'no' }, { name: 'klucz backup', desc: 'leży w internecie', tag: '4562', tone: 'no' }],
      note: 'Pierwsze pytanie złodzieja to zwykle GetCallerIdentity: kim jestem?' }] },
    { plik: 'kopanie', pytania: [16, 17, 18, 67, 68, 80, 85, 86], svg: ['warstwy', {
      title: 'Kopanie na cudzy rachunek',
      alt: 'D6, 5 najgorszych dni.',
      rows: [{ name: 'próby', desc: 'i3.metal w 15 regionach', tag: '1 309 249', tone: 'no' }, { name: 'naprawdę', desc: 'zatrzymały limity', tag: '0 udanych', tone: 'ok' }, { name: 'gdyby udał się 1%', desc: '13 092 maszyny przez dobę', tag: '1,57 mln USD', tone: 'host' }],
      note: 'Alarm kosztów przychodzi dopiero po kilku godzinach.' }] },
    { plik: 'kali', pytania: [19, 20, 21, 69], svg: ['warstwy', {
      title: 'Podpis narzędzia',
      alt: 'User-Agent, D7.',
      rows: [{ name: 'kali, umówiony test', desc: 'tester z umową', tag: 'zapisz', tone: 'ok' }, { name: 'kali, nikt nie wie', desc: '835 adresów', tag: 'działaj', tone: 'no' }, { name: 'podpis zmieniony', desc: 'to samo narzędzie', tag: 'niewidoczny', tone: 'host' }],
      note: 'Podpis łapie tylko tych, którzy go nie zmienili.' }] },
    { plik: 'sesja', pytania: [22, 23, 24, 70, 71, 89, 90], svg: ['przeplyw', {
      title: 'Klucze wyszły z domu',
      alt: 'D8.',
      steps: [{ code: 'EC2', lines: ['klucz ASIA,', 'sesja i-…'], tone: 'ok' }, { code: '644 adresy', lines: ['spoza AWS,', 'ta sama sesja'], tone: 'no' }, { code: 'unieważnij', lines: ['sesje', 'roli'], tone: 'ok' }, { code: 'IMDSv2', lines: ['zamknij', 'drogę wycieku'], tone: 'ok' }],
      note: 'Klucz AKIA działa do wyłączenia, ASIA wygasa sam.' }] },
    { plik: 'teczki', pytania: [25, 26, 27, 72, 98], svg: ['warstwy', {
      title: 'Wszedł, ale co wyniósł?',
      alt: 'Management i data events.',
      rows: [{ name: 'management events', desc: 'zmiana ustawień, od razu', tag: 'włączone', tone: 'ok' }, { name: 'data events', desc: 'kto odczytał który plik', tag: 'włącz sam', tone: 'no' }, { name: 'Event history', desc: '90 dni, bez odczytów', tag: 'za mało', tone: 'host' }],
      note: 'W Google odczyty też trzeba włączyć samemu.' }] },
    { plik: 'pietra', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kamera na jednym piętrze',
      alt: 'Trail i regiony.',
      rows: [{ name: 'eu-central-1', desc: 'jest trail', tag: 'widać', tone: 'ok' }, { name: '14 innych regionów', desc: 'tu uruchamia maszyny', tag: 'nie widać', tone: 'no' }, { name: 'trail wieloregionowy', desc: 'także regiony puste', tag: 'widać', tone: 'ok' }],
      note: 'Pusty region jest dla włamywacza najwygodniejszy.' }] },
    { plik: 'sejf', pytania: [31, 32, 33, 43, 44, 45, 74, 87, 88], svg: ['warstwy', {
      title: 'Gdzie leży nagranie?',
      alt: 'Log archive.',
      rows: [{ name: 'to samo konto', desc: 'ma do niego klucz włamywacz', tag: 'zniknie', tone: 'no' }, { name: 'konto log archive', desc: 'produkcja tylko dopisuje', tag: 'zostanie', tone: 'ok' }, { name: 'Object Lock', desc: 'nie skasuje nawet admin', tag: 'zostanie', tone: 'ok' }, { name: 'podpisane skróty', desc: 'widać każdą poprawkę', tag: 'dowód', tone: 'ok' }],
      note: 'Szyfrowanie nie chroni przed skasowaniem.' }] },
    { plik: 'partycje', pytania: [34, 35, 36, 75, 91], svg: ['warstwy', {
      title: 'Tydzień czy całe lata?',
      alt: 'Koszt Atheny.',
      rows: [{ name: 'bez daty', desc: 'czyta wszystkie lata', tag: 'drogo', tone: 'no' }, { name: 'LIMIT 10', desc: 'też czyta prawie wszystko', tag: 'drogo', tone: 'no' }, { name: 'timestamp >= …', desc: 'czyta 7 dni', tag: 'tanio', tone: 'ok' }],
      note: 'Płacisz za to, co przeczytane, a nie za to, co pokazane.' }] },
    { plik: 'blizniaki', pytania: [37, 38, 39, 99, 100], svg: ['warstwy', {
      title: 'Bliźniaki w logu',
      alt: 'Ta sama rola.',
      rows: [{ name: 'aws-sdk-java/2.x', desc: 'aplikacja czy złodziej?', tag: 'nie wiadomo', tone: 'no' }, { name: '… sklep/2.3.0', desc: 'aplikacja się podpisała', tag: 'aplikacja', tone: 'ok' }, { name: 'requestId', desc: 'ten sam numer po obu stronach', tag: 'to żądanie', tone: 'ok' }],
      note: 'Który klient kliknął, wie tylko log aplikacji.' }] },
    { plik: 'internal', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Obcy czy swój?',
      alt: 'sourceIPAddress.',
      rows: [{ name: 'AWS Internal', desc: 'usługa działa dla Ciebie', tag: 'swój', tone: 'ok' }, { name: '….amazonaws.com', desc: 'usługa działa dla Ciebie', tag: 'swój', tone: 'ok' }, { name: 'adres spoza AWS', desc: 'rola maszyny, a adres obcy', tag: 'sprawdź', tone: 'no' }],
      note: 'Wyłączenie całej reguły ukryłoby też prawdziwych obcych.' }] },
    { plik: 'snapshot', pytania: [46, 47, 48, 95, 96], svg: ['przeplyw', {
      title: 'Wyciek, którego nie widzi zapora',
      alt: 'Udostępniony snapshot.',
      steps: [{ code: 'baza', lines: ['kopia', 'na dysku'], tone: 'ok' }, { code: 'Modify…', lines: ['„udostępnij', 'temu kontu”'], tone: 'no' }, { code: 'obce konto', lines: ['kopiuje', 'wewnątrz AWS'], tone: 'no' }, { code: 'CloudTrail', lines: ['zapisał,', 'komu'], tone: 'ok' }],
      note: 'Log bazy milczy, bo nikt się z nią nie łączył.' }] },
    { plik: 'dns', pytania: [52, 53, 54, 77], svg: ['warstwy', {
      title: 'Kto pytał o kopalnię?',
      alt: 'Trzy różne logi.',
      rows: [{ name: 'VPC Flow Logs', desc: 'adres i port', tag: 'bez nazwy', tone: 'host' }, { name: 'CloudTrail', desc: 'wywołania AWS', tag: 'nic o DNS', tone: 'no' }, { name: 'Resolver query logs', desc: 'kto pytał o jaką nazwę', tag: 'pełna nazwa', tone: 'ok' }],
      note: 'DNS Firewall zatrzyma to, co zapis tylko pokaże.' }] },
    { plik: 'dni', pytania: [55, 56, 57, 73], svg: ['przeplyw', {
      title: 'Dzień 120',
      alt: 'Retencja.',
      steps: [{ code: 'dzień 0', lines: ['ktoś', 'wchodzi'], tone: 'no' }, { code: 'dzień 90', lines: ['Event history', 'to gubi'], tone: 'host' }, { code: 'dzień 120', lines: ['ktoś', 'zauważa'], tone: 'no' }, { code: 'trail w S3', lines: ['rok', 'i dłużej'], tone: 'ok' }],
      note: 'Straconych dni nie odzyska się żadnym ustawieniem.' }] },
    { plik: 'zrodla', pytania: [58, 59, 60, 78, 92, 97], svg: ['warstwy', {
      title: 'Jeden panel na wszystko',
      alt: 'SIEM.',
      rows: [{ name: 'AWS', desc: 'CloudTrail', tag: 'kto co zmienił', tone: 'net' }, { name: 'Azure', desc: 'Activity Log, a logowania w Entra', tag: 'kto co zmienił', tone: 'net' }, { name: 'SIEM', desc: 'te i EDR razem', tag: 'cała historia', tone: 'ok' }],
      note: 'Sam dzwonek bez nagrania zostawia analityka z niczym.' }] },
  ],
  '04': [
    { plik: 'koparka', pytania: [1, 2, 3, 64, 72, 96], svg: ['przeplyw', {
      title: 'Odetnij, nie wyłączaj',
      alt: 'Przejęta maszyna.',
      steps: [{ code: 'kopalnia?', lines: ['maszyna pyta', 'o jej nazwę'], tone: 'no' }, { code: 'odetnij', lines: ['grupa', 'bez reguł'], tone: 'ok' }, { code: 'snapshot', lines: ['kopia', 'dysku'], tone: 'ok' }, { code: 'działa dalej', lines: ['pamięć', 'na miejscu'], tone: 'ok' }],
      note: 'Restart wyrzuciłby z pamięci procesy, połączenia i klucze.' }] },
    { plik: 'wyjscie', pytania: [4, 5, 6, 19, 20, 21, 65], svg: ['warstwy', {
      title: 'Drzwi od środka',
      alt: 'Reguły wyjścia grupy.',
      rows: [{ name: 'nowa grupa w AWS', desc: 'wejście 0, wyjście wszędzie', tag: 'C&C działa', tone: 'no' }, { name: 'blokada jednego IP', desc: 'rozkazy przyjdą z następnego', tag: 'C&C działa', tone: 'no' }, { name: 'kwarantanna', desc: 'wejście 0, wyjście 0', tag: 'cisza', tone: 'ok' }],
      note: 'Grupy nie znają reguły „zabroń”, trzeba usunąć zezwolenie.' }] },
    { plik: 'klucz', pytania: [7, 8, 9, 66], svg: ['warstwy', {
      title: 'Wyłącz, nie kasuj',
      alt: 'Klucz dostępowy.',
      rows: [{ name: 'Active', desc: 'złodziej pracuje dalej', tag: 'otwarte', tone: 'no' }, { name: 'Inactive', desc: 'nie działa, historia zostaje', tag: 'zamknięte', tone: 'ok' }, { name: 'usunięty', desc: 'nie działa, nie da się cofnąć', tag: 'trudniej badać', tone: 'host' }],
      note: 'Skrypt się nie zmienił, zmienił się ten, kto trzyma klucz.' }] },
    { plik: 'dwiewagi', pytania: [10, 11, 12, 61, 63, 69, 70, 81, 83], svg: ['warstwy', {
      title: 'Dwa pytania przed automatem',
      alt: 'Waga i ryzyko akcji.',
      rows: [{ name: 'koparka, waga 8', desc: 'odcięcie boli, ale atak trwa', tag: 'automat', tone: 'ok' }, { name: 'wyłączone BPA, waga 2', desc: 'naprawa niczego nie psuje', tag: 'automat', tone: 'ok' }, { name: 'skan portu, waga 2', desc: 'odcięcie gorsze niż skan', tag: 'zgłoszenie', tone: 'host' }],
      note: 'High zaczyna się od 7, a Critical od 9.' }] },
    { plik: 'pukanie', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Zapukał czy wszedł?',
      alt: 'Skan portu.',
      rows: [{ name: 'PortProbe', desc: 'ktoś sprawdził klamkę', tag: 'zamknij port', tone: 'host' }, { name: 'C&CActivity', desc: 'ktoś jest w środku', tag: 'odetnij', tone: 'no' }],
      note: 'W internecie puka się do każdego.' }] },
    { plik: 'dowody', pytania: [16, 17, 18, 80], svg: ['warstwy', {
      title: 'Co zostanie po reakcji?',
      alt: 'Dowody.',
      rows: [{ name: 'terminate', desc: 'ani pamięci, ani zwykle dysku', tag: 'nic', tone: 'no' }, { name: 'stop', desc: 'dysk jest, pamięci nie ma', tag: 'połowa', tone: 'host' }, { name: 'izolacja i snapshot', desc: 'pamięć, dysk i historia', tag: 'wszystko', tone: 'ok' }],
      note: 'Funkcji zabroń terminate jawnym Deny.' }] },
    { plik: 'szukaj', pytania: [22, 23, 24, 95], svg: ['przeplyw', {
      title: 'Drugi raz to samo',
      alt: 'Idempotentność.',
      steps: [{ code: 'zdarzenie 1', lines: ['brak grupy,', 'utwórz'], tone: 'ok' }, { code: 'zdarzenie 2', lines: ['jest już', 'grupa?'], tone: 'host' }, { code: 'bez pytania', lines: ['błąd albo', 'bałagan'], tone: 'no' }, { code: 'z pytaniem', lines: ['użyj', 'tej samej'], tone: 'ok' }],
      note: 'Znaleziska często przychodzą parami.' }] },
    { plik: 'straznik', pytania: [25, 26, 27, 97, 98], svg: ['warstwy', {
      title: 'Klucze strażnika',
      alt: 'Rola funkcji.',
      rows: [{ name: 'AdministratorAccess', desc: 'kto ma strażnika, ma budynek', tag: 'groźne', tone: 'no' }, { name: 'kilka akcji', desc: 'tylko to, co robi', tag: 'bezpieczne', tone: 'ok' }, { name: 'Deny Terminate', desc: 'błąd nie zniszczy dowodów', tag: 'bezpieczne', tone: 'ok' }, { name: 'limit na godzinę', desc: 'nie odetnie całej firmy', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Wołać ją może tylko ta jedna reguła EventBridge.' }] },
    { plik: 'cisza', pytania: [28, 29, 30, 71, 82], svg: ['warstwy', {
      title: 'Spokój czy awaria?',
      alt: 'Test łańcucha.',
      rows: [{ name: 'cisza', desc: 'nic się nie dzieje', tag: 'nie wiadomo', tone: 'host' }, { name: 'cisza', desc: 'literówka w regule', tag: 'nie wiadomo', tone: 'no' }, { name: 'próbne znalezisko', desc: 'przeszło całą drogę', tag: 'działa', tone: 'ok' }],
      note: 'Test samej funkcji nie wykryje błędu w regule.' }] },
    { plik: 'dziura', pytania: [31, 32, 33, 67, 68, 73, 74, 89, 90], svg: ['warstwy', {
      title: 'Dziura w podłodze została',
      alt: '6 przed, 2 po.',
      rows: [{ name: 'maszyna', desc: 'odcięta', tag: 'zrobione', tone: 'ok' }, { name: 'klucz i bucket', desc: 'wyłączony i zamknięty', tag: 'zrobione', tone: 'ok' }, { name: 'SSH z 0.0.0.0/0', desc: 'grupa sklep-web', tag: 'zostało', tone: 'no' }, { name: 'dysk bez szyfru', desc: 'vol-272e…', tag: 'zostało', tone: 'no' }],
      note: 'Popraw w Terraform, bo klik w konsoli wróci.' }] },
    { plik: 'dysk', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Stary dysk na nowy',
      alt: 'Szyfrowanie EBS.',
      steps: [{ code: 'dysk', lines: ['bez', 'szyfrowania'], tone: 'no' }, { code: 'snapshot', lines: ['kopia', 'jawna'], tone: 'host' }, { code: 'kopia', lines: ['z włączonym', 'szyfrowaniem'], tone: 'ok' }, { code: 'nowy dysk', lines: ['podmień', 'stary'], tone: 'ok' }],
      note: 'Na istniejącym dysku nie da się tego włączyć.' }] },
    { plik: 'regiony', pytania: [37, 38, 39, 91, 92], svg: ['warstwy', {
      title: 'Kto pilnuje pustego regionu?',
      alt: 'GuardDuty.',
      rows: [{ name: 'eu-central-1', desc: 'detektor działa', tag: 'słychać', tone: 'ok' }, { name: 'us-east-1', desc: 'kopią, detektora nie ma', tag: 'cisza', tone: 'no' }, { name: 'cała organizacja', desc: 'wszystkie regiony i nowe konta', tag: 'słychać', tone: 'ok' }],
      note: 'SCP nie pozwoli nikomu tego wyłączyć.' }] },
    { plik: 'szum', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Pożar między drobiazgami',
      alt: 'Security Hub.',
      rows: [{ name: '1000 × Low', desc: 'konta testowe', tag: 'ścisz', tone: 'host' }, { name: '200 × Low', desc: 'produkcja', tag: 'do właściciela', tone: 'ok' }, { name: '1 × Critical', desc: 'produkcja', tag: 'na sam początek', tone: 'no' }],
      note: 'Lista bez nazwiska nie ma czytelnika.' }] },
    { plik: 'krytyczne', pytania: [43, 44, 45, 86], svg: ['warstwy', {
      title: 'Kto decyduje?',
      alt: 'Tag na zasobie.',
      rows: [{ name: 'zwykły serwer', desc: 'ASG wstawi drugi', tag: 'automat', tone: 'ok' }, { name: 'baza produkcyjna', desc: 'stoi cały sklep', tag: 'człowiek', tone: 'host' }],
      note: 'Przed izolacją odłącz maszynę od ASG, bo ją usunie.' }] },
    { plik: 'kto', pytania: [46, 47, 48, 99, 100], svg: ['warstwy', {
      title: 'Kto to zmienił?',
      alt: 'Dwa źródła.',
      rows: [{ name: 'konsola', desc: 'jak jest teraz', tag: 'bez historii', tone: 'no' }, { name: 'Config', desc: 'co i kiedy się zmieniło', tag: 'historia', tone: 'ok' }, { name: 'CloudTrail', desc: 'kto to zrobił', tag: 'nazwisko', tone: 'ok' }],
      note: 'Historii sprzed włączenia nie będzie.' }] },
    { plik: 'wnetrze', pytania: [49, 50, 51, 79], svg: ['warstwy', {
      title: 'Co widać w kontenerze?',
      alt: 'Koparka w podzie.',
      rows: [{ name: 'skan obrazu', desc: 'to, co było w obrazie', tag: 'nie widzi', tone: 'no' }, { name: 'audyt EKS', desc: 'kto utworzył pod', tag: 'nie widzi', tone: 'no' }, { name: 'Runtime Monitoring', desc: 'każdy nowy proces', tag: 'widzi', tone: 'ok' }],
      note: 'Koparkę dograno dopiero po starcie.' }] },
    { plik: 'pliki', pytania: [52, 53, 54, 55, 56, 57, 78], svg: ['warstwy', {
      title: 'Wirus czy PESEL?',
      alt: 'Pliki w S3.',
      rows: [{ name: 'Malware Protection', desc: 'czy plik jest zarażony?', tag: 'wirusy', tone: 'ok' }, { name: 'Macie', desc: 'czy są w nim dane osobowe?', tag: 'PESEL, karty', tone: 'ok' }, { name: 'Config', desc: 'czy drzwi są otwarte?', tag: 'ustawienia', tone: 'ok' }],
      note: 'S3 sam nie bada niczego.' }] },
    { plik: 'przed', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Gdzie złapać błąd?',
      alt: 'Regresja.',
      rows: [{ name: 'Checkov w CI', desc: 'zanim trafi do chmury', tag: 'najtaniej', tone: 'ok' }, { name: 'Config', desc: 'po kliknięciu w konsoli', tag: 'minuty', tone: 'host' }, { name: 'Security Hub', desc: 'wynik spada z dnia na dzień', tag: 'zobacz kontrole', tone: 'host' }],
      note: 'Sam procent nie powie, co poprawić.' }] },
    { plik: 'czas', pytania: [62, 87, 88], svg: ['warstwy', {
      title: 'Ile kosztuje czekanie?',
      alt: '20 maszyn po 0,68 USD za godzinę.',
      rows: [{ name: '4,2 s', desc: 'automat', tag: 'prawie nic', tone: 'ok' }, { name: '1 godzina', desc: '20 × 0,68', tag: '13,6 USD', tone: 'host' }, { name: 'doba', desc: 'razy 24', tag: '326,4 USD', tone: 'no' }, { name: 'tydzień', desc: 'razy 7', tag: '2284,8 USD', tone: 'no' }],
      note: 'Z kartami graficznymi byłoby kilkanaście razy drożej.' }] },
    { plik: 'nazwy', pytania: [75, 76, 77, 93, 94], svg: ['warstwy', {
      title: 'Kto jest kim',
      alt: 'Usługi i skróty.',
      rows: [{ name: 'GuardDuty', desc: 'coś złego się dzieje', tag: 'zagrożenia', tone: 'net' }, { name: 'Config', desc: 'ustawienie jest złe', tag: 'CSPM', tone: 'net' }, { name: 'Security Hub', desc: 'zbiera to razem', tag: 'panel', tone: 'net' }, { name: 'Defender for Cloud', desc: 'to wszystko w Azure', tag: 'CSPM i CWPP', tone: 'net' }],
      note: 'Dwie chmury połącz w jednym SIEM.' }] },
  ],
  '05': [
    { plik: 'gwiazdka', pytania: [1, 2, 3, 61, 62, 81], svg: ['warstwy', {
      title: 'Miał pobrać partner',
      alt: 'Eksport klientów.',
      rows: [{ name: 'Principal: "*"', desc: 'polityka wpuszcza cały świat', tag: '1200 danych', tone: 'no' }, { name: 'trudna nazwa', desc: 'ktoś ją przeczyta w logu', tag: 'jak wyżej', tone: 'no' }, { name: 'BPA i link na 15 min', desc: 'wchodzi ten, kto ma bilet', tag: 'partner', tone: 'ok' }],
      note: 'KRYTYCZNE to otwarte drzwi i dane wrażliwe naraz.' }] },
    { plik: 'naklejki', pytania: [4, 5, 6, 74, 75, 76, 83, 84], svg: ['warstwy', {
      title: 'Regulamin i naklejki',
      alt: 'Polityka i ACL.',
      rows: [{ name: 'polityka', desc: 'prywatna', tag: 'wygląda dobrze', tone: 'ok' }, { name: 'ACL na pliku', desc: '„dla wszystkich”', tag: 'jest publiczny', tone: 'no' }, { name: 'IgnorePublicAcls', desc: 'naklejki bez znaczenia', tag: 'prywatny', tone: 'ok' }, { name: 'BucketOwnerEnforced', desc: 'naklejek nie ma wcale', tag: 'prywatny', tone: 'ok' }],
      note: 'BlockPublicAcls zatrzymuje tylko nowe naklejki, a stare zostawia.' }] },
    { plik: 'kopia', pytania: [7, 8, 9, 63, 64], svg: ['warstwy', {
      title: 'Wpuścić czy wysłać?',
      alt: 'Konto z kopią zapasową.',
      rows: [{ name: 's3:* dla konta', desc: 'może też skasować oryginał', tag: 'WYSOKIE', tone: 'no' }, { name: 'replikacja', desc: 'kopia jedzie do nich', tag: 'bez wejścia', tone: 'ok' }, { name: 'Object Lock', desc: 'nikt nie skasuje przed czasem', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Naprawa eksportu nie ruszyła kopii zapasowej.' }] },
    { plik: 'bilet', pytania: [10, 11, 12, 67, 89, 90], svg: ['przeplyw', {
      title: 'Bilet bez nazwiska',
      alt: 'Presigned URL.',
      steps: [{ code: 'klient', lines: ['loguje się', 'w sklepie'], tone: 'ok' }, { code: 'backend', lines: ['czy to jego', 'faktura?'], tone: 'ok' }, { code: 'bilet', lines: ['jeden plik,', '15 minut'], tone: 'ok' }, { code: 'ktoś inny', lines: ['po godzinie:', '403'], tone: 'no' }],
      note: 'Z rolą link gaśnie razem z jej sesją, nawet przed czasem.' }] },
    { plik: 'podpis', pytania: [13, 14, 15, 65, 66], svg: ['warstwy', {
      title: 'Co mówi 403?',
      alt: 'Podpis SigV4.',
      rows: [{ name: 'ten sam link', desc: 'podpis i czas się zgadzają', tag: '200', tone: 'ok' }, { name: 'zmieniona nazwa pliku', desc: 'podpis jest na inny plik', tag: 'DoesNotMatch', tone: 'no' }, { name: 'ten sam, po czasie', desc: 'podpis dobry, bilet stary', tag: 'AccessDenied', tone: 'host' }],
      note: 'Podpis obejmuje metodę, bucket, plik i czas.' }] },
    { plik: 'sejf', pytania: [16, 17, 18, 79, 93], svg: ['warstwy', {
      title: 'Sejf, który sam się otwiera',
      alt: 'Rola z s3:GetObject.',
      rows: [{ name: 'SSE-S3', desc: 'S3 otwiera każdemu z prawem do pliku', tag: 'wchodzi', tone: 'no' }, { name: 'SSE-KMS', desc: 'brakuje zgody na klucz', tag: 'odmowa', tone: 'ok' }, { name: 'złodziej dysku', desc: 'nie ma żadnego klucza', tag: 'odmowa', tone: 'ok' }],
      note: 'KMS zapisze też każde użycie klucza.' }] },
    { plik: 'najemca', pytania: [19, 20, 21, 68, 99, 100], svg: ['przeplyw', {
      title: 'Jeden ruch i cisza',
      alt: 'Crypto-shredding.',
      steps: [{ code: 'najemca A', lines: ['ma własny', 'klucz'], tone: 'ok' }, { code: 'jego dane', lines: ['5 bucketów', 'i 30 kopii'], tone: 'net' }, { code: 'wyłącz klucz', lines: ['Disabled-', 'Exception'], tone: 'no' }, { code: 'dane A', lines: ['wszędzie', 'szum'], tone: 'ok' }],
      note: 'Nie obejmie tego, co wcześniej wyszło odszyfrowane.' }] },
    { plik: 'okno', pytania: [22, 23, 24, 69], svg: ['przeplyw', {
      title: 'Czas na zmianę zdania',
      alt: 'Usuwanie klucza KMS.',
      steps: [{ code: 'zlecenie', lines: ['ktoś planuje', 'usunięcie'], tone: 'no' }, { code: 'alarm', lines: ['ScheduleKey-', 'Deletion'], tone: 'host' }, { code: '7–30 dni', lines: ['można', 'odwołać'], tone: 'ok' }, { code: 'potem', lines: ['dane', 'przepadły'], tone: 'no' }],
      note: 'Lab poprosił o 3 dni i dostał odmowę.' }] },
    { plik: 'przypadek', pytania: [25, 26, 27, 70, 71, 72, 73, 85, 86, 95], svg: ['warstwy', {
      title: 'Ile pasuje przypadkiem?',
      alt: 'Losowe liczby w logach.',
      rows: [{ name: 'karty, Luhn', desc: '1 cyfra kontrolna, 10 możliwości', tag: '29 z 300, 9,7%', tone: 'host' }, { name: 'PESEL', desc: 'suma i jeszcze dobra data', tag: '18 z 900, 2%', tone: 'host' }, { name: 'słowo „pesel” obok', desc: 'liczy się też otoczenie', tag: 'dużo mniej', tone: 'ok' }],
      note: 'Prawdziwy eksport dał 400 z 400.' }] },
    { plik: 'log', pytania: [28, 29, 30, 96], svg: ['przeplyw', {
      title: 'Jak PESEL trafia do logu?',
      alt: 'toString().',
      steps: [{ code: 'kod', lines: ['log.info', '(klient)'], tone: 'host' }, { code: 'toString()', lines: ['bierze', 'wszystkie pola'], tone: 'no' }, { code: 'log', lines: ['czyta go', 'pół firmy'], tone: 'no' }, { code: 'maska i test', lines: ['440*****458', 'w logu'], tone: 'ok' }],
      note: 'Test szuka PESEL-i w logu przy każdej zmianie.' }] },
    { plik: 'cdn', pytania: [31, 32, 33, 77, 98], svg: ['przeplyw', {
      title: 'Sklep z ladą',
      alt: 'CloudFront z OAC.',
      steps: [{ code: 'gość', lines: ['prosi', 'o obrazek'], tone: 'net' }, { code: 'CloudFront', lines: ['podaje', 'przez ladę'], tone: 'ok' }, { code: 'OAC', lines: ['tylko on', 'ma wejście'], tone: 'ok' }, { code: 'bucket', lines: ['zamknięty', 'dla gości'], tone: 'ok' }],
      note: 'Plik wrzucony tam przez pomyłkę nie jest jeszcze w internecie.' }] },
    { plik: 'goscie', pytania: [34, 35, 36, 91], svg: ['warstwy', {
      title: 'Kto był w środku?',
      alt: 'Odczyty plików.',
      rows: [{ name: 'bez zapisu', desc: 'przyjmij, że wzięli wszystko', tag: 'najgorzej', tone: 'no' }, { name: 'data events', desc: 'ANONYMOUS_PRINCIPAL i adres', tag: 'wiadomo kto', tone: 'ok' }, { name: 'włączone dziś', desc: 'wczoraj zostaje puste', tag: 'za późno', tone: 'host' }],
      note: 'Zwykły CloudTrail notuje zmiany ustawień, a nie pobrania.' }] },
    { plik: 'zamek', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Zamek całego budynku',
      alt: 'BPA na koncie.',
      rows: [{ name: 'ktoś go zdjął', desc: 'drzwi pilnuje już tylko regulamin', tag: 'ryzyko', tone: 'no' }, { name: 'Config', desc: 'widzi zdjęty zamek', tag: 'i zakłada', tone: 'ok' }, { name: 'SCP', desc: 'nie pozwala go zdjąć', tag: 'najlepiej', tone: 'ok' }],
      note: 'Mail do admina ktoś przeczyta dopiero rano.' }] },
    { plik: 'droga', pytania: [40, 41, 42, 80, 82], svg: ['warstwy', {
      title: 'Plik leży i plik jedzie',
      alt: 'Dwa szyfrowania.',
      rows: [{ name: 'SSE', desc: 'plik leży na dysku', tag: 'chroni', tone: 'ok' }, { name: 'SSE, a ruch po HTTP', desc: 'plik jedzie jawnie', tag: 'nie chroni', tone: 'no' }, { name: 'Deny bez TLS', desc: 'S3 odmówi takiej jazdy', tag: 'chroni', tone: 'ok' }],
      note: 'Certyfikat Twojej strony nie dotyczy S3.' }] },
    { plik: 'hak', pytania: [43, 44, 45, 87, 88], svg: ['warstwy', {
      title: 'Kto trzyma klucz?',
      alt: 'Polityka klucza KMS.',
      rows: [{ name: 'całe konto', desc: 'klucz wisi na korytarzu', tag: 'każdy', tone: 'no' }, { name: 'administrator', desc: 'pilnuje, ale nie czyta danych', tag: 'zarządza', tone: 'ok' }, { name: 'aplikacja', desc: 'używa tylko przez S3', tag: 'odszyfruje', tone: 'ok' }],
      note: 'Jedna przejęta rola wtedy nie wystarczy.' }] },
    { plik: 'upload', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Plik z przeglądarki',
      alt: 'Presigned POST.',
      steps: [{ code: 'klucz w JS', lines: ['widzi go', 'każdy gość'], tone: 'no' }, { code: 'backend', lines: ['klucz zostaje', 'na serwerze'], tone: 'ok' }, { code: 'bilet', lines: ['jeden plik,', 'do 5 MB'], tone: 'ok' }, { code: 'S3', lines: ['przyjmuje', 'albo 403'], tone: 'ok' }],
      note: 'Zaciemnienie kodu wydłuży szukanie klucza o minutę.' }] },
    { plik: 'boczne', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Boczne drzwi',
      alt: 'Punkt dostępu.',
      rows: [{ name: 'bucket', desc: 'od frontu zamknięty', tag: 'wygląda dobrze', tone: 'ok' }, { name: 'punkt z internetu', desc: 'własny regulamin, zapomniany', tag: 'otwarte', tone: 'no' }, { name: 'punkt z VPC', desc: 'tylko z Waszej sieci', tag: 'zamknięte', tone: 'ok' }],
      note: 'Tajny adres punktu nie jest zabezpieczeniem.' }] },
    { plik: 'szum', pytania: [52, 53, 54, 94], svg: ['warstwy', {
      title: '„Nic nie znalazłem”',
      alt: 'Macie i szyfrowanie.',
      rows: [{ name: 'SSE-S3, SSE-KMS', desc: 'S3 otworzy skanerowi', tag: 'przeczyta', tone: 'ok' }, { name: 'szyfruje aplikacja', desc: 'skaner widzi szum', tag: '0 trafień', tone: 'no' }, { name: 'opis przed szyfrem', desc: 'aplikacja zna treść', tag: 'tag', tone: 'ok' }],
      note: 'Zero trafień nie znaczy, że danych nie ma.' }] },
    { plik: 'spis', pytania: [55, 56, 57, 78, 97], svg: ['warstwy', {
      title: 'Bucket, o którym nikt nie wiedział',
      alt: 'Inwentaryzacja.',
      rows: [{ name: 'pamięć zespołu', desc: 'sięga kilku miesięcy', tag: 'luki', tone: 'no' }, { name: 'Storage Lens', desc: 'wszystkie regiony', tag: 'co jest', tone: 'ok' }, { name: 'Access Analyzer', desc: 'co otwarte dla obcych', tag: 'co groźne', tone: 'ok' }, { name: 'Macie i tagi', desc: 'co jest w środku', tag: 'co ważne', tone: 'ok' }],
      note: 'Jednorazowy spis zestarzeje się przy następnym teście.' }] },
    { plik: 'uodo', pytania: [58, 59, 60, 92], svg: ['przeplyw', {
      title: 'Zegar 72 godzin',
      alt: 'RODO.',
      steps: [{ code: 'odkrycie', lines: ['zegar', 'rusza'], tone: 'no' }, { code: 'ocena', lines: ['ile osób,', 'jakie dane'], tone: 'host' }, { code: 'do 72 h', lines: ['zgłoszenie', 'do UODO'], tone: 'ok' }, { code: 'duże ryzyko', lines: ['wiadomość', 'do ludzi'], tone: 'ok' }],
      note: 'Skasowanie pliku nie kasuje obowiązku.' }] },
  ],
  '06': [
    { plik: 'gosc', pytania: [1, 2, 3, 61, 64, 83], svg: ['przeplyw', {
      title: 'Gość na cudze nazwisko',
      alt: 'Eskalacja przez pod.',
      steps: [{ code: 'dev-anna', lines: ['może tworzyć', 'pody'], tone: 'ok' }, { code: 'nowy pod', lines: ['z kontem', 'stary-operator'], tone: 'no' }, { code: 'exec', lines: ['bierze', 'jego token'], tone: 'no' }, { code: 'klaster', lines: ['can-i * *', '„yes”'], tone: 'no' }],
      note: 'Żadnej dziury nie użyto, wszystko było dozwolone.' }] },
    { plik: 'admin', pytania: [4, 5, 6, 58, 59, 60, 62, 63, 87], svg: ['warstwy', {
      title: '„Tymczasowy” cluster-admin',
      alt: 'Trafienia z 12 pytań, przed i po.',
      rows: [{ name: 'stary-operator', desc: 'cluster-admin od lat', tag: '12, potem 0', tone: 'no' }, { name: 'monitoring', desc: 'sekrety całego klastra', tag: '3, potem 0', tone: 'no' }, { name: 'dev-anna', desc: 'pody i exec', tag: '2, potem 0', tone: 'host' }, { name: 'ci-deployer', desc: 'wdraża Deploymenty', tag: '1 i zostaje', tone: 'ok' }],
      note: 'Razem 18 trafień przed i 1 po.' }] },
    { plik: 'odczyt', pytania: [7, 8, 9], svg: ['warstwy', {
      title: '„Tylko odczyt”',
      alt: 'Rola monitoringu.',
      rows: [{ name: 'pods, nodes, services', desc: 'do wykresów potrzebne', tag: 'zostaw', tone: 'ok' }, { name: 'secrets', desc: 'przeczytać hasło to je mieć', tag: 'wykreśl', tone: 'no' }],
      note: 'Szyfrowanie w etcd nie pomoże, bo API oddaje je otwarte.' }] },
    { plik: 'karty', pytania: [10, 11, 12, 13, 14, 15, 65, 66, 67, 68, 79, 85, 86], svg: ['warstwy', {
      title: 'Trzy karty do pokoju',
      alt: 'Tokeny kont usług.',
      rows: [{ name: 'stary, z Secretu', desc: 'bez daty i bez związku z podem', tag: 'działa zawsze', tone: 'no' }, { name: 'z poda', desc: 'znika razem z podem', tag: 'do 365 dni', tone: 'ok' }, { name: 'kubectl create token', desc: 'dla jednego odbiorcy', tag: '600 s', tone: 'ok' }],
      note: 'Unieważniasz: usuń Secret albo usuń pod.' }] },
    { plik: 'pytanie', pytania: [16, 17, 18, 71, 80], svg: ['warstwy', {
      title: 'O co naprawdę pytasz?',
      alt: 'kubectl auth can-i.',
      rows: [{ name: 'create pods/exec', desc: 'pod o nazwie „exec”', tag: 'złe pytanie', tone: 'no' }, { name: '--subresource=exec', desc: 'wejście do poda', tag: 'dobre pytanie', tone: 'ok' }, { name: 'rbac-tool who-can', desc: 'kto w ogóle może?', tag: 'lista osób', tone: 'ok' }],
      note: 'Odpowiedź „yes” była prawdziwa, tylko na coś innego.' }] },
    { plik: 'portier', pytania: [19, 20, 21, 22, 23, 24, 69, 70, 81], svg: ['warstwy', {
      title: 'Portier i jego trzy tryby',
      alt: 'Pod Security Admission w labie.',
      rows: [{ name: 'privileged', desc: 'enforce=baseline', tag: 'nie wpuszcza', tone: 'no' }, { name: 'bez securityContext', desc: 'warn=restricted', tag: 'wpuszcza i mówi', tone: 'host' }, { name: 'runAsNonRoot, drop ALL', desc: 'spełnia restricted', tag: 'wpuszcza', tone: 'ok' }],
      note: 'Najpierw popraw manifesty, potem włącz enforce=restricted.' }] },
    { plik: 'dwochstraznikow', pytania: [25, 26, 27, 49, 50, 51, 72, 82, 97, 98], svg: ['warstwy', {
      title: 'Kto co sprawdza?',
      alt: 'Pod restricted z kontem dyrektora.',
      rows: [{ name: 'PSA', desc: 'czy ma łom?', tag: 'przepuszcza', tone: 'no' }, { name: 'VAP', desc: 'na czyje konto?', tag: 'zatrzymuje', tone: 'ok' }, { name: 'Kyverno', desc: 'czy obraz ma podpis?', tag: 'osobna sprawa', tone: 'net' }],
      note: 'Ostrzejszy profil PSA nadal nic nie wie o kontach.' }] },
    { plik: 'zbedny', pytania: [28, 29, 30, 52, 53, 54, 77, 78, 95, 96], svg: ['warstwy', {
      title: 'Karta, której nikt nie używa',
      alt: 'automountServiceAccountToken.',
      rows: [{ name: 'brak pola', desc: 'znaczy true, token jest w podzie', tag: 'prezent', tone: 'no' }, { name: 'false', desc: 'sklep działa tak samo', tag: 'pusto', tone: 'ok' }, { name: 'Spring Cloud K8s', desc: 'czyta ConfigMapy ze swojej przestrzeni', tag: 'włącz świadomie', tone: 'host' }],
      note: 'Kto włamie się do aplikacji, bierze to, co leży w środku.' }] },
    { plik: 'trzyslowa', pytania: [31, 32, 33, 34, 35, 36, 76], svg: ['warstwy', {
      title: 'Trzy groźne słowa',
      alt: 'Czasowniki RBAC.',
      rows: [{ name: 'escalate', desc: 'pisze rolę mocniejszą niż własna', tag: 'może wszystko', tone: 'no' }, { name: 'bind', desc: 'przypina sobie cudzą mocną rolę', tag: 'może wszystko', tone: 'no' }, { name: 'impersonate', desc: 'przedstawia się jako admin', tag: 'może wszystko', tone: 'no' }],
      note: 'Reszta uprawnień jest wtedy bez znaczenia.' }] },
    { plik: 'kubelet', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Boczne wejście na węzeł',
      alt: 'nodes/proxy.',
      rows: [{ name: 'nodes/proxy, samo get', desc: 'też polecenia w cudzych podach', tag: 'groźne', tone: 'no' }, { name: 'nodes/metrics', desc: 'liczby do wykresów', tag: 'w sam raz', tone: 'ok' }, { name: 'nodes/log', desc: 'logi węzła', tag: 'w sam raz', tone: 'ok' }],
      note: 'Pytanie o pods/exec tej drogi nie pokaże.' }] },
    { plik: 'wszyscy', pytania: [40, 41, 42, 99], svg: ['warstwy', {
      title: '„Każdy zalogowany”',
      alt: 'system:authenticated.',
      rows: [{ name: 'ludzie', desc: 'cała firma', tag: 'ma dostęp', tone: 'host' }, { name: 'roboty CI', desc: 'też się logują', tag: 'ma dostęp', tone: 'no' }, { name: 'każdy pod z tokenem', desc: 'też jest zalogowany', tag: 'ma dostęp', tone: 'no' }],
      note: 'Wpisz konkretne grupy i konta.' }] },
    { plik: 'role', pytania: [43, 44, 45, 74, 75], svg: ['warstwy', {
      title: 'Nazwa roli to nie jej treść',
      alt: 'Role wbudowane.',
      rows: [{ name: 'view', desc: 'podgląd, sekretów nie widzi', tag: 'prawie dobra', tone: 'ok' }, { name: 'edit', desc: 'sekrety i tworzenie podów', tag: 'za dużo', tone: 'no' }, { name: 'własna', desc: 'pody i logi, sam podgląd', tag: 'w sam raz', tone: 'ok' }],
      note: 'RBAC nie ma „oprócz”, wypisz to, co wolno.' }] },
    { plik: 'szyba', pytania: [46, 47, 48, 91], svg: ['przeplyw', {
      title: 'Zbij szybę w razie awarii',
      alt: 'Break-glass.',
      steps: [{ code: 'awaria', lines: ['prośba', 'o exec'], tone: 'host' }, { code: 'zgoda', lines: ['drugiej', 'osoby'], tone: 'ok' }, { code: '2 godziny', lines: ['czasowe', 'wiązanie'], tone: 'ok' }, { code: 'koniec', lines: ['samo', 'wygasa'], tone: 'ok' }],
      note: 'Bez takiej drogi ktoś w nocy pożyczy konto admina.' }] },
    { plik: 'slad', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: 'Kto tu był?',
      alt: 'Audyt i exec.',
      rows: [{ name: 'log poda', desc: 'pisze aplikacja', tag: 'nic o gościu', tone: 'no' }, { name: 'audyt: pods/exec', desc: 'kto, kiedy, do którego poda', tag: 'jest ślad', tone: 'ok' }, { name: 'adres spoza poda', desc: 'token już wyniesiono', tag: 'alarm', tone: 'host' }],
      note: 'Bez polityki audytu tych wpisów nie będzie.' }] },
    { plik: 'okrezna', pytania: [84, 88, 92], svg: ['przeplyw', {
      title: 'Droga okrężna',
      alt: 'Kto wdraża Deployment.',
      steps: [{ code: 'CI', lines: ['tworzy', 'Deployment'], tone: 'ok' }, { code: 'manifest', lines: ['konto:', 'stary-operator'], tone: 'no' }, { code: 'ReplicaSet', lines: ['tworzy', 'pod'], tone: 'net' }, { code: 'VAP', lines: ['sprawdza', 'i ten pod'], tone: 'ok' }],
      note: 'Mocne konta trzymaj w osobnych przestrzeniach.' }] },
    { plik: 'gdzie', pytania: [73, 89, 90, 100], svg: ['warstwy', {
      title: 'Dwa pliki polityki',
      alt: 'ValidatingAdmissionPolicy.',
      rows: [{ name: 'Policy', desc: 'co sprawdzać, w języku CEL', tag: 'warunek', tone: 'net' }, { name: 'Binding', desc: 'gdzie i co zrobić, gdy źle', tag: 'bez kube-system', tone: 'net' }],
      note: 'Działa od wersji 1.30 bez doinstalowania czegokolwiek.' }] },
  ],
  '07': [
    { plik: 'wyjscie', pytania: [1, 2, 3, 52, 53, 54, 78], svg: ['warstwy', {
      title: 'Dokąd sięga ten pod?',
      alt: 'Pola w treści żądania.',
      rows: [{ name: 'hostPath', desc: 'dysk węzła', tag: 'klucze węzła', tone: 'no' }, { name: 'privileged', desc: 'bez ogrodzenia', tag: 'urządzenia węzła', tone: 'no' }, { name: 'hostNetwork, hostPID', desc: 'sieć i procesy węzła', tag: 'cudzy ruch', tone: 'no' }, { name: 'zwykły pod', desc: 'tylko swój kontener', tag: 'nic z węzła', tone: 'ok' }],
      note: 'Poziom Metadata zapisze tylko, że pod powstał.' }] },
    { plik: 'dwieoczy', pytania: [4, 5, 6, 7, 8, 9, 34, 35, 36, 70, 73, 81, 91, 92, 99], svg: ['przeplyw', {
      title: 'Kto co widzi?',
      alt: 'API i węzeł.',
      steps: [{ code: 'exec', lines: ['widzi', 'API'], tone: 'net' }, { code: 'cat token', lines: ['widzi', 'Falco na węźle'], tone: 'host' }, { code: 'list secrets', lines: ['widzi', 'API'], tone: 'net' }, { code: 'java → sh', lines: ['widzi', 'Falco na węźle'], tone: 'host' }],
      note: 'Jedno źródło zawsze pokaże tylko pół historii.' }] },
    { plik: 'karta', pytania: [10, 11, 12, 80, 84, 88], svg: ['warstwy', {
      title: 'Karta w obcych rękach',
      alt: 'Konto usługi.',
      rows: [{ name: 'program z poda', desc: 'klient Javy, adres poda', tag: 'zwyczajne', tone: 'ok' }, { name: 'kubectl', desc: 'program tak nie robi', tag: 'alarm', tone: 'no' }, { name: 'adres spoza podów', desc: 'nagłówek łatwo podrobić, adres trudniej', tag: 'alarm', tone: 'no' }],
      note: 'Sama nazwa konta wygląda za każdym razem tak samo.' }] },
    { plik: 'klucz', pytania: [13, 14, 15, 72, 100], svg: ['warstwy', {
      title: 'Dorobiony klucz',
      alt: 'ClusterRoleBinding.',
      rows: [{ name: 'skradziony token', desc: 'umiera razem z podem', tag: 'na chwilę', tone: 'host' }, { name: 'nowe wiązanie', desc: 'cluster-admin dla siebie', tag: 'zostaje', tone: 'no' }, { name: 'Q4', desc: 'każda zmiana ról w logu', tag: 'wykryte', tone: 'ok' }],
      note: 'W zwykły dzień nikt nie rozdaje cluster-admin.' }] },
    { plik: 'dwaimiona', pytania: [16, 17, 18, 67, 87], svg: ['warstwy', {
      title: 'Dwa imiona w jednym wpisie',
      alt: 'Podszywanie się.',
      rows: [{ name: 'user', desc: 'system:admin, kto się zalogował', tag: 'mylące', tone: 'no' }, { name: 'impersonatedUser', desc: 'dev-anna, za kogo działał', tag: 'ten', tone: 'ok' }, { name: 'bez --as', desc: 'impersonatedUser jest puste', tag: 'bierz user', tone: 'host' }],
      note: 'Bez tego cały atak wygląda na pracę administratora.' }] },
    { plik: 'czasownik', pytania: [19, 20, 21, 68, 69, 96], svg: ['warstwy', {
      title: 'Jedno polecenie, dwa zapisy',
      alt: 'kubectl exec w logu.',
      rows: [{ name: 'dawniej, SPDY', desc: 'create', tag: 'pods/exec', tone: 'host' }, { name: 'teraz, WebSocket', desc: 'get, kod 101', tag: 'pods/exec', tone: 'host' }, { name: 'reguła na create', desc: 'milczy', tag: 'ślepa', tone: 'no' }, { name: 'reguła na exec', desc: 'czasownik bez znaczenia', tag: 'działa', tone: 'ok' }],
      note: 'Reguła dobra w styczniu może milczeć w czerwcu.' }] },
    { plik: 'poziomy', pytania: [22, 23, 24, 50, 64, 65, 66, 89, 90, 97, 98], svg: ['warstwy', {
      title: 'Ile zapisać?',
      alt: 'Poziomy audytu.',
      rows: [{ name: 'sekrety', desc: 'Metadata: kto i kiedy, bez treści', tag: 'bez haseł', tone: 'ok' }, { name: 'prośby o token', desc: 'Request: odpowiedź ma token', tag: 'bez tokenu', tone: 'ok' }, { name: 'role i webhooki', desc: 'RequestResponse: każde słowo', tag: 'cała zmiana', tone: 'ok' }, { name: 'wszystko z treścią', desc: 'hasła trafiają do SIEM', tag: 'wyciek', tone: 'no' }],
      note: 'None dla sekretów ukryłoby także kradzież.' }] },
    { plik: 'szum', pytania: [25, 26, 27, 62, 63, 85, 86], svg: ['warstwy', {
      title: '8 z 41',
      alt: 'Alarmy Falco w labie.',
      rows: [{ name: 'start klastra', desc: 'konta i ustawienia systemowe', tag: '33 alarmy', tone: 'host' }, { name: 'atak', desc: 'pod, exec, token, sekrety', tag: '8 alarmów', tone: 'no' }, { name: 'wyjątki dla systemu', desc: 'ludzie dalej uruchamiają alarm', tag: 'zostaje atak', tone: 'ok' }],
      note: 'Wyłączenie całej reguły ukryje też człowieka.' }] },
    { plik: 'skrzynka', pytania: [28, 29, 30, 75], svg: ['warstwy', {
      title: 'Czarna skrzynka w chmurze',
      alt: 'Audyt klastra.',
      rows: [{ name: 'EKS', desc: 'włącz typ audit', tag: 'CloudWatch', tone: 'host' }, { name: 'AKS', desc: 'włącz diagnostic settings', tag: 'Log Analytics', tone: 'host' }, { name: 'GKE', desc: 'zmiany zapisuje od razu', tag: 'Audit Logs', tone: 'ok' }],
      note: 'Tego, co było przed włączeniem, nie odzyskasz.' }] },
    { plik: 'jedyna', pytania: [31, 32, 33, 55, 56, 57], svg: ['przeplyw', {
      title: 'Jedyny egzemplarz',
      alt: 'Dokąd idzie log?',
      steps: [{ code: 'API server', lines: ['pisze', 'zdarzenie'], tone: 'ok' }, { code: 'plik', lines: ['ginie', 'z węzłem'], tone: 'no' }, { code: 'batch', lines: ['paczkami,', 'bez czekania'], tone: 'ok' }, { code: 'SIEM', lines: ['kopia', 'poza węzłem'], tone: 'ok' }],
      note: 'W trybie blocking wolny odbiornik spowalnia cały klaster.' }] },
    { plik: 'kubesystem', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kto założył ten pod?',
      alt: 'kube-system.',
      rows: [{ name: 'kontroler', desc: 'klaster dba o siebie', tag: 'cisza', tone: 'ok' }, { name: 'pipeline', desc: 'aktualizacja dodatku', tag: 'sprawdź zmianę', tone: 'host' }, { name: 'człowiek', desc: 'kto to i po co?', tag: 'alarm', tone: 'no' }],
      note: 'Nazwa podobna do systemowej o niczym nie świadczy.' }] },
    { plik: 'java', pytania: [40, 41, 42, 93, 94], svg: ['warstwy', {
      title: 'Kto uruchomił sh?',
      alt: 'Rodzic procesu.',
      rows: [{ name: 'runc', desc: 'ktoś wszedł przez exec', tag: 'sprawdź kto', tone: 'host' }, { name: 'java', desc: 'dziura w aplikacji', tag: 'włamanie', tone: 'no' }, { name: 'proc.pname', desc: 'bywa nazwą wątku JVM', tag: 'myli', tone: 'no' }, { name: 'proc.pexe', desc: 'ścieżka programu, /java', tag: 'pewne', tone: 'ok' }],
      note: 'Sklep nigdy sam nie uruchamia powłoki.' }] },
    { plik: 'anonim', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Ktoś bez imienia',
      alt: 'system:anonymous.',
      rows: [{ name: '/healthz, 200', desc: 'load balancer pyta o zdrowie', tag: 'zwyczajne', tone: 'ok' }, { name: 'secrets, 403', desc: 'ktoś próbował', tag: 'uwaga', tone: 'host' }, { name: 'secrets, 200', desc: 'ktoś dostał', tag: 'alarm', tone: 'no' }],
      note: 'Przed wyłączeniem sprawdź, czy używa tego kontrola zdrowia.' }] },
    { plik: 'webhook', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Dopisek do każdego poda',
      alt: 'Mutujący webhook.',
      steps: [{ code: 'nowy pod', lines: ['manifest', 'bez zmian'], tone: 'ok' }, { code: 'webhook', lines: ['adres', 'podmieniony'], tone: 'no' }, { code: 'odpowiedź', lines: ['dopisuje', 'swój kontener'], tone: 'no' }, { code: 'klaster', lines: ['uruchamia', 'oba'], tone: 'no' }],
      note: 'W samych podach zobaczysz dopiero skutek.' }] },
    { plik: 'nowakarta', pytania: [49, 51, 77], svg: ['warstwy', {
      title: 'Dwie drogi do tokenu',
      alt: 'T1528.',
      rows: [{ name: 'exec i cat', desc: 'bierze token z poda', tag: 'widzi Falco', tone: 'host' }, { name: 'create token', desc: 'prosi API o nowy', tag: 'widzi audyt', tone: 'host' }],
      note: 'Krótszy czas pomaga, ale można poprosić o następny.' }] },
    { plik: 'proba', pytania: [58, 59, 60, 82, 95], svg: ['przeplyw', {
      title: 'Próbny pożar',
      alt: 'Test detekcji.',
      steps: [{ code: 'odegraj', lines: ['exec,', 'token, sekrety'], tone: 'net' }, { code: 'Falco', lines: ['alarm', 'się włącza?'], tone: 'host' }, { code: 'SIEM', lines: ['doszedł', 'z kontekstem?'], tone: 'host' }, { code: 'dyżur', lines: ['wie,', 'co robić?'], tone: 'ok' }],
      note: 'Co kwartał i po każdej aktualizacji klastra.' }] },
    { plik: 'techniki', pytania: [76, 83], svg: ['warstwy', {
      title: 'Numer kroku',
      alt: 'ATT&CK Containers.',
      rows: [{ name: 'T1610, T1611', desc: 'pod i wyjście na węzeł', tag: 'krok 1', tone: 'net' }, { name: 'T1609', desc: 'exec', tag: 'krok 2', tone: 'net' }, { name: 'T1528', desc: 'kradzież tokenu', tag: 'krok 3', tone: 'net' }, { name: 'T1552.007', desc: 'sekrety przez API', tag: 'krok 4', tone: 'net' }, { name: 'T1098', desc: 'wiązanie cluster-admin', tag: 'krok 5', tone: 'net' }],
      note: 'Pięć zapytań do logu znalazło pięć kroków.' }] },
  ],
  '08': [
    { plik: 'dwiesieci', pytania: [1, 2, 3, 61, 62, 63], svg: ['warstwy', {
      title: 'Robot się nie przeprowadził',
      alt: 'Jeden klucz, dwa adresy.',
      rows: [{ name: '10.24.0.15', desc: 'CI, jak co dzień', tag: '33 zdarzenia', tone: 'ok' }, { name: '203.0.113.66', desc: 'zaczyna od „kim jestem?”', tag: '30 zdarzeń', tone: 'no' }, { name: 'co teraz?', desc: 'wyłącz klucz, potem zakres', tag: 'oba kroki', tone: 'host' }],
      note: 'Lista użytkowników powie tylko, że klucz istnieje.' }] },
    { plik: 'drugi', pytania: [4, 5, 6, 64, 65], svg: ['przeplyw', {
      title: 'Złodziej dorabia klucz',
      alt: 'Drugi klucz.',
      steps: [{ code: 'ci-legacy', lines: ['klucz', 'skradziony'], tone: 'no' }, { code: 'CreateUser', lines: ['aws-', 'support-svc'], tone: 'no' }, { code: 'jego klucz', lines: ['działa', 'osobno'], tone: 'no' }, { code: 'zamknij oba', lines: ['w jednej', 'chwili'], tone: 'ok' }],
      note: 'Wyłączenie tylko pierwszego niczego nie kończy.' }] },
    { plik: 'rola', pytania: [7, 8, 9, 66, 81, 89, 90], svg: ['warstwy', {
      title: 'Drzwi bez klucza',
      alt: 'Rola z obcym zaufaniem.',
      rows: [{ name: 'klucz ci-legacy', desc: 'wymieniony', tag: 'zamknięte', tone: 'ok' }, { name: 'klucz aws-support-svc', desc: 'usunięty', tag: 'zamknięte', tone: 'ok' }, { name: 'rola „…-backup”', desc: 'ufa kontu 999988887777', tag: 'otwarte', tone: 'no' }],
      note: 'Wymiana kluczy jej nie dotknie, trzeba ją usunąć.' }] },
    { plik: 'regiony', pytania: [10, 11, 12, 43, 44, 45, 67, 68, 96], svg: ['warstwy', {
      title: 'Szukaj tam, gdzie Cię nie ma',
      alt: 'Cztery regiony.',
      rows: [{ name: 'eu-central-1', desc: 'region firmy', tag: '0 maszyn', tone: 'ok' }, { name: 'us-east-1', desc: 'firma tu nie pracuje', tag: 'GPU', tone: 'no' }, { name: 'ap-southeast-1', desc: 'firma tu nie pracuje', tag: 'GPU', tone: 'no' }, { name: 'sa-east-1', desc: 'firma tu nie pracuje', tag: 'GPU', tone: 'no' }],
      note: 'Trail wieloregionowy widzi też puste regiony, a SCP je zamyka.' }] },
    { plik: 'wejscia', pytania: [13, 14, 15, 55, 56, 57], svg: ['warstwy', {
      title: 'Wejścia na zapas',
      alt: 'Co zostawił po sobie.',
      rows: [{ name: 'SSH z 0.0.0.0/0', desc: 'reguła w grupie', tag: 'cofnij regułę', tone: 'no' }, { name: 'ImportKeyPair', desc: 'jego klucz w authorized_keys', tag: 'sprawdź maszyny', tone: 'no' }, { name: 'klucz AWS', desc: 'już wyłączony', tag: 'za mało', tone: 'host' }],
      note: 'Skasowanie pary w AWS nie rusza działających maszyn.' }] },
    { plik: 'ile', pytania: [16, 17, 18, 69, 99, 100], svg: ['warstwy', {
      title: '„Wszystko” czy trzynaście?',
      alt: 'Data events S3.',
      rows: [{ name: 'bez zapisu odczytów', desc: 'trzeba założyć wszystko', tag: '25 plików', tone: 'no' }, { name: 'z data events', desc: 'wiadomo dokładnie', tag: '13 plików', tone: 'ok' }],
      note: 'Jeśli są w nich dane osobowe, liczą się 72 godziny.' }] },
    { plik: 'bledy', pytania: [19, 20, 21, 71], svg: ['warstwy', {
      title: 'Nieudane też się liczy',
      alt: 'DeleteUser.',
      rows: [{ name: 'filtr: tylko sukcesy', desc: 'wpisu nie widać', tag: 'cisza', tone: 'no' }, { name: 'filtr: wszystko', desc: 'DeleteConflict', tag: 'chciał zatrzeć', tone: 'ok' }],
      note: 'AWS odmówił, bo użytkownik miał jeszcze klucze.' }] },
    { plik: 'kolejnosc', pytania: [22, 23, 24, 82, 93, 94], svg: ['przeplyw', {
      title: 'Kopia, potem sprzątanie',
      alt: 'Dowody z maszyny.',
      steps: [{ code: 'odłącz od ASG', lines: ['żeby jej', 'nie skasował'], tone: 'ok' }, { code: 'kopia', lines: ['pamięć', 'i dysk'], tone: 'ok' }, { code: 'forensic', lines: ['nikt nie', 'skasuje'], tone: 'ok' }, { code: 'terminate', lines: ['rachunek', 'staje'], tone: 'ok' }],
      note: 'Odwrotna kolejność zostawia czysty pokój i zero odpowiedzi.' }] },
    { plik: 'bilety', pytania: [25, 26, 27, 77, 78, 91, 92], svg: ['przeplyw', {
      title: 'Klucz martwy, bilety żywe',
      alt: 'Sesje ról.',
      steps: [{ code: 'klucz', lines: ['wydał bilet', 'na 12 h'], tone: 'no' }, { code: 'klucz wyłączony', lines: ['bilet', 'działa dalej'], tone: 'no' }, { code: 'Revoke', lines: ['zakaz dla', 'starszych'], tone: 'ok' }, { code: 'aplikacja', lines: ['bierze', 'nowy bilet'], tone: 'ok' }],
      note: 'Granicą jest czas wydania, aws:TokenIssueTime.' }] },
    { plik: 'kontener', pytania: [28, 29, 30, 73, 74, 75, 76, 80, 87], svg: ['przeplyw', {
      title: 'Zatrzymaj w kadrze',
      alt: 'Przejęty kontener.',
      steps: [{ code: 'pause', lines: ['procesy stoją,', 'pamięć jest'], tone: 'ok' }, { code: 'inspect, top', lines: ['co działa', 'i skąd'], tone: 'ok' }, { code: 'diff', lines: ['A dodane,', 'C zmienione'], tone: 'ok' }, { code: 'export', lines: ['plik tar', 'i SHA-256'], tone: 'ok' }],
      note: 'Restart zaczyna film od nowa.' }] },
    { plik: 'kworkerd', pytania: [31, 32, 33, 34, 35, 36, 88], svg: ['warstwy', {
      title: 'Udaje kogoś z jądra',
      alt: 'docker diff.',
      rows: [{ name: '/tmp/.x/kworkerd', desc: 'ukryty katalog, nazwa jak z jądra', tag: 'skrypt', tone: 'no' }, { name: '/etc/crontabs/root', desc: 'co minutę uruchamia go znowu', tag: 'cron', tone: 'no' }, { name: '/etc/passwd', desc: 'dopisane konto', tag: 'backdoor', tone: 'no' }, { name: 'skan obrazu', desc: 'w obrazie tego nie było', tag: 'czysto', tone: 'host' }],
      note: 'Samo zabicie procesu pomoże na minutę.' }] },
    { plik: 'kwarantanna', pytania: [37, 38, 39, 79], svg: ['przeplyw', {
      title: 'Hamulec to nie naprawa',
      alt: 'Klucz na GitHubie.',
      steps: [{ code: '10:00', lines: ['klucz', 'w repozytorium'], tone: 'no' }, { code: '10:02', lines: ['AWS dokłada', 'kwarantannę'], tone: 'ok' }, { code: '10:00–10:02', lines: ['co zdążył', 'zrobić?'], tone: 'host' }, { code: 'playbook', lines: ['zakres', 'i wymiana'], tone: 'ok' }],
      note: 'Skasowanie pliku z repozytorium nic nie cofnie.' }] },
    { plik: 'kanal', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Kto jeszcze to czyta?',
      alt: 'Kanał podczas incydentu.',
      rows: [{ name: 'firmowy czat', desc: 'logowanie przez przejęte SSO', tag: 'czyta złodziej', tone: 'no' }, { name: 'nowe hasło', desc: 'to samo SSO', tag: 'czyta złodziej', tone: 'no' }, { name: 'drugi kanał', desc: 'inna domena, ustalony wcześniej', tag: 'czyta zespół', tone: 'ok' }],
      note: 'W trakcie pożaru nikt nie poda sobie numerów.' }] },
    { plik: 'robot', pytania: [46, 47, 48, 95], svg: ['warstwy', {
      title: 'Co mógł, a co robił',
      alt: 'Klucz CI.',
      rows: [{ name: 'używał', desc: 'wdrożenie jednej aplikacji', tag: 'mało', tone: 'ok' }, { name: 'mógł', desc: 'AdministratorAccess', tag: 'wszystko', tone: 'no' }, { name: 'po zmianie', desc: 'OIDC: bilet na godzinę, mała rola', tag: 'mało', tone: 'ok' }],
      note: 'Nowy klucz z tymi samymi prawami to ta sama historia.' }] },
    { plik: 'snapshot', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kopia dysku w obcych rękach',
      alt: 'ModifySnapshotAttribute.',
      rows: [{ name: 'Data events S3', desc: 'to nie bucket', tag: 'nic nie widać', tone: 'no' }, { name: 'dziennik EC2', desc: 'komu udostępniono', tag: 'widać', tone: 'ok' }, { name: 'cofnięcie', desc: 'kopii obcego konta nie usunie', tag: 'za mało', tone: 'host' }],
      note: 'Załóż, że zdążyli skopiować.' }] },
    { plik: 'zrzut', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co jest w heap dumpie?',
      alt: 'Zrzut pamięci JVM.',
      rows: [{ name: 'stały klucz', desc: 'ważny latami', tag: 'groźny', tone: 'no' }, { name: 'bilet roli', desc: 'po kilku godzinach nieważny', tag: 'mniej groźny', tone: 'host' }, { name: 'dane klientów', desc: 'też były w pamięci', tag: 'zaszyfruj', tone: 'no' }],
      note: 'Skaner repozytorium nie zagląda do bucketów.' }] },
    { plik: 'wymiana', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Które hasła wymienić?',
      alt: 'Atakujący był adminem.',
      rows: [{ name: 'na pewno czytane', desc: 'lista bywa niepełna', tag: 'za mało', tone: 'no' }, { name: 'w jego zasięgu', desc: 'przy adminie: wszystkie', tag: 'tyle trzeba', tone: 'ok' }],
      note: 'Nudne, ale tańsze od drugiego incydentu.' }] },
    { plik: 'koszt', pytania: [70, 72, 85, 86], svg: ['warstwy', {
      title: 'Ile kosztuje noc?',
      alt: '12 maszyn po 24,48 USD za godzinę.',
      rows: [{ name: '1 godzina', desc: '12 × 24,48', tag: '293,76 USD', tone: 'host' }, { name: '12 godzin', desc: 'jedna noc', tag: '3525,12 USD', tone: 'no' }, { name: '3 dni', desc: 'długi weekend', tag: '21 150,72 USD', tone: 'no' }],
      note: 'Skrypt odciął dostęp w 0,08 s.' }] },
    { plik: 'pod', pytania: [97, 98], svg: ['warstwy', {
      title: 'Wyjmij pod z grupy',
      alt: 'Kubernetes.',
      rows: [{ name: 'kubectl delete', desc: 'znika razem z dowodami', tag: 'stracone', tone: 'no' }, { name: 'zdejmij etykietę', desc: 'Deployment stawia nowy obok', tag: 'zostaje', tone: 'ok' }, { name: '/checkpoint', desc: 'kubelet zapisuje pamięć', tag: 'dowód', tone: 'ok' }],
      note: 'Sklep działa, a Ty masz co badać.' }] },
    { plik: 'techniki', pytania: [83, 84], svg: ['warstwy', {
      title: 'Numer kroku',
      alt: 'ATT&CK.',
      rows: [{ name: 'T1136.003', desc: 'nowe konto w chmurze', tag: 'trwałość', tone: 'net' }, { name: 'T1098.001', desc: 'dodatkowy klucz', tag: 'trwałość', tone: 'net' }, { name: 'T1496', desc: 'kopanie', tag: 'cudze zasoby', tone: 'net' }, { name: 'T1530', desc: 'odczyt z bucketu', tag: 'dane', tone: 'net' }],
      note: 'Jedna historia, a kilka różnych numerów.' }] },
  ],
  '09': [
    { plik: 'kamera', pytania: [1, 2, 3, 63, 85, 86], svg: ['warstwy', {
      title: 'Kto może wyłączyć kamerę?',
      alt: 'SCP-02.',
      rows: [{ name: 'bez SCP', desc: 'deweloper ma prawo w swoim koncie', tag: 'wyłączy', tone: 'no' }, { name: 'SCP bez wyjątku', desc: 'nikt nie naprawi dziennika', tag: 'zablokowane', tone: 'host' }, { name: 'SCP-02', desc: 'wyjątek dla zespołu bezpieczeństwa', tag: 'jak trzeba', tone: 'ok' }],
      note: 'Sprawdzaj oba kierunki: 14 odmów i 14 zgód.' }] },
    { plik: 'regiony', pytania: [4, 5, 6, 7, 8, 9, 72, 95], svg: ['warstwy', {
      title: 'Tylko Unia, ale nie wszystko',
      alt: 'SCP-03.',
      rows: [{ name: 'EC2 w sa-east-1', desc: 'region obcy', tag: 'odmowa', tone: 'no' }, { name: 'EC2 w eu-central-1', desc: 'region firmy', tag: 'działa', tone: 'ok' }, { name: 'IAM, Route 53', desc: 'odpowiadają z us-east-1', tag: 'NotAction', tone: 'host' }],
      note: 'Bez NotAction zakaz odcina także logowanie.' }] },
    { plik: 'root', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Czego słucha root?',
      alt: 'Konto członkowskie.',
      rows: [{ name: 'polityka w koncie', desc: 'root ją omija', tag: 'nie działa', tone: 'no' }, { name: 'MFA', desc: 'klucza roota nie unieważnia', tag: 'za mało', tone: 'host' }, { name: 'SCP-04', desc: 'zakaz z organizacji', tag: 'działa', tone: 'ok' }],
      note: 'Wyciekły klucz nadal istnieje, tylko nic nim nie zrobisz.' }] },
    { plik: 'logowanie', pytania: [13, 14, 15, 87, 88, 98], svg: ['warstwy', {
      title: 'Skąd się loguje kto?',
      alt: 'Bez stałych kluczy.',
      rows: [{ name: 'ludzie', desc: 'Identity Center i firmowe konto', tag: 'na chwilę', tone: 'ok' }, { name: 'CI i aplikacje', desc: 'OIDC i role', tag: 'na chwilę', tone: 'ok' }, { name: 'konto awaryjne', desc: 'klucz sprzętowy w sejfie', tag: 'wyjątek', tone: 'host' }, { name: 'użytkownik IAM', desc: 'klucz bez daty końca', tag: 'SCP-05: nie', tone: 'no' }],
      note: 'Sam zakaz bez SSO kończy się prośbami o wyjątki.' }] },
    { plik: 'imds', pytania: [16, 17, 18, 92], svg: ['warstwy', {
      title: 'Dwa zamki na metadane',
      alt: 'SCP-06.',
      rows: [{ name: 'MetadataHttpTokens', desc: 'maszyna bez IMDSv2 nie ruszy', tag: 'przy starcie', tone: 'ok' }, { name: 'RoleDelivery', desc: 'klucze pobrane po staremu', tag: 'przy użyciu', tone: 'ok' }, { name: 'MetadataNoToken', desc: 'kto jeszcze pyta po staremu?', tag: 'najpierw to', tone: 'host' }],
      note: 'Zakaz włącz dopiero, gdy licznik pokaże zero.' }] },
    { plik: 'trzyrodzaje', pytania: [19, 20, 21, 77, 78, 89], svg: ['warstwy', {
      title: 'Przed, w trakcie, po',
      alt: 'Trzy rodzaje guardrails.',
      rows: [{ name: 'proaktywne', desc: 'czyta szablon w PR', tag: 'przed', tone: 'ok' }, { name: 'prewencyjne', desc: 'SCP odrzuca żądanie', tag: 'w trakcie', tone: 'ok' }, { name: 'wykrywające', desc: 'Config zgłasza', tag: 'po fakcie', tone: 'host' }],
      note: 'Każdy łapie coś, co przepuszczą pozostałe dwa.' }] },
    { plik: 'furtka', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Wyjątek jako furtka',
      alt: 'SCP-08.',
      steps: [{ code: 'złodziej', lines: ['zmienia', 'zaufanie roli'], tone: 'no' }, { code: 'OrgSecurity', lines: ['wchodzi', 'jako ochrona'], tone: 'no' }, { code: 'wyjątki', lines: ['omija', 'zakazy'], tone: 'no' }, { code: 'SCP-08', lines: ['zmiana roli', 'odrzucona'], tone: 'ok' }],
      note: 'Rola, którą wszystko przepuszcza, sama wymaga ochrony.' }] },
    { plik: 'piaskownica', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Ta sama maszyna w dwóch miejscach',
      alt: 'SCP-09.',
      rows: [{ name: 'sandbox, GPU', desc: '24 dolary za godzinę', tag: 'odmowa', tone: 'no' }, { name: 'sandbox, mała', desc: 'do nauki wystarczy', tag: 'działa', tone: 'ok' }, { name: 'dev, duża', desc: 'bywa potrzebna do testów', tag: 'działa', tone: 'ok' }],
      note: 'Alert budżetowy odezwie się, gdy pieniądze już wydano.' }] },
    { plik: 'zamykanie', pytania: [28, 29, 30, 100], svg: ['przeplyw', {
      title: 'Jak zamknąć konto?',
      alt: 'OU Suspended.',
      steps: [{ code: 'zespół', lines: ['odszedł,', 'konto działa'], tone: 'no' }, { code: 'Suspended', lines: ['SCP-10,', 'cisza'], tone: 'host' }, { code: 'archiwum', lines: ['logi', 'i dane'], tone: 'ok' }, { code: 'koniec', lines: ['zamknięcie', 'konta'], tone: 'ok' }],
      note: 'Zamknięte od razu zabiera logi ze sobą.' }] },
    { plik: 'zarzadca', pytania: [31, 32, 33, 61, 64, 74, 75, 99], svg: ['warstwy', {
      title: 'Zarządca bez regulaminu',
      alt: 'Konto zarządzające.',
      rows: [{ name: 'konto zarządzające', desc: 'SCP nie działa', tag: 'zostaje puste', tone: 'no' }, { name: 'log-archive', desc: 'logi z całej firmy', tag: 'SCP działa', tone: 'ok' }, { name: 'security-tooling', desc: 'GuardDuty, Security Hub', tag: 'SCP działa', tone: 'ok' }, { name: 'konta zespołów', desc: 'aplikacje', tag: 'SCP działa', tone: 'ok' }],
      note: 'StopLogging w koncie zarządzającym: dozwolone.' }] },
    { plik: 'sito', pytania: [34, 35, 36, 65, 66, 83, 84], svg: ['przeplyw', {
      title: 'Sito na każdym piętrze',
      alt: 'Dziedziczenie SCP.',
      steps: [{ code: 'Root', lines: ['FullAWSAccess', 'przepuszcza'], tone: 'ok' }, { code: 'Workloads', lines: ['FullAWSAccess', 'przepuszcza'], tone: 'ok' }, { code: 'Prod', lines: ['FullAWSAccess', 'przepuszcza'], tone: 'ok' }, { code: 'konto', lines: ['samo SCP-06,', 'stop'], tone: 'no' }],
      note: 'Brak zakazu to jeszcze nie zgoda.' }] },
    { plik: 'obcy', pytania: [37, 38, 39, 40, 41, 42, 70, 71, 90, 96], svg: ['warstwy', {
      title: 'Kto pyta: swój czy obcy?',
      alt: 'SCP i RCP.',
      rows: [{ name: 'swój, SCP', desc: 'co wolno moim ludziom', tag: 'widzi', tone: 'ok' }, { name: 'obcy, SCP', desc: 'to nie moja organizacja', tag: 'nie widzi', tone: 'no' }, { name: 'obcy, RCP', desc: 'stoi przy zasobie', tag: 'odmowa', tone: 'ok' }],
      note: 'Odmowa pada, choć bucket lub rola zaprasza.' }] },
    { plik: 'usluga', pytania: [43, 44, 45, 73], svg: ['warstwy', {
      title: 'CloudTrail to nie obcy',
      alt: 'Wyjątek w RCP.',
      rows: [{ name: 'nasza rola', desc: 'PrincipalOrgID się zgadza', tag: 'wchodzi', tone: 'ok' }, { name: 'CloudTrail', desc: 'PrincipalIsAWSService = true', tag: 'wchodzi', tone: 'ok' }, { name: 'obce konto', desc: 'ani jedno, ani drugie', tag: 'odmowa', tone: 'no' }],
      note: 'Bez drugiego warunku logi przestają się zapisywać.' }] },
    { plik: 'komunikat', pytania: [46, 47, 48, 97], svg: ['warstwy', {
      title: 'Powód jest w drugiej połowie',
      alt: 'AccessDenied.',
      rows: [{ name: 'w logu aplikacji', desc: 'AccessDenied', tag: 'godziny szukania', tone: 'no' }, { name: 'cały komunikat', desc: '… in a service control policy', tag: 'szukaj w SCP', tone: 'ok' }],
      note: 'Dokładanie uprawnień w IAM nie pomoże na zakaz z góry.' }] },
    { plik: 'proba', pytania: [49, 50, 51, 91], svg: ['przeplyw', {
      title: 'Próba przed premierą',
      alt: 'Zmiana SCP.',
      steps: [{ code: 'PR', lines: ['ktoś drugi', 'czyta'], tone: 'ok' }, { code: 'CloudTrail', lines: ['co by', 'odpadło?'], tone: 'ok' }, { code: 'OU testowe', lines: ['ma przejść,', 'ma odmówić'], tone: 'ok' }, { code: 'produkcja', lines: ['po jednym', 'OU'], tone: 'ok' }],
      note: 'Zakaz przy korzeniu trafia od razu do wszystkich.' }] },
    { plik: 'limit', pytania: [52, 53, 54, 67, 68, 69, 93, 94], svg: ['warstwy', {
      title: 'Ile się zmieści?',
      alt: 'Limity SCP od maja 2026.',
      rows: [{ name: 'liczba na celu', desc: 'root w labie ma 5', tag: 'limit 10', tone: 'ok' }, { name: 'długość', desc: 'najdłuższa w labie 674', tag: 'limit 10 240', tone: 'ok' }, { name: 'starsze materiały', desc: '5 polityk po 5120 znaków', tag: 'nieaktualne', tone: 'host' }],
      note: 'FullAWSAccess też zajmuje jedno miejsce.' }] },
    { plik: 'logi', pytania: [55, 56, 57, 76], svg: ['warstwy', {
      title: 'Kto pilnuje plików?',
      alt: 'log-archive.',
      rows: [{ name: 'SCP', desc: 'usunięcie obiektu przeszło', tag: 'nie chroni', tone: 'no' }, { name: 'polityka bucketu', desc: 'można ją zmienić', tag: 'trochę', tone: 'host' }, { name: 'Object Lock', desc: 'compliance: nawet root nie skasuje', tag: 'chroni', tone: 'ok' }],
      note: 'Zabezpieczenie musi stać przy samym pliku.' }] },
    { plik: 'wspolne', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Jeden błąd, ile zespołów?',
      alt: 'Podział na konta.',
      rows: [{ name: 'jedno konto', desc: 'sklep, płatności, magazyn', tag: 'trzy zespoły', tone: 'no' }, { name: 'konto na zespół', desc: 'test i produkcja razem', tag: 'jeden zespół', tone: 'host' }, { name: 'zespół i środowisko', desc: 'test osobno', tag: 'jeden test', tone: 'ok' }],
      note: 'Granica konta działa nawet przy źle napisanej polityce.' }] },
  ],
  '10': [
    { plik: 'historia', pytania: [1, 2, 3, 61, 70, 71, 89, 98], svg: ['przeplyw', {
      title: 'Usunięty, ale nie zniknął',
      alt: 'Klucz w gicie.',
      steps: [{ code: '9:12', lines: ['commit', 'z kluczem'], tone: 'no' }, { code: '10:47', lines: ['plik', 'usunięty'], tone: 'host' }, { code: '11:03', lines: ['klucz', 'użyty'], tone: 'no' }, { code: 'historia', lines: ['skan znajduje', 'oba wpisy'], tone: 'ok' }],
      note: 'Najpierw unieważnij klucz, potem czyść historię.' }] },
    { plik: 'kimjestem', pytania: [4, 5, 6, 37, 38, 39], svg: ['warstwy', {
      title: 'Kto pyta „kim jestem?”',
      alt: 'Jeden klucz, dwa miejsca.',
      rows: [{ name: '10.24.8.40', desc: 'pipeline ze swoim SDK', tag: 'jak co dzień', tone: 'ok' }, { name: '203.0.113.77', desc: 'aws-cli, zaczyna od „kim jestem?”', tag: 'obcy', tone: 'no' }],
      note: 'Podpis programu można podrobić, adres dużo trudniej.' }] },
    { plik: 'przesiadka', pytania: [7, 8, 9, 43, 44, 45, 72, 75, 82, 85, 86], svg: ['przeplyw', {
      title: 'Przesiadka na lepszy bilet',
      alt: 'AssumeRole.',
      steps: [{ code: 'klucz CI', lines: ['AKIA…,', 'niewiele może'], tone: 'host' }, { code: 'AssumeRole', lines: ['wydaje bilet', 'ASIA…'], tone: 'no' }, { code: 'EKS', lines: ['accessKeyId', 'ten sam ASIA'], tone: 'no' }, { code: 'klucz wyłączony', lines: ['bilet', 'działa dalej'], tone: 'no' }],
      note: 'Po numerze biletu połączysz CloudTrail z audytem klastra.' }] },
    { plik: 'sekrety', pytania: [10, 11, 12, 22, 23, 24, 55, 56, 57, 69], svg: ['warstwy', {
      title: 'O co pytał w klastrze?',
      alt: 'Audyt EKS.',
      rows: [{ name: 'get db-credentials', desc: '200, zmień hasło bazy', tag: 'ujawnione', tone: 'no' }, { name: 'get platnosci', desc: '200, zmień klucz operatora', tag: 'ujawnione', tone: 'no' }, { name: 'list secrets, klaster', desc: '403', tag: 'nie widział', tone: 'ok' }, { name: 'create pods', desc: '403', tag: 'nie wszedł', tone: 'ok' }],
      note: 'Sprzątanie samego AWS zostawia te hasła ważne.' }] },
    { plik: 'drzwi', pytania: [31, 32, 33, 67, 68, 81, 64, 65], svg: ['warstwy', {
      title: 'Trzema drzwiami',
      alt: 'Ocena wycieku.',
      rows: [{ name: 'pliki z S3', desc: '230 × 120 rekordów', tag: '27 600', tone: 'host' }, { name: 'kopia bazy', desc: 'cała tabela klientów', tag: '48 213', tone: 'no' }, { name: 'sekrety', desc: 'hasło bazy i klucz płatności', tag: '2', tone: 'no' }],
      note: 'Do zgłoszenia idzie cała baza, bo była w obcych rękach.' }] },
    { plik: 'snapshot', pytania: [16, 17, 18, 46, 47, 48, 66, 73, 78, 91, 92, 97], svg: ['przeplyw', {
      title: 'Baza wyszła bez połączenia',
      alt: 'Udostępniony snapshot.',
      steps: [{ code: 'kopia', lines: ['jest,', 'jeszcze w domu'], tone: 'host' }, { code: 'atrybut restore', lines: ['obce konto', 'może odtworzyć'], tone: 'no' }, { code: 'obce konto', lines: ['cała baza', 'u siebie'], tone: 'no' }, { code: 'logi bazy', lines: ['nikt się', 'nie łączył'], tone: 'no' }],
      note: 'Najpierw zapisz, komu i kiedy oddano, potem cofnij i kasuj.' }] },
    { plik: 'siec', pytania: [13, 14, 15, 76, 79], svg: ['warstwy', {
      title: 'Skradziony bilet poza budynkiem',
      alt: 'aws:SourceVpce.',
      rows: [{ name: 'aplikacja z VPC', desc: 'przez endpoint', tag: 'czyta', tone: 'ok' }, { name: 'bilet z internetu', desc: 'bez warunku', tag: '230 plików', tone: 'no' }, { name: 'bilet z internetu', desc: 'z warunkiem', tag: 'odmowa', tone: 'ok' }],
      note: 'Każdy odczyt był dozwolony, więc nic nie zaprotestowało.' }] },
    { plik: 'zegar', pytania: [19, 20, 21, 62, 63, 83, 84, 93, 99], svg: ['przeplyw', {
      title: 'Kto podniósł słuchawkę?',
      alt: 'Minuty od pierwszego użycia.',
      steps: [{ code: '0', lines: ['klucz', 'użyty'], tone: 'no' }, { code: '16', lines: ['alert, waga 5', 'nikt'], tone: 'host' }, { code: '41', lines: ['alert, waga 8', 'późno'], tone: 'host' }, { code: '47', lines: ['baza', 'oddana'], tone: 'no' }],
      note: 'Reakcja na pierwszy alert dałaby 31 minut zapasu.' }] },
    { plik: 'operator', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Cudza firma, Twój klucz',
      alt: 'Operator płatności.',
      rows: [{ name: 'Twoje logi', desc: 'klucz przeczytano', tag: 'tylko tyle', tone: 'host' }, { name: 'logi operatora', desc: 'co nim zrobiono', tag: 'zapytaj', tone: 'ok' }, { name: 'blokada', desc: 'starego klucza po ich stronie', tag: 'zadzwoń', tone: 'ok' }],
      note: 'AWS nie wie nic o operacjach u operatora.' }] },
    { plik: 'odmowy', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Nieudane też mówi',
      alt: 'Odmowy w dzienniku.',
      rows: [{ name: 'ListRoles', desc: 'AccessDenied o 11:04', tag: 'rozgląda się', tone: 'host' }, { name: 'CreateAccessKey', desc: 'AccessDenied o 11:07', tag: 'chce zostać', tone: 'no' }, { name: 'list secrets', desc: '403 o 11:12', tag: 'chce więcej', tone: 'no' }],
      note: 'Zakazy zadziałały i zostawiły ślad.' }] },
    { plik: 'termin', pytania: [34, 35, 36, 77, 87, 100], svg: ['przeplyw', {
      title: '72 godziny od kiedy?',
      alt: 'Zgłoszenie do UODO.',
      steps: [{ code: 'atak', lines: ['zegar', 'jeszcze stoi'], tone: 'net' }, { code: 'stwierdzenie', lines: ['zegar', 'rusza'], tone: 'host' }, { code: 'do 72 h', lines: ['zgłoszenie,', 'co wiadomo'], tone: 'ok' }, { code: 'potem', lines: ['dosyłasz', 'resztę'], tone: 'ok' }],
      note: 'Tydzień analizy to 168 godzin.' }] },
    { plik: 'swoj', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Ta sama rola, dwie osoby',
      alt: 'Kto jest swój?',
      rows: [{ name: 'sklep/2.3.0', desc: 'adres z VPC', tag: 'aplikacja', tone: 'ok' }, { name: 'aws-cli z Kali', desc: 'adres z internetu', tag: 'złodziej', tone: 'no' }],
      note: 'Podpis z nazwą aplikacji oszczędza w incydencie godziny.' }] },
    { plik: 'zapis', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co przeczytał?',
      alt: 'Zapis odczytów.',
      rows: [{ name: 'bez data events', desc: 'trzeba przyjąć wszystko', tag: 'nie wiadomo', tone: 'no' }, { name: 'z data events', desc: 'policzone', tag: '230 plików', tone: 'ok' }],
      note: 'Włącz je dla bucketów z danymi osobowymi.' }] },
    { plik: 'bilet', pytania: [52, 53, 54, 80, 94], svg: ['warstwy', {
      title: 'Klucz czy bilet?',
      alt: 'Logowanie CI.',
      rows: [{ name: 'klucz w pliku', desc: 'bez daty końca', tag: 'wyciekł', tone: 'no' }, { name: 'klucz w sekretach', desc: 'dalej bez daty końca', tag: 'może wyciec', tone: 'host' }, { name: 'OIDC', desc: 'jedno uruchomienie', tag: 'nie ma czego', tone: 'ok' }],
      note: 'Czego nie ma w pliku, tego nikt nie zgubi.' }] },
    { plik: 'wniosek', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kto i do kiedy?',
      alt: 'Wnioski z raportu.',
      rows: [{ name: '„poprawić ochronę”', desc: 'nikt, nigdy', tag: 'nic', tone: 'no' }, { name: 'OIDC dla CI', desc: 'Ola, do 15 stycznia', tag: 'zadanie', tone: 'ok' }],
      note: 'Zadanie dla wszystkich zwykle nie ma nikogo.' }] },
    { plik: 'piec', pytania: [74, 90], svg: ['warstwy', {
      title: 'Pięć okazji, żeby go zatrzymać',
      alt: 'Ocena w labie.',
      rows: [{ name: 'AssumeRole', desc: 'adres runnerów w trust policy', tag: 'odmowa', tone: 'ok' }, { name: 'GetObject z internetu', desc: 'aws:SourceVpce', tag: 'odmowa', tone: 'ok' }, { name: 'oddanie snapshotu', desc: 'SCP', tag: 'odmowa', tone: 'ok' }, { name: 'CreateDBSnapshot', desc: 'mniejsza rola', tag: 'odmowa', tone: 'ok' }, { name: 'eksport przez rolę', desc: 'mniejsza rola', tag: 'odmowa', tone: 'ok' }],
      note: 'Każda z osobna by wystarczyła, a nie było żadnej.' }] },
    { plik: 'dziennik', pytania: [95, 96], svg: ['warstwy', {
      title: 'Gdzie o to zapytać?',
      alt: 'Dodatkowe źródła.',
      rows: [{ name: 'kto otworzył repo?', desc: 'dziennik organizacji', tag: 'GitHub', tone: 'net' }, { name: 'kto pytał o KMS?', desc: 'zdarzenia Decrypt', tag: 'CloudTrail', tone: 'net' }, { name: 'kto się logował?', desc: 'logi uwierzytelnienia', tag: 'baza', tone: 'net' }],
      note: 'Jedno źródło nigdy nie zna całej historii.' }] },
  ],
};
