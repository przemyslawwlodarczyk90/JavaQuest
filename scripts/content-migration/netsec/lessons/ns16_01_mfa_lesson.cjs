const fs = require('node:fs');
const { quizBuilder, exerciseBuilder, writeLesson, C, svg, text, box, line, writeSvgs } = require('./lib.cjs');
const image = (file, imageAlt) => ({ image: 'netsec/' + file, imageAlt });
const b = (type, heading, body, extra={}) => ({ type, heading, body, code:null, ...extra });
const theory = [
 b('INTRO','Dwa ekrany logowania, jeden czynnik','Fikcyjna firma Atlas chce zabezpieczyć panel eksportu danych. Pierwszy prototyp pyta o hasło i PIN, więc ma dwa kroki, lecz oba opierają się na wiedzy. Przeprojektujesz logowanie, rejestrację metod i odzyskiwanie dostępu.\n\nLaboratorium jest modelem klasyfikacji dowodów. Używa jawnych, syntetycznych etykiet i nie sprawdza prawdziwych haseł ani kodów. W kolejnych lekcjach osobno rozwiniesz passkeys, SSO i cykl życia tożsamości.'),
 b('DEFINITION','Czynniki i uwierzytelniacze','**Wiedza** oznacza sekret znany użytkownikowi. **Posiadanie** oznacza kontrolę nad uwierzytelniaczem lub odpowiednim kluczem. **Cecha biometryczna** może aktywować właściwie zaprojektowany uwierzytelniacz.\n\nMFA wymaga różnych kategorii. Dwa hasła nadal dają kategorię wiedzy. Jeden uwierzytelniacz wieloczynnikowy może łączyć posiadanie klucza i lokalną aktywację PIN-em albo biometrią. Sama deklaracja interfejsu o włączeniu biometrii nie jest dowodem jej egzekwowania.'),
 b('ANALOGY','Karta i kontrola osoby używającej karty','Karta odpowiada za posiadanie, a PIN za wiedzę potrzebną do jej użycia. Dwa pytania o zapamiętane informacje nie sprawdzają odrębnej kategorii. W modelu aplikacji istotny jest dowód przekazany do weryfikatora oraz to, czy uwierzytelniacz należy do danego konta.'),
 b('VISUAL_EXAMPLE','Klasyfikuj dowód przed liczeniem kroków','Zestaw hasło + TOTP może spełniać dwie kategorie. Dwukrotne przesłanie kodu z tego samego mechanizmu nie tworzy nowego czynnika. Biometria lokalna powinna odblokowywać klucz, a serwer weryfikuje przewidziany protokołem wynik.',
  image('ns16-01-factors.svg','Hasło i PIN to wspólna kategoria wiedzy. Hasło i kod z zarejestrowanego uwierzytelniacza to wiedza i posiadanie. Klucz z lokalną aktywacją może być wieloczynnikowy.')),
 b('CODE_BASIC','Model dowodów zamiast liczby ekranów','Poniższy zapis jest szkicem zasad ćwiczenia. Kategorie pochodzą z zaufanej weryfikacji, a nie z pola JSON podanego przez klienta. Produkcyjny system musi faktycznie weryfikować protokoły, przypisanie i świeżość.',
  {code:'# Dane wyłącznie do ćwiczenia\npassword = {"knowledge"}\npin = {"knowledge"}\notp_device = {"possession"}\n\nlen(password | pin) == 1\nlen(password | otp_device) == 2\n\n# W zadaniach „fresh” oznacza spełnienie wymagań świeżości\n# i brak niedopuszczalnego ponownego użycia dowodu.'}),
 b('CODE_PRACTICAL','Uruchom tabelę decyzji','Własny skrypt ma siedem asercji. Odrzuca nieprzypisany klucz i dowód oznaczony jako nieświeży nawet wtedy, gdy lista etykiet zawiera dwie kategorie.',
  {code:'python scripts/content-migration/netsec/lessons/ns16_01_mfa_evidence_lab.py\n\npassword+pin: REJECT\npassword+otp: ACCEPT\ntwo-possession: REJECT\nactivated-key: ACCEPT\nreused-otp: REJECT\nunbound-key: REJECT\nempty: REJECT\nRESULT: 7 przypadków OK'}),
 b('STEP_BY_STEP','Jak oceniać próbę w zadaniu?','1. Potwierdź, do którego konta uwierzytelniacz został przypisany.\n2. Sprawdź wynik weryfikacji i świeżość dowodu.\n3. Ustal faktycznie wykazane kategorie.\n4. Wymagaj różnorodności zgodnej z polityką dostępu.\n5. Oddziel klasyfikację MFA od odporności na phishing.\n6. Wpisz decyzję i minimalne metadane do audytu bez sekretów.',
  image('ns16-01-decision.svg','Najpierw przypisanie i weryfikacja, potem świeżość i kategorie. Samo dodanie drugiego elementu do listy nie wystarcza.')),
 b('DEFINITION','OTP, push i odporność na phishing','TOTP zależy od sekretu i czasu. HOTP korzysta z licznika. Weryfikator musi kontrolować dopuszczalne użycie, tempo prób i warunki akceptacji.\n\nKod wpisywany na stronie może zostać przekazany do innego logowania. Odporność na phishing wymaga odpowiedniego powiązania uwierzytelnienia z właściwym weryfikatorem. Potwierdzenie push i dopasowanie numeru mogą ograniczać określone nadużycia, lecz same nie dowodzą takiego powiązania.'),
 b('USAGE','Wybór dla panelu administracyjnego','Dla dostępu o wysokim wpływie preferuj zweryfikowane mechanizmy odporne na phishing i ograniczony czas uprawnień. Uwzględnij możliwość utraty urządzenia, zastępczy uwierzytelniacz i dostępność usługi. Wymagania NIST są punktem odniesienia dla opisanych poziomów zapewnienia, a ich zastosowanie zależy od kontekstu organizacji.'),
 b('PITFALL','Obejście przez odzyskiwanie','Silne logowanie może zostać osłabione przez reset metody na podstawie łatwych pytań. Przypisanie nowej metody jest zmianą wrażliwą. Zaprojektuj weryfikację, powiadomienie, audyt i reakcję na utratę.',
  image('ns16-01-lifecycle.svg','Cykl uwierzytelniacza obejmuje rejestrację, użycie, odzyskiwanie i odwołanie. Każde przejście wymaga odpowiedniego dowodu oraz rozliczalności.')),
 b('CODE_WRONG','Błąd liczenia liczby pól','Dwa przesłane elementy nie dowodzą dwóch kategorii. Taka walidacja może zaakceptować hasło i PIN albo dwie kopie jednego kodu.',
  {code:'def accepts_mfa(evidence):\n    # BŁĄD — liczba elementów zamiast zweryfikowanych czynników\n    return len(evidence) >= 2'}),
 b('CODE_RIGHT','Model z kategoriami i warunkami wejścia','To fragment laboratorium. W jego kontrakcie fresh obejmuje regułę akceptacji danej próby. W prawdziwym systemie nie ufaj kategorii zadeklarowanej przez przeglądarkę i nie buduj własnego protokołu OTP na tym modelu.',
  {code:'def accepts_mfa(evidence):\n    categories = set()\n    for item in evidence:\n        if not item.fresh or not item.enrolled:\n            return False\n        categories.update(item.categories)\n    return len(categories) >= 2'}),
 b('NOTE','Sesja i obserwowalność','Po MFA powstaje sesja. Przejęcie aktywnej sesji może ominąć potrzebę ponownego logowania. Dla wrażliwych zmian określ ponowne uwierzytelnienie i reakcję na odwołanie metody.\n\nRejestruj wynik, identyfikator konta i metody, czas, powód odmowy oraz zmianę przypisania. Nie zapisuj haseł, kodów OTP, materiału biometrycznego ani sekretu inicjalizującego.',
  image('ns16-01-audit.svg','Audyt rozdziela próbę logowania, zmianę metody i decyzję dla sesji. Zapisuje metadane i powody, a sekrety pozostają poza logiem.')),
 b('SUMMARY','Projektuj cały cykl dostępu','Potrafisz sklasyfikować czynniki, wskazać różnicę między MFA i odpornością na phishing oraz ocenić odzyskiwanie i odwołanie. Następna lekcja omawia passkeys i FIDO2.\n\nŹródła\n- NIST SP 800-63B-4, wymagania uwierzytelniania i cyklu życia — https://pages.nist.gov/800-63-4/sp800-63b.html\n- RFC 6238, TOTP — https://www.rfc-editor.org/rfc/rfc6238.html\n- RFC 4226, HOTP — https://www.rfc-editor.org/rfc/rfc4226.html\n\nPrzykłady Atlasu i tabela decyzji są ćwiczeniami na syntetycznych dowodach.')
];
const {quiz,add}=quizBuilder(61601);
const {exercises,ex}=exerciseBuilder();

