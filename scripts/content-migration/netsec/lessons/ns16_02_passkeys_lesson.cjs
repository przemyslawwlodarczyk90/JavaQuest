const fs=require('node:fs');
const {quizBuilder,exerciseBuilder,writeLesson,C,svg,text,box,line,writeSvgs}=require('./lib.cjs');
const images={};
function diagram(file,title,panels,note){
 let body=text(28,34,title,{bold:true,size:21});
 panels.forEach(([heading,...rows],i)=>{
  const x=24+i*292;
  body+=box(x,70,268,168,[C.netFill,C.hostFill,C.okFill][i],[C.net,C.host,C.ok][i])
   +text(x+16,104,heading,{bold:true,size:18});
  rows.forEach((row,j)=>{body+=text(x+16,143+j*27,row,{size:15});});
  if(i<2)body+=line(x+270,154,x+290,154,{arrow:true});
 });
 if(note)body+=text(28,278,note,{size:14});
 images[file]=svg(900,306,title,body);
 return {image:'netsec/'+file,imageAlt:title+'. '+panels.map(p=>p.join(' — ')).join('. ')};
}
const b=(type,heading,body,extra={})=>({type,heading,body,code:null,...extra});
const theory=[
 b('INTRO','Logowanie powiązane z właściwą usługą','Atlas chce odejść od kodów przepisywanych z aplikacji. Zobaczysz, jak klient tworzy credential, serwer zapisuje klucz publiczny, a późniejsze logowanie daje podpisany dowód dla nowego challenge.\n\nLokalny lab został sprawdzony w Chromium z wirtualnym uwierzytelniaczem CTAP2. Przyjęto prawidłowy podpis ES256 oraz odrzucono replay, zmieniony origin, RP ID hash, challenge, brak UV i uszkodzony podpis. Nie używaj kont ani kluczy pracowników w tym ćwiczeniu.'),
 b('DEFINITION','Passkey, WebAuthn, CTAP i RP','**Passkey** jest poświadczeniem opartym na kluczu publicznym, używanym w modelu FIDO. Może być synchronizowany między urządzeniami albo związany z konkretnym uwierzytelniaczem.\n\n**WebAuthn** to API i ceremonie tworzenia oraz używania public-key credentials w aplikacji webowej. **CTAP** opisuje komunikację klienta z uwierzytelniaczem w odpowiednich rozwiązaniach FIDO. **RP** oznacza usługę polegającą na uwierzytelnieniu.\n\nKlucz prywatny jest kontrolowany przez uwierzytelniacz lub jego ekosystem synchronizacji. Serwer RP przechowuje klucz publiczny oraz powiązanie z kontem.'),
 b('ANALOGY','Podpis pod nowym zadaniem','Zamiast przepisania stałego sekretu usługa prosi o świeży dowód. Uwierzytelniacz podpisuje dane powiązane z kontekstem ceremonii. Sprawdzenie samego podpisu bez kontekstu nie wystarcza do bezpiecznej decyzji.'),
 b('VISUAL_EXAMPLE','Tworzenie poświadczenia','Przy rejestracji kontrola konta musi być już ustalona przez właściwy proces. Poświadczenie utworzone dla innej osoby nie staje się metodą właściciela konta tylko dlatego, że odpowiedź ma poprawny format.',
  diagram('ns16-02-create.svg','Rejestracja poświadczenia',[
   ['RP','Challenge i polityka','Konto demonstracyjne'],
   ['Klient i uwierzytelniacz','Utworzenie credential','Aktywacja użytkownika'],
   ['RP po weryfikacji','Credential ID i klucz','Powiązanie z kontem']
  ],'W produkcji pełna walidacja rejestracji wymaga sprawdzonej biblioteki.')),
 b('CODE_BASIC','Wymagania create i get','Fragment pokazuje istotne opcje. W prawdziwym wywołaniu challenge jest binarny, świeży i wygenerowany przez serwer, a RP ID musi być dopuszczalny dla origin.',
  {code:'// navigator.credentials.create({ publicKey: ... })\n{\n  rp: { id: "localhost", name: "Atlas Lab" },\n  pubKeyCredParams: [{ type: "public-key", alg: -7 }],\n  attestation: "none",\n  authenticatorSelection: {\n    residentKey: "required",\n    userVerification: "required"\n  }\n}\n\n// navigator.credentials.get({ publicKey: ... })\n{\n  rpId: "localhost",\n  userVerification: "required"\n}' }),
 b('CODE_PRACTICAL','Uruchom lokalny lab w Chromium','Uruchom Node.js z repozytorium i otwórz wypisany adres http://localhost:port. Localhost jest traktowany przez współczesne przeglądarki jako potencjalnie zaufany kontekst. Zwykłe wdrożenie wymaga odpowiedniego HTTPS.\n\nKliknij rejestrację, potem logowanie, używając kontrolowanego uwierzytelniacza. Stan jednego konta i klucza jest w pamięci, więc restart resetuje lab. Rejestracja korzysta z getPublicKey() Chromium i nie implementuje pełnej weryfikacji attestation ani produkcyjnego wiązania konta.',
  {code:'node scripts/content-migration/netsec/lessons/ns16_02_webauthn_lab.cjs\n\nREADY http://localhost:<wolny-port>\n\nPo rejestracji: REGISTERED\nPo poprawnym logowaniu: VERIFIED\nReplay: Challenge nieaktywny\nZmieniony origin: Origin nie pasuje\nZmienione rpIdHash: RP ID hash nie pasuje\nUsunięte UV: Brak wymaganego UV\nZmieniony podpis: Niepoprawny podpis\n\nZatrzymanie: Ctrl+C'}),
 b('STEP_BY_STEP','Co weryfikuje logowanie?', '1. Odczytaj credential ID i właściwy klucz przypisany do konta.\n2. Odtwórz oczekiwany, niewygasły challenge i właściwy typ webauthn.get.\n3. Sprawdź origin i reguły cross-origin zgodnie z polityką.\n4. Sprawdź rpIdHash oraz wymagane flagi UP i UV.\n5. Zweryfikuj podpis nad authenticatorData połączonym z SHA-256 oryginalnego clientDataJSON.\n6. Zastosuj pozostałe wymagania biblioteki i polityki, w tym właściwe traktowanie liczników.\n7. Zużyj challenge i utwórz sesję dopiero po akceptacji.',
  diagram('ns16-02-assertion.svg','Podpis i kontekst logowania',[
   ['clientDataJSON','Typ, challenge, origin','SHA-256 oryginalnych bajtów'],
   ['authenticatorData','rpIdHash i flagi','Dane podpisywane'],
   ['Weryfikacja','Właściwy klucz publiczny','Nowa decyzja dla próby']
  ],'Podpis obejmuje authenticatorData || SHA-256(clientDataJSON).')),
 b('DEFINITION','Origin i RP ID mają różny zakres','Origin zawiera schemat, host i efektywny port. RP ID jest identyfikatorem domenowym bez schematu i portu. Może być odpowiednio dopuszczalną domeną nadrzędną, a nie dowolną obcą domeną. Serwer sprawdza oczekiwany origin niezależnie od porównania hash RP ID.',
  diagram('ns16-02-scope.svg','Powiązanie z usługą',[
   ['Origin','https://login.example.test','Schemat, host i port'],
   ['RP ID','example.test','Dopuszczalny zakres domeny'],
   ['Serwer','Sprawdza oba warunki','Według jawnej polityki']
  ],'Podobnie wyglądająca obca domena nie staje się dozwolonym RP ID.')),
 b('USAGE','UP, UV i dostępność','UP wskazuje obecność użytkownika w ceremonii. UV oznacza wykonanie weryfikacji użytkownika według właściwego uwierzytelniacza, np. PIN-em lub biometrią. Przy wymaganym UV serwer sprawdza potwierdzający bit, zamiast ufać wyłącznie opcji wysłanej do przeglądarki.\n\nBiometria lokalna nie wymaga wysyłania wzorca RP. Zapewnij zatwierdzoną alternatywę i kontrolowane odzyskiwanie dla użytkownika, który nie może użyć danej metody.'),
 b('PITFALL','Synchronizacja i licznik','Zsynchronizowane i związane z urządzeniem poświadczenia mogą mieć różne właściwości przenoszenia i odzyskiwania. Sam napis „passkey” nie dowodzi konkretnego poziomu zapewnienia.\n\nsignCount może być zerowy albo mieć własności zależne od uwierzytelniacza, zwłaszcza w ekosystemie wielu urządzeń. Wartość lub zmiana jest sygnałem wymagającym odpowiedniej polityki; nie utożsamiaj każdej niemonotoniczności z potwierdzonym sklonowaniem.'),
 b('CODE_WRONG','Błąd akceptowania samego ID i flagi','Credential ID identyfikuje poświadczenie, ale samo w sobie nie jest podpisem ani sekretem potwierdzającym kontrolę. Flaga zadeklarowana w dowolnym JSON klienta też nie zastępuje weryfikacji.',
  {code:'if body.credentialId in database and body.userVerified:\n    create_session()  # BŁĄD: brak weryfikacji podpisu i kontekstu'}),
 b('CODE_RIGHT','Przekaż ceremonię do sprawdzonego weryfikatora','Pseudokod opisuje granicę integracji. Biblioteka musi dostać oczekiwane dane serwera i klucz właściwego konta. Wynik „poprawna struktura” nie jest równoznaczny z udanym uwierzytelnieniem.',
  {code:'result = webauthn_verifier.verify_assertion(\n    response=received_bytes,\n    expected_challenge=challenge_from_server_state,\n    expected_origin=allowed_origin,\n    expected_rp_id=configured_rp_id,\n    credential=credential_bound_to_account,\n    require_user_verification=True,\n)\nif result.accepted:\n    consume_challenge_once()\n    create_session_for_bound_account()\n\n# Produkcja wymaga także trwałości i spójności stanu przy równoległych próbach.'}),
 b('NOTE','Granice labu i cykl konta','Lab ma jeden klucz, stan w pamięci i prosty serwer loopback. Pokazuje prawdziwe podpisy ES256 w kontrolowanej przeglądarce oraz wybrane warunki logowania. Rejestracja używa pomocniczego API getPublicKey() i nie zastępuje pełnej walidacji COSE, attestation, metadanych ani polityki produkcyjnej.\n\nProjekt systemu obejmuje autoryzację dodania metody, bezpieczne usunięcie, odzyskiwanie, reakcję na utratę i istniejące sesje.',
  diagram('ns16-02-lifecycle.svg','Silna metoda potrzebuje silnego cyklu konta',[
   ['Dodanie metody','Kontrola konta i zgoda','Powiadomienie i audyt'],
   ['Używanie','Świeża ceremonia','Właściwe konto i polityka'],
   ['Utrata i odzyskiwanie','Odwołanie i sesje','Bezpieczna rejestracja']
  ],'Przejęcie ścieżki odzyskiwania może osłabić nawet silną metodę.')),
 b('SUMMARY','Odbiór passkeys w aplikacji','Sprawdź rejestrację, poprawny assertion, obcy origin, niewłaściwy challenge, RP ID hash, wymagane UV, podpis i ponowne użycie. Oddziel ochronę logowania od sesji i autoryzacji operacji.\n\nŹródła\n- W3C WebAuthn Level 2, rejestracja i assertion — https://www.w3.org/TR/webauthn-2/\n- FIDO Alliance, passkeys — https://fidoalliance.org/passkeys/\n\nAutomatyczne testy labu korzystały z wirtualnego uwierzytelniacza Chromium. Nie dowodzą zgodności każdego urządzenia ani pełnej zgodności produkcyjnego RP.')
];
const {quiz,add}=quizBuilder(61602);
const {exercises,ex}=exerciseBuilder();

