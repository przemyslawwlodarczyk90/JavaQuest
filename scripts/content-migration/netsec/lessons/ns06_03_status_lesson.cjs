const fs=require('node:fs');
const {quizBuilder,exerciseBuilder,writeLesson,C,svg,text,box,line,writeSvgs}=require('./lib.cjs');
const img=(file,imageAlt)=>({image:'netsec/'+file,imageAlt});
const b=(type,heading,body,extra={})=>({type,heading,body,code:null,...extra});
const theory=[
 b('INTRO','Ten sam ekran błędu, różne decyzje klienta','Atlas pokazuje użytkownikowi komunikat o niedostępnym eksporcie. Z logu trzeba ustalić, czy serwer przyjął zadanie, odmówił dostępu, ograniczył tempo czy czekał na upstream. Odczytasz kod razem z polami i kontekstem operacji.'),
 b('DEFINITION','Pięć klas odpowiedzi','1xx to informacje o przebiegu, 2xx sukces, 3xx dalsze działania i przekierowania w szerokim znaczeniu, 4xx problemy związane z żądaniem, 5xx niepowodzenie po stronie serwera. Kod klasyfikuje wynik HTTP. Nie zastępuje treści kontraktu ani dowodu kompletnego pobrania.'),
 b('ANALOGY','Potwierdzenie przyjęcia i potwierdzenie ukończenia','Przyjęcie zlecenia do kolejki nie oznacza gotowego raportu. Odpowiedź 202 może wskazać, gdzie obserwować postęp. Zamknięcie zadania ustalasz dopiero z wyniku przewidzianego kontraktem.'),
 b('VISUAL_EXAMPLE','Od kodu do następnej czynności','Zacznij od klasy, potem odczytaj dokładny kod, pola i wynik kontraktu. Nie sprowadzaj każdego 4xx do złego hasła ani każdego 5xx do retry.',
  img('ns06-03-classes.svg','Klasy 1xx, 2xx, 3xx, 4xx i 5xx opisują różne wyniki HTTP. Następna czynność zależy też od metody i kontraktu.')),
 b('CODE_BASIC','Przyjęcie zadania w tle','Przykład jest kontraktem fikcyjnego API. Location wskazuje zasób do sprawdzenia w tym API; samo 202 nie gwarantuje ukończenia ani późniejszego sukcesu.',
  {code:'HTTP/1.1 202 Accepted\nLocation: /jobs/42\nContent-Type: application/json\n\n{"state":"pending","jobId":42}\n\n# Następny krok wynika z kontraktu API:\nGET /jobs/42 HTTP/1.1\nHost: api.example.test'}),
 b('CODE_PRACTICAL','Laboratorium sześciu odpowiedzi','Lokalny serwer wiąże 127.0.0.1 i wolny port. Python urllib zwraca HTTPError dla części kodów 4xx i 5xx, ale obiekt nadal zawiera status, pola i body odpowiedzi. Odczytasz je bez wykonywania retry.',
  {code:'python scripts/content-migration/netsec/lessons/ns06_03_status_lab.py\n\n/ok: 200, bytes=2\n/queued: 202, bytes=7\n/empty: 204, bytes=0\n/missing: 404, bytes=7\n/limited: 429, bytes=7\n/unavailable: 503, bytes=11\nRESULT: 6 odpowiedzi OK'}),
 b('STEP_BY_STEP','Przeczytaj odpowiedź w kontekście','1. Czy uzyskano odpowiedź HTTP? Błąd DNS lub brak połączenia może jej nie dawać.\n2. Kto wygenerował odpowiedź: usługa, brama czy pośrednik?\n3. Jaki jest dokładny status i metoda?\n4. Czy odpowiedź ma wymagane pola, np. WWW-Authenticate lub Allow?\n5. Czy treść i ramkowanie są kompletne?\n6. Czy kontrakt pozwala poprawić żądanie, sprawdzić stan albo ponowić?\n7. Jakie limity czasu pozostają?',
  img('ns06-03-read.svg','Diagnoza łączy źródło odpowiedzi, dokładny kod i pola z kontraktem, kompletnością oraz dozwolonym następnym krokiem.')),
 b('DEFINITION','401, 403 i 404','401 wskazuje brak właściwego uwierzytelnienia i wymaga odpowiedniego WWW-Authenticate. 403 oznacza odmowę spełnienia żądania. Serwer może użyć 404, by nie ujawnić istnienia zasobu. Sam status nie pozwala ustalić, czy dany użytkownik rzeczywiście ma rolę.'),
 b('DEFINITION','400, 409, 412, 415 i 422','400 jest szerokim sygnałem problemu żądania. 409 odnosi się do konfliktu z bieżącym stanem. 412 dotyczy niespełnionego warunku. 415 odrzuca nieobsługiwany format treści. 422 może oznaczać poprawną składnię i obsługiwany typ, ale nieakceptowalne instrukcje. API powinno precyzyjnie definiować błędy walidacji.'),
 b('USAGE','502, 503 i 504 na dyżurze','502 opisuje niewłaściwą odpowiedź upstreamu otrzymaną przez bramę. 504 dotyczy braku terminowej odpowiedzi upstreamu potrzebnej bramie. 503 może dotyczyć chwilowej niedostępności albo prac. Odczytaj log podmiotu, który zwrócił kod, i porównaj czas operacji upstream.',
  img('ns06-03-gateway.svg','Przeglądarka kontaktuje się z bramą, a brama z upstreamem. Kody 502 i 504 opisują problemy na odcinku brama–upstream z jej perspektywy.')),
 b('PITFALL','Samo 5xx nie rozstrzyga o ponowieniu zapisu','Upstream mógł wykonać operację przed utratą odpowiedzi. Przy 429 lub 503 Retry-After może wskazać opóźnienie albo datę; nie zastępuje kontraktu idempotencji i budżetu operacji. Brak tego pola nie uzasadnia nieograniczonych prób.'),
 b('CODE_WRONG','Błąd wspólnego retry','Ten schemat bez końca ponawia każdą odmowę, w tym błędny format, brak uprawnień i nieznany wynik zapisu.',
  {code:'while response.status >= 400:\n    response = send_again()  # BŁĄD: brak klasyfikacji i limitu'}),
 b('CODE_RIGHT','Przypisz odpowiedź do właściwej decyzji','Pseudokod wymaga jawnych zasad API. Oddziel wynik końcowy od oczekiwania na zadanie i od możliwości ponowienia.',
  {code:'if response.status == 202:\n    return observe_job_according_to_contract(response)\nif response.status == 412:\n    return resolve_stale_precondition()\nif retry_policy.allows(method, operation_state, response):\n    return bounded_retry_with_deadline()\nreturn final_result_or_error(response)',
   ...img('ns06-03-action.svg','Status 202 prowadzi do obserwacji zadania, 412 do rozstrzygnięcia warunku, a możliwość retry wymaga metody, stanu i limitów.')} ),
 b('SUMMARY','Zgłoszenie użyteczne dla właściciela usługi','Podaj metodę, endpoint bez sekretów, status, ID próby i operacji, istotne pola, czas i znaną kompletność wyniku. Sprawdź rezultat funkcji użytkownika po naprawie.\n\nŹródła\n- RFC 9110, sekcja 15 — https://www.rfc-editor.org/rfc/rfc9110.html\n- RFC 6585, kody 428, 429 i 431 — https://www.rfc-editor.org/rfc/rfc6585.html\n\nLaboratorium zwraca kontrolowane odpowiedzi i nie modeluje prawdziwego procesu autoryzacji.')
];
const {quiz,add}=quizBuilder(60603);
const {exercises,ex}=exerciseBuilder();