const questions = [
 ['Który zestaw reprezentuje dwie kategorie czynników?', 'Hasło i dowód kontroli zarejestrowanego uwierzytelniacza OTP', 'Hasło i drugi PIN', 'PIN i odpowiedź na pytanie', 'Dwa kolejne hasła', 'Pierwszy zestaw łączy wiedzę z posiadaniem.'],
 ['Do której kategorii należy zapamiętane hasło?', 'Wiedza', 'Posiadanie', 'Cecha biometryczna', 'Lokalizacja', 'Użytkownik wykazuje znajomość sekretu.'],
 ['Do której kategorii zwykle należy kontrola klucza uwierzytelniacza?', 'Posiadanie', 'Wiedza o nazwie konta', 'Numer telefonu w profilu', 'Status zatrudnienia', 'Dowód wynika z kontroli odpowiedniego sekretu uwierzytelniacza.'],
 ['Czy dwa kolejne ekrany zawsze oznaczają MFA?', 'Nie, mogą sprawdzać jedną kategorię', 'Tak, to wystarczający dowód', 'Tak, gdy oba mają przycisk Dalej', 'Tak, przy HTTPS', 'Kroki interfejsu nie wyznaczają kategorii.'],
 ['Czy jedno urządzenie może realizować uwierzytelniacz wieloczynnikowy?', 'Tak, gdy właściwie łączy posiadanie i wymagane lokalne odblokowanie', 'Nie, zawsze potrzeba dwóch komputerów', 'Tylko po dodaniu e-maila', 'Każdy telefon robi to automatycznie', 'Ważny jest zaprojektowany i weryfikowany mechanizm.'],
 ['Jaka jest rola lokalnego PIN-u odblokowującego klucz?', 'Aktywuje uwierzytelniacz, zamiast automatycznie stawać się hasłem serwera', 'Jest zawsze wysyłany serwerowi jako hasło', 'Zastępuje adres strony', 'Gwarantuje dowolny poziom AAL', 'Trzeba rozróżnić sekret aktywacji i sekret weryfikowany zdalnie.'],
 ['Dlaczego sama flaga biometricsEnabled od przeglądarki jest niewystarczająca?', 'Wymagany jest zweryfikowany dowód zgodny z protokołem', 'Bo biometria zawsze ma charakter publiczny', 'Bo każdy serwer wymaga wzoru odcisku palca', 'Bo MFA działa wyłącznie przez SMS', 'Nie ufaj niezabezpieczonej deklaracji o spełnieniu warunku.'],
 ['Co oznacza enrollment w cyklu uwierzytelniacza?', 'Przypisanie metody do konta po odpowiedniej weryfikacji', 'Usunięcie sesji TCP', 'Zmianę kodowania hasła', 'Liczbę kroków formularza', 'Rejestracja ustala, jaki dowód jest ważny dla konta.'],
 ['Dlaczego przypisanie nowej metody wymaga ochrony?', 'Może pozwolić później zalogować się jako właściciel konta', 'Bo zmienia typ rekordu DNS', 'Bo każde przypisanie usuwa bazę', 'Bo telefon nigdy nie ma dwóch metod', 'Jest zmianą wrażliwą w cyklu dostępu.'],
 ['Czego dotyczy świeżość dowodu w laboratorium?', 'Spełnienia warunków akceptacji danej próby', 'Wiek kalendarzowy użytkownika', 'Rok produkcji monitora', 'Długość nazwiska', 'Model wykorzystuje syntetyczny wynik weryfikacji świeżości.'],
 ['Dlaczego skopiowanie tego samego OTP dwukrotnie nie tworzy dwóch czynników?', 'Powtarza tę samą kategorię i dowód', 'Bo dwie liczby zawsze są identyczne', 'Bo OTP musi zawierać litery', 'Bo każde OTP jest biometrią', 'Liczba elementów wejścia nie oznacza niezależnych kategorii.'],
 ['Na czym opiera się TOTP?', 'Na współdzielonym sekrecie i kroku czasu', 'Na samej nazwie użytkownika', 'Na porcie TCP', 'Na liczbie znaków hasła', 'Zegar i sekret uczestniczą w wyliczeniu kodu.'],
 ['Co odróżnia HOTP od TOTP w podstawowym modelu?', 'HOTP korzysta z licznika zdarzeń', 'HOTP zawsze rozpoznaje twarz', 'HOTP nie wymaga sekretu', 'HOTP działa tylko przez Bluetooth', 'TOTP rozszerza model o składnik czasu.'],
 ['Jaka obserwacja pomaga sprawdzić błędy kodów TOTP?', 'Stan zegarów i skonfigurowane okno akceptacji', 'Kolor aplikacji OTP', 'Liczba kart przeglądarki', 'Wyłącznie adres DNS', 'Rozjazd zegarów może wpływać na wynik.'],
 ['Czy kod TOTP może być przekazany w czasie rzeczywistym do innego logowania?', 'Tak', 'Nie, każda jednorazowość wyklucza phishing', 'Nie, bo kod ma sześć cyfr', 'Tylko jeśli jest zapisany na papierze', 'Odporność na replay i odporność na phishing to odrębne właściwości.'],
 ['Co jest istotne dla odporności na phishing?', 'Powiązanie uwierzytelnienia z właściwym weryfikatorem', 'Dodatkowy kolor na przycisku', 'Samo skrócenie hasła', 'Więcej pól tekstowych', 'Mechanizm musi ograniczać skuteczne użycie dowodu u innego weryfikatora.'],
 ['Czy dowolne MFA jest odporne na phishing?', 'Nie', 'Tak, z definicji', 'Tak, gdy ma dwa ekrany', 'Wyłącznie jeśli klient używa IPv6', 'Można mieć wiele kategorii, a mimo tego dowód podatny na przekazanie.'],
 ['Czy number matching samodzielnie dowodzi odporności na phishing?', 'Nie, wymaga oceny pełnego mechanizmu', 'Tak, w każdym wdrożeniu', 'Tak, liczba zastępuje kryptografię', 'Tylko jeżeli ma trzy cyfry', 'Może ograniczać niezamierzone zatwierdzanie, lecz nie jest sam w sobie powiązaniem kryptograficznym.'],
 ['Co zrobić z nieoczekiwanym monitem push?', 'Odrzucić i zgłosić według procedury', 'Zatwierdzić dla spokoju', 'Przekazać kod obcej osobie', 'Dodawać kolejne metody bez weryfikacji', 'Użytkownik nie powinien zatwierdzać nieinicjowanego logowania.'],
 ['Co mierzyć przy zalewie monitów MFA?', 'Liczbę, źródła, czas i wynik prób', 'Treść wszystkich sekretów', 'Wyłącznie markę monitora', 'Tylko rozmiar awatara', 'Metadane pomagają powiązać zdarzenia i reakcję.'],
 ['Jak ocenić hasło i kod otrzymany przez SMS?', 'Mogą dawać dwie kategorie, lecz wymagają oceny ograniczeń tej metody', 'Zawsze spełniają każdy AAL', 'Są automatycznie odporne na phishing', 'Zawsze stanowią dwie biometrie', 'Polityka i ryzyka kanału mają znaczenie niezależnie od kategorii.'],
 ['Dlaczego posiadanie numeru w profilu nie jest dowodem drugiego czynnika?', 'Trzeba wykazać kontrolę zgodnie z protokołem', 'Numer musi być prywatnym adresem IP', 'Sam profil nigdy nie istnieje', 'Wystarczy wpisać dwa numery', 'Metadane o użytkowniku nie zastępują uwierzytelnienia.'],
 ['Czy znajomość hasła i daty urodzenia jest wystarczającym projektem dwóch czynników?', 'Nie, nie wykazuje odrębnej kategorii', 'Tak, bo są różnymi danymi', 'Tak, data jest biometrią', 'Tylko w panelu administratora', 'Druga informacja nie stanowi automatycznie silnego sekretu, a oba elementy należą do wiedzy.'],
 ['Co ustalić przed dostępem awaryjnym?', 'Zakres, czas, weryfikację i audyt wyjątku', 'Tylko nazwę przycisku', 'Trwałe obejście dla wszystkich', 'Usunąć historię logowania', 'Wyjątek wymaga jawnego celu i kontroli.'],
 ['Dlaczego recovery należy oceniać razem z logowaniem?', 'Może otworzyć drogę do przypisania nowej metody', 'Bo nie korzysta z konta', 'Bo zawsze ma wyższą siłę niż logowanie', 'Bo dotyczy tylko zmiany adresu', 'Cykl odzyskiwania może osłabić cały projekt.'],
 ['Co zrobić po zgłoszeniu utraty uwierzytelniacza?', 'Zweryfikować zgłoszenie i odwołać właściwą metodę według procedury', 'Włączyć utracony klucz bez końca', 'Opublikować sekret OTP', 'Usunąć wszystkie dane użytkowników', 'Reakcja powinna ograniczać możliwość użycia utraconego środka.'],
 ['Czy odwołanie metody zawsze natychmiast kończy każdą istniejącą sesję?', 'Nie, zachowanie sesji trzeba zaprojektować i sprawdzić', 'Tak, w każdym systemie', 'Tylko gdy telefon jest wyłączony', 'Tylko w niedzielę', 'Sesja i uwierzytelniacz mają powiązane, lecz osobne cykle życia.'],
 ['Jaki cel ma ponowne uwierzytelnienie przed zmianą MFA?', 'Potwierdzenie uprawnionego działania wrażliwego', 'Wydłużenie hasła w bazie', 'Zmiana adresu MAC', 'Zastąpienie rejestru audytu', 'Sama stara sesja może być niewystarczającym dowodem.'],
 ['Czy udane MFA nadaje automatycznie prawo do każdego raportu?', 'Nie, autoryzacja zasobu pozostaje osobnym warunkiem', 'Tak, obejmuje każdą rolę', 'Tak, jeśli logowanie ma 200', 'Wyłącznie przy TOTP', 'Uwierzytelnienie ustala tożsamość i właściwości logowania.'],
 ['Co jest właściwym wpisem audytu dla próby OTP?', 'Identyfikator metody, czas, wynik i powód odmowy', 'Pełny wpisany OTP i sekret inicjalizujący', 'Hasło w jawnej postaci', 'Zdjęcie dokumentu bez celu', 'Używaj metadanych bez materiału uwierzytelniającego.'],
 ['Dlaczego sekret inicjalizujący TOTP wymaga ochrony?', 'Pozwala generować kody', 'Jest zawsze publicznym kluczem', 'Zawiera tylko nazwę domeny', 'Nie ma związku z kodami', 'To materiał wykorzystywany w generowaniu i weryfikacji.'],
 ['Dlaczego trzeba ograniczać tempo prób krótkich kodów?', 'Przestrzeń kodów jest ograniczona', 'Bo kody zawsze mają długi tekst', 'By wymusić DNSSEC', 'By zwiększyć liczbę ekranów', 'Kontrola prób ogranicza odgadywanie.'],
 ['Czy zaakceptowany OTP można bez ograniczeń użyć ponownie w tym samym oknie?', 'Nie, weryfikator powinien egzekwować właściwą ochronę przed ponownym użyciem', 'Tak, do końca doby', 'Tak, jeśli zmieni się User-Agent', 'Zawsze trzy razy', 'Jednorazowość wymaga stanu i reguł weryfikatora.'],
 ['Dlaczego przechowywanie hasła i OTP na jednym urządzeniu wymaga oceny?', 'Wspólna kompromitacja może naruszyć kilka elementów', 'Bo zmienia OTP w hasło', 'Bo automatycznie daje odporność na wszystko', 'Bo blokuje użycie HTTPS', 'Kategorie i niezależność ryzyka to odrębne osie oceny.'],
 ['Czy PIN-y dwóch kart zawsze oznaczają dwie kategorie?', 'Nie, same zapamiętane PIN-y są wiedzą', 'Tak, każdy PIN to nowa kategoria', 'Tak, dwa PIN-y tworzą biometrię', 'Tylko jeżeli są różnej długości', 'Ważny jest dowód kontroli uwierzytelniacza, nie same wartości PIN.'],
 ['Jakie pytanie pomoże wybrać mechanizm do panelu administratora?', 'Jaki skutek ma przejęcie dostępu i jakie właściwości muszą być spełnione?', 'Ile kolorów ma ekran logowania?', 'Czy nazwa zawiera MFA?', 'Czy użytkownik lubi SMS?', 'Dobór mechanizmu zaczyna się od celu i ryzyka.'],
 ['Co sprawdza laboratorium Evidence?', 'Klasyfikację syntetycznych dowodów według jawnego kontraktu', 'Prawdziwe podpisy WebAuthn', 'Zgodność ze wszystkimi wymaganiami NIST', 'Żywe kody użytkowników', 'Model nie implementuje protokołu uwierzytelniania.'],
 ['Dlaczego kategorii czynnika nie wolno brać z pola formularza wysłanego przez klienta?', 'Klient może podać dowolną deklarację', 'Bo JSON zawsze jest zaszyfrowany', 'Bo serwer nie odczytuje danych', 'Ponieważ knowledge jest nazwą użytkownika', 'Kategorie muszą wynikać ze zweryfikowanego mechanizmu.'],
 ['Jak oceniasz dowód z nieprzypisanej do konta metody?', 'Nie akceptujesz go jako potwierdzenia tego konta', 'Akceptujesz po samym dodaniu kategorii', 'Przypisujesz go automatycznie bez kontroli', 'Zamieniasz na hasło', 'Poprawne dane innej metody nie wykazują kontroli docelowego konta.'],
 ['Co dzieje się w modelu przy dwóch dowodach samego posiadania?', 'Zbiór kategorii nadal ma jeden element', 'Zawsze stają się biometrią', 'Liczba ekranów wymusza akceptację', 'Brakuje jedynie nagłówka Host', 'Suma mnogościowa identycznych kategorii nie daje drugiej kategorii.'],
 ['Jak interpretować MFA oparte na kluczu aktywowanym lokalną biometrią?', 'Może wykazać posiadanie i cechę, jeśli protokół i weryfikacja to zapewniają', 'Zawsze jest wyłącznie hasłem', 'Serwer zawsze dostaje surowy odcisk', 'Zawsze ma dokładnie AAL3', 'Właściwości wymagają sprawdzenia konkretnego rozwiązania.'],
 ['Co odróżnia rejestrację metody od jej późniejszego użycia?', 'Rejestracja ustanawia powiązanie, a użycie wykazuje kontrolę w danej próbie', 'To dokładnie to samo zdarzenie', 'Rejestracja nigdy nie jest wrażliwa', 'Późniejsze użycie usuwa konto', 'Oba etapy mają inne kryteria odbioru.'],
 ['Po co powiadomienie o dodaniu nowej metody?', 'Pomaga właścicielowi wykryć nieoczekiwaną zmianę', 'Zastępuje całą weryfikację zmiany', 'Automatycznie kończy wszystkie sesje', 'Udostępnia sekret koledze', 'Powiadomienie uzupełnia kontrolę, nie daje jej automatycznie.'],
 ['Jaki test jest potrzebny po odwołaniu klucza?', 'Próba użycia odwołanej metody musi zostać odrzucona', 'Sama zmiana koloru ikony', 'Wyłącznie poprawne DNS', 'Udane logowanie dowolnym innym kontem', 'Test powinien dotyczyć unieważnionego środka.'],
 ['Jak ocenić zapasowy uwierzytelniacz?', 'Pod kątem rejestracji, przechowania, użycia i odwołania', 'Wyłącznie po cenie urządzenia', 'Zawsze jako publiczny element', 'Wyłącznie po liczbie cyfr', 'Zapas należy do całego cyklu dostępu.'],
 ['Co zrobić, gdy użytkownik nie może skorzystać z biometrii?', 'Zapewnić zatwierdzoną i dostępną alternatywę w projekcie', 'Zmusić do publicznego podania sekretów', 'Włączyć trwałe obejście dla wszystkich', 'Usunąć wymóg kontroli konta', 'Dostępność mechanizmu należy zaprojektować razem z zabezpieczeniami.'],
 ['Czy AAL można ustalić jedynie z napisu „2FA enabled”?', 'Nie, wymaga oceny konkretnych warunków', 'Tak, to definicja AAL3', 'Tak, gdy sklep sprzedaje klucz', 'Tylko jeśli pole jest zielone', 'Poziom zapewnienia obejmuje więcej niż etykietę interfejsu.'],
 ['Jaki test wykryje recovery osłabiające logowanie?', 'Próba przypisania nowej metody przez nieuprawnioną ścieżkę odzyskiwania', 'Zmiana rozdzielczości ekranu', 'Sprawdzenie TTL', 'Odczyt liczby tabel', 'Testuj rzeczywistą możliwość przejścia do nowej metody.'],
 ['Co jest wynikiem logowania w modelu federacyjnym?', 'Zaufana informacja o uwierzytelnieniu przekazywana zgodnie z protokołem', 'Pełny PIN obowiązkowo wysłany każdej aplikacji', 'Publiczny sekret TOTP', 'Automatyczne prawo edycji wszystkich danych', 'Szczegóły protokołów są rozwijane w lekcji SSO.'],
 ['Co powinno określać wymaganie step-up dla operacji?', 'Wymagany poziom, kontekst i świeżość potwierdzenia', 'Tylko liczbę powiadomień', 'Tylko nazwę roli w CSS', 'Dowolny status 200', 'Step-up dotyczy spełnienia dodatkowych warunków przed wrażliwym działaniem.'],
 ['Czy ważna sesja zawsze dowodzi świeżego MFA?', 'Nie', 'Tak, niezależnie od wieku sesji', 'Tak, jeśli jest cookie', 'Tylko przy TCP keepalive', 'Wymaganie świeżości musi być sprawdzane osobno.'],
 ['Co zrobić po wykryciu wycieku sekretu inicjalizującego OTP?', 'Potraktować metodę jako skompromitowaną i uruchomić procedurę odwołania oraz wymiany', 'Dalej używać bez końca', 'Zmienić tylko logo', 'Opublikować sekret w audycie', 'Sam restart aplikacji nie unieważnia materiału kryptograficznego.'],
 ['Jaki wpływ ma duże okno akceptacji OTP?', 'Zwiększa zakres dopuszczanych wartości lub czasów i wymaga oceny ryzyka', 'Zawsze wzmacnia niezależność czynników', 'Wyłącza potrzebę kontroli prób', 'Włącza WebAuthn', 'Wygodę i tolerancję zegara zestaw z kontrolą akceptacji.'],
 ['Co powinien oznaczać wpis „MFA success” w logu?', 'Zdarzenie o określonym znaczeniu, metodzie i czasie', 'Gwarancję trwałego braku ryzyka', 'Automatyczne zakończenie potrzeby audytu', 'Pełny sekret użytkownika', 'Przydatność wpisu zależy od jawnej semantyki.'],
 ['Jak ograniczyć mylne zatwierdzanie push?', 'Czytelny kontekst próby i odpowiednie mechanizmy potwierdzania oraz limitowania', 'Więcej nieopisanych monitów', 'Automatyczne zatwierdzenie po czasie', 'Brak możliwości odrzucenia', 'Użytkownik powinien wiedzieć, którą próbę potwierdza.'],
 ['Czy odmowa MFA dowodzi, że hasło jest błędne?', 'Nie, mógł zawieść inny etap', 'Tak, w każdym wdrożeniu', 'Tak, gdy metoda to TOTP', 'Zawsze oznacza utratę telefonu', 'Odczytaj przyczynę i etap bez ujawniania sekretów.'],
 ['Co porównasz w ocenie przed i po wdrożeniu MFA?', 'Skuteczność kontroli i wpływ na prawidłowych użytkowników', 'Tylko liczbę przycisków', 'Wyłącznie czas DNS', 'Wyłącznie długość PIN-u', 'Sprawdź bezpieczeństwo, błędne odmowy i proces pomocy.'],
 ['Jak testować bez prawdziwych sekretów pracowników?', 'Użyć kontrolowanych kont i syntetycznych dowodów', 'Zebrać hasła w arkuszu', 'Poprosić o OTP na czacie publicznym', 'Eksportować wszystkie cookie', 'Test powinien ograniczać zakres danych i uprawnień.'],
 ['Dlaczego plan reakcji powinien uwzględniać sesje?', 'Przejęta sesja może nadal dawać dostęp po incydencie metody', 'Bo sesje są zawsze drugim czynnikiem', 'Bo cookie nie można odwołać', 'Bo sesja oznacza wyłącznie DNS', 'Reakcja może wymagać unieważnienia sesji według przyjętej polityki.'],
 ['Jaki rezultat jest potrzebny do zamknięcia zmiany polityki MFA?', 'Działające dozwolone logowanie, odrzucone niedozwolone przypadki i udokumentowane wyjątki', 'Tylko włączenie flagi w konfiguracji', 'Tylko e-mail z informacją', 'Wyłącznie sukces administratora', 'Odbiór powinien sprawdzać realne zachowanie całej ścieżki.']
];
questions.forEach(([q,correct,a,b,c,explanation])=>add(q,correct,[a,b,c],explanation));
if(questions.length!==60)throw new Error('MFA pytania pojęciowe: '+questions.length);
const cases=[
 ['Hasło i PIN',['knowledge'],true,true,'Tylko wiedza'],
 ['Hasło i kod z przypisanej aplikacji',['knowledge','possession'],true,true,'Wiedza i posiadanie'],
 ['Dwa poprawne OTP z tej samej aplikacji',['possession'],true,true,'Tylko posiadanie'],
 ['Klucz z wymaganą zweryfikowaną biometrią',['possession','inherence'],true,true,'Posiadanie i cecha biometryczna'],
 ['Klucz z wymaganą zweryfikowaną aktywacją PIN-em',['possession','knowledge'],true,true,'Wiedza i posiadanie'],
 ['Hasło i nieświeży kod',['knowledge','possession'],false,true,'Wiedza i posiadanie'],
 ['Hasło i klucz nieprzypisany do konta',['knowledge','possession'],true,false,'Wiedza i posiadanie'],
 ['Sam prawidłowo przypisany klucz bez aktywacji',['possession'],true,true,'Tylko posiadanie'],
 ['Puste wejście',[],true,true,'Brak kategorii'],
 ['Dwa różne hasła',['knowledge'],true,true,'Tylko wiedza']
];
cases.forEach(([name,categories,fresh,enrolled,label],i)=>{
 const ok=fresh&&enrolled&&new Set(categories).size>=2;
 const context='Ćwiczenie klasyfikacji, nie protokół logowania.\n'+name+'\nZweryfikowane kategorie: '+JSON.stringify(categories)+'\nfresh='+fresh+', enrolled='+enrolled;
 add('Przypadek '+(i+1)+' — jaki zbiór kategorii pokazano?',label,['Tylko wiedza','Tylko posiadanie','Wiedza i posiadanie','Posiadanie i cecha biometryczna','Brak kategorii'],'Czytaj wykazane kategorie, oddzielnie od decyzji akceptacji.',context);
 add('Przypadek '+(i+1)+' — ile różnych kategorii zawiera wejście?',new Set(categories).size,[new Set(categories).size+1,new Set(categories).size+2,new Set(categories).size+3],'Liczymy unikalne kategorie, nie liczbę ekranów.',context);
 add('Przypadek '+(i+1)+' — jaki wynik da model accepts_mfa?',ok?'ACCEPT':'REJECT',['ACCEPT','REJECT','Zawsze wymusi rejestrację','Zmieni hasło automatycznie'],'Model wymaga świeżości, przypisania i co najmniej dwóch kategorii.',context);
 const reason=!fresh?'Niespełniony warunek świeżości':!enrolled?'Brak przypisania do konta':categories.length<2?'Za mało różnych kategorii':'Wszystkie warunki modelu spełnione';
 add('Przypadek '+(i+1)+' — co rozstrzyga decyzję?',reason,['Niespełniony warunek świeżości','Brak przypisania do konta','Za mało różnych kategorii','Wszystkie warunki modelu spełnione'],'W tej tabeli badamy wynik według podanego kontraktu modelu.',context);
 ex('Przypadek '+(i+1)+' — oceń wynik i podaj jego podstawę.\n'+context,'Kolejno sprawdź fresh, enrolled i liczbę kategorii.',(ok?'ACCEPT':'REJECT')+'. '+reason+'. Wykazane kategorie: '+label+'.');
});
[
 ['Uruchom laboratorium MFA Evidence i porównaj siedem wyników.','Użyj syntetycznych danych ze skryptu.','Oczekuj odrzuceń password+pin, two-possession, reused-otp, unbound-key i empty oraz akceptacji password+otp i activated-key.'],
 ['Wykaż błąd len(evidence) >= 2.','Użyj dwóch sekretów wiedzy.','Dwa elementy hasło i PIN spełniają błędny warunek liczby, lecz zbiór kategorii nadal ma jeden element.'],
 ['Zaproponuj zapis audytu odmowy OTP.','Bez samego kodu.','ID próby, konto, metoda, czas, wynik i ogólny powód odmowy.'],
 ['Narysuj cykl metody uwierzytelnienia.','Uwzględnij utratę.','Rejestracja → używanie → zgłoszenie utraty → odwołanie; odzyskiwanie prowadzi do bezpiecznej rejestracji zastępczej.'],
 ['Zaplanuj odbiór resetu metody.','Sprawdź konto uprawnione i próbę obcej zmiany.','Właściciel z wymaganym dowodem może zarejestrować metodę. Obca sesja bez dowodu jest odrzucona, a zdarzenie zapisane.'],
 ['Odróżnij wynik MFA od autoryzacji raportu.','Dwa oddzielne warunki.','Poprawnie zalogowany pracownik B nie dostaje raportu A, jeśli nie ma uprawnienia.'],
 ['Zaproponuj reakcję na utratę klucza.','Rejestracja zastępcza i odwołanie.','Zweryfikuj zgłoszenie, unieważnij metodę, oceń sesje i bezpiecznie przypisz zatwierdzony środek zastępczy.'],
 ['Porównaj hasło+TOTP z mechanizmem odpornym na phishing.','Zwróć uwagę na powiązanie z weryfikatorem.','Dwa czynniki nie gwarantują odporności na przekazanie. Mechanizm odporny musi właściwie wiązać dowód z celem uwierzytelnienia.'],
 ['Zaplanuj pomiar błędów po zmianie okna TOTP.','Oddziel zegar, kody i tempo prób.','Przetestuj kontrolowane przesunięcia czasu, ponowne użycie oraz ograniczenie prób; zapisz odrzucenia i uzasadnienie.'],
 ['Oceń powiadomienie o nieinicjowanej próbie push.','Nie potwierdzaj obcej operacji.','Odrzuć, zapisz czas i zgłoś właściwemu zespołowi. Zespół porównuje źródła i wyniki prób.'],
 ['Zaprojektuj dostęp awaryjny do panelu.','Określ zakres i wygaśnięcie.','Zatwierdzony cel, tożsamość, ograniczony czas, audyt i test usunięcia wyjątku.'],
 ['Sprawdź, czy odwołanie metody kończy aktywne sesje.','Wykonaj oddzielną próbę sesji.','Zapisz oczekiwaną politykę i zmierz odczyt istniejącą sesją po unieważnieniu. Sam błąd logowania nową sesją nie wystarcza.'],
 ['Porównaj dwa OTP i hasło+OTP.','Użyj kategorii.','Dwa OTP wykazują tę samą kategorię posiadania. Hasło+OTP może wykazać wiedzę i posiadanie.'],
 ['Przygotuj wymaganie ponownego uwierzytelnienia dla dodania metody.','Czas i dowód.','Operacja wymaga zatwierdzonego świeżego dowodu, powiadomienia i audytu. Testuj także starą sesję bez ponownego potwierdzenia.'],
 ['Oceń lokalną biometrię.','Co weryfikuje serwer?','Sprawdź protokół i dowód lokalnej aktywacji. Serwer nie musi otrzymywać surowego wzorca biometrycznego.'],
 ['Zaproponuj alternatywę dla osoby, która nie może użyć biometrii.','Zachowaj wymagane własności.','Zatwierdzony uwierzytelniacz z inną dostępną metodą aktywacji i bezpieczny proces odzyskiwania.'],
 ['Ustal kryterium odwołania starego sekretu OTP.','Stara metoda ma przestać działać.','W kontrolowanej próbie stary sekret nie daje akceptowanych kodów, a nowy przypisany uwierzytelniacz działa.'],
 ['Przygotuj inwentarz zapasowych metod.','Dodaj właściciela i ważność.','Konto, identyfikator i typ metody, data przypisania, status, właściciel oraz sposób przechowania zgodny z polityką.'],
 ['Czy da się określić AAL z samej etykiety MFA?', 'Sprawdź dokumentację właściwości.','Potrzebna jest ocena mechanizmu, weryfikacji, rejestracji, odzyskiwania i wymaganych warunków poziomu.'],
 ['Zamknij wdrożenie MFA dowodem.','Pozytywne i negatywne przypadki.','Dozwolone logowanie działa, pojedynczy czynnik i nieprzypisana metoda są odrzucane, recovery i wyjątki mają sprawdzone warunki oraz audyt.']
].forEach(row=>ex(...row));
const output=process.argv[2]||'src/main/resources/content/_ns_16_tozsamosc_i_dostep/01_AuthenticationFactorsAndMfa.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(items=>items.length)
    && JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz})){
  throw new Error('Lekcja ma inną treść: '+output);
}
writeLesson(output,theory,exercises,quiz);

