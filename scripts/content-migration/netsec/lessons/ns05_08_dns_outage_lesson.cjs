const fs=require('node:fs');
const {quizBuilder,exerciseBuilder,writeLesson,C,svg,text,box,line,writeSvgs}=require('./lib.cjs');
const img=(file,imageAlt)=>({image:'netsec/'+file,imageAlt});
const b=(type,heading,body,extra={})=>({type,heading,body,code:null,...extra});
const theory=[
 b('INTRO','API działa z domu, a biuro zgłasza awarię','O 10:00 fikcyjny zespół przeniósł api.example.test na nowy adres. Jeden resolver ma stary wpis, osobny klient JVM używa dawnego połączenia, a nowy Pod pyta o usługę w niewłaściwej przestrzeni. Zbadasz te przypadki jako oddzielne zgłoszenia, zanim przypiszesz im wspólną przyczynę.\n\nTabele są syntetyczne. Nie wymagają odpytywania publicznych usług ani instalowania infrastruktury klastra. Na koniec przygotujesz oś zdarzeń, plan weryfikacji i dowód zakończenia awarii.'),
 b('DEFINITION','Pięć punktów widzenia','1. Nazwa i typ podane przez aplikację.\n2. Mechanizm rozwiązywania nazw procesu.\n3. Skonfigurowany resolver rekurencyjny.\n4. Serwer właściwej strefy i jej widok.\n5. Adres rzeczywiście użytej sesji.\n\nDwa wyniki z różnych punktów mogą być jednocześnie zgodne z konfiguracją. Zapisuj źródło, czas i typ przy każdym odczycie.'),
 b('ANALOGY','Telefoniczny spis i rozpoczęta rozmowa','Aktualizacja wpisu w spisie nie przenosi rozmowy już zestawionej na dawny numer. Podobnie zmiana rekordu nie zmienia adresu peer istniejącego TCP. Najpierw określ, czy aplikacja pyta o nazwę, czy ponownie używa połączenia.'),
 b('VISUAL_EXAMPLE','Mapa incydentu Atlas','Na diagramie porównaj odpowiedź autorytatywną, wynik resolvera i stan procesu. Adresy 192.0.2.10 i 192.0.2.20 są dokumentacyjne.',
  img('ns05-08-perspectives.svg','Serwer strefy publikuje nowy adres .20, resolver może przechowywać .10, a klient ma osobno pamięć i istniejącą sesję do .10.')),
 b('CODE_BASIC','Pakiet początkowych dowodów','Poniższe wyniki są fikcyjnym materiałem ćwiczenia. W prostym modelu dodatniego cache resolver nadal może używać poprzedniego RRsetu, dopóki jego TTL nie wygaśnie. Uwzględnij też wdrożone mechanizmy serve-stale i lokalne limity.',
  {code:'10:00:00 strefa: api.example.test. A 192.0.2.20 TTL 60\n10:00:20 resolver A: api.example.test. A 192.0.2.10 TTL 40\n10:00:20 resolver B: api.example.test. A 192.0.2.20 TTL 55\n10:00:20 proces JVM: zapisany wynik 192.0.2.10\n10:00:20 pula klienta: peer istniejącego TCP 192.0.2.10:443\n\nObserwacje procesu i puli nie dowodzą, że resolver A był ponownie pytany.'}),
 b('CODE_PRACTICAL','Zbierz wynik z tego samego środowiska','Użyj dostępnego w laboratorium dig oraz mechanizmu aplikacji. Nazwa ze strefy prywatnej może wymagać odpowiedniego resolvera. Znaki <...> poniżej są miejscami do uzupełnienia, a nie dosłownym poleceniem powłoki.',
  {code:'# Własne środowisko laboratoryjne\n# Podstaw adres zatwierdzonego resolvera i serwera strefy.\ndig @<resolver> api.example.test. A\ndig @<resolver> api.example.test. AAAA\ndig @<serwer-strefy> api.example.test. A +norecurse\n\n# Jeśli to Linux, porównaj mechanizm systemowy:\ngetent ahosts api.example.test\n\n# W aplikacji odnotuj wynik rozwiązywania nazwy i peer nowej sesji.\n# Nie utożsamiaj adresu z cache JVM z docelowym adresem istniejącego TCP.'}),
 b('STEP_BY_STEP','Procedura pierwszych pięciu minut','1. Ustal zakres użytkowników i dokładną pełną nazwę.\n2. Rozdziel A i AAAA oraz środowiska z VPN i bez VPN.\n3. Sprawdź kod DNS albo brak odpowiedzi. Nie nazywaj timeoutu NXDOMAIN.\n4. Zapisz źródło, TTL i widok.\n5. Porównaj dane autorytatywne z resolverem i procesem.\n6. Jeśli DNS działa, przejdź do wybranego adresu, trasy i portu.\n7. Wybierz jedną hipotezę i pomiar, który może ją obalić.',
  img('ns05-08-triage.svg','Najpierw ustal kod albo timeout, potem porównaj warstwy DNS, a po uzyskaniu adresu sprawdź transport.')),
 b('DEFINITION','Nieistnienie danych i błąd rozwiązywania','NXDOMAIN dotyczy nieistnienia nazwy. NODATA to wynik bez żądanego typu dla istniejącej nazwy, zwykle z NOERROR. SERVFAIL dotyczy błędu podczas obsługi.\n\nPamięć negatywnych danych i cache błędów rozwiązywania mają inne reguły. RFC 9520 wymaga odpowiedniej pamięci błędów rozwiązywania. Powtarzający się SERVFAIL nie gwarantuje, że przy każdym pytaniu resolver ponownie odpytuje serwery.'),
 b('NOTE','Oś czasu i TTL','W zadaniach liczysz wygaśnięcie od chwili pobrania. O 09:59:00 pobrano TTL 180 s. O 10:00:00 strefa zmienia adres. Kopia resolvera może być ważna do 10:02:00. O 10:00:30 pozostaje 90 s. Obniżenie TTL u źródła w trakcie nie zmienia kopii już pobranej.',
  img('ns05-08-ttl.svg','Pobranie wpisu o 09:59 z TTL 180 sekund wyznacza koniec 10:02. Zmiana strefy o 10:00 nie skraca już pobranego TTL.')),
 b('USAGE','Delegacja, walidacja i transport','Przy błędzie walidacji porównaj DS u rodzica z DNSKEY i RRSIG u dziecka oraz zegar resolvera. Przy TC sprawdź ponowienie po TCP. W widoku wewnętrznym porównaj właściwą strefę. W Kubernetes ustal przestrzeń, FQDN i konfigurację DNS Poda.'),
 b('PITFALL','Przyspieszanie bez hipotezy','Zmiana wszystkich resolverów, wyłączenie walidacji albo restart każdej aplikacji mogą usunąć ważne dowody i wywołać dodatkowy wpływ. Najpierw zachowaj minimum danych, określ zakres i wybierz odwracalną zmianę odpowiadającą potwierdzonemu etapowi.'),
 b('CODE_WRONG','Błędny wniosek ze skróconego pomiaru','Ten raport łączy różne kody i warstwy, więc nie pozwala ustalić przyczyny ani odebrać poprawki.',
  {code:'Wszystkim nie działa DNS.\nLokalnie sprawdziłem skróconą nazwę, dostałem inny adres.\nZrestartujmy wszystkie aplikacje i wyłączmy DNSSEC.'}),
 b('CODE_RIGHT','Karta zdarzenia nadająca się do przekazania','Każda obserwacja ma punkt pomiaru. Oddziel hipotezę od wpływu i kryterium zakończenia.',
  {code:'Zakres: Pod api w namespace app, klaster laboratoryjny\nNazwa wejściowa: cache; oczekiwana usługa: cache w namespace data\nObserwacja: krótka nazwa daje NXDOMAIN\nPorównanie: cache.data.svc.cluster.local. rozwiązuje się poprawnie\nHipoteza: krótka nazwa korzysta z namespace app\nZmiana: właściwa nazwa celu w konfiguracji klienta\nOdbiór: poprawne DNS, połączenie i test operacji z tego samego Poda',
   ...img('ns05-08-closeout.svg','Zmiana ma potwierdzoną hipotezę, określony zakres oraz trzy wyniki odbioru: DNS, połączenie i operację aplikacji.')} ),
 b('SUMMARY','Warunek zakończenia warsztatu','Oddaj mapę perspektyw, oś czasu, jedną potwierdzoną przyczynę dla każdego zgłoszenia i dowód powrotu funkcji. Przy migracji adresu osobno oceń ruch do starego serwera i życie istniejących połączeń.\n\nŹródła\n- RFC 1034 — https://www.rfc-editor.org/rfc/rfc1034.html\n- RFC 2308 — https://www.rfc-editor.org/rfc/rfc2308.html\n- RFC 9520 — https://www.rfc-editor.org/rfc/rfc9520.html\n\nŚlady i czasy z tej lekcji są syntetycznymi danymi do analizy.')
];
const {quiz,add}=quizBuilder(60508);
const {exercises,ex}=exerciseBuilder();

