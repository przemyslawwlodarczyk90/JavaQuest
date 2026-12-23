module.exports = {
  '01': [
    { plik: 'lsass', pytania: [1, 2, 3, 31, 33, 70, 72, 89, 90, 99], svg: ['warstwy', {
      title: 'Co chroni sekrety w LSASS?',
      alt: 'Program chce je odczytać.',
      rows: [{ name: 'bez ochrony', desc: 'wystarczą prawa admina', tag: 'odczyta', tone: 'no' }, { name: 'RunAsPPL', desc: 'admin nie, sterownik w jądrze tak', tag: 'prawie nikt', tone: 'host' }, { name: 'Credential Guard', desc: 'sekrety są poza Windows', tag: 'nie odczyta', tone: 'ok' }],
      note: 'Gdy się udało, zmień hasła wszystkich, którzy tam byli.' }] },
    { plik: 'uacbypass', pytania: [4, 5, 6, 94], svg: ['przeplyw', {
      title: 'High bez pytania',
      alt: 'fodhelper podnosi się sam.',
      steps: [{ code: 'program', lines: ['Medium,', 'zmienia rejestr'], tone: 'no' }, { code: 'fodhelper', lines: ['High,', 'bez monitu'], tone: 'host' }, { code: 'cmd.exe', lines: ['dziecko', 'fodhelpera'], tone: 'no' }, { code: '4688', lines: ['token', '%%1937'], tone: 'ok' }],
      note: 'Na koncie bez admina ta droga nie istnieje.' }] },
    { plik: 'katalog', pytania: [7, 8, 9, 92], svg: ['warstwy', {
      title: 'Kto może podmienić plik usługi?',
      alt: 'icacls katalogu z programem.',
      rows: [{ name: 'Users:(M)', desc: 'każdy zalogowany', tag: 'SYSTEM', tone: 'no' }, { name: 'Administrators:(F)', desc: 'tylko instalator', tag: 'bezpiecznie', tone: 'ok' }, { name: 'konto usługi:(RX)', desc: 'czyta i uruchamia', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Sama usługa też nie powinna móc zmienić swojego pliku.' }] },
    { plik: 'sciezka', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Co znaczy spacja?',
      alt: 'C:\\Program Files\\Firma App\\svc.exe',
      steps: [{ code: 'próba 1', lines: ['C:\\Program', '.exe'], tone: 'no' }, { code: 'próba 2', lines: ['C:\\Program Files', '\\Firma.exe'], tone: 'no' }, { code: 'próba 3', lines: ['cała', 'ścieżka'], tone: 'ok' }, { code: 'cudzysłów', lines: ['od razu', 'cała'], tone: 'ok' }],
      note: 'Wygrywa pierwszy plik, który istnieje.' }] },
    { plik: 'potato', pytania: [13, 14, 15, 73, 96], svg: ['przeplyw', {
      title: 'Z aplikacji do SYSTEM',
      alt: 'SeImpersonatePrivilege.',
      steps: [{ code: 'aplikacja', lines: ['przejęta,', 'konto usługi'], tone: 'no' }, { code: 'skłania', lines: ['SYSTEM,', 'by się połączył'], tone: 'no' }, { code: 'udaje', lines: ['klienta,', 'czyli SYSTEM'], tone: 'no' }, { code: 'ślad', lines: ['w3wp', 'i cmd.exe'], tone: 'ok' }],
      note: 'Ten przywilej mają wszystkie konta usług.' }] },
    { plik: 'progdata', pytania: [16, 17, 18, 68, 83, 84], svg: ['warstwy', {
      title: 'Gdzie może pisać zwykły użytkownik?',
      alt: 'Lab, zapis pliku.',
      rows: [{ name: 'C:\\Windows', desc: 'brak prawa', tag: 'odmowa', tone: 'ok' }, { name: 'C:\\Program Files', desc: 'brak prawa', tag: 'odmowa', tone: 'ok' }, { name: 'C:\\ProgramData', desc: 'DC LC dla Users', tag: 'zapisał', tone: 'no' }, { name: 'ProgramData\\Firma', desc: 'własne prawa, bez dziedziczenia', tag: 'odmowa', tone: 'ok' }],
      note: 'Program nie powinien wczytywać DLL z miejsca, gdzie pisze każdy.' }] },
    { plik: 'przywileje', pytania: [19, 20, 21, 63, 64, 74], svg: ['warstwy', {
      title: 'Co można z jednym przywilejem?',
      alt: '4672 pokazuje, kto je dostał.',
      rows: [{ name: 'SeDebug', desc: 'otworzyć cudzy proces', tag: 'LSASS', tone: 'no' }, { name: 'SeBackup', desc: 'czytać pliki mimo ACL', tag: 'SAM', tone: 'no' }, { name: 'SeLoadDriver', desc: 'wczytać sterownik', tag: 'jądro', tone: 'no' }, { name: 'SeChangeNotify', desc: 'przejść przez katalog', tag: 'ma każdy', tone: 'ok' }],
      note: 'Token bez podniesienia ma 5 przywilejów, pełny około 25.' }] },
    { plik: 'wdigest', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Co leży w pamięci?',
      alt: 'UseLogonCredential.',
      rows: [{ name: '1', desc: 'Wiosna2026!', tag: 'hasło', tone: 'no' }, { name: '0', desc: '8846f7ea…', tag: 'tylko skrót', tone: 'host' }],
      note: 'Skoro ktoś ustawił 1, zapytaj, kto i po co.' }] },
    { plik: 'svchost', pytania: [25, 26, 27, 87, 88], svg: ['warstwy', {
      title: 'Który svchost jest prawdziwy?',
      alt: 'Nazwa jest ta sama.',
      rows: [{ name: 'System32', desc: 'rodzic: services.exe, sesja 0', tag: 'prawdziwy', tone: 'ok' }, { name: 'Users\\Public', desc: 'rodzic: explorer.exe, sesja 1', tag: 'podrobiony', tone: 'no' }],
      note: 'Najpierw odetnij od sieci, potem badaj.' }] },
    { plik: 'laps', pytania: [28, 29, 30, 40, 41, 42, 76], svg: ['warstwy', {
      title: 'Jedno hasło, ile stacji?',
      alt: 'Lokalny administrator.',
      rows: [{ name: 'wspólne hasło', desc: 'zdobyte raz', tag: 'wszystkie', tone: 'no' }, { name: 'LAPS', desc: 'każda stacja ma inne', tag: 'jedna', tone: 'ok' }, { name: 'blokada S-1-5-114', desc: 'zakaz logowania przez sieć', tag: 'żadna inna', tone: 'ok' }],
      note: 'RID 500 poznasz po końcówce SID, a nie po nazwie.' }] },
    { plik: 'guard', pytania: [32], svg: ['warstwy', {
      title: 'Miało działać czy działa?',
      alt: 'Dwa miejsca.',
      rows: [{ name: 'GPO', desc: 'co miało być włączone', tag: 'zamiar', tone: 'host' }, { name: 'Win32_DeviceGuard', desc: 'co działa teraz', tag: 'fakt', tone: 'ok' }],
      note: 'W Windows Home tej ochrony nie ma.' }] },
    { plik: 'poziomy', pytania: [34, 35, 36, 61, 93], svg: ['warstwy', {
      title: 'Poziomy integralności',
      alt: 'Niższy nie pisze do wyższego.',
      rows: [{ name: 'System, 16384', desc: 'usługi', tag: 'najwyżej', tone: 'net' }, { name: 'High, 12288', desc: 'po zgodzie UAC', tag: 'wysoko', tone: 'net' }, { name: 'Medium, 8192', desc: 'zwykły program i Twoje pliki', tag: 'środek', tone: 'ok' }, { name: 'Low, 4096', desc: 'karta przeglądarki', tag: 'nisko', tone: 'host' }],
      note: 'Zapis z Low do Startup znaczy, że ochrona zawiodła.' }] },
    { plik: 'audyt', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kto czytał ten plik?',
      alt: 'Potrzeba dwóch ustawień.',
      rows: [{ name: 'zasady i SACL', desc: 'oba włączone', tag: '4663', tone: 'ok' }, { name: 'tylko SACL', desc: 'zasady wyłączone', tag: 'cisza', tone: 'no' }, { name: 'tylko zasady', desc: 'plik bez SACL', tag: 'cisza', tone: 'no' }],
      note: 'Wstecz tego nie odtworzysz.' }] },
    { plik: 'uac', pytania: [43, 44, 45, 52, 53, 54, 62, 71, 81, 82], svg: ['warstwy', {
      title: 'Jeden administrator, dwa tokeny',
      alt: 'Grupa Administrators.',
      rows: [{ name: 'na co dzień', desc: 'tylko do odmawiania, Medium', tag: 'nie wpuszcza', tone: 'ok' }, { name: 'po zgodzie', desc: 'włączona, High', tag: 'wpuszcza', tone: 'host' }, { name: 'UAC wyłączony', desc: 'włączona zawsze i dla wszystkich', tag: 'wpuszcza zło', tone: 'no' }],
      note: 'UAC pomaga, ale nie jest granicą bezpieczeństwa.' }] },
    { plik: 'path', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Kto pierwszy, ten działa',
      alt: 'Program szuka tool.exe.',
      steps: [{ code: 'System32', lines: ['nie ma', 'szukaj dalej'], tone: 'net' }, { code: 'C:\\Tools', lines: ['podłożony', 'przez Users'], tone: 'no' }, { code: 'C:\\App', lines: ['prawdziwy,', 'za późno'], tone: 'host' }, { code: 'skutek', lines: ['rusza', 'podłożony'], tone: 'no' }],
      note: 'Wystarczy jeden zły katalog w PATH.' }] },
    { plik: 'konta', pytania: [49, 50, 51, 80, 91, 95], svg: ['warstwy', {
      title: 'Jako kto ma działać usługa?',
      alt: 'Gdy ktoś ją przejmie.',
      rows: [{ name: 'LocalSystem', desc: 'cała maszyna', tag: 'za dużo', tone: 'no' }, { name: 'konto z hasłem', desc: 'hasło w pliku', tag: 'ktoś skopiuje', tone: 'no' }, { name: 'NT SERVICE\\App', desc: 'własny katalog', tag: 'na jednym hoście', tone: 'ok' }, { name: 'gMSA', desc: 'hasło zmienia AD', tag: 'gdy trzeba sieci', tone: 'ok' }],
      note: 'Prawa daj temu jednemu kontu i tylko do jego katalogu.' }] },
    { plik: 'sterownik', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Podpisany, a dziurawy',
      alt: 'Sterownik działa w jądrze.',
      rows: [{ name: 'bez podpisu', desc: 'Windows nie wczyta', tag: 'zatrzymany', tone: 'ok' }, { name: 'podpisany, dziurawy', desc: 'napastnik przynosi własny', tag: 'wczytany', tone: 'no' }, { name: 'lista blokowanych', desc: 'znane dziurawe', tag: 'zatrzymany', tone: 'ok' }],
      note: 'Sysmon 6 zapisze każdy.' }] },
    { plik: 'dziennik', pytania: [58, 59, 60, 97, 98], svg: ['warstwy', {
      title: 'Kto czyta Security.evtx?',
      alt: 'Ile dostaje przy okazji?',
      rows: [{ name: 'zwykły użytkownik', desc: 'AccessDenied', tag: 'nic', tone: 'ok' }, { name: 'Event Log Readers', desc: 'same dzienniki', tag: 'w sam raz', tone: 'ok' }, { name: 'Backup Operators', desc: 'wszystkie pliki', tag: 'za dużo', tone: 'no' }, { name: 'Administrators', desc: 'także kasowanie', tag: 'za dużo', tone: 'no' }],
      note: 'Najlepiej, gdy zdarzenia same jadą do SIEM.' }] },
    { plik: 'sidy', pytania: [65, 66, 69], svg: ['warstwy', {
      title: 'Czyj to SID?',
      alt: 'Końcówka mówi najwięcej.',
      rows: [{ name: 'S-1-5-18', desc: 'SYSTEM', tag: 'cała maszyna', tone: 'net' }, { name: 'S-1-5-32-544', desc: 'Administratorzy', tag: 'grupa', tone: 'net' }, { name: 'S-1-5-21-…-500', desc: 'wbudowany Administrator', tag: 'bez UAC', tone: 'host' }, { name: 'S-1-1-0', desc: 'Everyone', tag: 'każdy', tone: 'net' }],
      note: 'System32 należy do NT SERVICE\\TrustedInstaller.' }] },
    { plik: 'dacl', pytania: [78, 79], svg: ['warstwy', {
      title: 'Pusta lista i brak listy',
      alt: 'Kto wejdzie?',
      rows: [{ name: 'pusta DACL', desc: 'jest lista, nikogo na niej', tag: 'nikt', tone: 'ok' }, { name: 'brak DACL', desc: 'nie ma kto pilnować', tag: 'każdy', tone: 'no' }],
      note: 'Brzmi podobnie, a znaczy odwrotnie.' }] },
    { plik: 'widac', pytania: [67, 75, 77, 85, 86], svg: ['warstwy', {
      title: 'Co widzi zwykły użytkownik?',
      alt: 'Java, 348 procesów.',
      rows: [{ name: 'że proces jest', desc: 'wszystkie 348', tag: 'widzi', tone: 'ok' }, { name: 'ścieżka własnych', desc: '174 procesy', tag: 'widzi', tone: 'ok' }, { name: 'ścieżka lsass.exe', desc: 'sesja 0, konto SYSTEM', tag: 'nie widzi', tone: 'no' }, { name: 'Sysmon, EDR', desc: 'działa jako SYSTEM', tag: 'widzi wszystko', tone: 'ok' }],
      note: 'To ograniczenie Windows, a nie Javy.' }] },
    { plik: 'uslugi', pytania: [100], svg: ['warstwy', {
      title: 'Trzy drogi do SYSTEM',
      alt: 'Przegląd usług.',
      rows: [{ name: 'konto', desc: 'LocalSystem bez potrzeby', tag: 'sprawdź', tone: 'no' }, { name: 'ścieżka', desc: 'spacja bez cudzysłowu', tag: 'sprawdź', tone: 'no' }, { name: 'katalog', desc: 'Users z prawem zapisu', tag: 'sprawdź', tone: 'no' }],
      note: 'sc qc pokaże dwie pierwsze, icacls trzecią.' }] },
  ],
  '02': [
    { plik: 'spray', pytania: [1, 2, 3, 70, 83, 84], svg: ['warstwy', {
      title: 'Dlaczego nikt się nie zablokował?',
      alt: '4771, kod 0x18, blokada po 5 błędach.',
      rows: [{ name: 'jedno konto', desc: '400 prób', tag: 'blokada po 5', tone: 'ok' }, { name: '200 kont', desc: 'po 2 próby na każde', tag: 'bez blokady', tone: 'no' }, { name: 'jeden sukces', desc: '4768 z tego adresu', tag: 'wszedł', tone: 'no' }],
      note: 'Policz konta, a nie próby. Potem szukaj sukcesów.' }] },
    { plik: 'czyszczenie', pytania: [4, 5, 6, 63, 80, 95, 96], svg: ['przeplyw', {
      title: 'Wyczyścił, ale nie wszędzie',
      alt: 'Noc na serwerze.',
      steps: [{ code: '3:02', lines: ['działa,', 'wpisy powstają'], tone: 'no' }, { code: '3:02', lines: ['kopia jedzie', 'do SIEM'], tone: 'ok' }, { code: '3:12', lines: ['1102:', 'kto i kiedy'], tone: 'host' }, { code: 'rano', lines: ['lokalnie pusto,', 'w SIEM jest'], tone: 'ok' }],
      note: 'Logowania zapisał też kontroler domeny.' }] },
    { plik: 'typ9', pytania: [7, 8, 9, 67, 81], svg: ['warstwy', {
      title: 'Dwie tożsamości naraz',
      alt: '4624 typ 9, seclogo.',
      rows: [{ name: 'na stacji', desc: 'whoami: IEUser', tag: 'swoja', tone: 'net' }, { name: 'w sieci', desc: 'cudzy skrót albo hasło', tag: 'cudza', tone: 'no' }, { name: 'runas /netonly', desc: 'administrator przy pracy', tag: 'bywa dobre', tone: 'host' }],
      note: 'O tym, czy to atak, mówi program, który to uruchomił.' }] },
    { plik: 'usluga', pytania: [10, 11, 12, 64, 85, 86, 100], svg: ['przeplyw', {
      title: 'Zdalne polecenie przez usługę',
      alt: 'Kolejność zdarzeń.',
      steps: [{ code: '4624', lines: ['typ 3,', 'skąd przyszedł'], tone: 'host' }, { code: '5145', lines: ['potok', 'svcctl'], tone: 'host' }, { code: '7045', lines: ['usługa', 'spoolfool'], tone: 'no' }, { code: '4688', lines: ['services.exe', 'i cmd.exe'], tone: 'no' }],
      note: 'Pierwszy wpis mówi, dokąd iść dalej.' }] },
    { plik: 'grupy', pytania: [13, 14, 15, 78], svg: ['warstwy', {
      title: 'Kto trafił do grupy?',
      alt: 'RID 501 to Gość.',
      rows: [{ name: '4732', desc: 'grupa lokalna', tag: 'Administrators', tone: 'no' }, { name: '4728', desc: 'grupa globalna', tag: 'Domain Admins', tone: 'no' }, { name: '4756', desc: 'grupa uniwersalna', tag: 'Enterprise Ad.', tone: 'no' }],
      note: 'W zdarzeniu jest też ten, kto dodał.' }] },
    { plik: 'dcsync', pytania: [16, 17, 18, 58, 59, 60, 73, 87, 88], svg: ['warstwy', {
      title: 'To samo prawo, inny pytający',
      alt: '4662, 1131f6aa i 1131f6ad.',
      rows: [{ name: 'DC1$', desc: 'kontroler, cały dzień', tag: 'normalne', tone: 'ok' }, { name: 'synchronizacja', desc: 'znane konto do chmury', tag: 'sprawdź', tone: 'host' }, { name: 'jan.kowalski', desc: 'człowiek', tag: 'DCSync', tone: 'no' }],
      note: 'Potem krbtgt dwa razy, bo domena pamięta poprzednie hasło.' }] },
    { plik: 'lsass', pytania: [19, 20, 21, 52, 53, 54, 93, 94], svg: ['warstwy', {
      title: 'Kto zagląda do LSASS?',
      alt: '4656 i 4104.',
      rows: [{ name: 'cscript.exe', desc: 'maska 0x1f3fff', tag: 'kradzież', tone: 'no' }, { name: 'PowerShell', desc: 'MiniDumpWriteDump', tag: 'kradzież', tone: 'no' }, { name: 'hasła', desc: 'wszystkich z tej stacji', tag: 'do zmiany', tone: 'host' }],
      note: 'RunAsPPL pomoże następnym razem.' }] },
    { plik: 'zadanie', pytania: [22, 23, 24, 79], svg: ['przeplyw', {
      title: 'Zadanie na kilka sekund',
      alt: 'atexec.',
      steps: [{ code: '4698', lines: ['losowa', 'nazwa'], tone: 'no' }, { code: 'wykonanie', lines: ['polecenie', 'jako SYSTEM'], tone: 'no' }, { code: 'usunięte', lines: ['w systemie', 'już go nie ma'], tone: 'host' }, { code: 'zapis', lines: ['treść została', 'w 4698'], tone: 'ok' }],
      note: 'Potem szukaj, skąd przyszło.' }] },
    { plik: 'konto', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Które konto nie pasuje?',
      alt: 'Lista kont w domenie.',
      rows: [{ name: 'PC01$', desc: 'komputer w spisie', tag: 'znane', tone: 'ok' }, { name: '$', desc: 'sama końcówka', tag: 'podrobione', tone: 'no' }, { name: 'limit 0', desc: 'zwykły użytkownik nie doda', tag: 'zamknięte', tone: 'ok' }],
      note: 'Domyślnie każdy może dodać 10 komputerów.' }] },
    { plik: 'polecenie', pytania: [28, 29, 30, 76, 97, 98], svg: ['warstwy', {
      title: 'Co właściwie uruchomiono?',
      alt: 'Trzy zapisy tego samego.',
      rows: [{ name: '4688', desc: 'cmd.exe', tag: 'nie wiadomo', tone: 'no' }, { name: '4688 z linią', desc: 'cmd.exe /c whoami', tag: 'wiadomo', tone: 'ok' }, { name: 'Sysmon 1', desc: 'polecenie, rodzic, skrót', tag: 'wiadomo więcej', tone: 'ok' }],
      note: 'Włączone dziś nie pokaże wczoraj.' }] },
    { plik: 'cisza', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Cisza też jest zdarzeniem',
      alt: 'Serwer plików, SIEM.',
      rows: [{ name: 'co minutę', desc: 'agent się odzywa', tag: 'spokój', tone: 'ok' }, { name: 'kwadrans ciszy', desc: 'awaria albo atak', tag: 'alarm', tone: 'host' }, { name: '2 dni ciszy', desc: 'nikt nie zauważył', tag: 'za późno', tone: 'no' }],
      note: 'Dla Ciebie awaria i atak wyglądają tak samo.' }] },
    { plik: 'rozmiar', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Jak daleko pamięta dziennik?',
      alt: 'Zajęty serwer.',
      rows: [{ name: '20 MB', desc: 'nowe kasują stare', tag: '3 godziny', tone: 'no' }, { name: 'większy', desc: 'zależy od ruchu', tag: 'kilka dni', tone: 'host' }, { name: 'SIEM', desc: 'kopia poza serwerem', tag: 'miesiące', tone: 'ok' }],
      note: 'Zobacz datę najstarszego wpisu.' }] },
    { plik: 'audyt', pytania: [37, 38, 39, 77], svg: ['przeplyw', {
      title: 'Najpierw zgasić światło',
      alt: '4719.',
      steps: [{ code: '0:05', lines: ['4719: audyt', 'wyłączony'], tone: 'no' }, { code: '0:06', lines: ['działa,', 'śladów brak'], tone: 'no' }, { code: 'GPO', lines: ['wraca', 'samo'], tone: 'ok' }, { code: 'Ty', lines: ['co było', 'w tej przerwie?'], tone: 'host' }],
      note: 'Szukaj tego czasu u sąsiadów: DC, zapora, SIEM.' }] },
    { plik: 'bilet', pytania: [40, 41, 42, 71, 72], svg: ['warstwy', {
      title: 'Który bilet jest podejrzany?',
      alt: '4769 z jednej stacji.',
      rows: [{ name: '0x12, jedna usługa', desc: 'AES-256', tag: 'praca', tone: 'ok' }, { name: '0x17, jedna usługa', desc: 'RC4', tag: 'stary program?', tone: 'host' }, { name: '0x17, wiele usług', desc: 'RC4 w kilka minut', tag: 'Kerberoasting', tone: 'no' }],
      note: 'Hasła gMSA nikt nie zgadnie.' }] },
    { plik: 'ntlm', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Czemu nie Kerberos?',
      alt: '4776, konto administratora.',
      rows: [{ name: 'stary program', desc: 'zna tylko NTLM', tag: 'do wymiany', tone: 'host' }, { name: 'adres IP', desc: 'zamiast nazwy serwera', tag: 'popraw adres', tone: 'host' }, { name: 'skradziony skrót', desc: 'hasła nie zna', tag: 'atak', tone: 'no' }],
      note: 'Najpierw policz, kto używa, potem wyłączaj.' }] },
    { plik: 'potoki', pytania: [46, 47, 48, 75], svg: ['warstwy', {
      title: 'O co pyta ten potok?',
      alt: '5145, udział IPC$.',
      rows: [{ name: 'samr', desc: 'jakie są konta i grupy?', tag: 'poznaje domenę', tone: 'host' }, { name: 'lsarpc', desc: 'jakie są zasady?', tag: 'poznaje domenę', tone: 'host' }, { name: 'svcctl', desc: 'załóż usługę', tag: 'działa', tone: 'no' }],
      note: 'Skaner bezpieczeństwa pyta tak samo.' }] },
    { plik: 'przywileje', pytania: [49, 50, 51, 74, 89, 90], svg: ['warstwy', {
      title: '4672: kto dostał dużo?',
      alt: 'Zdarzenie jest częste.',
      rows: [{ name: 'SYSTEM, administrator', desc: 'na swoim serwerze', tag: 'normalne', tone: 'ok' }, { name: 'konto usługi', desc: 'SeDebug', tag: 'za dużo', tone: 'no' }, { name: 'admin domeny', desc: 'na zwykłej stacji', tag: 'alarm', tone: 'no' }],
      note: 'Hasło admina zostaje w pamięci stacji.' }] },
    { plik: 'kody', pytania: [55, 56, 57, 61, 62, 68, 69], svg: ['warstwy', {
      title: '4625: dlaczego nie weszło?',
      alt: 'Pole SubStatus.',
      rows: [{ name: '0xC0000064', desc: 'nie ma takiego konta', tag: 'zgaduje nazwy', tone: 'no' }, { name: '0xC000006A', desc: 'konto jest, hasło złe', tag: 'zgaduje hasło', tone: 'no' }, { name: '0xC0000234', desc: 'konto zablokowane', tag: 'po próbach', tone: 'host' }, { name: '4624', desc: 'weszło', tag: 'sukces', tone: 'ok' }],
      note: 'Użytkownik widzi za każdym razem to samo.' }] },
    { plik: 'typy', pytania: [65, 66, 82], svg: ['warstwy', {
      title: 'Skąd ktoś się loguje?',
      alt: 'Pole LogonType.',
      rows: [{ name: '2', desc: 'klawiatura', tag: 'normalne', tone: 'ok' }, { name: '3', desc: 'sieć, udział z plikami', tag: 'najczęstsze', tone: 'ok' }, { name: '5', desc: 'usługa', tag: 'normalne', tone: 'ok' }, { name: '10', desc: 'pulpit zdalny', tag: 'rzadkie u ludzi', tone: 'host' }],
      note: '7 to odblokowanie ekranu.' }] },
    { plik: 'budzet', pytania: [91, 92, 99], svg: ['warstwy', {
      title: 'Co zbierać za 20 GB?',
      alt: 'Mała firma.',
      rows: [{ name: '1102, 4719, 7045', desc: 'kilka na miesiąc', tag: 'zawsze', tone: 'ok' }, { name: '4768, 4769, 4771', desc: 'tylko z kontrolerów', tag: 'zawsze', tone: 'ok' }, { name: '4624', desc: 'bardzo dużo', tag: 'z filtrem', tone: 'host' }, { name: '5156', desc: 'każde połączenie', tag: 'nie', tone: 'no' }],
      note: 'Rzadkie zdarzenia są zwykle najcenniejsze.' }] },
  ],
  '03': [
    { plik: 'include', pytania: [1, 2, 3, 66], svg: ['warstwy', {
      title: 'Co znaczy pusta lista?',
      alt: 'ProcessAccess w konfiguracji.',
      rows: [{ name: 'include, pusty', desc: 'zapisuj tylko to, co na liście', tag: 'nic', tone: 'no' }, { name: 'exclude, pusty', desc: 'pomiń tylko to, co na liście', tag: 'wszystko', tone: 'host' }, { name: 'include, lsass.exe', desc: 'jedna reguła', tag: 'to, co trzeba', tone: 'ok' }],
      note: 'Sysmon działa i nie zgłasza żadnego błędu.' }] },
    { plik: 'budzet', pytania: [4, 5, 6, 99], svg: ['warstwy', {
      title: 'Co zajmuje miejsce w SIEM?',
      alt: 'Dwa typy hałasują najbardziej.',
      rows: [{ name: '7, biblioteki', desc: 'dziesiątki na każdy program', tag: 'ogromnie dużo', tone: 'no' }, { name: '3, sieć', desc: 'przeglądarka', tag: 'bardzo dużo', tone: 'no' }, { name: '1, procesy', desc: 'umiarkowanie', tag: 'warto', tone: 'ok' }, { name: '10, tylko lsass', desc: 'kilka', tag: 'warto', tone: 'ok' }],
      note: 'Mierz naraz koszt i to, co widać.' }] },
    { plik: 'nazwa', pytania: [7, 8, 9, 75, 94], svg: ['warstwy', {
      title: 'Trzy wykluczenia, jeden złośliwy plik',
      alt: 'C:\\Users\\Public\\chrome.exe',
      rows: [{ name: '…\\chrome.exe', desc: 'pasuje do końcówki', tag: 'ukryty', tone: 'no' }, { name: 'zawiera chrome', desc: 'pasuje do słowa', tag: 'ukryty', tone: 'no' }, { name: 'cała ścieżka', desc: 'C:\\Program Files\\Google\\…', tag: 'widoczny', tone: 'ok' }],
      note: 'Do Program Files zwykły użytkownik nie zapisze.' }] },
    { plik: 'cisza', pytania: [10, 11, 12, 65, 91, 92], svg: ['warstwy', {
      title: 'Kto zamilkł?',
      alt: 'Ostatni kwadrans.',
      rows: [{ name: 'milczy wszystko', desc: 'komputer wyłączony?', tag: 'sprawdź', tone: 'host' }, { name: 'milczy Sysmon', desc: 'Security dalej płynie', tag: 'alarm', tone: 'no' }, { name: 'zdarzenie 4', desc: 'stan usługi', tag: 'kiedy', tone: 'net' }, { name: '4688, fltMC.exe', desc: 'polecenie unload', tag: 'kto', tone: 'net' }],
      note: 'Zdarzenie 16 to zmiana konfiguracji.' }] },
    { plik: 'skrot', pytania: [13, 14, 15], svg: ['przeplyw', {
      title: 'Działa, ale czyja konfiguracja?',
      alt: 'Zdarzenie 16.',
      steps: [{ code: 'Git', lines: ['skrót', 'a41c'], tone: 'ok' }, { code: 'host', lines: ['skrót', 'f09e'], tone: 'no' }, { code: 'różne', lines: ['pomija to,', 'co chciał'], tone: 'no' }, { code: 'naprawa', lines: ['wgraj swoją,', 'zbadaj hosta'], tone: 'host' }],
      note: 'Skróty w przykładzie są zmyślone i skrócone.' }] },
    { plik: 'sma', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'PowerShell bez powershell.exe',
      alt: 'Kto wczytał bibliotekę?',
      rows: [{ name: 'powershell.exe', desc: 'zawsze to robi', tag: 'normalne', tone: 'ok' }, { name: 'rundll32.exe', desc: 'po co?', tag: 'alarm', tone: 'no' }],
      note: 'Zdarzenie 1 pokaże samo rundll32. Potrzebne jest 7.' }] },
    { plik: 'potok', pytania: [19, 20, 21, 77], svg: ['warstwy', {
      title: 'Czyj to potok?',
      alt: 'Sysmon 17.',
      rows: [{ name: 'msagent_8f', desc: 'domyślna nazwa', tag: 'Cobalt Strike', tone: 'no' }, { name: 'PSEXESVC', desc: 'PsExec', tag: 'kto i skąd?', tone: 'host' }, { name: 'lsass', desc: 'system', tag: 'normalne', tone: 'ok' }],
      note: 'Nie wyłączaj stacji, bo kod może być tylko w pamięci.' }] },
    { plik: 'wmi', pytania: [22, 23, 24, 76], svg: ['przeplyw', {
      title: 'Program, którego nie ma na dysku',
      alt: 'Subskrypcja WMI.',
      steps: [{ code: '19', lines: ['filtr:', 'kiedy'], tone: 'host' }, { code: '20', lines: ['konsument:', 'co zrobić'], tone: 'no' }, { code: '21', lines: ['łączy', 'oba'], tone: 'host' }, { code: 'Windows', lines: ['uruchamia', 'to sam'], tone: 'no' }],
      note: 'Usuń wszystkie trzy części.' }] },
    { plik: 'oryginal', pytania: [25, 26, 27, 73], svg: ['warstwy', {
      title: 'Nazwa na dysku i nazwa w środku',
      alt: 'Sysmon 1.',
      rows: [{ name: 'svchost.exe', desc: 'w środku: svchost.exe', tag: 'zgadza się', tone: 'ok' }, { name: 'svchost.exe', desc: 'w środku: rundll32.exe', tag: 'przebrany', tone: 'no' }],
      note: 'Zmiana nazwy pliku nie zmienia tego, co ma w środku.' }] },
    { plik: 'dmp', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Hasła wychodzą w pliku',
      alt: 'lsass.dmp.',
      steps: [{ code: '10', lines: ['otwiera', 'LSASS'], tone: 'no' }, { code: '11', lines: ['zapisuje', 'lsass.dmp'], tone: 'no' }, { code: 'wynosi', lines: ['plik', 'na zewnątrz'], tone: 'no' }, { code: 'Ty', lines: ['nowe hasła', 'dla wszystkich'], tone: 'ok' }],
      note: 'Skasowanie pliku nie cofnie kopii.' }] },
    { plik: 'beacon', pytania: [31, 32, 33, 52, 53, 54, 63], svg: ['warstwy', {
      title: 'Jak wygląda rozmowa z napastnikiem?',
      alt: 'Zdarzenia 3 i 22.',
      rows: [{ name: 'beacon', desc: 'co 60 s, jedna nowa domena', tag: 'C2', tone: 'no' }, { name: 'DGA', desc: 'setki losowych domen', tag: 'szuka C2', tone: 'no' }, { name: 'przeglądarka', desc: 'różne domeny, różne chwile', tag: 'człowiek', tone: 'ok' }],
      note: 'Sysmon podaje proces, a serwer DNS tylko adres.' }] },
    { plik: 'regresja', pytania: [34, 35, 36, 83, 84], svg: ['przeplyw', {
      title: 'Luka, która nie wróci',
      alt: 'Nagranie bez śladu.',
      steps: [{ code: 'nagranie', lines: ['atak,', 'zdarzeń 0'], tone: 'no' }, { code: 'reguła', lines: ['dopisana', 'do pliku'], tone: 'host' }, { code: 'test', lines: ['nagranie', 'już widać'], tone: 'ok' }, { code: 'zawsze', lines: ['przy każdej', 'zmianie'], tone: 'ok' }],
      note: 'Lista bez śladu to lista rzeczy, których nie widzisz.' }] },
    { plik: 'kanal', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Jak długo pamięta kanał?',
      alt: 'Zajęty serwer.',
      rows: [{ name: '64 MB', desc: 'domyślnie', tag: '2 godziny', tone: 'no' }, { name: 'większy kanał', desc: 'przeczeka awarię sieci', tag: 'dni', tone: 'host' }, { name: 'SIEM', desc: 'kopia poza hostem', tag: 'miesiące', tone: 'ok' }],
      note: 'wevtutil gl pokaże rozmiar.' }] },
    { plik: 'psexec', pytania: [43, 44, 45, 87, 88], svg: ['warstwy', {
      title: 'To samo narzędzie, dwie osoby',
      alt: 'PsExec albo agent zarządzania.',
      rows: [{ name: 'wykluczone', desc: 'nie widać nikogo', tag: 'ślepota', tone: 'no' }, { name: 'administrator', desc: 'ze swojej stacji', tag: 'praca', tone: 'ok' }, { name: 'recepcja', desc: 'w nocy na serwer', tag: 'alarm', tone: 'no' }],
      note: 'Zapisuj wszystko, a pytaj w SIEM: kto i skąd.' }] },
    { plik: 'edr', pytania: [46, 47, 48, 80], svg: ['warstwy', {
      title: 'Kto co zbiera?',
      alt: 'EDR i Sysmon obok siebie.',
      rows: [{ name: 'oba wszystko', desc: 'te same procesy', tag: 'dwa rachunki', tone: 'no' }, { name: 'augment', desc: 'Sysmon tylko to, czego brak', tag: 'bez dubli', tone: 'ok' }, { name: 'odcięcie stacji', desc: 'umie tylko EDR', tag: 'reakcja', tone: 'net' }],
      note: 'Zacznij od listy, czego EDR nie widzi.' }] },
    { plik: 'sethc', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Pięć razy Shift',
      alt: 'Ekran logowania.',
      steps: [{ code: 'Shift ×5', lines: ['Windows', 'woła sethc.exe'], tone: 'net' }, { code: 'rejestr', lines: ['Debugger', '= cmd.exe'], tone: 'no' }, { code: 'skutek', lines: ['rusza', 'cmd.exe'], tone: 'no' }, { code: 'jako', lines: ['SYSTEM,', 'bez hasła'], tone: 'no' }],
      note: 'Pole Details pokaże, co wpisano.' }] },
    { plik: 'numery', pytania: [61, 62, 64], svg: ['warstwy', {
      title: 'Trzy numery, które łatwo pomylić',
      alt: 'Cudzy proces.',
      rows: [{ name: '1', desc: 'nowy proces', tag: 'start', tone: 'net' }, { name: '10', desc: 'otwarcie cudzego procesu', tag: 'drzwi', tone: 'host' }, { name: '8', desc: 'swój wątek w cudzym procesie', tag: 'wejście', tone: 'no' }],
      note: 'Dostęp do LSASS to 10.' }] },
    { plik: 'exclude', pytania: [67, 78], svg: ['warstwy', {
      title: 'Kto wygrywa?',
      alt: 'Zdarzenie pasuje do obu list.',
      rows: [{ name: 'include i exclude', desc: 'pasuje do obu', tag: 'pominięte', tone: 'no' }, { name: 'Rule and', desc: 'muszą pasować wszystkie', tag: 'wąsko', tone: 'ok' }, { name: 'Rule or', desc: 'wystarczy jeden', tag: 'szeroko', tone: 'no' }],
      note: 'Jedno szerokie wykluczenie gasi najlepszą regułę.' }] },
    { plik: 'trzy', pytania: [68, 70, 81, 82], svg: ['warstwy', {
      title: 'Trzy konfiguracje na nagraniach',
      alt: '3 241 zdarzeń, 193 nagrania.',
      rows: [{ name: 'SwiftOnSecurity', desc: '58% zdarzeń, bez śladu 28', tag: 'lsass 0/28', tone: 'no' }, { name: 'sysmon-modular', desc: '41% zdarzeń, bez śladu 20', tag: 'lsass 21/28', tone: 'ok' }, { name: 'excludes-only', desc: '94% zdarzeń, bez śladu 1', tag: 'lsass 25/28', tone: 'host' }],
      note: 'Trzecia widzi najwięcej i najwięcej kosztuje.' }] },
    { plik: 'maska', pytania: [74, 85, 86, 93], svg: ['warstwy', {
      title: 'O co poprosił proces?',
      alt: 'GrantedAccess do lsass.exe.',
      rows: [{ name: '0x1000', desc: 'podstawowe dane', tag: 'zwykle dobrze', tone: 'ok' }, { name: '0x1010', desc: '0x1000 + 0x10, czytanie pamięci', tag: 'kradzież?', tone: 'no' }, { name: '0x1FFFFF', desc: 'wszystko', tag: 'kradzież?', tone: 'no' }],
      note: 'UNKNOWN w CallTrace: kod spoza wczytanych plików.' }] },
    { plik: 'java', pytania: [89, 97, 98], svg: ['warstwy', {
      title: 'Dziecko, którego nie powinno być',
      alt: 'Sysmon 1, serwer aplikacji.',
      rows: [{ name: 'java.exe', desc: 'samo', tag: 'normalne', tone: 'ok' }, { name: 'java.exe → cmd.exe', desc: 'whoami, net user, curl', tag: 'włamanie', tone: 'no' }, { name: 'explorer → cmd.exe', desc: 'administrator', tag: 'praca', tone: 'ok' }],
      note: 'Liczy się para: rodzic i dziecko.' }] },
    { plik: 'procesy', pytania: [95, 96], svg: ['warstwy', {
      title: 'Ile procesów zostaje w zapisie?',
      alt: 'Z 1 491 w nagraniach.',
      rows: [{ name: 'Swift, exclude', desc: '1 463', tag: '98%', tone: 'ok' }, { name: 'modular, include', desc: '624', tag: '42%', tone: 'host' }],
      note: 'Drugie widzi tylko to, co ktoś przewidział.' }] },
  ],
  '04': [
    { plik: 'makro', pytania: [1, 2, 3, 80, 85, 86], svg: ['przeplyw', {
      title: 'Od załącznika do PowerShella',
      alt: 'Sysmon 1.',
      steps: [{ code: 'poczta', lines: ['załącznik', '.xlsm'], tone: 'host' }, { code: 'EXCEL.EXE', lines: ['makro', 'rusza'], tone: 'no' }, { code: 'powershell', lines: ['-w hidden', '-enc JABz…'], tone: 'no' }, { code: 'ASR', lines: ['Office nie', 'uruchomi nic'], tone: 'ok' }],
      note: 'JABz po rozkodowaniu to $s.' }] },
    { plik: 'sbl', pytania: [4, 5, 6, 64, 65], svg: ['warstwy', {
      title: 'Ten sam skrypt, dwa ustawienia',
      alt: 'Lab, trzy warstwy.',
      rows: [{ name: 'zapis włączony', desc: 'każda warstwa osobno', tag: '3 bloki', tone: 'ok' }, { name: 'zapis wyłączony', desc: 'skrypt działa tak samo', tag: '0 bloków', tone: 'no' }],
      note: 'Domyślnie zapis wszystkich bloków jest wyłączony.' }] },
    { plik: 'warstwy', pytania: [7, 8, 9, 70, 75, 78, 81, 82], svg: ['przeplyw', {
      title: 'Zaciemnienie musi się rozwinąć',
      alt: 'Co widzi 4104.',
      steps: [{ code: 'polecenie', lines: ['-enc', 'JAB4ACAA…'], tone: 'no' }, { code: 'warstwa 1', lines: ['Invoke- +', 'Expression'], tone: 'no' }, { code: 'warstwa 2', lines: ['I`EX', '(Base64)'], tone: 'no' }, { code: 'warstwa 3', lines: ['adres', 'jawny'], tone: 'ok' }],
      note: 'Kod trzeba rozpakować, żeby go wykonać.' }] },
    { plik: 'amsi', pytania: [10, 11, 12, 93, 94], svg: ['przeplyw', {
      title: 'AMSI zgasło, zapis nie',
      alt: 'Jedna sesja.',
      steps: [{ code: 'blok 1', lines: ['amsiInitFailed', '= true'], tone: 'no' }, { code: 'AMSI', lines: ['antywirus', 'już nie widzi'], tone: 'no' }, { code: 'blok 2', lines: ['to, po co', 'wyłączano'], tone: 'no' }, { code: '4104', lines: ['oba bloki', 'zapisane'], tone: 'ok' }],
      note: 'W trybie CLM blok 1 się nie wykona.' }] },
    { plik: 'dwa', pytania: [13, 14, 15, 52, 53, 54, 66, 95, 96], svg: ['warstwy', {
      title: 'Czego nie ma w silniku 2.0?',
      alt: 'powershell -Version 2.',
      rows: [{ name: '2.0 zainstalowany', desc: 'bez AMSI, 4104 i CLM', tag: 'nikt nie widzi', tone: 'no' }, { name: '2.0 usunięty', desc: 'rusza 5.1', tag: 'wszystko działa', tone: 'ok' }, { name: 'zdarzenie 400', desc: 'EngineVersion', tag: 'co ruszyło', tone: 'host' }],
      note: 'Z Windows 11 24H2 usunięto go w sierpniu 2025.' }] },
    { plik: 'dll', pytania: [16, 17, 18, 74], svg: ['warstwy', {
      title: 'Zablokowano okno, a nie silnik',
      alt: 'AppLocker blokuje powershell.exe.',
      rows: [{ name: 'powershell.exe', desc: 'jest na liście', tag: 'zablokowany', tone: 'ok' }, { name: 'pwsh.exe', desc: 'inna nazwa', tag: 'działa', tone: 'no' }, { name: 'inny program', desc: 'wczytuje bibliotekę', tag: 'działa', tone: 'no' }, { name: 'WDAC', desc: 'pyta, czy ufamy kodowi', tag: 'ogranicza', tone: 'ok' }],
      note: 'Sysmon 7 pokaże, kto wczytał bibliotekę.' }] },
    { plik: 'haslo', pytania: [19, 20, 21, 79], svg: ['warstwy', {
      title: 'Gdzie trafia hasło ze skryptu?',
      alt: 'ConvertTo-SecureString -AsPlainText.',
      rows: [{ name: 'w skrypcie', desc: 'repozytorium, dziennik, SIEM', tag: 'widzi wielu', tone: 'no' }, { name: 'w Base64', desc: 'odczyta każdy', tag: 'widzi wielu', tone: 'no' }, { name: 'w magazynie', desc: 'skrypt pobiera, gdy trzeba', tag: 'nie widać', tone: 'ok' }],
      note: 'Stare hasło trzeba zmienić.' }] },
    { plik: 'transkrypcja', pytania: [22, 23, 24, 97], svg: ['warstwy', {
      title: 'Czy temu zapisowi można wierzyć?',
      alt: 'Prawa do katalogu.',
      rows: [{ name: 'lokalnie, z zapisem', desc: 'użytkownik poprawi', tag: 'nie', tone: 'no' }, { name: 'udział, tylko dopisz', desc: 'nie otworzy, nie zmieni', tag: 'tak', tone: 'ok' }],
      note: 'Napastnik na koncie użytkownika ma jego prawa.' }] },
    { plik: 'java', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Skąd PowerShell na serwerze Javy?',
      alt: 'java.exe jako rodzic.',
      steps: [{ code: 'żądanie', lines: ['przez dziurę', 'w aplikacji'], tone: 'no' }, { code: 'java.exe', lines: ['uruchamia', 'PowerShell'], tone: 'no' }, { code: 'Ty: teraz', lines: ['odetnij', 'serwer'], tone: 'host' }, { code: 'Ty: potem', lines: ['łatka', 'w aplikacji'], tone: 'ok' }],
      note: 'Log aplikacji pokaże żądanie, które to zrobiło.' }] },
    { plik: 'skrypt', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Pobierz i uruchom',
      alt: 'Potok CI, deploy.ps1.',
      rows: [{ name: 'http i iex', desc: 'podmieni każdy po drodze', tag: 'wykona cudze', tone: 'no' }, { name: 'https i iex', desc: 'podmieni ten, kto ma serwer', tag: 'wykona cudze', tone: 'no' }, { name: 'skrót lub podpis', desc: 'różni się', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Z serwera CI blisko jest na produkcję.' }] },
    { plik: 'polityka', pytania: [31, 32, 33, 63, 87, 88], svg: ['warstwy', {
      title: 'Co zatrzymuje Execution Policy?',
      alt: 'AllSigned na stacji.',
      rows: [{ name: 'dwuklik w plik .ps1', desc: 'bez podpisu', tag: 'zatrzyma', tone: 'ok' }, { name: '-ep Bypass', desc: 'jeden parametr', tag: 'przejdzie', tone: 'no' }, { name: '-EncodedCommand', desc: 'nie ma pliku', tag: 'przejdzie', tone: 'no' }, { name: 'WDAC', desc: 'nieufany kod', tag: 'ogranicza', tone: 'ok' }],
      note: 'To pas bezpieczeństwa, a nie zamek.' }] },
    { plik: 'jea', pytania: [34, 35, 36, 72, 89, 90], svg: ['warstwy', {
      title: 'Co może operator?',
      alt: 'Ma tylko restartować AppSvc.',
      rows: [{ name: 'administrator', desc: 'wszystko na serwerze', tag: 'za dużo', tone: 'no' }, { name: 'JEA bez ValidateSet', desc: 'restart każdej usługi', tag: 'także bazy', tone: 'host' }, { name: 'JEA z ValidateSet', desc: 'Restart-Service AppSvc', tag: 'tyle, ile trzeba', tone: 'ok' }],
      note: 'Polecenie wykona za niego osobne, tymczasowe konto.' }] },
    { plik: 'cradle', pytania: [37, 38, 39, 40, 41, 42], svg: ['przeplyw', {
      title: 'Atak bez pliku na dysku',
      alt: 'Wszystko w pamięci.',
      steps: [{ code: 'Download', lines: ['tekst', 'z internetu'], tone: 'no' }, { code: 'IEX', lines: ['wykonaj', 'od razu'], tone: 'no' }, { code: 'VirtualAlloc', lines: ['miejsce', 'na kod'], tone: 'no' }, { code: 'Thread', lines: ['kod', 'rusza'], tone: 'no' }],
      note: 'Nie wyłączaj stacji: to, co w pamięci, zniknie.' }] },
    { plik: 'czesci', pytania: [43, 44, 45, 99, 100], svg: ['przeplyw', {
      title: 'Jeden skrypt, trzy zdarzenia',
      alt: 'Ten sam ScriptBlock ID.',
      steps: [{ code: '1 of 3', lines: ['komentarze', 'spokojnie'], tone: 'ok' }, { code: '2 of 3', lines: ['adres', 'i kod'], tone: 'no' }, { code: '3 of 3', lines: ['koniec', 'spokojnie'], tone: 'ok' }, { code: 'SIEM', lines: ['złóż po ID', 'i numerze'], tone: 'net' }],
      note: 'Reguła na samej części 1 nic nie znajdzie.' }] },
    { plik: 'linux', pytania: [46, 47, 48, 73, 91], svg: ['warstwy', {
      title: 'pwsh na Linuksie',
      alt: 'Co zostaje bez konfiguracji?',
      rows: [{ name: 'brak pliku', desc: 'powershell.config.json', tag: 'nic', tone: 'no' }, { name: 'plik z ustawieniem', desc: 'bloki idą do syslog', tag: 'jest zapis', tone: 'ok' }, { name: 'SIEM', desc: 'kontener już usunięty', tag: 'zapis został', tone: 'ok' }],
      note: 'Na Linuksie nikt nie zapisze podejrzanych bloków za Ciebie.' }] },
    { plik: 'warning', pytania: [49, 50, 51, 76, 92], svg: ['warstwy', {
      title: 'Czujka czy pełny zapis?',
      alt: '4104 w Windows.',
      rows: [{ name: 'Warning', desc: 'znane podejrzane słowa', tag: 'bywa pomyłka', tone: 'host' }, { name: 'Net. + WebClient', desc: 'słów nie widać', tag: 'cisza', tone: 'no' }, { name: 'pełny zapis', desc: 'każdy blok', tag: 'jest wszystko', tone: 'ok' }],
      note: 'Napastnik zna listę tych słów.' }] },
    { plik: 'wykluczenie', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Katalog, na który nikt nie patrzy',
      alt: 'Defender, C:\\Scripts.',
      rows: [{ name: 'wykluczony katalog', desc: 'także AMSI', tag: 'kryjówka', tone: 'no' }, { name: 'podpisane skrypty', desc: 'bez wykluczenia', tag: 'widać', tone: 'ok' }, { name: 'jeden plik', desc: 'dopuszczony po sprawdzeniu', tag: 'widać resztę', tone: 'ok' }],
      note: 'Wykluczaj najmniej, jak się da.' }] },
    { plik: 'remoting', pytania: [58, 59, 60, 98], svg: ['warstwy', {
      title: 'Skąd wolno zarządzać serwerem?',
      alt: 'WinRM.',
      rows: [{ name: 'z każdej stacji', desc: 'jedna przejęta', tag: 'wszystkie', tone: 'no' }, { name: 'ze stacji PAW', desc: 'tylko dla administratorów', tag: 'trudniej', tone: 'ok' }, { name: 'PAW i JEA', desc: 'i tylko kilka poleceń', tag: 'najtrudniej', tone: 'ok' }],
      note: '4624 typ 3 pokaże, skąd ktoś przyszedł.' }] },
    { plik: 'numery', pytania: [61, 62, 71], svg: ['warstwy', {
      title: '4103 czy 4104?',
      alt: 'PowerShell/Operational.',
      rows: [{ name: '4103', desc: 'polecenie i parametry', tag: 'kawałek', tone: 'host' }, { name: '4104', desc: 'cała treść skryptu', tag: 'całość', tone: 'ok' }, { name: '400', desc: 'start silnika i wersja', tag: 'początek', tone: 'net' }],
      note: 'Znak ` w środku słowa zmienia wygląd, a nie działanie.' }] },
    { plik: 'clm', pytania: [67, 68, 69, 83, 84], svg: ['warstwy', {
      title: 'Co zostaje w trybie CLM?',
      alt: 'Wyniki labu.',
      rows: [{ name: 'Add-Type', desc: 'własny kod C#', tag: 'zablokowane', tone: 'ok' }, { name: 'New-Object', desc: 'Net.WebClient, COM', tag: 'zablokowane', tone: 'ok' }, { name: 'metody .NET', desc: 'FromBase64String', tag: 'zablokowane', tone: 'ok' }, { name: 'cmdlety', desc: 'Get-Date, Invoke-WebRequest', tag: 'działają', tone: 'host' }],
      note: 'Dlatego potrzebny jest WDAC: narzuca tryb i pilnuje programów.' }] },
  ],
  '05': [
    { plik: 'helpdesk', pytania: [1, 2, 3, 75], svg: ['przeplyw', {
      title: 'Trzy kroki do administratora domeny',
      alt: 'Lab: k.wojcik.',
      steps: [{ code: 'k.wojcik', lines: ['członek', 'Helpdesk'], tone: 'net' }, { code: 'Helpdesk', lines: ['zmienia hasło', '(4724)'], tone: 'no' }, { code: 'adm.kowalski', lines: ['logowanie', 'nowym hasłem'], tone: 'no' }, { code: 'Domain Admins', lines: ['cała', 'domena'], tone: 'no' }],
      note: 'Wystarczy zabrać Helpdeskowi prawo na OU Tier0.' }] },
    { plik: 'addmember', pytania: [4, 5, 6, 55, 56, 57], svg: ['warstwy', {
      title: 'Kto rządzi grupą?',
      alt: 'Grupa IT-Admins.',
      rows: [{ name: 'lista członków', desc: 'kto jest teraz', tag: 'za mało', tone: 'host' }, { name: 'uprawnienia grupy', desc: 'kto może dopisać siebie', tag: 'tu szukaj', tone: 'ok' }],
      note: 'Porównuj dzisiejszy skan z wczorajszym, bo to wraca.' }] },
    { plik: 'dcsync', pytania: [7, 8, 9, 65, 87, 88, 99], svg: ['przeplyw', {
      title: 'Od WriteDacl do wszystkich haseł',
      alt: 'e.lewandowska.',
      steps: [{ code: 'WriteDacl', lines: ['wolno zmieniać', 'uprawnienia'], tone: 'no' }, { code: '5136', lines: ['daje sobie', 'prawo kopii'], tone: 'no' }, { code: '4662', lines: ['prosi jak', 'kontroler'], tone: 'no' }, { code: 'krbtgt', lines: ['zmień', 'dwa razy'], tone: 'ok' }],
      note: '5136 to ostatnia chwila, żeby zdążyć.' }] },
    { plik: 'gpo', pytania: [10, 11, 12, 78, 90], svg: ['przeplyw', {
      title: 'Kto zmienia zasady, ten uruchamia kod',
      alt: 'GPO Tier0-Bazowa.',
      steps: [{ code: 'IT-Admins', lines: ['edytuje', 'GPO'], tone: 'no' }, { code: 'SYSVOL', lines: ['nowy', 'skrypt'], tone: 'no' }, { code: 'adm.kowalski', lines: ['loguje', 'się'], tone: 'host' }, { code: 'skrypt', lines: ['działa', 'jako admin'], tone: 'no' }],
      note: 'GPO dla administratorów zmieniają tylko administratorzy.' }] },
    { plik: 'roast', pytania: [13, 14, 15, 16, 17, 18, 52, 53, 54, 68, 83, 84], svg: ['warstwy', {
      title: 'Czyje hasło można zgadywać w domu?',
      alt: 'Dwie flagi.',
      rows: [{ name: 'SPN na koncie', desc: 'wystarczy dowolne konto w domenie', tag: 'svc-sql, svc-web', tone: 'no' }, { name: 'bez preauth', desc: 'wystarczy znać nazwę', tag: 'z.praktykant', tone: 'no' }, { name: 'gMSA', desc: 'długie, losowe hasło', tag: 'nikt nie zgadnie', tone: 'ok' }],
      note: 'Od praw konta zależy, ile da zgadnięte hasło.' }] },
    { plik: 'deleg', pytania: [19, 20, 21, 69, 98], svg: ['przeplyw', {
      title: 'Bilety, które zostają na serwerze',
      alt: 'SRV-APP01, delegacja nieograniczona.',
      steps: [{ code: 'namowa', lines: ['przez Print', 'Spooler'], tone: 'no' }, { code: 'DC01$', lines: ['łączy się', 'z serwerem'], tone: 'host' }, { code: 'SRV-APP01', lines: ['bilet DC', 'zostaje'], tone: 'no' }, { code: 'napastnik', lines: ['bierze', 'bilet DC'], tone: 'no' }],
      note: 'Delegacja do jednej usługi nie zostawia takich biletów.' }] },
    { plik: 'rbcd', pytania: [22, 23, 24, 72, 95, 96], svg: ['przeplyw', {
      title: 'Po co komu własny komputer w domenie?',
      alt: 'Limit 10.',
      steps: [{ code: 'konto', lines: ['nowy komputer,', 'znane hasło'], tone: 'no' }, { code: 'atrybut', lines: ['wpis na', 'serwerze X'], tone: 'no' }, { code: 'bilet', lines: ['jako', 'administrator'], tone: 'no' }, { code: 'limit 0', lines: ['pierwszy krok', 'niemożliwy'], tone: 'ok' }],
      note: 'Atrybut: msDS-AllowedToActOnBehalfOfOtherIdentity.' }] },
    { plik: 'kopia', pytania: [25, 26, 27, 62, 77], svg: ['warstwy', {
      title: 'Co jest w kopii kontrolera?',
      alt: 'NTDS.dit.',
      rows: [{ name: 'kopia serwera plików', desc: 'dokumenty', tag: 'część firmy', tone: 'host' }, { name: 'kopia kontrolera', desc: 'hasła wszystkich kont', tag: 'cała firma', tone: 'no' }],
      note: 'Konto, które robi tę kopię, chroń jak administratora.' }] },
    { plik: 'sdprop', pytania: [28, 29, 30, 73, 74, 91, 92], svg: ['przeplyw', {
      title: 'Wzór, który sam się powiela',
      alt: 'AdminSDHolder.',
      steps: [{ code: 'wzór', lines: ['dopisany', 'napastnik'], tone: 'no' }, { code: 'co 60 min', lines: ['kopia na', 'konta'], tone: 'host' }, { code: 'usuwasz', lines: ['z jednego', 'konta'], tone: 'net' }, { code: 'za godzinę', lines: ['wpis', 'wraca'], tone: 'no' }],
      note: 'Popraw wzór, a nie konta. Samba tego nie robi.' }] },
    { plik: 'rozpoznanie', pytania: [31, 32, 33, 80], svg: ['warstwy', {
      title: 'Kto może przeczytać katalog?',
      alt: 'Tysiące pytań w minutę.',
      rows: [{ name: 'zwykłe konto', desc: 'konta, grupy, uprawnienia', tag: 'wystarczy', tone: 'no' }, { name: 'stacja z tym ruchem', desc: 'spisuje całą domenę', tag: 'odetnij', tone: 'no' }, { name: 'Ty', desc: 'te same pytania', tag: 'uprzedź go', tone: 'ok' }],
      note: 'Domyślne dzienniki DC tych pytań nie pokażą.' }] },
    { plik: 'grupy', pytania: [34, 35, 36, 86], svg: ['przeplyw', {
      title: 'Kto naprawdę jest administratorem?',
      alt: 'Członkowie członków.',
      steps: [{ code: 'Administrators', lines: ['widać', 'SQL-Admins'], tone: 'net' }, { code: 'SQL-Admins', lines: ['w środku', 'svc-sql'], tone: 'host' }, { code: 'svc-sql', lines: ['ma SPN,', 'zgadywalne'], tone: 'no' }, { code: 'wynik', lines: ['administrator', 'z biletu'], tone: 'no' }],
      note: 'Zwykła lista pokazuje tylko pierwszy poziom.' }] },
    { plik: 'gpp', pytania: [37, 38, 39, 79], svg: ['warstwy', {
      title: 'Szyfr z kluczem dla każdego',
      alt: 'Groups.xml w SYSVOL.',
      rows: [{ name: 'cpassword', desc: 'hasło zaszyfrowane', tag: 'wygląda dobrze', tone: 'host' }, { name: 'klucz', desc: 'opublikował go Microsoft', tag: 'ma go każdy', tone: 'no' }, { name: 'SYSVOL', desc: 'czyta każdy w domenie', tag: 'ma go każdy', tone: 'no' }],
      note: 'Łatka z 2014 nie skasowała starych plików.' }] },
    { plik: 'stare', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Konto bez człowieka',
      alt: 'b.stary.',
      rows: [{ name: 'kadry', desc: 'odejście dwa lata temu', tag: 'nie pracuje', tone: 'net' }, { name: 'katalog', desc: 'konto aktywne', tag: 'działa', tone: 'no' }, { name: 'VPN', desc: 'ktoś się loguje', tag: 'kto to?', tone: 'no' }],
      note: 'Konta ma wyłączać proces, a nie czyjaś pamięć.' }] },
    { plik: 'las', pytania: [43, 44, 45, 58, 59, 60, 61], svg: ['warstwy', {
      title: 'Co naprawdę oddziela?',
      alt: 'Granica w AD.',
      rows: [{ name: 'OU', desc: 'porządek i zasady', tag: 'nie oddziela', tone: 'no' }, { name: 'domena', desc: 'zarządzanie', tag: 'nie oddziela', tone: 'no' }, { name: 'las', desc: 'osobny schemat i administratorzy', tag: 'oddziela', tone: 'ok' }, { name: 'zaufanie bez filtra', desc: 'obcy SID w bilecie', tag: 'otwarte drzwi', tone: 'no' }],
      note: 'Policz lasy, a nie domeny.' }] },
    { plik: 'sacl', pytania: [46, 47, 48, 66, 67], svg: ['warstwy', {
      title: 'Dwie zgody na jedno zdarzenie',
      alt: '5136.',
      rows: [{ name: 'zasady i SACL', desc: 'oba włączone', tag: '5136', tone: 'ok' }, { name: 'same zasady', desc: 'obiekt bez SACL', tag: 'cisza', tone: 'no' }, { name: 'sam SACL', desc: 'zasady wyłączone', tag: 'cisza', tone: 'no' }],
      note: 'SACL na domenie, AdminSDHolder i OU Tier 0.' }] },
    { plik: 'java', pytania: [49, 50, 51, 97], svg: ['warstwy', {
      title: 'Czym aplikacja łączy się z AD?',
      alt: 'application.properties.',
      rows: [{ name: 'adm.kowalski', desc: 'dziura w aplikacji', tag: 'cała domena', tone: 'no' }, { name: 'konto do czytania', desc: 'dziura w aplikacji', tag: 'lista osób', tone: 'ok' }, { name: 'konto do resetu', desc: 'tylko OU pracowników', tag: 'jeden dział', tone: 'ok' }],
      note: 'Stare hasło zmień, bo leżało w pliku.' }] },
    { plik: 'dlawienie', pytania: [70, 71, 81, 82], svg: ['warstwy', {
      title: 'Którą krawędź przeciąć najpierw?',
      alt: '9 ścieżek w labie.',
      rows: [{ name: 'IT-Admins', desc: 'GenericAll na Server-Admins', tag: '6 ścieżek', tone: 'ok' }, { name: 'Helpdesk', desc: 'zmiana hasła adm.kowalski', tag: '2 ścieżki', tone: 'host' }, { name: 'GPO-Editors', desc: 'WriteDacl na domenie', tag: '1, najkrótsza', tone: 'no' }],
      note: 'Po ośmiu zmianach nie została żadna.' }] },
    { plik: 'wartwy', pytania: [93, 94, 85], svg: ['warstwy', {
      title: 'Która strzałka jest zła?',
      alt: 'Po naprawie zostało 14.',
      rows: [{ name: 'góra → dół', desc: 'administrator zmienia stację', tag: 'zwykła praca', tone: 'ok' }, { name: 'ta sama warstwa', desc: 'helpdesk i zwykłe konta', tag: 'zwykła praca', tone: 'ok' }, { name: 'dół → góra', desc: 'helpdesk i administrator', tag: 'błąd', tone: 'no' }],
      note: 'Zero strzałek znaczyłoby, że nikt nic nie może.' }] },
    { plik: 'lsdou', pytania: [64, 89], svg: ['przeplyw', {
      title: 'Kto mówi ostatni?',
      alt: 'Kolejność GPO.',
      steps: [{ code: 'L', lines: ['lokalne', 'na stacji'], tone: 'net' }, { code: 'S', lines: ['lokacja', 'site'], tone: 'net' }, { code: 'D', lines: ['domena', 'cała'], tone: 'net' }, { code: 'OU', lines: ['najbliższa,', 'wygrywa'], tone: 'ok' }],
      note: 'Wyjątek: Enforced na wyższym poziomie.' }] },
    { plik: 'nrgrup', pytania: [76, 100], svg: ['warstwy', {
      title: 'Dodanie do grupy: który numer?',
      alt: 'Zależy od rodzaju grupy.',
      rows: [{ name: '4728', desc: 'globalna, Domain Admins', tag: 'cała domena', tone: 'no' }, { name: '4732', desc: 'lokalna, Administrators', tag: 'kontrolery', tone: 'no' }, { name: '4756', desc: 'uniwersalna, Enterprise Admins', tag: 'cały las', tone: 'no' }],
      note: 'W regule wpisz wszystkie trzy.' }] },
    { plik: 'pdc', pytania: [63], svg: ['warstwy', {
      title: 'Po co jest PDC Emulator?',
      alt: 'Jeden kontroler w domenie.',
      rows: [{ name: 'czas', desc: 'od niego biorą inne DC', tag: 'Kerberos', tone: 'net' }, { name: 'nowe hasło', desc: 'wie o nim pierwszy', tag: 'logowanie', tone: 'net' }, { name: 'blokada konta', desc: 'liczy pomyłki', tag: 'bezpieczeństwo', tone: 'net' }],
      note: 'Gdy padnie, najpierw rozjeżdżają się hasła i czas.' }] },
  ],
  '06': [
    { plik: 'kerberoast', pytania: [1, 2, 3, 28, 34, 35, 83, 99, 100], svg: ['przeplyw', {
      title: 'Bilet do ręki, hasło w domu',
      alt: 'Kerberoasting.',
      steps: [{ code: 'LDAP', lines: ['kto ma', 'SPN?'], tone: 'host' }, { code: '4769', lines: ['bilet z', 'kluczem usługi'], tone: 'no' }, { code: 'w domu', lines: ['zgadywanie', 'bez blokad'], tone: 'no' }, { code: 'logowanie', lines: ['z nowej', 'stacji'], tone: 'no' }],
      note: 'Na środkowym kroku nic już nie widać.' }] },
    { plik: 'asrep', pytania: [4, 5, 6, 43, 44, 45, 64, 89, 90], svg: ['warstwy', {
      title: 'Czego trzeba, żeby zgadywać?',
      alt: 'Dwa podobne ataki.',
      rows: [{ name: 'Kerberoasting', desc: 'dowolne konto w domenie', tag: '4769, 0x17', tone: 'no' }, { name: 'AS-REP roasting', desc: 'sama nazwa konta', tag: '4768, typ 0', tone: 'no' }, { name: 'preauth włączone', desc: 'najpierw pokaż hasło', tag: 'odmowa', tone: 'ok' }],
      note: 'Konta z tą flagą wypiszesz jednym zapytaniem.' }] },
    { plik: 'spray', pytania: [7, 8, 9, 10, 11, 12, 46, 47, 48, 69, 70, 71, 85, 86], svg: ['warstwy', {
      title: 'Co widzi blokada konta?',
      alt: 'Próg: 5 pomyłek.',
      rows: [{ name: 'jedno konto, 7 prób', desc: 't.kaminski', tag: 'zablokowane', tone: 'ok' }, { name: '8 kont po jednej próbie', desc: '8 pomyłek', tag: '0 blokad', tone: 'no' }, { name: 'licz konta na źródło', desc: '8 kont z jednego adresu', tag: 'alarm', tone: 'ok' }],
      note: 'Niższy próg ukarze ludzi, a nie napastnika.' }] },
    { plik: 'pth', pytania: [13, 14, 15, 72, 73, 80, 87], svg: ['warstwy', {
      title: 'Hasło czy sam skrót?',
      alt: 'Wpis w dzienniku.',
      rows: [{ name: 'logowanie hasłem', desc: 'SMB2 / NTLMSSP / NTLMv2', tag: 'udane', tone: 'ok' }, { name: 'logowanie skrótem', desc: 'SMB2 / NTLMSSP / NTLMv2', tag: 'udane', tone: 'no' }],
      note: 'Różnica jest tylko w tym, skąd, kto i kiedy.' }] },
    { plik: 'lsass', pytania: [16, 17, 18, 88], svg: ['przeplyw', {
      title: 'Jeden skrót, cztery stacje',
      alt: 'Kradzież z LSASS.',
      steps: [{ code: 'stacja 1', lines: ['czyta', 'LSASS'], tone: 'no' }, { code: 'skrót', lines: ['kopia', 'u napastnika'], tone: 'no' }, { code: '4 stacje', lines: ['to samo', 'konto naraz'], tone: 'no' }, { code: 'nowe hasło', lines: ['stary skrót', 'nie działa'], tone: 'ok' }],
      note: 'Credential Guard utrudnia pierwszy krok.' }] },
    { plik: 'bilety', pytania: [19, 20, 21, 22, 74, 75], svg: ['warstwy', {
      title: 'Złoty i srebrny bilet',
      alt: 'Kto zrobił bilet?',
      rows: [{ name: 'zwykły', desc: 'kontroler, około 10 godzin', tag: '4768 i 4769', tone: 'ok' }, { name: 'złoty', desc: 'napastnik, klucz krbtgt', tag: 'cała domena', tone: 'no' }, { name: 'srebrny', desc: 'napastnik, klucz usługi', tag: 'jedna usługa', tone: 'no' }],
      note: 'Przy srebrnym kontroler nie zapisze nic.' }] },
    { plik: 'krbtgt', pytania: [23, 24, 55, 56, 57, 76, 93, 94], svg: ['przeplyw', {
      title: 'Dlaczego dwa razy?',
      alt: 'Klucze krbtgt w pamięci AD.',
      steps: [{ code: 'włamanie', lines: ['skradziony', 'i starszy'], tone: 'no' }, { code: 'zmiana 1', lines: ['nowy i', 'skradziony'], tone: 'no' }, { code: 'odczekaj', lines: ['czas życia', 'biletu'], tone: 'host' }, { code: 'zmiana 2', lines: ['nowszy', 'i nowy'], tone: 'ok' }],
      note: 'Zmiana haseł użytkowników tego nie rusza.' }] },
    { plik: 'haslo', pytania: [25, 26, 27, 29, 30, 31, 32, 33, 65, 66, 67, 78, 84], svg: ['warstwy', {
      title: 'Oba bilety zabrano, jeden otwarto',
      alt: 'Lab, RC4.',
      rows: [{ name: 'svc-sql', desc: 'Lato2024!', tag: 'zgadnięte', tone: 'no' }, { name: 'svc-web', desc: 'długie, losowe', tag: 'bez szans', tone: 'ok' }, { name: 'gMSA', desc: 'wymyśla i zmienia AD', tag: 'bez szans', tone: 'ok' }],
      note: 'Napastnik wybierze najsłabsze konto w domenie.' }] },
    { plik: 'honey', pytania: [36, 98], svg: ['warstwy', {
      title: 'Usługa, której nie ma',
      alt: 'honey-SPN.',
      rows: [{ name: 'zwykła usługa', desc: 'tysiące biletów dziennie', tag: 'szum', tone: 'net' }, { name: 'przynęta', desc: 'nikt nie ma po co pytać', tag: 'każdy to alarm', tone: 'ok' }],
      note: 'Napastnik prosi o wszystkie, więc weźmie i tę.' }] },
    { plik: 'admin', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Gdzie zostają sekrety administratora?',
      alt: 'Logowanie RDP.',
      rows: [{ name: 'kontroler domeny', desc: 'tu jego miejsce', tag: 'dobrze', tone: 'ok' }, { name: 'stacja PAW', desc: 'tylko do zarządzania', tag: 'dobrze', tone: 'ok' }, { name: 'stacja użytkownika', desc: 'ktoś otwiera tu załączniki', tag: 'do ukradzenia', tone: 'no' }],
      note: 'Zakaz w GPO działa też wtedy, gdy ktoś zapomni.' }] },
    { plik: 'rc4', pytania: [40, 41, 42, 95, 96], svg: ['przeplyw', {
      title: 'Jak wyłączyć RC4 i nie żałować?',
      alt: 'Etapami.',
      steps: [{ code: 'policz', lines: ['4769 z', '0x17'], tone: 'net' }, { code: 'napraw', lines: ['nowe hasła,', 'AES na koncie'], tone: 'host' }, { code: 'wyłącz', lines: ['grupa', 'po grupie'], tone: 'host' }, { code: 'koniec', lines: ['0x17 to', 'już alarm'], tone: 'ok' }],
      note: 'Klucz AES powstaje przy zmianie hasła.' }] },
    { plik: 'keytab', pytania: [49, 50, 51, 92], svg: ['warstwy', {
      title: 'Plik zamiast hasła',
      alt: 'app.keytab.',
      rows: [{ name: 'w gicie', desc: 'także w starej historii', tag: 'ma go każdy', tone: 'no' }, { name: '-rw-rw-rw-', desc: 'każdy na serwerze', tag: 'ma go każdy', tone: 'no' }, { name: 'chmod 400, poza repo', desc: 'tylko konto usługi', tag: 'dobrze', tone: 'ok' }],
      note: 'Ujawniony klucz trzeba zmienić, a nie tylko usunąć.' }] },
    { plik: 'jvm', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Czy Java przyjmie RC4?',
      alt: 'Sprawdzone na JDK 17 i 25.',
      rows: [{ name: 'bez ustawień', desc: 'allow_weak_crypto nie ma', tag: 'nie', tone: 'ok' }, { name: 'allow_weak_crypto', desc: '= true i RC4 na liście', tag: 'tak', tone: 'no' }, { name: 'lista enctypes', desc: 'tylko AES', tag: 'nie', tone: 'ok' }],
      note: 'Sprawdź, z którego krb5.conf korzysta JVM.' }] },
    { plik: 'audyt', pytania: [58, 59, 60, 61, 62], svg: ['warstwy', {
      title: 'Które zdarzenie włącza która zgoda?',
      alt: 'Zasady audytu na DC.',
      rows: [{ name: 'Authentication Service', desc: 'pierwszy bilet', tag: '4768', tone: 'ok' }, { name: 'Service Ticket Oper.', desc: 'bilet do usługi', tag: '4769', tone: 'ok' }, { name: 'nic', desc: 'bilety i tak wychodzą', tag: 'cisza', tone: 'no' }],
      note: 'Sprawdź każdy kontroler osobno.' }] },
    { plik: 'typy', pytania: [63, 68, 81, 82, 91, 97], svg: ['warstwy', {
      title: 'Czym zamknięto bilet?',
      alt: 'Ten sam typ w trzech zapisach.',
      rows: [{ name: 'RC4', desc: '0x17, etype 23', tag: 'bit 4', tone: 'no' }, { name: 'AES-128', desc: '0x11, etype 17', tag: 'bit 8', tone: 'ok' }, { name: 'AES-256', desc: '0x12, etype 18', tag: 'bit 16', tone: 'ok' }],
      note: '8 + 16 = 24, czyli tylko AES.' }] },
    { plik: 'hashcat', pytania: [77], svg: ['warstwy', {
      title: 'Co właściwie się łamie?',
      alt: 'Tryby hashcat.',
      rows: [{ name: '13100', desc: 'bilet usługi z RC4', tag: 'Kerberoasting', tone: 'no' }, { name: '18200', desc: 'odpowiedź bez preauth', tag: 'AS-REP', tone: 'no' }, { name: '1000', desc: 'skrót NTLM', tag: 'z LSASS, SAM', tone: 'no' }],
      note: 'Z długim losowym hasłem żaden nie pomoże.' }] },
    { plik: 'ntlm', pytania: [79], svg: ['warstwy', {
      title: 'Czym się przedstawiasz?',
      alt: 'NTLM i Kerberos.',
      rows: [{ name: 'NTLM', desc: 'skrót hasła wystarczy', tag: 'ograniczać', tone: 'no' }, { name: 'Kerberos, RC4', desc: 'klucz ze słabego hasła', tag: 'poprawić', tone: 'host' }, { name: 'Kerberos, AES', desc: 'i mocne hasło', tag: 'zostaje', tone: 'ok' }],
      note: 'Zanim wyłączysz NTLM, policz, kto go używa.' }] },
  ],
  '07': [
    { plik: 'tier', pytania: [1, 2, 3, 62, 78, 85, 99], svg: ['przeplyw', {
      title: 'Klucz generalny na recepcji',
      alt: 'Administrator domeny, zwykła stacja.',
      steps: [{ code: 'logowanie', lines: ['adm.kowalski', 'na stacji'], tone: 'no' }, { code: 'pamięć', lines: ['bilet', 'zostaje'], tone: 'no' }, { code: 'złodziej', lines: ['był tam', 'wcześniej'], tone: 'no' }, { code: 'domena', lines: ['ma cudzy', 'bilet admina'], tone: 'no' }],
      note: 'Alarm: konto z góry na maszynie z dołu.' }] },
    { plik: 'ntlm', pytania: [4, 5, 6, 64, 65, 66, 81, 91], svg: ['warstwy', {
      title: 'Co zmieniła Protected Users?',
      alt: 'adm.kowalski, lab.',
      rows: [{ name: 'NTLM przed', desc: 'NT_STATUS_OK', tag: 'działał', tone: 'no' }, { name: 'NTLM po', desc: 'ACCOUNT_RESTRICTION', tag: 'odmowa', tone: 'ok' }, { name: 'Kerberos po', desc: 'logowanie po nazwie serwera', tag: 'działa', tone: 'ok' }],
      note: 'Hasło jest to samo. Zmieniły się zasady.' }] },
    { plik: 'laps', pytania: [7, 8, 9, 71, 72, 73, 83, 93], svg: ['warstwy', {
      title: 'Ile maszyn otwiera jeden skrót?',
      alt: '60 maszyn w labie.',
      rows: [{ name: 'wspólne hasło', desc: 'ten sam skrót wszędzie', tag: '60, czyli 100%', tone: 'no' }, { name: 'mocne, ale wspólne', desc: 'ten sam skrót wszędzie', tag: '60, czyli 100%', tone: 'no' }, { name: 'LAPS', desc: 'każda ma swoje', tag: '1, czyli 2%', tone: 'ok' }],
      note: 'Liczy się to, że są różne.' }] },
    { plik: 'dlakogo', pytania: [10, 11, 12, 68, 77, 82, 88, 97], svg: ['warstwy', {
      title: 'Człowiek czy program?',
      alt: 'Jaką ochronę dać kontu?',
      rows: [{ name: 'administrator', desc: 'człowiek przy klawiaturze', tag: 'Protected Users', tone: 'ok' }, { name: 'svc-sql', desc: 'program, bywa delegowany', tag: 'gMSA i AES', tone: 'ok' }, { name: 'svc-sql', desc: 'w Protected Users', tag: 'aplikacja stoi', tone: 'no' }],
      note: 'Najpierw zabierz usłudze władzę nad domeną.' }] },
    { plik: 'zagniezdzenie', pytania: [13, 14, 15, 89], svg: ['przeplyw', {
      title: 'Skąd usługa w administratorach?',
      alt: 'Grupa w grupie.',
      steps: [{ code: 'svc-sql', lines: ['członek', 'SQL-Admins'], tone: 'net' }, { code: 'SQL-Admins', lines: ['członek', 'Administrators'], tone: 'host' }, { code: 'skutek', lines: ['usługa', 'rządzi domeną'], tone: 'no' }, { code: 'naprawa', lines: ['wyjmij', 'z grupy'], tone: 'ok' }],
      note: 'Raport ma liczyć także członków członków.' }] },
    { plik: 'deleg', pytania: [16, 17, 18, 19, 20, 21, 58, 59, 60, 69], svg: ['warstwy', {
      title: 'Czyj bilet zostanie na serwerze?',
      alt: 'SRV-APP01, delegacja nieograniczona.',
      rows: [{ name: 'zwykły użytkownik', desc: 'flagi nie ma', tag: 'zostaje', tone: 'host' }, { name: 'administrator', desc: 'flagi nie ma', tag: 'zostaje', tone: 'no' }, { name: 'administrator', desc: 'NOT_DELEGATED, 0x100000', tag: 'nie zostaje', tone: 'ok' }],
      note: 'Jeden pominięty administrator wystarczy.' }] },
    { plik: 'aclaps', pytania: [22, 23, 24, 80, 84], svg: ['warstwy', {
      title: 'Kto czyta hasła z LAPS?',
      alt: 'Prawa do atrybutu w AD.',
      rows: [{ name: 'helpdesk, wszystko', desc: 'jedno przejęte konto', tag: 'cała firma', tone: 'no' }, { name: 'helpdesk, stacje', desc: 'swoja praca', tag: 'tylko stacje', tone: 'ok' }, { name: 'admini serwerów', desc: 'swoja praca', tag: 'tylko serwery', tone: 'ok' }],
      note: 'Odczyt zapisze 4662, jeśli włączono audyt atrybutu.' }] },
    { plik: 'paw', pytania: [25, 26, 27, 63, 74], svg: ['warstwy', {
      title: 'Z czego zarządzasz domeną?',
      alt: 'Zasada clean source.',
      rows: [{ name: 'stacja z pocztą', desc: 'jeden zły załącznik', tag: 'cała domena', tone: 'no' }, { name: 'PAW', desc: 'bez poczty i internetu', tag: 'trudno wejść', tone: 'ok' }, { name: 'PAW i zasada', desc: 'z innej stacji się nie da', tag: 'najlepiej', tone: 'ok' }],
      note: 'Serwer jest tak bezpieczny jak stacja, z której nim rządzisz.' }] },
    { plik: 'konta', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Co daje jeden udany phishing?',
      alt: 'Konta jednego administratora.',
      rows: [{ name: 'jedno do wszystkiego', desc: 'poczta i domena', tag: 'cała domena', tone: 'no' }, { name: 'codzienne', desc: 'tylko poczta', tag: 'skrzynka', tone: 'host' }, { name: 'adm-t0', desc: 'nie ma poczty', tag: 'nie kliknie', tone: 'ok' }],
      note: 'Najmocniejsze konto ma być najmniej używane.' }] },
    { plik: 'maq', pytania: [31, 32, 33, 75], svg: ['warstwy', {
      title: 'Kto może dodać komputer do domeny?',
      alt: 'ms-DS-MachineAccountQuota.',
      rows: [{ name: '10', desc: 'każdy użytkownik', tag: 'domyślnie', tone: 'no' }, { name: '0', desc: 'tylko wybrana grupa', tag: 'tak ustaw', tone: 'ok' }],
      note: 'Własny komputer w domenie to początek ataku RBCD.' }] },
    { plik: 'dryf', pytania: [34, 35, 36, 52, 53, 54, 90, 100], svg: ['przeplyw', {
      title: 'Dlaczego ochrona znika sama?',
      alt: 'Raport zgodności.',
      steps: [{ code: 'maj', lines: ['3 z 3', 'chronione'], tone: 'ok' }, { code: 'czerwiec', lines: ['nowe konto', 'w Domain Admins'], tone: 'host' }, { code: 'lipiec', lines: ['3 z 4,', 'nikt nie wie'], tone: 'no' }, { code: 'alarm', lines: ['na różnicę', 'tego dnia'], tone: 'ok' }],
      note: 'Nikt nic nie zepsuł, tylko doszło konto.' }] },
    { plik: 'krbtgt', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Czego ta grupa nie obejmuje?',
      alt: 'Protected Users i złoty bilet.',
      rows: [{ name: 'skrót administratora', desc: 'NTLM zabroniony', tag: 'chroni', tone: 'ok' }, { name: 'klucz krbtgt', desc: 'bilet zrobiony od zera', tag: 'nie chroni', tone: 'no' }, { name: 'krbtgt zmieniony', desc: 'dwa razy', tag: 'bilet nieważny', tone: 'ok' }],
      note: 'Znajdź też, jak ktoś dotarł do kontrolera.' }] },
    { plik: 'pamiec', pytania: [40, 41, 42, 76], svg: ['warstwy', {
      title: 'Co leży w pamięci?',
      alt: 'LSASS na serwerze.',
      rows: [{ name: 'WDigest włączony', desc: 'hasło, jak je wpisano', tag: 'gotowe', tone: 'no' }, { name: 'WDigest wyłączony', desc: 'skróty i bilety', tag: 'też się przyda', tone: 'host' }, { name: 'Credential Guard', desc: 'sekrety poza Windows', tag: 'niedostępne', tone: 'ok' }],
      note: 'Hasła, które tam leżały, trzeba zmienić.' }] },
    { plik: 'stary', pytania: [43, 44, 45, 92, 98], svg: ['warstwy', {
      title: 'Jeden stary serwer',
      alt: 'Zna tylko NTLM.',
      rows: [{ name: 'ochrona wyłączona', desc: 'dla wszystkich', tag: 'zły interes', tone: 'no' }, { name: 'wyjątek bez daty', desc: 'dla jednego konta', tag: 'na zawsze', tone: 'host' }, { name: 'wyjątek z datą', desc: 'i przejście na Kerberos', tag: 'dobrze', tone: 'ok' }],
      note: 'Zacznij od kilku kont ludzi, a potem reszta.' }] },
    { plik: 'ci', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Od commita do domeny',
      alt: 'Runner jako Domain Admin.',
      steps: [{ code: 'commit', lines: ['każdy', 'programista'], tone: 'host' }, { code: 'runner', lines: ['wykonuje', 'kod'], tone: 'net' }, { code: 'konto', lines: ['Domain', 'Admin'], tone: 'no' }, { code: 'skutek', lines: ['rządzi', 'domeną'], tone: 'no' }],
      note: 'Runnerowi wystarczy zwykłe konto.' }] },
    { plik: 'runas', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co mówi 4648?',
      alt: 'runas na serwerze Tier 1.',
      rows: [{ name: 'jakie konto', desc: 'adm.kowalski', tag: 'Tier 0', tone: 'no' }, { name: 'gdzie wpisano', desc: 'serwer aplikacji', tag: 'Tier 1', tone: 'host' }, { name: 'co dalej', desc: 'sprawdź ten serwer', tag: 'i zakaz', tone: 'ok' }],
      note: 'Hasło wpisane na słabszej maszynie uznaj za znane.' }] },
    { plik: 'jit', pytania: [55, 56, 57, 79], svg: ['warstwy', {
      title: 'Ile godzin działa skradzione konto?',
      alt: 'Prawa administratora.',
      rows: [{ name: 'stałe', desc: 'także w nocy i na urlopie', tag: 'cały rok', tone: 'no' }, { name: 'na żądanie', desc: '2 godziny, potem znika', tag: '2 godziny', tone: 'ok' }],
      note: 'Zapytaj, kiedy ktoś ostatnio użył tych praw.' }] },
    { plik: 'warstwy', pytania: [61, 87], svg: ['warstwy', {
      title: 'Co do której warstwy?',
      alt: 'Mała firma.',
      rows: [{ name: 'Tier 0', desc: 'DC, administratorzy domeny, ADCS', tag: 'tożsamość', tone: 'no' }, { name: 'Tier 1', desc: 'SQL, serwer aplikacji Java', tag: 'serwery', tone: 'host' }, { name: 'Tier 2', desc: '50 stacji, drukarki', tag: 'ludzie', tone: 'net' }],
      note: 'Pytaj: co się stanie, gdy to ktoś przejmie?' }] },
    { plik: 'trzy', pytania: [67, 70, 86, 95, 96], svg: ['warstwy', {
      title: 'Trzy ochrony, trzy zadania',
      alt: 'Która co robi?',
      rows: [{ name: 'Protected Users', desc: 'NTLM, RC4, delegacja, bufor, 4 h', tag: 'jak', tone: 'ok' }, { name: 'NOT_DELEGATED', desc: 'tylko delegacja', tag: 'w czyim imieniu', tone: 'ok' }, { name: 'silosy, Deny logon', desc: 'tylko wskazane komputery', tag: 'skąd', tone: 'ok' }],
      note: 'Tylko trzecia zatrzyma logowanie na zwykłej stacji.' }] },
    { plik: 'smb', pytania: [94], svg: ['warstwy', {
      title: 'Kto z kim musi rozmawiać?',
      alt: 'SMB i WinRM.',
      rows: [{ name: 'stacja → serwer', desc: 'pliki, wydruki', tag: 'potrzebne', tone: 'ok' }, { name: 'stacja → stacja', desc: 'prawie nikt', tag: 'odetnij', tone: 'no' }],
      note: 'Ten sam skrót nic nie da, gdy nie ma drogi.' }] },
  ],
  '08': [
    { plik: 'esc1', pytania: [1, 2, 3, 25, 26, 27, 61, 83, 84, 91], svg: ['przeplyw', {
      title: 'Dowód na cudze nazwisko',
      alt: 'ESC1.',
      steps: [{ code: 'wniosek', lines: ['prosi', 'k.wojcik'], tone: 'host' }, { code: 'SAN', lines: ['wpisał:', 'administrator'], tone: 'no' }, { code: 'CA 4887', lines: ['wydaje,', 'nie pyta'], tone: 'no' }, { code: '4768', lines: ['loguje się', 'jako admin'], tone: 'no' }],
      note: 'Reguła: proszący i osoba w certyfikacie się różnią.' }] },
    { plik: 'cztery', pytania: [63, 69, 79, 97, 98], svg: ['warstwy', {
      title: 'Kiedy to naprawdę ESC1?',
      alt: 'Potrzebne są wszystkie cztery.',
      rows: [{ name: 'WebServerSSO', desc: 'SAN, logowanie, każdy, bez zgody', tag: 'ESC1', tone: 'no' }, { name: 'CodeSigning', desc: 'SAN, ale zgoda człowieka i bez logowania', tag: 'bezpieczny', tone: 'ok' }, { name: 'OldSmartcard', desc: 'złe ustawienia, ale CA go nie wydaje', tag: 'pominięty', tone: 'host' }],
      note: 'Zabierz jeden warunek i atak się nie uda.' }] },
    { plik: 'eku', pytania: [4, 5, 6, 62, 70], svg: ['warstwy', {
      title: 'Do czego wolno użyć certyfikatu?',
      alt: 'EKU w szablonie.',
      rows: [{ name: 'Server Authentication', desc: 'serwer WWW', tag: 'bez logowania', tone: 'ok' }, { name: 'Client Authentication', desc: 'użytkownik', tag: 'logowanie', tone: 'host' }, { name: 'Any Purpose', desc: 'wszystko', tag: 'także logowanie', tone: 'no' }, { name: 'brak EKU', desc: 'wygląda na nic', tag: 'także logowanie', tone: 'no' }],
      note: 'Liczy się też, kto może o niego prosić.' }] },
    { plik: 'agent', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Pełnomocnik z ulicy',
      alt: 'ESC3.',
      steps: [{ code: 'k.wojcik', lines: ['bierze', 'pełnomocnictwo'], tone: 'no' }, { code: 'wniosek', lines: ['w imieniu', 'administratora'], tone: 'no' }, { code: 'CA', lines: ['wierzy', 'pełnomocnikowi'], tone: 'no' }, { code: 'zakaz', lines: ['tylko PKI,', 'nie za każdego'], tone: 'ok' }],
      note: 'EKU: Certificate Request Agent.' }] },
    { plik: 'esc4', pytania: [10, 11, 12, 71, 74, 89, 90], svg: ['przeplyw', {
      title: 'Dobry szablon, który można przerobić',
      alt: 'ESC4, LegacyApp.',
      steps: [{ code: 'dziś', lines: ['wymaga', 'zgody'], tone: 'ok' }, { code: '4899', lines: ['ktoś skreśla', 'ten wymóg'], tone: 'no' }, { code: 'wniosek', lines: ['już bez', 'zgody'], tone: 'no' }, { code: 'naprawa', lines: ['zabierz', 'zapis'], tone: 'ok' }],
      note: 'Zakaz, który możesz sam usunąć, nie jest zakazem.' }] },
    { plik: 'esc6', pytania: [13, 14, 15, 64, 81, 87, 88], svg: ['warstwy', {
      title: 'Jeden szablon czy całe CA?',
      alt: 'SAN wpisany przez proszącego.',
      rows: [{ name: 'ESC1', desc: 'zły jeden szablon', tag: 'jeden', tone: 'host' }, { name: 'ESC6', desc: 'flaga EDITF na CA', tag: 'wszystkie', tone: 'no' }, { name: 'po naprawie', desc: 'flaga usunięta i restart usługi', tag: 'żaden', tone: 'ok' }],
      note: 'Silne mapowanie dziś zwykle to zatrzyma, ale flagę usuń.' }] },
    { plik: 'prawa', pytania: [16, 17, 18, 40, 41, 42, 72], svg: ['warstwy', {
      title: 'Gdzie szukać za szerokich praw?',
      alt: 'Trzy różne miejsca.',
      rows: [{ name: 'na szablonie', desc: 'zapis', tag: 'ESC4', tone: 'no' }, { name: 'na obiektach PKI', desc: 'zapis: CA, kontener, serwer', tag: 'ESC5', tone: 'no' }, { name: 'na urzędzie', desc: 'ManageCA, ManageCertificates', tag: 'ESC7', tone: 'no' }],
      note: 'Wszędzie powinni zostać tylko administratorzy PKI.' }] },
    { plik: 'esc8', pytania: [19, 20, 21, 22, 23, 24, 65, 85, 86], svg: ['przeplyw', {
      title: 'Cudze logowanie podane dalej',
      alt: 'ESC8.',
      steps: [{ code: 'EFSRPC', lines: ['zmusza', 'DC01$'], tone: 'no' }, { code: 'NTLM', lines: ['trafia do', 'napastnika'], tone: 'no' }, { code: '/certsrv', lines: ['przyjmuje', 'jako DC01$'], tone: 'no' }, { code: 'EPA', lines: ['przekazane', 'nie pasuje'], tone: 'ok' }],
      note: 'Najprościej wyłączyć tę stronę.' }] },
    { plik: 'trwalosc', pytania: [28, 29, 30, 75, 99], svg: ['przeplyw', {
      title: 'Hasło nowe, wejście stare',
      alt: 'Certyfikat ważny rok.',
      steps: [{ code: 'maj', lines: ['certyfikat', 'wydany'], tone: 'no' }, { code: 'czerwiec', lines: ['hasło', 'zmienione'], tone: 'host' }, { code: 'lipiec', lines: ['logowanie', 'nadal działa'], tone: 'no' }, { code: 'CRL', lines: ['unieważniony,', 'lista wydana'], tone: 'ok' }],
      note: 'Sprawdź, co jeszcze wydano temu kontu.' }] },
    { plik: 'audyt', pytania: [31, 32, 33, 73], svg: ['warstwy', {
      title: 'Czy CA cokolwiek zapisuje?',
      alt: 'AuditFilter.',
      rows: [{ name: '0', desc: 'domyślnie', tag: 'cisza', tone: 'no' }, { name: '127', desc: '4886 prośba, 4887 wydanie, 4888 odmowa', tag: 'wszystko', tone: 'ok' }],
      note: 'Potrzebny jest też audyt Certification Services w zasadach.' }] },
    { plik: 'san', pytania: [34, 35, 36, 93, 94], svg: ['warstwy', {
      title: 'Skąd aplikacja ma wziąć nazwę?',
      alt: 'Prośba o własny SAN.',
      rows: [{ name: 'wpisuje sama', desc: 'wpisze też administratora', tag: 'ESC1', tone: 'no' }, { name: 'z AD', desc: 'nie da się zmyślić', tag: 'dobrze', tone: 'ok' }, { name: 'sama, za zgodą', desc: 'człowiek czyta wniosek', tag: 'dobrze', tone: 'ok' }, { name: 'osobne CA', desc: 'domena mu nie ufa', tag: 'najlepiej', tone: 'ok' }],
      note: 'Zapytaj najpierw, jakie to będą nazwy.' }] },
    { plik: 'mtls', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Co sprawdza aplikacja?',
      alt: 'mTLS w Javie.',
      rows: [{ name: 'kto wystawił', desc: 'firmowe CA', tag: 'cała firma', tone: 'no' }, { name: 'kto wystawił i komu', desc: 'SAN i EKU', tag: 'ten klient', tone: 'ok' }, { name: 'osobne CA', desc: 'tylko dla tej aplikacji', tag: 'tylko klienci', tone: 'ok' }],
      note: 'Firmowe CA wydaje certyfikaty każdemu pracownikowi.' }] },
    { plik: 'golden', pytania: [43, 44, 45, 80, 96, 100], svg: ['warstwy', {
      title: 'Czyj klucz skradziono?',
      alt: 'Dwa różne pożary.',
      rows: [{ name: 'klucz użytkownika', desc: 'unieważnij ten certyfikat', tag: 'CRL pomoże', tone: 'host' }, { name: 'klucz CA', desc: 'powstają certyfikaty, których nikt nie zna', tag: 'CRL nie pomoże', tone: 'no' }, { name: 'klucz w HSM', desc: 'podpisuje, ale nie wychodzi', tag: 'nie wyniesie', tone: 'ok' }],
      note: 'Po kradzieży klucza CA potrzebne jest nowe CA.' }] },
    { plik: 'mapowanie', pytania: [46, 47, 48, 58, 59, 60, 76, 95], svg: ['warstwy', {
      title: 'Po czym kontroler poznaje konto?',
      alt: 'Certyfikat i AD.',
      rows: [{ name: 'po nazwie', desc: 'nazwę można zmienić', tag: 'ESC9, ESC10', tone: 'no' }, { name: 'tryb 1', desc: 'SID, a w razie braku nazwa', tag: 'ostrzeżenie', tone: 'host' }, { name: 'tryb 2', desc: 'SID musi pasować', tag: 'odmowa', tone: 'ok' }],
      note: 'Od września 2025 zaktualizowany DC ma już tylko tryb 2.' }] },
    { plik: 'tier', pytania: [49, 50, 51, 77], svg: ['warstwy', {
      title: 'Co daje przejęcie tego serwera?',
      alt: 'Która to warstwa?',
      rows: [{ name: 'serwer aplikacji', desc: 'jedna aplikacja', tag: 'Tier 1', tone: 'host' }, { name: 'kontroler domeny', desc: 'wszystkie konta', tag: 'Tier 0', tone: 'no' }, { name: 'serwer CA', desc: 'certyfikat każdego konta', tag: 'Tier 0', tone: 'no' }],
      note: 'CA chroń tak samo jak kontroler.' }] },
    { plik: 'skan', pytania: [52, 53, 54, 55, 56, 57, 66, 67, 68, 78, 82, 92], svg: ['przeplyw', {
      title: 'Napraw i sprawdź jeszcze raz',
      alt: 'Analizator z labu.',
      steps: [{ code: 'skan 1', lines: ['7 ścieżek', '1–4, 6, 7, 8'], tone: 'no' }, { code: 'naprawa', lines: ['według', 'numerów'], tone: 'host' }, { code: 'skan 2', lines: ['0', 'ścieżek'], tone: 'ok' }, { code: 'co tydzień', lines: ['tylko', 'różnica'], tone: 'ok' }],
      note: 'Jeden nowy szablon może wszystko cofnąć.' }] },
  ],
  '09': [
    { plik: 'usluga', pytania: [1, 2, 3, 62], svg: ['warstwy', {
      title: 'Gdzie mieszka usługa?',
      alt: 'Zdarzenie 7045.',
      rows: [{ name: 'C:\\Windows\\System32', desc: 'zwykłe miejsce', tag: 'sprawdź podpis', tone: 'ok' }, { name: 'C:\\Program Files', desc: 'zwykłe miejsce', tag: 'sprawdź podpis', tone: 'ok' }, { name: 'Users ... Temp', desc: 'porządne programy tu nie mieszkają', tag: 'alarm', tone: 'no' }],
      note: 'Konto, które ją założyło, też jest przejęte.' }] },
    { plik: 'run', pytania: [4, 5, 6, 82], svg: ['przeplyw', {
      title: 'Od wpisu do pliku',
      alt: 'Klucz Run.',
      steps: [{ code: 'Sysmon 13', lines: ['kto dopisał', 'klucz'], tone: 'net' }, { code: 'wpis', lines: ['Run,', '360v'], tone: 'no' }, { code: 'plik', lines: ['svchost.exe', 'w AppData'], tone: 'no' }, { code: 'usuń', lines: ['wpis', 'i plik'], tone: 'ok' }],
      note: 'Prawdziwy svchost.exe leży w System32.' }] },
    { plik: 'zadanie', pytania: [7, 8, 9, 63], svg: ['warstwy', {
      title: 'Co zapisano w zadaniu?',
      alt: 'Zdarzenie 4698.',
      rows: [{ name: 'kiedy', desc: 'przy starcie albo co godzinę', tag: 'wraca sam', tone: 'host' }, { name: 'jako kto', desc: 'SYSTEM albo konto usługi', tag: 'jak mocne', tone: 'host' }, { name: 'co', desc: 'powershell -enc ...', tag: 'odkoduj', tone: 'no' }],
      note: 'Najpierw przeczytaj, potem usuń.' }] },
    { plik: 'wmi', pytania: [10, 11, 12, 64, 93, 94], svg: ['przeplyw', {
      title: 'Trwałość bez pliku',
      alt: 'Subskrypcja WMI.',
      steps: [{ code: '19 filtr', lines: ['kiedy:', 'po starcie'], tone: 'host' }, { code: '21 wiązanie', lines: ['łączy', 'jedno z drugim'], tone: 'net' }, { code: '20 konsument', lines: ['co:', 'polecenie'], tone: 'no' }, { code: 'usuń', lines: ['wszystkie', 'trzy'], tone: 'ok' }],
      note: 'Leży w bazie WMI, a nie w folderze.' }] },
    { plik: 'bits', pytania: [13, 14, 15, 52, 53, 54, 69, 77, 81, 85, 86], svg: ['warstwy', {
      title: 'Które zadanie BITS zgłosić?',
      alt: '165 trafień w labie.',
      rows: [{ name: 'Windows Update', desc: 'adres Microsoftu', tag: 'na listę', tone: 'ok' }, { name: 'aktualizator', desc: 'znany adres', tag: 'na listę', tone: 'ok' }, { name: 'konto usługi', desc: 'nieznany adres IP', tag: 'sprawdź', tone: 'no' }],
      note: 'Dużo trafień to nie to samo co duże zagrożenie.' }] },
    { plik: 'shim', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Łatka, która dokłada swoje',
      alt: 'Shim database.',
      steps: [{ code: 'sdbinst.exe', lines: ['instaluje', 'custom.sdb'], tone: 'no' }, { code: 'rejestr', lines: ['podpina', 'pod program'], tone: 'host' }, { code: 'program', lines: ['startuje', 'jak zwykle'], tone: 'net' }, { code: 'skutek', lines: ['a z nim', 'obcy kod'], tone: 'no' }],
      note: 'Usuń przez sdbinst -u.' }] },
    { plik: 'sethc', pytania: [19, 20, 21, 74, 97, 98], svg: ['warstwy', {
      title: 'Pięć razy Shift przed zalogowaniem',
      alt: 'Ekran logowania działa jako SYSTEM.',
      rows: [{ name: 'zwykle', desc: 'ułatwienia dostępu', tag: 'w porządku', tone: 'ok' }, { name: 'plik podmieniony', desc: 'sethc.exe to naprawdę cmd.exe', tag: 'SYSTEM', tone: 'no' }, { name: 'wpis w IFEO', desc: 'plik dobry, Debugger to cmd.exe', tag: 'SYSTEM', tone: 'no' }, { name: 'RDP z NLA', desc: 'hasło przed ekranem logowania', tag: 'nie dojdzie', tone: 'ok' }],
      note: 'Sprawdź i plik, i rejestr.' }] },
    { plik: 'dll', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Dobry program, cudza biblioteka',
      alt: 'Sideloading.',
      steps: [{ code: 'program', lines: ['podpisany,', 'prawdziwy'], tone: 'ok' }, { code: 'szuka DLL', lines: ['najpierw', 'obok siebie'], tone: 'host' }, { code: 'Temp', lines: ['leży tam', 'cudza DLL'], tone: 'no' }, { code: 'skutek', lines: ['obcy kod', 'w dobrym procesie'], tone: 'no' }],
      note: 'Sysmon 7: skąd ją wczytano i czy ma podpis.' }] },
    { plik: 'dcsync', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Prawo, które kopiuje hasła',
      alt: 'PowerView.',
      steps: [{ code: '5136', lines: ['kto dopisał', 'i komu'], tone: 'net' }, { code: 'konto', lines: ['wygląda', 'zwyczajnie'], tone: 'host' }, { code: 'DCSync', lines: ['pobiera', 'wszystkie skróty'], tone: 'no' }, { code: 'naprawa', lines: ['zabierz prawo', 'krbtgt 2 razy'], tone: 'ok' }],
      note: 'Załóż, że prawa już użyto.' }] },
    { plik: 'typy', pytania: [28, 29, 30, 40, 41, 42, 70, 71], svg: ['warstwy', {
      title: 'Co mówi typ logowania?',
      alt: 'Zdarzenie 4624.',
      rows: [{ name: '2', desc: 'przy klawiaturze', tag: 'na miejscu', tone: 'net' }, { name: '3', desc: 'SMB, WinRM, WMI, PsExec', tag: 'przez sieć', tone: 'host' }, { name: '3 i NTLM', desc: 'a powinien być Kerberos', tag: 'może PtH', tone: 'no' }, { name: '10', desc: 'pulpit zdalny', tag: 'skąd?', tone: 'host' }],
      note: 'Potem pytaj, czy ta stacja mogła się tu logować.' }] },
    { plik: 'psexec', pytania: [31, 32, 33, 72, 87, 88], svg: ['warstwy', {
      title: 'Co PsExec zostawia u ofiary?',
      alt: 'Maszyna docelowa.',
      rows: [{ name: '4624 typ 3', desc: 'skąd i na jakim koncie', tag: 'kto', tone: 'net' }, { name: '7045', desc: 'PSEXESVC, nazwę można zmienić', tag: 'usługa', tone: 'no' }, { name: 'Sysmon 17, 18', desc: 'potok psexesvc', tag: 'rozmowa', tone: 'no' }],
      note: 'Administratorzy też go używają, więc pytaj skąd.' }] },
    { plik: 'masowo', pytania: [34, 35, 36, 58, 59, 60, 79, 92, 96], svg: ['warstwy', {
      title: 'Co widać z jednej maszyny, a co z góry?',
      alt: 'To samo konto w tej samej minucie.',
      rows: [{ name: 'SRV-01', desc: 'jedno logowanie', tag: 'zwyczajne', tone: 'ok' }, { name: 'SRV-02', desc: 'jedno logowanie', tag: 'zwyczajne', tone: 'ok' }, { name: 'SIEM', desc: '40 logowań na 40 serwerach', tag: 'atak', tone: 'no' }],
      note: 'Każda maszyna widzi tylko swój kawałek.' }] },
    { plik: 'rodzic', pytania: [37, 38, 39, 46, 47, 48, 73, 78], svg: ['warstwy', {
      title: 'Kto uruchomił powłokę?',
      alt: 'Rodzic procesu, Sysmon 1.',
      rows: [{ name: 'explorer.exe', desc: 'człowiek kliknął', tag: 'zwykłe', tone: 'ok' }, { name: 'wmiprvse.exe', desc: 'polecenie przez WMI', tag: 'skąd?', tone: 'host' }, { name: 'java.exe', desc: 'aplikacja nie ma powodu', tag: 'włamanie', tone: 'no' }],
      note: 'Ta ostatnia reguła prawie się nie myli.' }] },
    { plik: 'webshell', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Drzwi, które zostają po łatce',
      alt: 'Webshell.',
      steps: [{ code: 'dziura', lines: ['ktoś wchodzi', 'przez aplikację'], tone: 'no' }, { code: '.jsp', lines: ['zapisuje', 'java.exe'], tone: 'no' }, { code: 'łatka', lines: ['dziura', 'zamknięta'], tone: 'ok' }, { code: '.jsp', lines: ['nadal', 'działa'], tone: 'no' }],
      note: 'Usuń plik i zrób katalog tylko do odczytu.' }] },
    { plik: 'dane', pytania: [49, 50, 51, 76, 89, 90], svg: ['warstwy', {
      title: 'Ile zostałoby bez tych dzienników?',
      alt: '407 wykryć w labie.',
      rows: [{ name: 'Sysmon', desc: 'trzeba zainstalować', tag: '199', tone: 'ok' }, { name: 'Bits-Client', desc: 'osobny dziennik', tag: '165', tone: 'ok' }, { name: 'reszta', desc: 'Security, System i inne', tag: '43', tone: 'host' }],
      note: 'Brak śladów to nie brak włamania.' }] },
    { plik: 'kilka', pytania: [55, 56, 57, 61, 75, 91], svg: ['przeplyw', {
      title: 'Dlaczego wraca po usunięciu?',
      alt: 'Kilka zapasowych kluczy.',
      steps: [{ code: 'Run', lines: ['usunięty', 'ręcznie'], tone: 'ok' }, { code: 'WMI', lines: ['pominięte,', 'działa'], tone: 'no' }, { code: 'restart', lines: ['WMI odtwarza', 'wpis w Run'], tone: 'no' }, { code: 'Autoruns', lines: ['znajdź', 'wszystkie naraz'], tone: 'ok' }],
      note: 'Znalazłeś ten najłatwiejszy.' }] },
    { plik: 'triage', pytania: [67, 68, 83, 84], svg: ['warstwy', {
      title: 'Od czego zacząć przy 407?',
      alt: 'Poziomy w labie.',
      rows: [{ name: 'critical', desc: 'najpierw', tag: '7', tone: 'no' }, { name: 'high', desc: 'zaraz potem', tag: '99', tone: 'no' }, { name: 'medium', desc: 'gdy starczy czasu', tag: '106', tone: 'host' }, { name: 'low i informational', desc: 'tło', tag: '195', tone: 'net' }],
      note: 'Ten sam mechanizm na jednej maszynie to jedna sprawa.' }] },
    { plik: 'sigma', pytania: [65, 66, 80, 95, 99, 100], svg: ['warstwy', {
      title: 'Jedna reguła, dwa zastosowania',
      alt: 'Sigma to przepis.',
      rows: [{ name: 'hayabusa', desc: 'pliki EVTX z jednej maszyny', tag: 'po włamaniu', tone: 'net' }, { name: 'SIEM', desc: 'wszystkie maszyny, cały czas', tag: 'na co dzień', tone: 'ok' }, { name: 'testy w CI', desc: 'łapie atak i milczy przy pracy', tag: 'przed zmianą', tone: 'ok' }],
      note: 'Po każdej sprawie dopisz regułę i test.' }] },
  ],
  '10': [
    { plik: 'kerb', pytania: [1, 2, 3, 66, 68, 81, 82], svg: ['warstwy', {
      title: 'Które bilety liczyć?',
      alt: 'Zdarzenie 4769.',
      rows: [{ name: 'SRV-01$, AES', desc: 'konto komputera', tag: 'pomiń', tone: 'ok' }, { name: 'jedna usługa, AES', desc: 'ktoś otwiera aplikację', tag: 'zwykłe', tone: 'ok' }, { name: '6 usług, RC4 0x17', desc: 'jeden adres, jedna minuta', tag: 'alarm', tone: 'no' }],
      note: 'Licz różne usługi, a nie bilety.' }] },
    { plik: 'ktory', pytania: [4, 5, 6, 7, 8, 9, 69, 83, 84], svg: ['warstwy', {
      title: 'Dużo kont czy dużo prób?',
      alt: 'Dwa ataki, dwa sposoby liczenia.',
      rows: [{ name: 'spray', desc: '14 kont, po 1 próbie', tag: 'dcount kont', tone: 'no' }, { name: 'brute force', desc: '1 konto, 8 prób', tag: 'count prób', tone: 'no' }, { name: 'ktoś po urlopie', desc: '1 konto, 2 próby', tag: 'nic', tone: 'ok' }],
      note: 'Jedna reguła nie złapie obu.' }] },
    { plik: 'rdp', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Trzy logowania to nie zawsze to samo',
      alt: 'RDP, adm.kowalski.',
      rows: [{ name: '3 razy SRV-01', desc: 'różnych komputerów: 1', tag: 'praca', tone: 'ok' }, { name: 'SRV-01, 02, 03', desc: 'różnych komputerów: 3', tag: 'sprawdź', tone: 'no' }, { name: 'to samo z PAW', desc: 'stacja administratora', tag: 'zwykłe', tone: 'ok' }],
      note: 'dcount(Computer) po koncie i adresie.' }] },
    { plik: 'uslugi', pytania: [13, 14, 15, 16, 17, 18], svg: ['warstwy', {
      title: 'Co mówi 7045?',
      alt: 'Nowa usługa.',
      rows: [{ name: 'PSEXESVC', desc: 'ktoś wszedł z innego komputera', tag: 'skąd? 4624', tone: 'no' }, { name: 'plik w Temp', desc: 'ktoś chce wrócić po restarcie', tag: 'zabezpiecz', tone: 'no' }, { name: 'plik w Program Files', desc: 'instalacja', tag: 'zwykłe', tone: 'ok' }],
      note: 'Nazwę łatwo zmienić, dlatego patrz też na ścieżkę.' }] },
    { plik: 'java', pytania: [19, 20, 21, 43, 44, 45], svg: ['przeplyw', {
      title: 'Dwa dzienniki, jedna historia',
      alt: 'SRV-APP01.',
      steps: [{ code: '10:00:00', lines: ['wyjątek', 'w aplikacji'], tone: 'host' }, { code: '10:01:00', lines: ['java.exe', '→ powershell'], tone: 'no' }, { code: 'join', lines: ['po komputerze', 'i czasie'], tone: 'net' }, { code: 'reakcja', lines: ['odetnij,', 'załataj'], tone: 'ok' }],
      note: 'Osobno to usterka i ciekawostka.' }] },
    { plik: 'szum', pytania: [22, 23, 24, 70, 89, 90, 100], svg: ['warstwy', {
      title: 'Ile alarmów w tygodniu?',
      alt: 'Te same dane.',
      rows: [{ name: 'każde 4625', desc: 'ludzie się mylą', tag: '68', tone: 'no' }, { name: '8 dostrojonych reguł', desc: 'liczy, ma próg i okno', tag: '9', tone: 'ok' }],
      note: 'Reguł jest 8, a wierszy 9, bo PsExec trafił na dwa serwery.' }] },
    { plik: 'lookback', pytania: [25, 26, 27, 75, 85], svg: ['przeplyw', {
      title: 'Zdarzenie, które się spóźniło',
      alt: 'Reguła co 5 minut.',
      steps: [{ code: '10:04', lines: ['atak', 'na serwerze'], tone: 'no' }, { code: '10:05', lines: ['reguła patrzy,', 'nic nie ma'], tone: 'host' }, { code: '10:07', lines: ['zdarzenie', 'dociera'], tone: 'net' }, { code: '10:10', lines: ['patrzy od 10:05,', 'pomija 10:04'], tone: 'no' }],
      note: 'Okno 20 minut wstecz by je znalazło.' }] },
    { plik: 'szybko', pytania: [28, 29, 30, 71], svg: ['warstwy', {
      title: 'Co najpierw skraca pracę?',
      alt: 'SecurityEvent, 90 dni.',
      rows: [{ name: 'contains', desc: 'każdy kawałek każdego wiersza', tag: 'wolno', tone: 'no' }, { name: 'has', desc: 'całe słowo, z indeksu', tag: 'szybko', tone: 'ok' }, { name: 'najpierw czas', desc: '1 dzień zamiast 90', tag: 'najszybciej', tone: 'ok' }],
      note: 'has nie znajdzie środka słowa.' }] },
    { plik: 'cisza', pytania: [31, 32, 33, 93, 94], svg: ['przeplyw', {
      title: 'Cisza czy spokój?',
      alt: 'Reguła milczy od miesiąca.',
      steps: [{ code: 'tabela', lines: ['czy jest', '4769?'], tone: 'net' }, { code: 'audyt', lines: ['czy DC', 'to zapisuje?'], tone: 'host' }, { code: 'DCR', lines: ['czy to', 'wysyła?'], tone: 'host' }, { code: 'nagranie', lines: ['czy reguła', 'je złapie?'], tone: 'ok' }],
      note: 'Dodaj alarm, gdy z kontrolera nic nie przychodzi.' }] },
    { plik: 'encje', pytania: [34, 35, 36, 46, 47, 48, 74, 87, 88], svg: ['warstwy', {
      title: 'Ile to spraw?',
      alt: '10.18.0.201.',
      rows: [{ name: 'Kerberoasting', desc: '4769', tag: '6', tone: 'host' }, { name: 'spray', desc: '4771', tag: '14', tone: 'host' }, { name: 'brute force', desc: '4625', tag: '8', tone: 'host' }, { name: 'ruch boczny', desc: '4624', tag: '5', tone: 'no' }, { name: 'razem', desc: 'ten sam adres', tag: '1 sprawa', tone: 'ok' }],
      note: 'Sentinel połączy je, jeśli reguły wskazują adres.' }] },
    { plik: 'koszt', pytania: [37, 38, 39, 76, 95, 96], svg: ['warstwy', {
      title: 'Co wysyłać i gdzie trzymać?',
      alt: '300 serwerów.',
      rows: [{ name: '4769, 4625, 7045', desc: 'czytają je reguły', tag: 'Analytics', tone: 'ok' }, { name: 'rzadko czytane', desc: 'przydadzą się po włamaniu', tag: 'taniej', tone: 'host' }, { name: '5156', desc: 'ruch przez zaporę, ogromny', tag: 'odrzuć w DCR', tone: 'no' }],
      note: 'Najpierw policz, który numer zajmuje najwięcej.' }] },
    { plik: 'dcsync', pytania: [40, 41, 42, 63], svg: ['warstwy', {
      title: 'Kto prosi o kopię haseł?',
      alt: 'Alarm z MDI.',
      rows: [{ name: 'DC02', desc: 'kontroler, robi to stale', tag: 'zwykłe', tone: 'ok' }, { name: 'WS-FIN', desc: 'zwykła stacja', tag: 'DCSync', tone: 'no' }],
      note: 'Zabierz prawo i zmień krbtgt dwa razy.' }] },
    { plik: 'rowno', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Człowiek, atak czy stare hasło?',
      alt: '4625 na jednym koncie.',
      rows: [{ name: '8 w minutę', desc: 'potem przerwa albo blokada', tag: 'atak', tone: 'no' }, { name: '1 co minutę', desc: 'także w nocy i w święta', tag: 'stare hasło', tone: 'host' }, { name: '2 rano', desc: 'potem udane', tag: 'pomyłka', tone: 'ok' }],
      note: 'Popraw hasło, zamiast na stałe wykluczać konto.' }] },
    { plik: 'czysc', pytania: [52, 53, 54, 77], svg: ['przeplyw', {
      title: 'Co zostaje po czyszczeniu?',
      alt: 'Zdarzenie 1102.',
      steps: [{ code: '09:58', lines: ['zdarzenia', 'lecą do SIEM'], tone: 'ok' }, { code: '10:00', lines: ['czyszczenie', 'dziennika'], tone: 'no' }, { code: 'serwer', lines: ['został', 'tylko 1102'], tone: 'no' }, { code: 'SIEM', lines: ['wszystko', 'sprzed 10:00'], tone: 'ok' }],
      note: 'Dlatego dzienniki wysyła się od razu.' }] },
    { plik: 'litery', pytania: [55, 56, 57, 72, 92], svg: ['warstwy', {
      title: 'Czy złapie powershell.exe?',
      alt: 'Reguła ma wpisane PowerShell.exe.',
      rows: [{ name: '==', desc: 'musi pasować co do litery', tag: 'nie', tone: 'no' }, { name: 'endswith_cs', desc: 'cs, czyli rozróżnia', tag: 'nie', tone: 'no' }, { name: '=~', desc: 'ignoruje wielkość liter', tag: 'tak', tone: 'ok' }, { name: 'in~', desc: 'to samo dla listy', tag: 'tak', tone: 'ok' }],
      note: 'Windows wielkości liter nie rozróżnia.' }] },
    { plik: 'wolno', pytania: [58, 59, 60, 97, 98], svg: ['warstwy', {
      title: 'Ile kont zobaczy reguła?',
      alt: 'Jedna próba co 30 minut, próg 8.',
      rows: [{ name: 'okno 15 minut', desc: 'najwyżej 1', tag: 'cisza', tone: 'no' }, { name: 'okno 24 godziny', desc: '48', tag: 'alarm', tone: 'ok' }, { name: '24 godziny, NAT', desc: 'kilkanaście osób się pomyli', tag: 'fałszywy', tone: 'host' }],
      note: 'Adresy bram dopisz do listy wykluczeń.' }] },
    { plik: 'potok', pytania: [61, 64, 65, 79], svg: ['przeplyw', {
      title: 'Jak czytać KQL?',
      alt: 'Każda kreska podaje wynik dalej.',
      steps: [{ code: 'where', lines: ['tylko 4771,', 'ostatnia doba'], tone: 'net' }, { code: 'summarize', lines: ['ile kont', 'na adres'], tone: 'net' }, { code: 'bin', lines: ['w oknach', 'po 15 minut'], tone: 'net' }, { code: 'where', lines: ['tylko', '8 i więcej'], tone: 'ok' }],
      note: 'Jak Stream API w Javie.' }] },
    { plik: 'tabele', pytania: [62, 73, 78, 91], svg: ['warstwy', {
      title: 'Gdzie szukać procesu?',
      alt: 'DeviceProcessEvents.',
      rows: [{ name: 'FileName', desc: 'co uruchomiono', tag: 'powershell.exe', tone: 'no' }, { name: 'InitiatingProcess...', desc: 'kto uruchomił', tag: 'java.exe', tone: 'host' }, { name: 'DeviceName', desc: 'gdzie', tag: 'SRV-APP01', tone: 'net' }],
      note: 'W Defender XDR to odpowiednik Sysmon 1.' }] },
    { plik: 'testy', pytania: [67, 80, 86, 99], svg: ['warstwy', {
      title: 'Test reguły jak test w Javie',
      alt: 'Kustainer w kontenerze.',
      rows: [{ name: 'nagranie z atakiem', desc: 'reguła musi krzyknąć', tag: '1 lub więcej', tone: 'ok' }, { name: 'zwykły dzień', desc: 'reguła musi milczeć', tag: '0', tone: 'ok' }, { name: 'krzyczy zawsze', desc: 'pierwszy test przejdzie', tag: 'drugi obleje', tone: 'no' }],
      note: 'Bez drugiego testu nie widać złej reguły.' }] },
  ],
  '11': [
    { plik: 'start', pytania: [1, 2, 3, 92], svg: ['przeplyw', {
      title: 'Pierwsza minuta',
      alt: 'SRV-APP01, 10:13.',
      steps: [{ code: 'dane', lines: ['zły obiekt', 'z sieci'], tone: 'no' }, { code: 'java.exe', lines: ['tworzy go', 'bez pytania'], tone: 'host' }, { code: 'powershell', lines: ['działa jako', 'svc-app'], tone: 'no' }, { code: '4688', lines: ['alarm', 'od razu'], tone: 'ok' }],
      note: 'Odetnij serwer, ale go nie wyłączaj.' }] },
    { plik: 'lsass', pytania: [4, 5, 6, 49, 50, 51, 75, 80], svg: ['przeplyw', {
      title: 'Czyj klucz tam leżał?',
      alt: 'LSASS na SRV-APP01.',
      steps: [{ code: 'rano', lines: ['adm.kowalski', 'wchodzi przez RDP'], tone: 'host' }, { code: 'pamięć', lines: ['skrót', 'zostaje'], tone: 'no' }, { code: '10:22', lines: ['procdump64', 'kopiuje LSASS'], tone: 'no' }, { code: 'PAW', lines: ['nie było go tu,', 'nie ma skrótu'], tone: 'ok' }],
      note: 'Każdy, kto miał sesję, dostaje nowe hasło.' }] },
    { plik: 'kerb', pytania: [7, 8, 9, 72], svg: ['warstwy', {
      title: 'Które hasło wytrzyma?',
      alt: 'Bilet jest już u atakującego.',
      rows: [{ name: 'Lato2024!', desc: 'zwykłe hasło usługi', tag: 'minuty', tone: 'no' }, { name: 'gMSA', desc: '240 znaków, zmienia się samo', tag: 'nie złamie', tone: 'ok' }],
      note: 'Łamie u siebie, więc nikt tego nie zobaczy.' }] },
    { plik: 'pth', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Co zatrzyma skradziony skrót?',
      alt: 'adm.kowalski na SRV-SQL01.',
      rows: [{ name: 'mocne hasło', desc: 'skrót działa bez hasła', tag: 'nic', tone: 'no' }, { name: 'Protected Users', desc: 'NTLM zabroniony', tag: 'zatrzyma', tone: 'ok' }, { name: 'model warstwowy', desc: 'konto nie wejdzie na serwer', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Pytaj: czy to konto powinno tu być?' }] },
    { plik: 'esc1', pytania: [13, 14, 15, 16, 17, 18, 69, 82, 90], svg: ['przeplyw', {
      title: 'Certyfikat na cudze nazwisko',
      alt: '4887 i 4768.',
      steps: [{ code: 'prosi', lines: ['svc-sql', '11:14'], tone: 'host' }, { code: 'w SAN', lines: ['administrator', '@lab18.local'], tone: 'no' }, { code: '4768', lines: ['typ 15,', 'certyfikat'], tone: 'no' }, { code: 'jest', lines: ['administratorem', '11:17'], tone: 'no' }],
      note: 'Alarm: proszący i osoba w certyfikacie to nie to samo.' }] },
    { plik: 'dcsync', pytania: [19, 20, 21, 34, 35, 36, 68, 73, 84, 89], svg: ['warstwy', {
      title: 'Kto prosi o hasła domeny?',
      alt: 'Zdarzenie 4662.',
      rows: [{ name: 'DC02$', desc: 'kontroler, robi to stale', tag: 'pomiń', tone: 'ok' }, { name: 'administrator', desc: 'z serwera aplikacji', tag: 'alarm', tone: 'no' }, { name: 'brak SACL', desc: 'zdarzenie nie powstaje', tag: 'cisza', tone: 'host' }],
      note: 'Potrzebny jest i audyt, i SACL na domenie.' }] },
    { plik: 'wejscia', pytania: [22, 23, 24, 25, 26, 27, 55, 56, 57, 88], svg: ['warstwy', {
      title: 'Ile wejść zostawił?',
      alt: 'Wszystkie trzeba zamknąć razem.',
      rows: [{ name: 'WinSvcHelper', desc: 'usługa na SRV-SQL01', tag: 'usuń', tone: 'no' }, { name: 'svc-backup', desc: 'w Domain Admins', tag: 'usuń z grupy', tone: 'no' }, { name: 'certyfikat', desc: 'na administratora', tag: 'unieważnij', tone: 'no' }, { name: 'klucz krbtgt', desc: 'po DCSync', tag: 'zmień 2 razy', tone: 'no' }],
      note: 'Do tego nowe hasła dla sześciu kont.' }] },
    { plik: 'czysc', pytania: [28, 29, 30, 74, 77], svg: ['przeplyw', {
      title: 'Czego nie zdołał wyczyścić?',
      alt: 'SRV-SQL01.',
      steps: [{ code: 'do 11:37', lines: ['zdarzenia', 'lecą do SIEM'], tone: 'ok' }, { code: '11:38', lines: ['czyści', 'Security'], tone: 'no' }, { code: 'serwer', lines: ['zostaje', '1102'], tone: 'no' }, { code: 'SIEM', lines: ['ma całą', 'kopię'], tone: 'ok' }],
      note: 'Zabezpiecz pamięć i dyski, zanim zaczniesz sprzątać.' }] },
    { plik: 'profile', pytania: [31, 32, 33, 63, 64, 65, 83, 93, 95, 100], svg: ['warstwy', {
      title: 'Co widać przy jakim logowaniu?',
      alt: 'Ten sam atak, 10 etapów.',
      rows: [{ name: 'minimalny', desc: '3 z 10, alarm po 52 minutach', tag: '18 min zapasu', tone: 'no' }, { name: 'audyt zaawansowany', desc: '8 z 10, alarm od razu', tag: '70 min zapasu', tone: 'ok' }, { name: 'z Sysmonem', desc: '9 z 10, alarm od razu', tag: '70 min zapasu', tone: 'ok' }],
      note: 'Zapas to czas do kradzieży haseł całej domeny.' }] },
    { plik: 'rekon', pytania: [37, 38, 39, 76], svg: ['warstwy', {
      title: 'Dlaczego rekonesansu nie widać?',
      alt: 'Zapytania do AD.',
      rows: [{ name: 'zwykły program', desc: 'pyta o jeden SPN', tag: 'wolno', tone: 'ok' }, { name: 'atakujący', desc: 'pyta o wszystkie SPN', tag: 'też wolno', tone: 'no' }, { name: 'MDI albo 1644', desc: 'widzi, że to dziwne', tag: 'pomoże', tone: 'ok' }],
      note: 'Każdy użytkownik może czytać AD.' }] },
    { plik: 'haslo', pytania: [40, 41, 42, 71, 87], svg: ['warstwy', {
      title: 'Co odbiera zmiana hasła?',
      alt: 'Konto administrator.',
      rows: [{ name: 'stare hasło', desc: 'już nie działa', tag: 'odebrane', tone: 'ok' }, { name: 'skrót hasła', desc: 'już nie działa', tag: 'odebrany', tone: 'ok' }, { name: 'certyfikat z ESC1', desc: 'ważny do swojej daty', tag: 'działa', tone: 'no' }, { name: 'złoty bilet', desc: 'zależy od krbtgt', tag: 'działa', tone: 'no' }],
      note: 'Dlatego najpierw certyfikat, a potem hasła.' }] },
    { plik: 'krbtgt', pytania: [43, 44, 45, 70], svg: ['przeplyw', {
      title: 'Dlaczego dwa razy?',
      alt: 'Domena pamięta dwa hasła krbtgt.',
      steps: [{ code: 'kradzież', lines: ['bieżące: A', 'ma A'], tone: 'no' }, { code: 'zmiana 1', lines: ['B, poprzednie A', 'A działa'], tone: 'no' }, { code: '10 godzin', lines: ['stare bilety', 'wygasają'], tone: 'host' }, { code: 'zmiana 2', lines: ['C, poprzednie B', 'A nie działa'], tone: 'ok' }],
      note: 'Za szybko: masowe błędy logowania.' }] },
    { plik: 'graf', pytania: [46, 47, 48, 66, 67, 79, 85, 86, 96], svg: ['warstwy', {
      title: 'Ile dróg zostaje po każdej poprawce?',
      alt: 'Z SRV-APP01 do Domain Admins.',
      rows: [{ name: 'na początku', desc: 'nic nie zrobiono', tag: '6', tone: 'no' }, { name: 'warstwy i PAW', desc: 'administrator tam nie bywa', tag: '3', tone: 'host' }, { name: 'gMSA', desc: 'hasła nie da się złamać', tag: '1', tone: 'host' }, { name: 'szablon certyfikatu', desc: 'nie wpisze cudzego nazwiska', tag: '0', tone: 'ok' }],
      note: 'Licz co tydzień, bo nowe drogi powstają same.' }] },
    { plik: 'prawa', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Aplikacja, która rządzi cudzym serwerem',
      alt: 'svc-app.',
      steps: [{ code: 'SRV-APP01', lines: ['tu działa', 'svc-app'], tone: 'host' }, { code: 'Administrators', lines: ['na SRV-SQL01', 'jest na liście'], tone: 'no' }, { code: 'svc-backup', lines: ['jest tam', 'jego sesja'], tone: 'no' }, { code: 'cel', lines: ['Domain', 'Admins'], tone: 'no' }],
      note: 'gMSA dba o hasło, a nie o zbyt szerokie prawa.' }] },
    { plik: 'powrot', pytania: [58, 59, 60, 78, 91], svg: ['warstwy', {
      title: 'Czy wejdzie drugi raz?',
      alt: 'Ta sama aplikacja.',
      rows: [{ name: 'nowy serwer', desc: 'ten sam obraz i biblioteka', tag: 'wejdzie', tone: 'no' }, { name: 'nowa biblioteka', desc: 'ta dziura zamknięta', tag: 'tędy nie', tone: 'ok' }, { name: 'filtr klas', desc: 'obcej klasy nie odczyta', tag: 'ani podobną', tone: 'ok' }],
      note: 'Test z tym samym atakiem niech zostanie w CI.' }] },
    { plik: 'czas', pytania: [81, 99], svg: ['przeplyw', {
      title: 'Ile było czasu?',
      alt: 'Od pierwszego kroku.',
      steps: [{ code: '0', lines: ['10:13', 'wejście'], tone: 'host' }, { code: '52', lines: ['11:05', 'ruch boczny'], tone: 'no' }, { code: '70', lines: ['11:23', 'DCSync'], tone: 'no' }, { code: '85', lines: ['11:38', 'czyszczenie'], tone: 'no' }],
      note: 'Po 70. minucie sprzątanie dotyczy całej domeny.' }] },
    { plik: 'overpass', pytania: [94], svg: ['warstwy', {
      title: 'NTLM czy Kerberos?',
      alt: 'Profil minimalny.',
      rows: [{ name: 'skrót przez NTLM', desc: 'reguła na NTLM', tag: '11:05', tone: 'host' }, { name: 'skrót przez Kerberos', desc: 'dopiero nowa usługa', tag: '11:31', tone: 'no' }, { name: 'DCSync', desc: 'hasła wychodzą', tag: '11:23', tone: 'no' }],
      note: 'W drugim przypadku alarm przychodzi za późno.' }] },
    { plik: 'msmpeng', pytania: [61, 62, 97, 98], svg: ['warstwy', {
      title: 'Jak znaleźć jeden z wielu?',
      alt: 'Kto zaglądał do LSASS.',
      rows: [{ name: 'MsMpEng.exe', desc: 'Defender, 0x1000', tag: '75 razy', tone: 'ok' }, { name: 'procdump64', desc: '0x1fffff', tag: '1 raz', tone: 'no' }, { name: 'fałszywy MsMpEng', desc: 'inna ścieżka, brak podpisu', tag: 'nie pomijaj', tone: 'no' }],
      note: 'Wykluczaj po ścieżce i podpisie.' }] },
  ],
};