const files={};
{
 let body=text(28,34,'Kategorie czynników a liczba kroków',{bold:true,size:22});
 const rows=[
 ['Hasło + PIN','wiedza + wiedza','1 kategoria',C.noFill,C.no],
 ['Hasło + TOTP','wiedza + posiadanie','2 kategorie',C.okFill,C.ok],
 ['Klucz + biometria','posiadanie + cecha','2 kategorie*',C.netFill,C.net]
 ];
 rows.forEach(([name,types,result,fill,stroke],i)=>{
  const y=64+i*85;
  body+=box(24,y,852,73,fill,stroke)+text(42,y+29,name,{bold:true,size:18})
   +text(42,y+56,types,{size:16})+text(675,y+42,result,{bold:true,size:18,anchor:'middle'});
 });
 body+=text(28,351,'* Wymagana, zweryfikowana lokalna aktywacja i właściwy protokół.',{size:15});
 files['ns16-01-factors.svg']=svg(900,378,'Dwa kroki wiedzy pozostają jedną kategorią, właściwe różne czynniki dają dwie',body);
}
{
 let body=text(28,34,'Model decyzji — kolejność sprawdzeń',{bold:true,size:21});
 const rows=[
 ['1','Przypisanie','Czy metoda została zatwierdzona dla tego konta?'],
 ['2','Dowód','Czy zweryfikowano poprawność i świeżość?'],
 ['3','Kategorie','Czy polityka otrzymała wymagane różne czynniki?'],
 ['4','Decyzja','Dopuść albo odrzuć z właściwym powodem']
 ];
 rows.forEach(([n,title,desc],i)=>{
  const y=60+i*72;
  body+=box(24,y,852,62,i===3?C.okFill:C.card,i===3?C.ok:C.line)
   +text(42,y+37,n,{bold:true,size:23,fill:C.net})+text(87,y+26,title,{bold:true,size:17})
   +text(87,y+49,desc,{size:15});
 });
 body+=text(28,376,'Etykiety dowodów w laboratorium są syntetyczne. Klient nie nadaje im zaufania.',{size:14});
 files['ns16-01-decision.svg']=svg(900,405,'Weryfikacja przypisania i dowodu poprzedza klasyfikację kategorii',body);
}
{
 let body=text(28,34,'Cykl uwierzytelniacza',{bold:true,size:22});
 const xs=[24,314,604], ys=[70,235];
 const labels=[
 ['Rejestracja','Właściwa tożsamość','Przypisanie metody'],
 ['Używanie','Poprawny dowód','Ocena polityki'],
 ['Utrata lub incydent','Zgłoszenie i weryfikacja','Ocena aktywnych sesji'],
 ['Audyt','Metadane i decyzje','Przegląd wyjątków'],
 ['Odzyskiwanie','Zatwierdzony dowód','Bezpieczne zastępstwo'],
 ['Odwołanie','Stara metoda odpada','Sprawdzona propagacja']
 ];
 labels.forEach(([h,a,b],i)=>{
  const x=xs[i%3],y=ys[Math.floor(i/3)];
  body+=box(x,y,270,127,C.card,C.line)+text(x+16,y+32,h,{bold:true,size:17})
   +text(x+16,y+66,a,{size:15})+text(x+16,y+94,b,{size:15});
 });
 body+=line(294,133,310,133,{arrow:true})+line(584,133,600,133,{arrow:true})
  +line(739,200,739,231,{arrow:true})
  +line(600,298,588,298,{arrow:true})
  +line(310,298,298,298,{arrow:true});
 files['ns16-01-lifecycle.svg']=svg(900,389,'Rejestracja, używanie, utrata, odzyskiwanie, odwołanie i audyt są częściami projektu dostępu',body);
}
{
 let body=text(28,34,'Zapisz dowód decyzji, chroń sekrety',{bold:true,size:21});
 body+=box(24,66,416,250,C.okFill,C.ok)+text(44,100,'Metadane audytu',{bold:true,size:19,fill:C.ok});
 ['Identyfikator konta i próby','Typ oraz ID metody','Czas i wynik weryfikacji','Powód odmowy','Zmiana przypisania lub odwołanie'].forEach((s,i)=>{
  body+=text(44,141+i*32,s,{size:16});
 });
 body+=box(460,66,416,250,C.noFill,C.no)+text(480,100,'Materiały poza logiem',{bold:true,size:19,fill:C.no});
 ['Hasło i PIN','Wpisany kod OTP','Sekret inicjalizujący TOTP','Wzorzec biometryczny','Token aktywnej sesji'].forEach((s,i)=>{
  body+=text(480,141+i*32,s,{size:16});
 });
 files['ns16-01-audit.svg']=svg(900,344,'Audyt zawiera metadane i decyzje, nie materiały uwierzytelniające',body);
}
writeSvgs('frontend/public/lesson-assets/netsec',files);