const incidents=[
 ['Stary RRset','Strefa ma .20. Resolver ma .10 z TTL 40 s, a inne nazwy działają.',
  'Kopia dodatniego cache może nadal być ważna','Porównać ponowny odczyt po wygaśnięciu i odpowiedź strefy','Resolver po odświeżeniu daje .20','Wyłączenie całego DNSSEC jest już uzasadnione'],
 ['JVM po migracji','Resolver ma .20. Ten sam proces JVM zwraca .10, świeży proces .20.',
  'Pamięć wyniku w procesie lub bibliotece wymaga sprawdzenia','Zestawić politykę cache i wyniki obu procesów','Nowe rozwiązanie nazwy w docelowym procesie daje .20','Resolver musi nadal zwracać .10'],
 ['Sesja z puli','Nowe rozwiązanie nazwy daje .20, ale żądanie używa istniejącego TCP do .10.',
  'Połączenie z puli zachowało dawnego peera','Porównać starą sesję z nowo otwartą sesją','Nowa sesja używa właściwego adresu i operacja działa','Zmiana DNS powinna automatycznie przenieść istniejące TCP'],
 ['Nowa nazwa','Strefa publikuje rekord. Resolver ma jeszcze wcześniejsze NXDOMAIN.',
  'Negatywna odpowiedź może pozostawać w pamięci','Zebrać czas wcześniejszego wyniku oraz parametry negatywnego cache','Po poprawnym odświeżeniu nazwa daje rekord','NXDOMAIN zawsze dowodzi, że nie istnieje żadna strefa'],
 ['Brak AAAA','A istnieje. AAAA daje NOERROR, pustą odpowiedź i SOA właściwej strefy.',
  'Brak żądanego typu to odrębny wynik od NXDOMAIN','Porównać oba typy u tego samego resolvera i w strefie','Wymagana rodzina daje poprawny adres albo udokumentowany brak','Każde ANSWER 0 to NXDOMAIN'],
 ['Błąd po rotacji','Walidator raportuje błąd DS/DNSKEY po zmianie klucza.',
  'Powiązanie rodzica i dziecka wymaga weryfikacji','Porównać DS, DNSKEY, podpis i czasy z planem zmiany','Zaufany walidator akceptuje poprawny łańcuch po zmianie','Każdy SERVFAIL oznacza utratę pakietu UDP'],
 ['Dwa widoki','Biuro dostaje prywatny adres. Resolver publiczny daje inny adres zgodny z planem.',
  'Odpowiedzi mogą wynikać ze split-horizon','Porównać wynik z mapą oczekiwanych widoków','Każdy widok daje właściwą odpowiedź i dostęp','Jedna z dwóch różnych odpowiedzi zawsze jest fałszywa'],
 ['Pod z innej przestrzeni','Krótka cache nie działa w app. cache.data.svc.cluster.local. działa.',
  'Sufiks krótkiej nazwy może prowadzić do niewłaściwej przestrzeni','Sprawdzić namespace i rzeczywiste pytania Poda','Klient korzysta z właściwej nazwy i operacja się udaje','Cały CoreDNS jest na pewno wyłączony'],
 ['TC i TCP','Resolver dostał obciętą odpowiedź UDP. Próby po TCP do właściwego serwera nie dochodzą.',
  'Droga TCP potrzebna dla pełnej odpowiedzi wymaga naprawy','Porównać ruch i reguły dla UDP oraz TCP na tym odcinku','Pełna odpowiedź DNS przechodzi właściwym transportem','Wystarczy zawsze zwiększyć liczbę prób UDP'],
 ['Adres poprawny','DNS zwraca oczekiwany adres, próba TCP do portu usługi dostaje RST.',
  'Należy przejść do diagnostyki transportu i nasłuchu','Sprawdzić nasłuch i źródło resetu po rozwiązaniu nazwy','Poprawne DNS oraz udana operacja po naprawie portu','Sam RST dowodzi błędnego rekordu DNS']
];
incidents.forEach(([name,obs,diagnosis,next,acceptance,falseClaim],i)=>{
 const tag='Zgłoszenie '+(i+1)+' — '+name;
 const other=column=>incidents.filter(row=>row[0]!==name).map(row=>row[column]);
 add(tag+': jaka hipoteza pasuje do dowodów?',diagnosis,other(2),'Hipoteza odpowiada warstwie, która różni się w pokazanych pomiarach.',obs);
 add(tag+': który kolejny krok rozstrzyga hipotezę?',next,other(3),'Porównanie powinno dotyczyć punktu wskazanego w hipotezie.',obs);
 add(tag+': jakie kryterium zamknięcia pasuje?',acceptance,other(4),'Odbiór obejmuje warstwę awarii i potrzebną funkcję.',obs);
 add(tag+': który wniosek wykracza poza zebrany materiał?',falseClaim,[diagnosis,next,acceptance],'Ten kategoryczny wniosek nie wynika z opisanych obserwacji.',obs);
 ex(tag+' — napisz kartę incydentu: obserwacja, hipoteza, pomiar i odbiór.\n'+obs,'Nie zamieniaj podejrzenia w ustaloną przyczynę.',diagnosis+'. '+next+'. Odbiór: '+acceptance+'. Unikaj wniosku: '+falseClaim+'.');
});
const timings=[
 [0,300,60,90],[10,180,80,100],[20,600,200,240],[45,120,70,90],
 [100,3600,600,700],[180,600,300,450],[200,90,220,250],[240,240,300,420],
 [300,180,350,400],[360,720,500,620]
];
timings.forEach(([fetched,ttl,changed,checked],i)=>{
 const expiry=fetched+ttl;
 const remaining=Math.max(0,expiry-checked);
 const waitAfterChange=Math.max(0,expiry-changed);
 const code='Model prostego dodatniego cache, bez serve-stale ani lokalnej zmiany TTL.\nCzasy w sekundach od początku incydentu.\nPobranie: '+fetched+', TTL: '+ttl+'\nZmiana strefy: '+changed+', sprawdzenie: '+checked;
 const numeric=(q,value,explanation)=>add('Oś '+(i+1)+' — '+q,value,[value+1,value+30,value+60],explanation,code);
 numeric('w której sekundzie wygasa pobrana kopia?',expiry,'Dodaj czas pobrania i TTL: '+fetched+' + '+ttl+' = '+expiry+'.');
 numeric('ile sekund ważności pozostało w chwili sprawdzenia?',remaining,'Pozostało max(0, '+expiry+' − '+checked+') = '+remaining+'.');
 numeric('ile sekund od zmiany strefy może jeszcze być ważna ta kopia?',waitAfterChange,'Koniec ważności nie przesuwa się po zmianie źródła.');
 const newTtl=30;
 numeric('kiedy wygaśnie nowa kopia pobrana dokładnie w sekundzie '+expiry+' z TTL '+newTtl+'?',expiry+newTtl,'Nowe pobranie dostaje własny czas i TTL.');
 ex('Oś '+(i+1)+' — policz koniec ważności, pozostały TTL i czas od zmiany.\n'+code,'Nie licz TTL ponownie od chwili publikacji.', 'Wygaśnięcie '+expiry+' s. W chwili pomiaru pozostaje '+remaining+' s. Od zmiany do wygaśnięcia: '+waitAfterChange+' s.');
});
const conceptual=[
 ['Dlaczego nazwa krótka i FQDN mogą dawać różne wyniki?', 'Mechanizm search może dopisać domenę do nazwy krótkiej', 'FQDN zawsze omija DNS', 'Krótka nazwa zawsze używa TCP', 'FQDN wyłącza TTL', 'Zapisz faktyczne pytania wysyłane przez klienta.'],
 ['Co odróżnia timeout od NXDOMAIN?', 'Timeout nie dostarcza kodu odpowiedzi o nieistnieniu', 'Oba zawsze mają identyczny kod', 'NXDOMAIN oznacza brak kabla', 'Timeout zawsze dowodzi błędnej strefy', 'Obserwacje trzeba rozdzielić przed diagnozą.'],
 ['Czy poprawny odczyt na laptopie dowodzi tego samego wyniku w Podzie?', 'Nie', 'Tak, nazwy nigdy nie mają widoków', 'Tak, jeśli użytkownik jest ten sam', 'Tylko dla A', 'Środowisko, resolver i sufiksy mogą być inne.'],
 ['Gdzie sprawdzisz DS przy incydencie walidacji?', 'U rodzica delegacji', 'Wyłącznie w pliku hosts', 'W nagłówku HTTP', 'W porcie aplikacji', 'DS wiąże delegację z kluczem dziecka.'],
 ['Co sprawdzić obok RRSIG przy podejrzeniu wygaśnięcia?', 'Zegar walidatora i okna ważności', 'Kolor terminala', 'Liczbę wątków UI', 'Tylko User-Agent', 'Weryfikacja zależy od czasu.'],
 ['Czy powtarzający się SERVFAIL oznacza nowe pełne rozwiązywanie przy każdej próbie?', 'Nie, błędy rozwiązywania mogą być cachowane', 'Tak, każde pytanie musi startować od korzenia', 'Tak, gdy jest DNSSEC', 'SERVFAIL nigdy nie pochodzi od resolvera', 'RFC 9520 określa pamięć błędów rozwiązywania.'],
 ['Jaki czas wyznacza ważność dodatniego wpisu w modelu zadania?', 'Pobranie + TTL', 'Zmiana strefy + dowolna wartość', 'Start JVM + czas pracy aplikacji', 'Ostatnie żądanie HTTP', 'Każda warstwa cache może mieć własne reguły.'],
 ['Dlaczego obniżenie TTL dopiero w czasie migracji może być za późne?', 'Wcześniej pobrane kopie mają starszą ważność', 'TTL nigdy nie można zmienić', 'To zmienia adres IPv4 w IPv6', 'DNS usuwa wtedy NS', 'Plan powinien uwzględnić wygaśnięcie poprzednich kopii.'],
 ['Kiedy można wyłączyć stary endpoint po migracji?', 'Po ocenie TTL, ruchu i życia istniejących sesji zgodnie z planem', 'Zawsze sekundę po edycji A', 'Zawsze dopiero po roku', 'Gdy działa DNS na jednym laptopie', 'DNS i istniejące połączenia mają odrębne granice.'],
 ['Co dowodzi poprawnego zakończenia naprawy dla użytkownika?', 'Właściwy wynik DNS, połączenie i operacja z dotkniętej perspektywy', 'Sam status serwera DNS', 'Samo wyjście z dig +short w domu', 'Wyłącznie restart procesu', 'Odbiór ma odpowiadać rzeczywistemu zgłoszeniu.'],
 ['Jaki parametr trzeba zachować przy porównaniu A i AAAA?', 'Pełną nazwę, źródło i czas odczytu', 'Zawsze to samo hasło', 'Identyczny numer pakietu', 'Wyłącznie ten sam ekran', 'Porównanie powinno rozdzielać typy i perspektywy.'],
 ['Czy wewnętrzny NXDOMAIN może współistnieć z publicznym rekordem?', 'Tak, zależnie od widoków i konfiguracji stref', 'Nie, na całym świecie jest jeden cache', 'Tylko gdy wyłączono IPv6', 'Wyłącznie przy statusie HTTP 404', 'Sprawdź zakres odpowiedzialności wewnętrznego serwera.'],
 ['Co dokumentować przy zastosowaniu mitigacji?', 'Zakres, uzasadnienie, właściciela, czas i wynik', 'Wyłącznie nazwę skryptu', 'Wyłącznie liczbę restartów', 'Same sekrety resolvera', 'Zmiana musi dać się odebrać i rozliczyć.'],
 ['Co jest ryzykiem porównywania śladów z różnymi zegarami?', 'Błędna kolejność zdarzeń i czasy', 'Automatyczna zmiana DNSKEY', 'Zawsze wzrost TTL', 'Zamiana A i MX', 'Uzgodnij punkt odniesienia i niepewność czasu.'],
 ['Która komenda jest próbą wybranej perspektywy DNS?', 'dig @własny-resolver pełna-nazwa. A', 'ping bez nazwy serwera', 'curl bez adresu', 'date bez logu', 'Adres resolvera i typ powinny być jawne. Wstaw rzeczywiste dane własnego laboratorium.'],
 ['Dlaczego dig +trace nie zastępuje pytania do firmowego resolvera?', 'Wykonuje własną iterację, która może omijać firmową ścieżkę', 'Nie korzysta z nazw domenowych', 'Zawsze używa wpisu hosts', 'Nie ma związku z DNS', 'Widok wewnętrzny i forwarding mogą wymagać konkretnego resolvera.'],
 ['Co oznacza AA w poprawnie odebranej odpowiedzi?', 'Serwer oznacza odpowiedź jako autorytatywną dla rozpatrywanych danych', 'Klient wykonał MFA', 'Certyfikat TLS jest ważny', 'Każdy cache został wyczyszczony', 'Flaga opisuje rolę odpowiedzi, nie poprawność całej aplikacji.'],
 ['Czy SERVFAIL samo wskazuje, że DNSSEC jest przyczyną?', 'Nie, potrzebne są logi lub inne dowody', 'Tak, zawsze', 'Tak, jeżeli pyta JVM', 'Nigdy nie może dotyczyć DNSSEC', 'Błąd obsługi ma wiele możliwych przyczyn.'],
 ['Co odróżnia dane syntetyczne warsztatu od wyniku pomiaru?', 'Są zaprojektowanym materiałem, a nie obserwacją żywej infrastruktury', 'Nie można na nich liczyć czasu', 'Zawsze zawierają prawdziwe sekrety', 'Muszą być publicznie odpytywane', 'Wniosek z tabeli jest ograniczony do założeń zadania.'],
 ['Jaki zapis ułatwia kolejnemu dyżurnemu powtórzenie diagnozy?', 'Nazwa, typ, resolver, czas, wynik i następny sprawdzalny krok', 'Samo „DNS nie działa”', 'Wyłącznie screenshot bez kontekstu', 'Samo nazwisko autora', 'Dobry raport utrzymuje kontekst i granice wniosku.']
];
conceptual.forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
if(conceptual.length!==20)throw new Error('DNS pojęcia: '+conceptual.length);
[
 ['Zbuduj macierz domu, biura i VPN dla api.example.test.','Użyj tej samej nazwy, typu i czasu.','Dla każdej perspektywy podaj resolver, odpowiedź A/AAAA, TTL i wynik usługi.'],
 ['Zaprojektuj odbiór migracji .10 → .20.','Sprawdź więcej niż nowy rekord.','Potwierdź źródło, cache, nowe sesje i wygaszanie starego ruchu. Zachowaj ustalone okno wycofania.'],
 ['Ułóż raport dla NXDOMAIN po dodaniu nowej nazwy.','Porównaj aktualną strefę i dawny wynik.','Zapisz publikację, poprzednie pytanie, SOA i czas negatywnego cache oraz wynik po odświeżeniu.'],
 ['Porównaj incydent AAAA z awarią całej nazwy.','Oddziel wyniki typów.','Udane A i brak AAAA mogą być zgodne z projektem. Sprawdź wymagania klienta i plan adresacji.'],
 ['Ustal dane potrzebne do rotacji klucza DNSSEC.','Rodzic, dziecko i czas.','DS, DNSKEY, RRSIG, okna podpisów, zegar oraz historia publikacji.'],
 ['Rozpisz minimalny test forwarding domeny wewnętrznej.','Wybierz właściwy resolver.','Z jego punktu sprawdź trasę do partnera, pytanie, odpowiedź i działanie funkcji.'],
 ['Opracuj notatkę dla krótkiej nazwy cache w Podzie app.','Cel znajduje się w data.','Porównaj search z pełną nazwą cache.data.svc.cluster.local. w przykładowym klastrze i popraw konfigurację klienta.'],
 ['Zaprojektuj reakcję na obcięte UDP i brak TCP.','Sprawdź potrzebny transport na tym odcinku.','Zachowaj flagę TC i wynik ponowienia. Przywróć zatwierdzoną ścieżkę TCP i potwierdź pełną odpowiedź.'],
 ['Sporządź kartę SERVFAIL bez ustalonej przyczyny.','Nie wyłączaj zabezpieczeń na podstawie jednego kodu.','Nazwa, typ, resolver, czas, zakres i log etapu. Hipotezy obejmują delegację, osiągalność i walidację.'],
 ['Zamknij warsztat dowodami.','Połącz każde zgłoszenie z odbiorem.','Dla zgłoszenia podaj potwierdzoną przyczynę, zmianę, wynik DNS, wynik połączenia, wynik operacji i znane ograniczenia.']
].forEach(row=>ex(...row));
const output=process.argv[2]||'src/main/resources/content/_ns_05_dns/08_BossDnsOutage.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(items=>items.length)
    && JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz})){
  throw new Error('Lekcja ma inną treść: '+output);
}
writeLesson(output,theory,exercises,quiz);

