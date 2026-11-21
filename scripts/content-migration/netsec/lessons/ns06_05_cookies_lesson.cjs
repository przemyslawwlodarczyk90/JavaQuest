const fs=require('node:fs');
const {quizBuilder,exerciseBuilder,writeLesson,C,svg,text,box,line,writeSvgs}=require('./lib.cjs');
const images={};
function diagram(file,title,panels,note){
 let body=text(28,34,title,{bold:true,size:21});
 panels.forEach(([heading,...rows],i)=>{
  const x=24+i*292;
  body+=box(x,70,268,166,[C.netFill,C.hostFill,C.okFill][i],[C.net,C.host,C.ok][i])
   +text(x+16,104,heading,{bold:true,size:18});
  rows.forEach((row,j)=>{body+=text(x+16,142+j*27,row,{size:15});});
  if(i<2)body+=line(x+270,153,x+290,153,{arrow:true});
 });
 if(note)body+=text(28,276,note,{size:14});
 images[file]=svg(900,304,title,body);
 return {image:'netsec/'+file,imageAlt:title+'. '+panels.map(p=>p.join(' — ')).join('. ')};
}
const b=(type,heading,body,extra={})=>({type,heading,body,code:null,...extra});
const theory=[
 b('INTRO','Przycisk wylogowania zadziałał, a stary identyfikator nadal działa','Fikcyjny panel Atlas przechowuje stan sesji po stronie serwera i oddaje przeglądarce losowy identyfikator. Zbadasz transport cookie, zakres wysyłania, rotację oraz usunięcie stanu. W laboratorium stary identyfikator po rotacji i po logout daje 401.'),
 b('DEFINITION','Cookie, identyfikator i stan sesji','Set-Cookie pochodzi z odpowiedzi serwera. Cookie w kolejnym żądaniu przekazuje dobrane pary nazwa=wartość. Cookie może przechowywać identyfikator, preferencję albo inny element aplikacji.\n\nW modelu lekcji losowy sid wskazuje stan sesji w serwerowej mapie. Samo przechowanie wartości w przeglądarce nie stanowi weryfikacji hasła ani autoryzacji zasobu.'),
 b('ANALOGY','Numer szatni i rejestr obsługi','Identyfikator pozwala znaleźć wpis w rejestrze. Skasowanie numeru z własnej kartki nie usuwa wpisu u obsługi. Jeżeli ktoś zachował numer, może go ponownie przedstawić, dopóki serwer nie uzna go za nieważny.'),
 b('VISUAL_EXAMPLE','Zapis i późniejsze wysłanie','Atrybuty Set-Cookie określają przechowanie i wysyłanie. Nie są kopiowane jako pełna lista do Cookie.',
  diagram('ns06-05-cycle.svg','Cookie w cyklu sesji',[
   ['Odpowiedź','Set-Cookie: sid=...','Atrybuty i zakres'],
   ['Przeglądarka','Wybiera właściwe cookie','Cookie: sid=...'],
   ['Serwer','Sprawdza stan sesji','Konto i uprawnienia']
  ],'Sam obecny identyfikator bez ważnego stanu nie daje dostępu.')),
 b('DEFINITION','Host, Domain i Path','Bez Domain cookie jest host-only. Domain może rozszerzyć dopuszczony zakres na właściwą domenę i jej subdomeny zgodnie z regułami przeglądarki. Cookie nie jest izolowane według portów.\n\nPath ogranicza dopasowanie ścieżki wysyłania, lecz nie zastępuje izolacji bezpieczeństwa między aplikacjami tego samego hosta. Unikaj niepotrzebnie szerokiego zakresu.'),
 b('CODE_BASIC','Przykładowe cookie produkcyjne','W przeglądarkach obsługujących prefiks __Host- wymaga on Secure, Path=/ i braku Domain. HTTPS oraz odpowiednia polityka pozostają warunkiem wdrożenia.',
  {code:'Set-Cookie: __Host-sid=<losowy-identyfikator>; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=1800\n\n# Późniejsze żądanie zgodne z zakresem:\nCookie: __Host-sid=<losowy-identyfikator>\n\n# Atrybuty Secure, HttpOnly i SameSite nie są pełną treścią Cookie.'}),
 b('CODE_PRACTICAL','Lokalne laboratorium sesji','Serwer Node.js wiąże wyłącznie loopback. Przycisk tworzy zatwierdzoną sesję użytkownika demonstracyjnego bez sprawdzania hasła. Stan jest w pamięci, a cookie wygasa po 60 sekundach.\n\nLab używa HTTP localhost i celowo nie ma Secure. Dzięki temu oddzielisz wyniki demonstracji od konfiguracji HTTPS produkcyjnej. Po uruchomieniu otwórz wypisany URL.',
  {code:'node scripts/content-migration/netsec/lessons/ns06_05_session_lab.cjs\n\nREADY http://localhost:<wolny-port>\n\nPrzed utworzeniem sesji /me → 401\nPo utworzeniu sesji /me → 200\nCookie HttpOnly nie jest widoczne w document.cookie\nNowe logowanie obraca sid; poprzedni sid → 401\nLogout usuwa cookie i stan; stary sid → 401\nObcy Origin w POST jest odrzucany przez regułę labu.'}),
 b('STEP_BY_STEP','Odczytaj dowód rotacji i logout','1. Odczytaj status /me przed utworzeniem sesji.\n2. Utwórz sesję i sprawdź cookie w narzędziach przeglądarki.\n3. Porównaj widok document.cookie z rzeczywistym żądaniem /me.\n4. Utwórz nową sesję. Serwer nie przejmuje identyfikatora dostarczonego przez klienta.\n5. Stary stan jest usunięty, nowy identyfikator daje dostęp.\n6. Logout usuwa stan i wysyła wygaszające Set-Cookie w tym samym zakresie.\n7. Kontrolowana próba starą wartością jest odrzucona.',
  diagram('ns06-05-rotation.svg','Rotacja i unieważnienie',[
   ['Przed zmianą','sid A → stan sesji','Użytkownik demo'],
   ['Nowa sesja','Powstaje sid B','A zostaje odwołane'],
   ['Logout','B traci stan','Cookie jest wygaszane']
  ],'Usunięcie cookie i unieważnienie serwerowego stanu to dwa działania.')),
 b('DEFINITION','Secure, HttpOnly i SameSite','Secure ogranicza wysyłanie cookie do bezpiecznego transportu zgodnie z regułami przeglądarki. HttpOnly blokuje bezpośredni dostęp przez typowe skryptowe API cookie, ale nie powstrzymuje każdego skutku XSS.\n\nSameSite steruje wysyłaniem w kontekście między witrynami. Lax, Strict i None mają odmienne reguły. SameSite=None wymaga Secure w nowoczesnych przeglądarkach. Uwzględniaj wersje, politykę prywatności i sposób nawigacji.'),
 b('USAGE','Site i origin to różne granice','https://app.example.test i https://api.example.test mogą być same-site, a jednocześnie cross-origin. Origin obejmuje schemat, host i port; site wyznacza odpowiednia domena rejestrowalna i schemat według reguł przeglądarki.\n\nSameSite nie zastępuje autoryzacji ani pełnej ochrony przed CSRF. Oceniaj też tokeny anty-CSRF, weryfikację pochodzenia oraz wrażliwe operacje.',
  diagram('ns06-05-boundaries.svg','Różne zakresy kontroli',[
   ['Cookie','Host lub Domain','Path i Secure'],
   ['Kontekst witryny','SameSite','Typ nawigacji'],
   ['Aplikacja','CSRF i autoryzacja','Stan sesji']
  ],'Prawidłowe wysłanie cookie nie dowodzi uprawnienia do zasobu.')),
 b('PITFALL','Błędy ukryte pod działającym UI','Wylogowanie może tylko skasować cookie bez odwołania stanu. Cookie o tej samej nazwie może istnieć w różnych zakresach, więc samo ustawienie pustej wartości nie gwarantuje usunięcia właściwego. Długi czas cookie nie zastępuje limitu sesji na serwerze.'),
 b('CODE_WRONG','Adopcja identyfikatora klienta','Ten model pozwala klientowi decydować o identyfikatorze po zatwierdzeniu logowania. Nie zapewnia oczekiwanej rotacji i może sprzyjać session fixation.',
  {code:'sid = request.cookies.get("sid") or random_id()\nsessions[sid] = authenticated_user\n# BŁĄD: wcześniejszy ID jest bezwarunkowo przyjmowany.'}),
 b('CODE_RIGHT','Nowy identyfikator i serwerowe odwołanie','Pseudokod dotyczy zatwierdzonego logowania. W produkcji użyj mechanizmu sesji frameworka oraz odpowiedniego trwałego lub współdzielonego stanu. Identyfikator ma być nieprzewidywalny, a logi nie powinny ujawniać pełnej wartości.',
  {code:'old = read_session_id(request)\nif old:\n    sessions.invalidate(old)\nnew = secure_random_id()\nsessions.create(new, account, expires_at)\nset_cookie(new, secure=True, http_only=True, same_site="Lax")\n\n# Logout:\nsessions.invalidate(read_session_id(request))\nexpire_cookie_with_matching_scope()',
   ...diagram('ns06-05-limits.svg','Dwa zegary i decyzja serwera',[
    ['Przeglądarka','Max-Age lub Expires','Przechowanie cookie'],
    ['Sesja','Limit bezczynności','Limit bezwzględny'],
    ['Żądanie','Ważność po stronie RP','Uprawnienie do operacji']
   ],'Lab ma prosty limit bezwzględny 60 s, bez pełnej polityki produkcyjnej.')} ),
 b('SUMMARY','Odbiór mechanizmu sesji','Sprawdź wydanie cookie, zakres, HttpOnly, żądanie z sesją, rotację, wygaśnięcie, logout i próbę starym identyfikatorem. Zabezpieczenia XSS, CSRF, TLS i dostęp do danych oceniaj jako osobne warstwy.\n\nŹródła\n- RFC 6265 — https://www.rfc-editor.org/rfc/rfc6265.html\n- MDN Set-Cookie — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie\n- OWASP Session Management — https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html')
];
const {quiz,add}=quizBuilder(60605);
const {exercises,ex}=exerciseBuilder();