const cases=[
 ['Obcy origin','Podpis daje się zweryfikować, ale clientDataJSON.origin jest poza listą usługi.','Origin jest odrębnym warunkiem akceptacji','Porównać origin z oczekiwaną polityką','Odrzucenie obcego origin','Sam poprawny podpis pozwala zignorować origin'],
 ['Błędny RP hash','authenticatorData zawiera hash innego RP ID.','Dane nie odpowiadają oczekiwanemu zakresowi RP','Porównać rpIdHash z SHA-256 skonfigurowanego RP ID','Odrzucenie niezgodnego rpIdHash','Origin i RP ID są zawsze identycznym ciągiem'],
 ['Inny challenge','Odpowiedź zawiera challenge od innej próby.','Brak powiązania z oczekiwanym żądaniem','Sprawdzić challenge ze stanu serwera','Odrzucenie niepasującego challenge','Challenge można przyjąć wyłącznie na podstawie deklaracji klienta'],
 ['Replay','Ten sam poprawny assertion jest przesyłany ponownie po zużyciu próby.','Ponowne użycie zużytego challenge','Sprawdzić jednorazowość i stan próby','Druga akceptacja nie następuje','Poprawny podpis wolno przyjmować bez końca'],
 ['Wygasła próba','Odpowiedź wraca po końcu ważności challenge.','Niespełniona polityka świeżości','Sprawdzić czas wygaśnięcia ze stanu serwera','Odmowa starej próby i możliwość rozpoczęcia nowej','Każdy podpis pozostaje akceptowalny niezależnie od wieku próby'],
 ['Brak UV','Polityka wymaga UV, a zweryfikowane dane mają bit UV równy zero.','Brak wymaganego potwierdzenia użytkownika','Sprawdzić flagi w weryfikowanych danych','Odrzucenie próby bez UV','Opcja required w UI wystarcza bez sprawdzenia wyniku'],
 ['Brak UP','Dane nie spełniają wymaganego warunku obecności użytkownika.','Niespełniony warunek obecności','Zastosować wymagane sprawdzenie UP','Odrzucenie według polityki ceremonii','UP i UV zawsze mają identyczne znaczenie'],
 ['Obcy credential','Credential ID nie należy do wskazanego konta.','Niepoprawne powiązanie konta i poświadczenia','Odczytać przypisanie poświadczenia','Brak sesji dla cudzego credential','Znajomość dowolnego credential ID uwierzytelnia właściciela konta'],
 ['Zmieniony podpis','Origin, challenge i RP ID pasują, ale podpis został zmieniony.','Nieudana weryfikacja kryptograficzna','Sprawdzić podpis właściwym kluczem','Odrzucenie uszkodzonego podpisu','Pasujące metadane pozwalają pominąć podpis'],
 ['Zmienione clientData','Po utworzeniu podpisu zmodyfikowano bajty clientDataJSON.','Podpis odnosi się do oryginalnych bajtów clientData','Sprawdzić hash oryginalnego otrzymanego clientDataJSON','Zmodyfikowane dane nie przechodzą weryfikacji','Wolno dowolnie przebudować JSON przed obliczeniem hash'],
 ['Zły typ','Logowanie dostało clientDataJSON.type webauthn.create.','Niewłaściwy typ ceremonii','Porównać type z oczekiwanym webauthn.get','Odrzucenie odpowiedzi z rejestracji w logowaniu','Tworzenie credential i assertion to zamienne komunikaty'],
 ['Krótki authData','Otrzymany bufor nie mieści wymaganej struktury authenticatorData.','Niepoprawna struktura dowodu','Zastosować walidację struktury i długości','Odrzucenie przed interpretacją nieistniejących pól','Każdy bufor można zaakceptować po dopisaniu zer'],
 ['Lokalna biometria','Uwierzytelniacz wykonał wymaganą lokalną biometrię i poprawną ceremonię.','RP korzysta z potwierdzenia UV według protokołu','Sprawdzić zweryfikowany wynik ceremonii','Akceptacja tylko po spełnieniu wszystkich warunków','RP zawsze musi przechowywać surowy odcisk palca'],
 ['Synchronizacja','Użytkownik używa zsynchronizowanego credential na drugim urządzeniu.','Właściwości wielourządzeniowego poświadczenia wymagają polityki','Sprawdzić wspierane właściwości i proces odzyskiwania','Zachowanie odpowiada zatwierdzonemu modelowi urządzeń','Każdy passkey jest nieprzenoszalnym kluczem jednego urządzenia'],
 ['Licznik zero','Weryfikator widzi signCount równy zero u poprawnie obsługiwanego uwierzytelniacza.','Licznik ma własności zależne od rozwiązania','Zastosować politykę liczników właściwą dla credential','Wynik nie opiera się na fałszywym założeniu uniwersalnego wzrostu','Zero zawsze dowodzi sklonowania klucza'],
 ['Rejestracja z sesji','Nieuprawniona osoba próbuje dodać swój klucz do istniejącego konta.','Ryzyko przejęcia ścieżki enrollment','Zweryfikować uprawnienie do dodania metody','Obca metoda nie zostaje przypisana do konta','Sama możliwość stworzenia klucza dowodzi własności konta'],
 ['Utrata urządzenia','Właściciel zgłasza utratę zarejestrowanego uwierzytelniacza.','Potrzebny jest proces odwołania i odzyskiwania','Zweryfikować zgłoszenie i ocenić metody oraz sesje','Stara metoda zostaje obsłużona zgodnie z decyzją odwołania','Sam restart strony unieważnia wszystkie poświadczenia'],
 ['Recovery','Pomoc techniczna może przypisać nową metodę po słabym pytaniu.','Odzyskiwanie może osłabić silne logowanie','Przejrzeć dowody i uprawnienia zmiany metody','Nieuprawnione odzyskiwanie nie otwiera konta','Odporność passkey automatycznie wzmacnia każdą procedurę helpdesku'],
 ['Serwer public key','Baza RP zawiera publiczny klucz i credential ID.','Materiał weryfikacyjny różni się od klucza prywatnego','Chronić integralność przypisań i stosować właściwy weryfikator','Samo skopiowanie publicznego klucza nie pozwala tworzyć podpisu prywatnego','Publiczny klucz jest sekretem generującym każdą odpowiedź'],
 ['Sesja po logowaniu','Assertion jest poprawny, ale później ktoś przejmuje aktywny token sesji.','Ochrona sesji pozostaje oddzielnym wymaganiem','Zastosować zabezpieczenia i odwołanie sesji','Incydent sesji ma własną reakcję','Passkey uniemożliwia każde użycie skradzionej sesji']
];
cases.forEach(([name,obs,meaning,next,result,wrong],i)=>{
 const tag='Analiza WebAuthn '+(i+1)+' — '+name;
 const other=col=>cases.filter(row=>row[0]!==name).map(row=>row[col]);
 add(tag+': jaki mechanizm ma znaczenie?',meaning,other(2),'Wniosek musi odpowiadać wskazanej własności dowodu lub cyklu konta.',obs);
 add(tag+': co sprawdzić w następnym kroku?',next,other(3),'Sprawdzenie powinno dotyczyć konkretnej rozbieżności.',obs);
 add(tag+': jaki wynik stanowi odbiór?',result,other(4),'Nie wystarcza ogólna flaga sukcesu bez warunków.',obs);
 add(tag+': który wniosek jest błędny?',wrong,[meaning,next,result],'Taki wniosek przypisuje nieistniejącą gwarancję.',obs);
 ex(tag+' — rozpisz znaczenie, kontrolę i oczekiwany rezultat.\n'+obs,'Oddziel kryptografię od polityki i przypisania konta.',meaning+'. '+next+'. Odbiór: '+result+'.');
});
[
 ['Co zasadniczo przechowuje RP do sprawdzania podpisów?', 'Klucz publiczny przypisanego credential','PIN użytkownika w jawnej postaci','Surowy wzorzec biometrii','Wyłącznie kolor klucza','Klucz prywatny nie jest zwyczajowo przesyłany RP.'],
 ['Co oznacza RP ID?', 'Dopuszczalny domenowy zakres poświadczenia bez schematu i portu','Pełny URL z query','Hash hasła','Numer USB','Origin trzeba sprawdzać odrębnie.'],
 ['Co obejmuje origin?', 'Schemat, host i efektywny port','Wyłącznie nazwę użytkownika','Tylko credential ID','Sam port bez hosta','To kontekst strony wykonującej ceremonię.'],
 ['Jakie dane podpisuje assertion w podstawowym modelu?', 'authenticatorData || SHA-256(clientDataJSON)','Wyłącznie tekst hasła','Tylko credential ID','Samo zdjęcie użytkownika','Hash dotyczy oryginalnych bajtów clientDataJSON.'],
 ['Co oznacza UP?', 'Obecność użytkownika','Aktualizację hasła','Publiczny PIN','Przekierowanie URL','Nie utożsamiaj z UV.'],
 ['Co oznacza UV?', 'Weryfikację użytkownika przez uwierzytelniacz','Wersję przeglądarki','Dowolną widoczność przycisku','Nazwę metody HTTP','Serwer egzekwuje wymaganą politykę.'],
 ['Czy rejestracja i logowanie mają ten sam type clientData?', 'Nie, odpowiednio webauthn.create i webauthn.get','Tak, zawsze webauthn.login','Tylko przy TOTP','Nie mają pola type','Typ ceremonii jest częścią sprawdzenia.'],
 ['Po co serwerowy challenge?', 'Powiązanie świeżej próby z odpowiedzią','Przechowywanie PIN-u','Wybranie koloru UI','Zastąpienie całego podpisu','Ważność i jednorazowość wymagają stanu serwera.'],
 ['Czy credential ID sam jest dowodem kontroli klucza?', 'Nie','Tak, wystarczy znać ID','Tylko w JSON','Tak, gdy ma 32 bajty','Identyfikator służy do wyboru właściwego poświadczenia.'],
 ['Który składnik opisuje komunikację klienta z uwierzytelniaczem w FIDO2?', 'CTAP','SMTP','HOTP','DNSKEY','WebAuthn i CTAP mają odrębne role.'],
 ['Czy passkey musi być zsynchronizowany między urządzeniami?', 'Nie, istnieją również rozwiązania związane z urządzeniem','Tak, zawsze','Tylko na Linuksie','Wyłącznie po SMS','Sprawdź własności konkretnego rozwiązania.'],
 ['Co utrudnia użycie poświadczenia na podobnej obcej domenie?', 'Powiązanie z zakresem RP i kontrola origin zgodnie z protokołem','Długość nazwy konta','Ukrycie przycisku','Sam port TCP','Pełna weryfikacja obejmuje te powiązania.'],
 ['Czy lokalny lab dowodzi pełnej zgodności rejestracji produkcyjnej?', 'Nie','Tak, obsługuje wszystkie attestation','Tylko gdy zwróci 200','Tak, jeśli działa klucz USB','Lab celowo używa getPublicKey i jednego konta w pamięci.'],
 ['Dlaczego zwykłe publiczne wdrożenie wymaga zaufanego kontekstu?', 'WebAuthn ma wymagania bezpieczeństwa kontekstu przeglądarki','Bo HTTP zawsze blokuje obrazy','Bo RP ID to port','Bo klucze są TXT','Localhost jest specjalnym przypadkiem do testów.'],
 ['Co stanie się ze stanem opisanego labu po restarcie?', 'Zniknie przypisany klucz i challenge','Zapisze się automatycznie w chmurze','Znikną wszystkie klucze użytkownika w systemie','Każda strona straci certyfikat','Serwer labu przechowuje swój stan tylko w pamięci.'],
 ['Co należy zrobić przed sesją aplikacji po assertion?', 'Zweryfikować komplet wymagań i powiązanie konta','Sprawdzić tylko istnienie ID','Porównać kolor ikony','Odczytać sam nagłówek User-Agent','Wynik musi być przypisany do właściwego konta.'],
 ['Czy wybranie userVerification required zwalnia serwer ze sprawdzenia UV?', 'Nie','Tak, UI daje gwarancję','Wyłącznie na Windows','Tylko przy residentKey','Serwer nie może zastąpić dowodu zaufaniem do deklaracji.'],
 ['Co jest ważne przy testowaniu utraty klucza?', 'Odwołanie metody, odzyskiwanie i reakcja wobec sesji','Tylko nowy kolor przycisku','Tylko odświeżenie DNS','Wyłącznie liczba portów USB','Cykl życia należy do projektu dostępu.'],
 ['Czy poprawny assertion nadaje rolę administratora?', 'Nie, autoryzacja jest odrębna','Tak, każdemu','Tylko przy kluczu sprzętowym','Tylko jeżeli jest UV','Uprawnienia do operacji wynikają z polityki aplikacji.'],
 ['Jaki test najlepiej potwierdza ochronę przed replay?', 'Ponowne wysłanie zużytego assertion jest odrzucone','Dwukrotne odświeżenie strony głównej','Sprawdzenie rozmiaru ikonki','Samo nowe GET','Potrzebny jest test stanu challenge.']
].forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
[
 ['Uruchom lab WebAuthn w Chromium.','Otwórz wypisany localhost i użyj testowej metody.','Po create oczekuj REGISTERED, po get VERIFIED. Zapisz origin, RP ID i wymagane UV bez sekretów.'],
 ['Zaplanuj test zużycia challenge.','Wykorzystaj kontrolowany assertion.','Po poprawnym przyjęciu powtórzona próba z tym samym challenge musi zostać odrzucona.'],
 ['Zaprojektuj negatywny test origin.','Zachowaj pozostałe dane w kontrolowanej próbie.','Weryfikator ma odrzucić origin spoza listy. Nowy poprawny challenge pozwala wykonać następną prawidłową próbę.'],
 ['Porównaj UP i UV.','Wymagania i flagi.','UP potwierdza obecność, UV weryfikację użytkownika. Przy wymaganym UV brak bitu prowadzi do odmowy.'],
 ['Rozpisz dane podpisywane.','Połącz dwa składniki.','authenticatorData i SHA-256 oryginalnego clientDataJSON. Zmiana bajtów wpływa na weryfikację.'],
 ['Wskaż granice rejestracji labu.','getPublicKey, stan i konto.','Pomocnicze API przeglądarki, jedno konto w pamięci i brak pełnego attestation nie zastępują biblioteki produkcyjnej.'],
 ['Zaprojektuj dodanie drugiego klucza w systemie.','Autoryzacja zmiany i audyt.','Weryfikacja właściciela konta, kontrola nowej ceremonii, przypisanie, powiadomienie i odwołanie starej metody według potrzeby.'],
 ['Oceń uniwersalne odrzucanie signCount 0.','Sprawdź typ uwierzytelniacza.','Nie każdy credential ma użyteczny monotoniczny licznik. Zastosuj politykę właściwą dla rozwiązania.'],
 ['Przygotuj macierz kompatybilności.','Przeglądarka, platforma, metoda i recovery.','Zapisz test rejestracji, logowania, UV, utraty i alternatyw dla zatwierdzonych kombinacji.'],
 ['Przygotuj odbiór wdrożenia.','Pozytywny i negatywne dowody.','Create i get działają. Obcy origin, zły challenge, niewłaściwy RP hash, brak wymaganego UV, zły podpis i replay są odrzucane.']
].forEach(row=>ex(...row));
const output=process.argv[2]||'src/main/resources/content/_ns_16_tozsamosc_i_dostep/02_PasskeysAndFido2.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(a=>a.length)&&JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz}))throw new Error('Inna istniejąca treść');
writeLesson(output,theory,exercises,quiz);
writeSvgs('frontend/public/lesson-assets/netsec',images);