const files={};
{
 let body=text(28,34,'Jedna nazwa, trzy obserwacje',{bold:true,size:22});
 const columns=[
 ['Strefa', '.20 opublikowane','TTL nowego wpisu 60 s',C.okFill,C.ok],
 ['Resolver', '.10 w pamięci','Pozostały TTL 40 s',C.netFill,C.net],
 ['Proces i pula', 'Cache procesu: .10','Peer starej sesji: .10',C.hostFill,C.host]
 ];
 columns.forEach(([h,a,b,fill,stroke],i)=>{
  const x=24+i*292;
  body+=box(x,72,268,151,fill,stroke)+text(x+16,106,h,{bold:true,size:20})
   +text(x+16,150,a,{size:16})+text(x+16,182,b,{size:15});
 });
 body+=text(28,262,'Porównaj tę samą pełną nazwę i typ. Każdy odczyt ma własny czas i źródło.',{size:15});
 files['ns05-08-perspectives.svg']=svg(900,292,'Strefa, resolver oraz proces i pula mogą mieć różne wyniki po migracji',body);
}
{
 let body=text(28,34,'Najpierw zidentyfikuj etap niepowodzenia',{bold:true,size:21});
 const rows=[
 ['Brak odpowiedzi','Zapisz timeout i drogę do resolvera'],
 ['Kod DNS','Rozróżnij NXDOMAIN, NODATA, SERVFAIL i inne'],
 ['Adres uzyskany','Sprawdź, jaki adres naprawdę wybrała aplikacja'],
 ['Dalsza funkcja','Zweryfikuj transport, TLS i operację aplikacji']
 ];
 rows.forEach(([h,t],i)=>{
  const y=64+i*73;
  body+=box(24,y,852,63,i===3?C.okFill:C.card,i===3?C.ok:C.line)
   +text(42,y+27,h,{bold:true,size:17})+text(42,y+51,t,{size:15});
 });
 files['ns05-08-triage.svg']=svg(900,380,'Diagnostyka rozdziela brak odpowiedzi, kod DNS, uzyskany adres i wynik usługi',body);
}
{
 let body=text(28,34,'Pobrana kopia ma własny zegar ważności',{bold:true,size:21});
 body+=line(60,158,840,158,{w:3,arrow:true});
 const points=[[80,'09:59','Pobranie','TTL 180 s'],[420,'10:00','Zmiana strefy','Kopia nadal ważna'],[800,'10:02','Wygaśnięcie','Dalszy odczyt odświeża']];
 points.forEach(([x,time,a,b])=>{
  body+=line(x,145,x,170,{w:3,color:C.net})+text(x,127,time,{bold:true,anchor:'middle',size:20})
   +text(x,205,a,{anchor:'middle',size:16,bold:true})+text(x,232,b,{anchor:'middle',size:13});
 });
 body+=box(24,266,852,61,C.netFill,C.net)
  +text(44,294,'O 10:00:30 pozostaje 90 sekund ważności kopii.',{bold:true,size:18})
  +text(44,316,'Model bez serve-stale i lokalnego nadpisania TTL.',{size:14});
 files['ns05-08-ttl.svg']=svg(900,350,'Kopia pobrana o 09:59 z TTL 180 sekund wygasa o 10:02',body);
}
{
 let body=text(28,34,'Odbiór zmiany z właściwej perspektywy',{bold:true,size:21});
 const columns=[
 ['DNS','Pełna nazwa i typ','Oczekiwany resolver'],
 ['Połączenie','Właściwy peer','Port i TLS'],
 ['Operacja','Poprawny wynik','ID i czas próby']
 ];
 columns.forEach(([h,a,b],i)=>{
  const x=24+i*292;
  body+=box(x,72,268,150,i===2?C.okFill:C.card,i===2?C.ok:C.line)
   +text(x+16,109,h,{bold:true,size:20})
   +text(x+16,153,a,{size:16})+text(x+16,183,b,{size:16});
  if(i<2)body+=line(x+270,147,x+290,147,{arrow:true});
 });
 body+=text(28,264,'Źródło i dowód są wymagane dla każdej hipotezy i każdego zgłoszenia.',{size:15});
 files['ns05-08-closeout.svg']=svg(900,294,'Powrót DNS jest jednym z trzech sprawdzeń obok połączenia i operacji aplikacji',body);
}
writeSvgs('frontend/public/lesson-assets/netsec',files);
