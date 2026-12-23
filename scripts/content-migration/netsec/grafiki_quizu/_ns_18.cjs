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
};