const cases=[
 ['Wydanie cookie','Serwer zwraca Set-Cookie, a kolejne żądanie wysyła Cookie z sid.','Przeglądarka przenosi dobraną parę cookie','Porównać odpowiedź i kolejne żądanie','Serwer otrzymuje właściwą parę nazwa=wartość','Cała lista atrybutów Set-Cookie musi wrócić w Cookie'],
 ['Host-only','Cookie wydano bez Domain na api.example.test.','Zakres jest związany z hostem','Sprawdzić flagę host-only i host kolejnego żądania','Cookie trafia do właściwego hosta','Brak Domain automatycznie udostępnia cookie wszystkim subdomenom'],
 ['Domain','Cookie ma poprawne Domain=example.test i jest potrzebne wyłącznie api.example.test.','Zakres może być szerszy niż potrzeba','Ocenić dopuszczone subdomeny i zasadność rozszerzenia','Zakres odpowiada zatwierdzonej architekturze','Dodanie Domain zawsze wzmacnia izolację'],
 ['Path','Cookie z Path=/admin nie jest wysyłane do /api.','Dopasowanie ścieżki wpływa na wysyłanie','Porównać Path z docelowym URL','Właściwy zakres jest używany przez właściwy endpoint','Path stanowi pełną granicę bezpieczeństwa aplikacji'],
 ['Port','Dwie aplikacje używają tego samego hosta na różnych portach.','Cookie nie jest izolowane samym portem','Przejrzeć zakres cookie i rozdzielenie aplikacji','Projekt nie zakłada ochrony wyłącznie przez port','Zmiana portu zawsze tworzy osobny magazyn cookie dla hosta'],
 ['Secure','Cookie Secure nie trafia do zwykłego publicznego hosta przez HTTP.','Ograniczenie do bezpiecznego transportu','Sprawdzić schemat i rzeczywistą konfigurację TLS','Cookie jest używane właściwą bezpieczną ścieżką','Secure szyfruje wartość także w bazie i logach'],
 ['HttpOnly','document.cookie nie pokazuje sid, ale żądanie wysyła go do serwera.','HttpOnly ogranicza skryptowy odczyt','Porównać widok JavaScript i sieci przeglądarki','Sesja działa bez skryptowego odczytu sid','HttpOnly uniemożliwia wszelkie działania XSS'],
 ['Lax','Jawne SameSite=Lax zachowuje się inaczej przy nawigacji GET niż przy typowym cross-site POST.','Kontekst nawigacji wpływa na dołączenie cookie','Sprawdzić metodę, site i tryb nawigacji w danej przeglądarce','Wynik odpowiada regułom wybranego SameSite','SameSite zależy wyłącznie od adresu IP'],
 ['Strict','Po przejściu z obcej witryny cookie Strict nie zostało dołączone w rozpatrywanej nawigacji.','Rygorystyczna polityka cross-site','Ocenić oczekiwany przepływ wejścia do aplikacji','Logowanie i wejście spełniają wymagania UX i ochrony','Strict automatycznie zapewnia poprawność całego SSO'],
 ['None','Nowoczesna przeglądarka odrzuca SameSite=None bez Secure.','Niespełniona reguła atrybutów','Sprawdzić Secure i środowisko transportowe','Cookie jest akceptowane zgodnie z polityką przeglądarki','SameSite=None wymaga braku szyfrowania'],
 ['Prefiks hosta','Cookie __Host-sid ma Domain=example.test.','Niezgodność z wymaganiami obsługi prefiksu __Host-','Sprawdzić Secure, Path=/ i brak Domain','Przeglądarka z obsługą prefiksu akceptuje prawidłową konfigurację','Prefiks __Host- wymaga szerokiego Domain'],
 ['Dwa zakresy','W przeglądarce istnieją dwa sid o różnych Path.','Ta sama nazwa nie oznacza tej samej instancji cookie','Porównać pełne zakresy i wysłane wartości','Usuwane jest właściwe cookie','Pusta wartość zawsze kasuje wszystkie cookie o tej nazwie'],
 ['Rotacja','Po zatwierdzonym logowaniu serwer dalej używa ID dostarczonego przez klienta.','Ryzyko przyjęcia wcześniejszego identyfikatora','Wydać nowy nieprzewidywalny ID i odwołać właściwy stary stan','Poprzedni ID nie daje nowej sesji','Sama poprawna autoryzacja hasła zastępuje rotację sesji'],
 ['Logout w UI','Cookie usunięto, ale ręczna próba starym sid nadal daje konto.','Serwerowy stan nie został odwołany','Unieważnić stan i sprawdzić próbę starą wartością','Stary sid jest odrzucony','Usunięcie cookie z jednego urządzenia cofa wszystkie kopie ID'],
 ['Wygaśnięcie','Cookie wciąż istnieje, ale serwerowy czas sesji upłynął.','Ważność sesji jest weryfikowana przez serwer','Sprawdzić serwerowy limit i decyzję dostępu','Przeterminowana sesja nie daje konta','Cookie w przeglądarce dowodzi aktywnej sesji'],
 ['Cache danych konta','Odpowiedź /me mogłaby trafić do wspólnego cache.','Dane sesji wymagają odrębnej polityki przechowywania','Sprawdzić Cache-Control i konfigurację pośrednika','Dane jednego konta nie trafiają do innego','HttpOnly automatycznie zabrania cache odpowiedzi'],
 ['Site i origin','app.example.test i api.example.test używają HTTPS.','Mogą być same-site i jednocześnie cross-origin','Ocenić obie granice według reguł przeglądarki','Polityka nie utożsamia site z origin','Każdy inny host zawsze oznacza cross-site'],
 ['Fetch','Żądanie cross-origin nie wysyła oczekiwanego cookie.','Tryb credentials i polityka cookie wymagają sprawdzenia','Porównać credentials, SameSite, zakres i właściwą politykę CORS','Tylko zatwierdzona ścieżka dostaje poświadczenia','credentials include samo nadaje prawo do każdego odczytu CORS'],
 ['CSRF','Przeglądarka potrafi automatycznie dołączyć cookie do określonego żądania.','Wrażliwe operacje wymagają ochrony przed nieuprawnionym wywołaniem','Zastosować właściwą kontrolę CSRF i pochodzenia','Nieuprawniona zmiana jest odrzucana','Sam fakt posiadania cookie dowodzi intencji użytkownika'],
 ['Audyt','Log aplikacji zapisuje pełną wartość aktywnego sid.','Ujawnienie materiału sesyjnego w logu','Ograniczyć dane i użyć bezpiecznego identyfikatora korelacji','Audyt zachowuje przydatność bez pełnego sekretu','Identyfikatory aktywnych sesji zawsze są danymi publicznymi']
];
cases.forEach(([name,obs,meaning,next,result,wrong],i)=>{
 const tag='Sesja '+(i+1)+' — '+name;
 const other=col=>cases.filter(row=>row[0]!==name).map(row=>row[col]);
 add(tag+': jakie wyjaśnienie pasuje?',meaning,other(2),'Sprawdź zakres, warstwę i rzeczywisty stan sesji.',obs);
 add(tag+': co zweryfikować lub zmienić?',next,other(3),'Krok powinien odpowiadać wskazanej rozbieżności.',obs);
 add(tag+': jaki wynik jest kryterium odbioru?',result,other(4),'Zapisz sprawdzalny wynik dla tego samego przypadku.',obs);
 add(tag+': który wniosek jest błędny?',wrong,[meaning,next,result],'Taka gwarancja nie wynika z omawianej kontroli.',obs);
 ex(tag+' — przygotuj obserwację, kontrolę i wynik odbioru.\n'+obs,'Rozdziel przechowanie cookie od stanu serwera.',meaning+'. '+next+'. Wynik: '+result+'.');
});
[
 ['Co wysyła serwer przy ustanawianiu cookie?', 'Set-Cookie','Cookie jako jedyne pole odpowiedzi','Host zamiast wartości','Status DNS','Cookie jest polem kolejnego żądania.'],
 ['Co robi HttpOnly?', 'Ogranicza bezpośredni dostęp skryptowy do cookie','Szyfruje wszystkie logi','Gwarantuje brak CSRF','Wymusza MFA','Pełna ochrona aplikacji obejmuje inne warstwy.'],
 ['Co powinno nastąpić po poprawnym logowaniu w projekcie rotującym sesję?', 'Nowy nieprzewidywalny identyfikator','Przejęcie dowolnego ID klienta','Publikacja sid w URL','Usunięcie audytu','Stare ID nie powinno otwierać nowej sesji.'],
 ['Czy cookie sesji musi zawierać pełne dane konta?', 'Nie, może być losowym odwołaniem','Tak, zawsze hasło i role','Tylko przy HTTPS','Wyłącznie przy POST','W tej lekcji stan jest po stronie serwera.'],
 ['Czy każdy token przechowywany w cookie jest JWT?', 'Nie','Tak','Tylko z HttpOnly','Tylko przy Path=/','Format tokenu i sposób transportu to odrębne decyzje.'],
 ['Jak poprawnie wygasić konkretne cookie?', 'Wysłać właściwe wygaszenie z pasującym zakresem','Zmienić kolor przycisku','Wyłącznie usunąć zmienną JavaScript','Wyczyścić DNS','Serwerowe unieważnienie trzeba wykonać osobno.'],
 ['Który atrybut ma pierwszeństwo, gdy zgodnie z obsługą przeglądarki są Max-Age i Expires?', 'Max-Age','Nazwa użytkownika','Path','Content-Type','Nowoczesna obsługa preferuje czas względny Max-Age.'],
 ['Czy zamknięcie przeglądarki zawsze daje dowód odwołania sesji na serwerze?', 'Nie','Tak','Tylko na desktopie','Tylko z JSON','Przechowanie klienta i stan serwera mają osobne cykle.'],
 ['Co zapewnia losowe ID o odpowiedniej entropii?', 'Utrudnia odgadnięcie ważnej sesji','Gwarantuje brak XSS','Zastępuje TLS','Przyznaje role','Kontrola ważności i transportu nadal jest potrzebna.'],
 ['Czy samo posiadanie ważnej sesji daje wszystkie uprawnienia?', 'Nie','Tak','Tylko po GET','Tylko po MFA','Autoryzacja zasobu pozostaje odrębna.'],
 ['Jakie role mają idle timeout i absolute timeout?', 'Ograniczają odpowiednio bezczynność i całkowity czas sesji','To nazwy cookie','Dotyczą wyłącznie DNS','Zastępują logout','Szczegóły wymagają jawnego kontraktu aplikacji.'],
 ['Czy Cookie zawiera atrybut HttpOnly jako dowód weryfikowany przez serwer?', 'Nie, atrybut dotyczy zachowania klienta','Tak, zawsze jest polem każdej pary','Tylko po POST','Wyłącznie w HTTP/2','Serwer sam kontroluje wydawane Set-Cookie.'],
 ['Czym różni się usunięcie cookie od odwołania sesji?', 'Pierwsze zmienia klienta, drugie ważność stanu po stronie serwera','To zawsze ta sama operacja','Pierwsze unieważnia wszystkie kopie','Drugie usuwa DNS','W modelu trzeba wykonać i sprawdzić oba skutki.'],
 ['Co sprawdzić przy podejrzeniu session fixation?', 'Czy nowa sesja przyjmuje wcześniej podany ID','Kolor dokumentacji','Wyłącznie TTL','Tylko porty DNS','Laboratorium ignoruje ID jako kandydat na nową sesję.'],
 ['Czy SameSite gwarantuje pełną ochronę przed CSRF?', 'Nie','Tak, zawsze','Tylko przy None','Tylko na telefonie','Ocena obejmuje przepływy i dodatkowe mechanizmy.'],
 ['Dlaczego Path nie jest wystarczającą izolacją bezpieczeństwa?', 'Nie zastępuje rozdzielenia uprawnień i kontekstu aplikacji','Bo nigdy nie wpływa na wysyłkę','Bo jest obowiązkowo pusty','Bo szyfruje jedynie query','Ograniczenie dopasowania URL ma określony zakres.'],
 ['Co jest jawnie uproszczone w lokalnym labie?', 'Zatwierdzenie logowania bez sprawdzania hasła','Sprawdzenie długości UTF-8','Szyfrowanie wszystkich danych','Wdrożenie pełnego SSO','To demonstracja sesji jednego syntetycznego konta.'],
 ['Dlaczego lab nie stosuje Secure?', 'Działa jako kontrolowany HTTP localhost','Bo Secure jest zawsze zbędne','Bo HttpOnly szyfruje ruch','Bo Node nie potrafi TLS','Opis wdrożenia HTTPS ma odrębną konfigurację.'],
 ['Jak testować logout bez danych pracownika?', 'Kontrolowane konto i zachowana testowa wartość starego ID','Publiczne hasła w arkuszu','Kopiowanie cudzej sesji','Wyłączenie audytu','Próba dotyczy wyłącznie własnego środowiska.'],
 ['Jak wygląda dobry odbiór poprawki sesji?', 'Dozwolony dostęp działa, a stare lub nieuprawnione sesje odpadają','Widać tylko przycisk Wyloguj','Zmienił się kod CSS','Samo przeglądanie strony głównej','Zapisz konkretne pozytywne i negatywne wyniki.']
].forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
[
 ['Uruchom lokalny serwer sesji i zbierz sekwencję statusów.','Przed login, po login i po logout.','/me: 401, następnie 200 i po logout 401. Stan jest syntetyczny i w pamięci.'],
 ['Porównaj document.cookie z widokiem żądań.','Cookie jest HttpOnly.','Brak sid w odczycie JS nie oznacza, że przeglądarka nie wysyła cookie do odpowiedniego endpointu.'],
 ['Sprawdź rotację w labie.','Zachowaj testowe stare ID tylko w kontrolowanym teście.','Nowa sesja ma nowy ID. Dawna wartość nie daje dostępu.'],
 ['Zaplanuj test Logout.','Usunięcie klienta i odwołanie serwera.','Cookie jest wygaszone, a próba zachowanym sid daje odmowę.'],
 ['Zaprojektuj produkcyjne Set-Cookie.','Wymagania HTTPS, zakres i polityka.','Przykładowo __Host-sid z Secure, HttpOnly, Path=/ i właściwym SameSite, bez Domain.'],
 ['Zestaw same-site i same-origin dla dwóch subdomen HTTPS.','Uwzględnij host i domenę rejestrowalną.','Mogą być same-site, lecz cross-origin. CORS i SameSite rozwiązują różne problemy.'],
 ['Wyjaśnij dwa sid o różnych Path.','Nazwa nie identyfikuje pełnego zakresu.','Sprawdź przechowywane zakresy i kolejny request. Wygaszaj właściwe cookie.'],
 ['Przygotuj reakcję na ujawnione ID w logach.','Stan i źródło danych.','Ogranicz ekspozycję, oceń odwołanie sesji, popraw redakcję i zweryfikuj nowy audyt.'],
 ['Zaplanuj test czasu sesji.','Nie utożsamiaj Max-Age z decyzją serwera.','Zmierz serwerowy timeout, zachowanie cookie i wynik kolejnego żądania; w labie limit wynosi 60 s.'],
 ['Przygotuj notatkę odbioru zmiany.','Zapisz przeglądarkę i rzeczywiste dowody.','Wersja klienta, Set-Cookie bez sekretu, zakres, widok JS, rezultat /me, rotacja i odmowa po logout.']
].forEach(row=>ex(...row));
const output=process.argv[2]||'src/main/resources/content/_ns_06_http/05_CookiesAndSessions.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(a=>a.length)&&JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz}))throw new Error('Inna treść');
writeLesson(output,theory,exercises,quiz);
writeSvgs('frontend/public/lesson-assets/netsec',images);