const statuses=[
 [200,'Pomyślna obsługa żądania','GET zwraca wymaganą reprezentację, a transfer jest kompletny.','Sprawdzić reprezentację i wynik kontraktu'],
 [201,'Utworzenie nowego zasobu','Synchroniczne utworzenie zakończyło zapis nowego raportu.','Odczytać identyfikację utworzonego zasobu'],
 [202,'Przyjęcie do przetwarzania bez potwierdzenia ukończenia','Zadanie jest w kolejce i kontrakt udostępnia jego stan.','Obserwować zadanie według kontraktu API'],
 [204,'Sukces bez message body','Operacja kończy się pomyślnie bez treści odpowiedzi.','Nie oczekiwać body i ocenić wynik operacji'],
 [206,'Częściowa reprezentacja dla obsługi zakresu','Serwer spełnił poprawne żądanie Range.','Sprawdzić zakres i kompletność odebranej części'],
 [301,'Przeniesienie zasobu na stałe','Serwer wskazuje nowy trwały adres reprezentacji.','Ocenić Location i reguły klienta dla przekierowania stałego'],
 [303,'Wskazanie innego zasobu do uzyskania wyniku','Po POST serwer wskazuje stronę wyniku do pobrania GET.','Pobrać wskazany wynik zgodnie z semantyką 303'],
 [304,'Warunkowa odpowiedź bez nowej treści reprezentacji','Po warunkowym GET serwer pozwala użyć zapisanej reprezentacji.','Sprawdzić lokalny cache i metadane walidacji'],
 [307,'Przekierowanie tymczasowe zachowujące metodę','Cel jest czasowo inny, a automatyczny redirect nie ma zmieniać metody.','Uwzględnić zachowanie metody i treści przy czasowym celu'],
 [308,'Przekierowanie stałe zachowujące metodę','Nowy trwały cel ma otrzymać tę samą metodę przy automatycznym redirect.','Uwzględnić zachowanie metody przy trwałym celu'],
 [400,'Ogólny problem żądania rozpoznany przez serwer','Serwer odrzuca niepoprawną składnię wymaganego pola.','Poprawić żądanie na podstawie opisu błędu'],
 [401,'Brak właściwego uwierzytelnienia dla żądania','Serwer wymaga odpowiednich poświadczeń i wysyła WWW-Authenticate.','Sprawdzić challenge i prawidłowe uwierzytelnienie'],
 [403,'Odmowa spełnienia żądania','Rozpoznany użytkownik nie może wykonać wskazanej operacji według polityki.','Sprawdzić decyzję dostępu i wymagany zakres'],
 [404,'Brak odnalezionego zasobu albo nieujawnianie jego istnienia','Serwer nie zwraca zasobu pod żądanym URI.','Zweryfikować URI i kontrakt ujawniania zasobu'],
 [405,'Metoda znana, lecz niedozwolona dla zasobu','Klient wysłał POST do zasobu obsługującego tylko GET i HEAD.','Odczytać wymagane pole Allow i poprawić metodę'],
 [409,'Konflikt z bieżącym stanem zasobu','Żądane przejście stanu koliduje z bieżącą wersją procesu.','Rozstrzygnąć konflikt zgodnie z regułami domeny'],
 [412,'Niespełniony warunek żądania','If-Match nie odpowiada bieżącemu ETag.','Odczytać aktualny stan i rozstrzygnąć nieaktualny warunek'],
 [415,'Nieobsługiwany format treści żądania','API przyjmuje JSON, a klient wysłał nieobsługiwany typ reprezentacji.','Dostosować Content-Type i rzeczywisty format treści'],
 [422,'Treść o poprawnej składni, ale nieakceptowalnych instrukcjach','API akceptuje typ i składnię, lecz odrzuca niespełnioną regułę znaczeniową.','Poprawić znaczenie instrukcji według kontraktu walidacji'],
 [429,'Zbyt wiele żądań według polityki limitu','Klient przekroczył przypisany mu limit wywołań.','Odczytać limit i Retry-After, uwzględniając kontrakt oraz deadline'],
 [500,'Nieoczekiwany problem uniemożliwiający obsługę','Origin napotkał niespodziewany błąd podczas obsługi żądania.','Skorelować błąd serwera po identyfikatorze bez zgadywania przyczyny'],
 [502,'Błędna odpowiedź upstreamu z perspektywy bramy','Brama odebrała niewłaściwą odpowiedź serwera nadrzędnego.','Porównać log bramy z odpowiedzią upstreamu'],
 [503,'Usługa chwilowo niezdolna do obsługi','Serwer prowadzi prace albo jest czasowo przeciążony.','Ocenić dostępność usługi i ewentualny Retry-After'],
 [504,'Brama nie dostała terminowej odpowiedzi upstreamu','Pośrednik oczekiwał na odpowiedź potrzebnego serwera za bramą.','Porównać limit bramy, czasy upstreamu i stan operacji']
];
// Kody, ktore naprawde sie myla: z nich powstaja bledne odpowiedzi.
const podobne={200:[206,204,202],201:[200,202,204],202:[201,204,200],204:[200,201,202],206:[200,204,304],301:[307,303,304],303:[307,301,201],304:[204,206,200],307:[308,303,301],308:[307,301,303],400:[415,422,412],401:[403,404,400],403:[401,405,409],404:[405,403,400],405:[403,404,415],409:[412,422,400],412:[409,400,304],415:[400,422,405],422:[400,415,409],429:[503,403,409],500:[502,503,504],502:[504,500,503],503:[500,502,429],504:[502,503,500]};
statuses.forEach(([code,meaning,scenario,next])=>{
 const others=column=>podobne[code].map(inny=>statuses.find(row=>row[0]===inny)[column]);
 add(code+' — jakie znaczenie pasuje do kodu?',meaning,others(1),'Interpretacja statusu musi być powiązana z metodą i kontraktem.');
 add('Scenariusz statusu '+code+' — jaki kod najlepiej pasuje?',code,others(0),'W tym zadaniu opis odpowiada statusowi '+code+'.',scenario);
 const family=Math.floor(code/100)+'xx';
 add(code+' — do której klasy należy odpowiedź?',family,['1xx','2xx','3xx','4xx','5xx'],'Klasę wyznacza pierwsza cyfra statusu.');
 add(code+' — jaka następna czynność odpowiada temu scenariuszowi?',next,others(3),'Właściwy krok powinien odnieść się do znaczenia statusu '+code+'.',scenario);
 ex('Status '+code+' — opisz wynik, następny krok i minimalny dowód.\n'+scenario,'Połącz metodę, kod, pola i kontrakt.',meaning+'. '+next+'. Zachowaj metodę, kod, ID oraz istotne pola i wynik operacji.');
});
[
 ['Czy błąd DNS zawsze ma kod HTTP?', 'Nie, może wystąpić przed uzyskaniem jakiejkolwiek odpowiedzi HTTP','Tak, zawsze 500','Tak, zawsze 404','Tylko jeśli działa TLS','Najpierw ustal, czy doszło do wymiany HTTP.'],
 ['Jak interpretować HTTPError z urllib w lokalnym laboratorium?', 'Może nadal zawierać odpowiedź HTTP, pola i body','Zawsze oznacza brak sieci i odpowiedzi','Zawsze ukrywa kod statusu','Należy ignorować bez odczytu','Biblioteka reprezentuje niektóre odpowiedzi jako wyjątek.'],
 ['Czy każdy 5xx pozwala bezwarunkowo ponowić POST?', 'Nie, zależy od kontraktu i wiedzy o wykonaniu','Tak, serwer zawsze cofnął operację','Tak, jeśli body jest JSON','Tylko dokładnie pięć razy','Awaria odpowiedzi może nastąpić po wykonaniu skutku.'],
 ['Jaka jest rola odpowiedzi 1xx?', 'Przekazanie informacji o przebiegu przed odpowiedzią końcową','Zawsze gotowy raport','Zawsze odmowa dostępu','Treść wyłącznie o długości 100 B','Obsłuż odpowiedź informacyjną zgodnie z protokołem.']
].forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
[
 ['Uruchom lokalne laboratorium statusów.','Python 3, serwer wyłącznie na loopbacku.','Oczekuj kodów 200, 202, 204, 404, 429 i 503 oraz asercji body, Location i Retry-After.'],
 ['Porównaj 401 i 403 w API.','Odczytaj challenge i decyzję dostępu.','401 wymaga WWW-Authenticate. 403 opisuje odmowę. Status nie zastępuje diagnozy rzeczywistych ról i polityk.'],
 ['Wyjaśnij różnicę 502 i 504.','Punkt widzenia bramy.','502 dotyczy niewłaściwej odpowiedzi upstreamu, 504 braku terminowej odpowiedzi potrzebnej bramie.'],
 ['Zaprojektuj klienta dla 202.','Postęp zadania i wynik końcowy osobno.','Zapisz ID operacji i obserwuj stan zgodnie z kontraktem. Samo przyjęcie nie oznacza ukończenia.'],
 ['Czytaj Retry-After przy budżecie operacji 2 s i opóźnieniu 10 s.','Sprawdź pozostały czas.','Nie planuj ślepo próby poza deadline. Zwróć wynik albo przekaż dalsze działanie zgodnie z kontraktem.'],
 ['Przygotuj odbiór poprawki powtarzanych zapisów po 504.','Zestaw nieznany wynik i deduplikację.','Potwierdź stan pierwotnej operacji, a ponowienie wykonaj według kontraktu. Test obejmuje utraconą odpowiedź i pojedynczy zamierzony efekt.']
].forEach(row=>ex(...row));
const output=process.argv[2]||'src/main/resources/content/_ns_06_http/03_StatusCodesInPractice.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(items=>items.length)
    && JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz})){
  throw new Error('Lekcja ma inną treść: '+output);
}
writeLesson(output,theory,exercises,quiz);

const files={};
{
 let body=text(28,34,'Status HTTP — zacznij od klasy',{bold:true,size:22});
 const rows=[
 ['1xx','Informacja o przebiegu',C.netFill,C.net],
 ['2xx','Sukces według semantyki kodu',C.okFill,C.ok],
 ['3xx','Dalsze działania i przekierowania',C.vioFill,C.vio],
 ['4xx','Problem związany z żądaniem',C.hostFill,C.host],
 ['5xx','Niepowodzenie po stronie serwera',C.noFill,C.no]
 ];
 rows.forEach(([family,desc,fill,stroke],i)=>{
  const y=62+i*58;
  body+=box(24,y,852,49,fill,stroke)+text(44,y+32,family,{mono:true,bold:true,size:22})
   +text(180,y+31,desc,{size:18});
 });
 body+=text(28,387,'Dokładny kod, metoda, pola i kontrakt rozstrzygają następny krok.',{size:16});
 files['ns06-03-classes.svg']=svg(900,413,'Pięć klas kodów HTTP z odrębnymi znaczeniami',body);
}
{
 let body=text(28,34,'Przeczytaj odpowiedź w kontekście',{bold:true,size:22});
 const rows=[
 ['Źródło','Usługa, proxy lub brama'],
 ['Status i metoda','Dokładny kod oraz znaczenie operacji'],
 ['Pola i treść','Challenge, Allow, Location, Retry-After; kompletność'],
 ['Decyzja','Kontrakt, stan wykonania i deadline']
 ];
 rows.forEach(([h,t],i)=>{
  const y=64+i*69;
  body+=box(24,y,852,58,i===3?C.okFill:C.card,i===3?C.ok:C.line)
   +text(44,y+25,h,{bold:true,size:17})+text(300,y+37,t,{size:15});
 });
 files['ns06-03-read.svg']=svg(900,357,'Ocena odpowiedzi łączy źródło, status, metodę, pola, treść i kontrakt',body);
}
{
 let body=text(28,34,'502 i 504 z perspektywy bramy',{bold:true,size:22});
 const cols=[['Klient','Odbiera kod bramy'],['Brama','Łączy się z upstreamem'],['Upstream','Wykonuje operację']];
 cols.forEach(([h,t],i)=>{
  const x=24+i*292;
  body+=box(x,68,268,102,i===1?C.netFill:C.card,i===1?C.net:C.line)
   +text(x+16,107,h,{bold:true,size:19})+text(x+16,141,t,{size:15});
  if(i<2)body+=line(x+270,119,x+290,119,{arrow:true});
 });
 body+=box(24,209,416,108,C.noFill,C.no)+text(44,244,'502',{bold:true,size:22})
  +text(44,278,'Niewłaściwa odpowiedź upstreamu',{size:16});
 body+=box(460,209,416,108,C.hostFill,C.host)+text(480,244,'504',{bold:true,size:22})
  +text(480,278,'Brak terminowej odpowiedzi',{size:16});
 files['ns06-03-gateway.svg']=svg(900,343,'Brama zwraca 502 przy niewłaściwej odpowiedzi albo 504 przy braku terminowej odpowiedzi',body);
}
{
 let body=text(28,34,'Kod wskazuje kierunek dalszego działania',{bold:true,size:21});
 const cols=[
 ['202','Obserwuj postęp','zadania według kontraktu'],
 ['412','Rozstrzygnij','nieaktualny warunek'],
 ['Retry','Metoda, stan, kontrakt','i ograniczenie czasu']
 ];
 cols.forEach(([h,a,b],i)=>{
  const x=24+i*292;
  body+=box(x,68,268,151,i===2?C.hostFill:C.netFill,i===2?C.host:C.net)
   +text(x+16,106,h,{bold:true,size:22})+text(x+16,151,a,{size:17})+text(x+16,183,b,{size:15});
 });
 body+=text(28,263,'Samo 5xx lub Retry-After nie gwarantuje bezpiecznego powtórzenia zapisu.',{size:15});
 files['ns06-03-action.svg']=svg(900,291,'202 wymaga obserwacji zadania, 412 rozstrzygnięcia warunku, retry odrębnej oceny',body);
}
writeSvgs('frontend/public/lesson-assets/netsec',files);
