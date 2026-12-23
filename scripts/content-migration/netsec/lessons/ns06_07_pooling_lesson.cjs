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
 b('INTRO','Żądanie czeka, choć sieć nie wysłała SYN','Atlas zwiększył liczbę jednoczesnych eksportów. Część zadań czeka na wolne połączenie, więc nie dociera jeszcze do transportu. Rozdzielisz oczekiwanie na zasób, otwarcie TCP/TLS i odbiór odpowiedzi.\n\nW lokalnym labie cztery odpowiedzi miały identyfikatory połączenia [1,1,1,2]. Pierwsze trzy żądania wykorzystały ten sam transport, a Connection: close wymusiło nowe połączenie przy czwartym.'),
 b('DEFINITION','Połączenie trwałe i pula','HTTP/1.1 pozwala używać połączenia dla wielu wymian, o ile ramkowanie i stan na to pozwalają. Pula zarządza dostępnymi zasobami klienta. Nie utożsamiaj HTTP persistence z sondami TCP keepalive.\n\nW ćwiczeniach pojemności przyjmujemy brak pipeliningu oraz jedno aktywne żądanie HTTP/1.1 na połączenie. HTTP/2 i HTTP/3 mają inne mechanizmy współbieżnych strumieni.'),
 b('ANALOGY','Stanowiska obsługi i kolejka','Osiem stanowisk może obsługiwać osiem aktywnych spraw według przyjętego modelu. Dziewiąta czeka, zanim w ogóle zacznie się kontakt z dalszą usługą. Zwiększanie stanowisk ma sens tylko wtedy, gdy dalszy system ma odpowiednią pojemność.'),
 b('VISUAL_EXAMPLE','Dwa żądania, jedno otwarcie','Wszystkie dane odpowiedzi muszą być obsłużone zgodnie z kontraktem klienta, zanim połączenie może być bezpiecznie wykorzystane dalej.',
  diagram('ns06-07-reuse.svg','Ponowne użycie HTTP/1.1',[
   ['Otwarcie','TCP i ewentualny TLS','Nowy zasób transportowy'],
   ['Żądanie A','Pełna odpowiedź','Zwolnienie do ponownego użycia'],
   ['Żądanie B','Ten sam transport','Jeżeli nadal jest właściwy']
  ],'Ponowne użycie jest możliwością zarządzaną przez klienta, nie obietnicą dla każdego żądania.')),
 b('CODE_BASIC','Jeden HttpClient dla wielu żądań','W Javie 21 klient może obsługiwać wiele żądań i zwykle zarządza własnymi pulami. Budowanie osobnego klienta dla każdej operacji ogranicza możliwość współdzielenia zasobów. Zadbaj o cykl życia klienta w aplikacji.',
  {code:'// Fragment konfiguracji i użycia w aplikacji Java 21.\nHttpClient client = HttpClient.newBuilder()\n    .version(HttpClient.Version.HTTP_1_1)\n    .connectTimeout(Duration.ofSeconds(2))\n    .build();\n\nHttpRequest request = HttpRequest.newBuilder(reportUri)\n    .timeout(Duration.ofSeconds(5))\n    .GET()\n    .build();\n\nvar first = client.send(request, HttpResponse.BodyHandlers.ofString());\nvar second = client.send(request, HttpResponse.BodyHandlers.ofString());\n// Oba wywołania korzystają z tej samej instancji klienta.'}),
 b('CODE_PRACTICAL','Laboratorium identyfikatorów połączenia','Python http.client wysyła kolejne żądania, a serwer przypisuje liczbę do zaakceptowanego połączenia. Wynik odczytasz z X-Lab-Connection, więc nie musisz wnioskować z samego czasu odpowiedzi.',
  {code:'python scripts/content-migration/netsec/lessons/ns06_07_pool_lab.py\n\nPołączenia dla czterech odpowiedzi: [1, 1, 1, 2]\nPierwsze trzy żądania użyły jednego TCP\nPo Connection: close klient otworzył nowe TCP\nRESULT: OK'}),
 b('STEP_BY_STEP','Odtwórz eksperyment','1. Serwer akceptuje pierwsze połączenie i nadaje ID 1.\n2. Pierwsze żądanie odczytuje całe body.\n3. Drugie żądanie korzysta z tego samego połączenia.\n4. Trzecia odpowiedź jawnie zamyka połączenie.\n5. Biblioteka przed czwartym żądaniem otwiera nowe połączenie.\n6. Serwer nadaje ID 2. Asercja porównuje sekwencję.\n\nNie jest to pomiar TLS ani obciążeniowy benchmark.'),
 b('DEFINITION','Cztery różne czasy','Oczekiwanie na zasób puli dotyczy lokalnego klienta. Connect timeout dotyczy zestawiania połączenia w zakresie danego API. Limity odbioru i całej odpowiedzi zależą od biblioteki oraz sposobu obsługi body. Deadline operacji może obejmować także kolejkę i ponowienia.\n\nSprawdź znaczenie ustawień konkretnego klienta zamiast zakładać jeden uniwersalny timeout.',
  diagram('ns06-07-timeouts.svg','Oś czasu żądania',[
   ['Zasób klienta','Kolejka i wolny slot','Może jeszcze nie być SYN'],
   ['Transport','Otwarcie TCP/TLS','Jeżeli potrzebne'],
   ['Odpowiedź','Nagłówki i body','Budżet całej operacji']
  ],'Skrócenie connect timeout nie musi ograniczyć oczekiwania w lokalnej kolejce.')),
 b('USAGE','Oszacuj współbieżność','W prostym modelu stabilnego ruchu średnia liczba zajętych zasobów jest związana z tempem napływu i średnim czasem zajęcia. Dla 100 żądań/s i 0.2 s zajęcia daje to około 20 aktywnych żądań.\n\nZadania liczbowe zakładają stały czas, brak dodatkowych ograniczeń i jedno żądanie na połączenie. Wyniki są modelem do planowania, nie gwarancją opóźnień ani gotową wielkością produkcyjnej puli.',
  diagram('ns06-07-capacity.svg','Model pojemności',[
   ['Napływ','100 żądań/s','Stały strumień w modelu'],
   ['Zajęcie','0.2 s na żądanie','Jedno aktywne na slot'],
   ['Oszacowanie','100 × 0.2 = 20','Średnie zajęte sloty']
  ],'Rzeczywiste obciążenie wymaga pomiaru rozkładu czasów i burstów.')),
 b('PITFALL','Nieodczytane body i brak zwrotu zasobu','Przy strumieniowym odbiorze użyj właściwego zakończenia, odczytu albo anulowania przewidzianego przez bibliotekę. W Javie ofInputStream wymaga obsługi zwróconego strumienia. Nie pozostawiaj go bez odczytu i zamknięcia.\n\nPo awarii pośrednik może też zamknąć długo bezczynne połączenie. Pierwsze użycie starego zasobu wymaga poprawnej obsługi błędu i kontraktu retry.'),
 b('NOTE','Pula musi być ograniczona i obserwowalna','Mierz aktywne, wolne i oczekujące operacje, czas oczekiwania, liczbę nowych połączeń oraz błędy po bezczynności. Oceniaj limity całkowite i dla celu według klienta. Zwiększenie puli może przenieść przeciążenie do upstreamu.'),
 b('CODE_WRONG','Nowa instancja na każdą operację','Tworzenie odrębnego klienta w gorącej ścieżce może utrudnić reuse i zwiększyć koszt zasobów. Rozwiązanie zależy od cyklu życia aplikacji i zamykania zasobów.',
  {code:'for (URI target : requests) {\n    HttpClient client = HttpClient.newHttpClient(); // BŁĄD projektu w tej ścieżce\n    client.send(HttpRequest.newBuilder(target).GET().build(),\n                HttpResponse.BodyHandlers.ofString());\n}'}),
 b('CODE_RIGHT','Wspólny klient i kontrola strumienia','Fragment zakłada zarządzaną instancję klienta. Zamknięcie strumienia w try-with-resources ogranicza wyciek; gdy chcesz zachować transport do reuse, odbierz dane zgodnie z kontraktem.',
  {code:'HttpResponse<InputStream> response = client.send(\n    request, HttpResponse.BodyHandlers.ofInputStream());\ntry (InputStream body = response.body()) {\n    consumeWithLimits(body);\n}\n// Obsłuż błędy, anulowanie, limity i cykl życia samego client.\n// consumeWithLimits należy do aplikacji i egzekwuje budżet danych.',
   ...diagram('ns06-07-observe.svg','Od objawu do pomiaru',[
    ['Objaw','Wysoki czas żądania','Część prób bez SYN'],
    ['Pomiar','Oczekiwanie i aktywne','Odczyt lub zamknięcie body'],
    ['Odbiór','Brak wycieku zasobów','Kontrolowane opóźnienie']
   ],'Porównaj pomiar klienta z rzeczywistym ruchem i logiem upstreamu.')} ),
 b('SUMMARY','Odbiór poprawki puli','Potwierdź reuse, prawidłowe zakończenie odpowiedzi, zachowanie Connection: close, ograniczoną kolejkę, deadline i obsługę awarii bezczynnego połączenia. Rozdziel korzyść połączenia od poprawności operacji biznesowej.\n\nŹródła\n- RFC 9112, sekcja 9 — https://www.rfc-editor.org/rfc/rfc9112.html\n- Java 21 HttpClient — https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpClient.html')
];
const {quiz,add}=quizBuilder(60607);
const {exercises,ex}=exerciseBuilder();

const cases=[
 ['Reuse','Cztery odpowiedzi labu mają ID [1,1,1,2].','Pierwsze trzy wymiany dzielą połączenie','Porównać ID z Connection: close trzeciej odpowiedzi'],
 ['Nowy klient','Gorąca ścieżka tworzy osobny HttpClient dla każdej operacji.','Zasoby klientów nie są typowo współdzielone między instancjami','Sprawdzić cykl życia i możliwość wspólnej instancji'],
 ['Nieodczytane body','Przy ofInputStream aplikacja porzuca otwarty strumień.','Odbiór i zwalnianie zasobów są nieukończone','Sprawdzić odczyt, zamknięcie i anulowanie w ścieżkach błędu'],
 ['Kolejka','Żądanie długo czeka, a ślad nie pokazuje jeszcze SYN.','Możliwe oczekiwanie przed zestawieniem transportu','Zmierz kolejkę klienta i dostępność slotów'],
 ['Connect','Żądanie dostało zasób, lecz nowe połączenie nie powstało w limicie.','Problem na etapie otwierania transportu','Porównać czasy connect ze śladem obu końców'],
 ['Stara sesja','Pierwsze użycie po długiej ciszy zawodzi, świeże połączenie działa.','Pośrednik mógł zakończyć bezczynny transport','Sprawdzić limity bezczynności i reguły obsługi błędu'],
 ['Limit upstreamu','Po zwiększeniu puli rosną błędy i opóźnienia dalszego serwera.','Przeciążenie mogło zostać przesunięte do upstreamu','Porównać napływ, pojemność i wynik dalszej usługi'],
 ['Za mały limit','Przy stabilnym modelowym napływie zapotrzebowanie przewyższa sloty.','Kolejka wymaga ograniczenia i oceny przepustowości','Zmierz czasy i zaprojektuj limity zamiast zwiększać bez końca'],
 ['Deadline','Connect kończy się szybko, lecz cała operacja przekracza termin.','Inne etapy nadal zużywają budżet','Rozdzielić kolejkę, transport, body i retry'],
 ['Zamknięcie serwera','Odpowiedź ma Connection: close, body jest kompletne.','Kolejna wymiana wymaga właściwego nowego transportu','Sprawdzić decyzję klienta o zamknięciu i ponownym otwarciu'],
 ['HTTP2','Wiele strumieni działa w jednym połączeniu HTTP/2.','Model jednego żądania na slot HTTP/1.1 nie opisuje tej współbieżności','Sprawdzić limity strumieni i stan całego połączenia'],
 ['TCP keepalive','Sondy TCP odpowiadają, a pula nadal ma kolejkę.','Żywotność transportu nie dowodzi dostępnego slotu','Zestawić stan gniazd z metrykami puli i aplikacji'],
 ['Cały plik','Strumień jest zamykany przed odbiorem reszty dużego body.','Klient musi właściwie rozstrzygnąć przerwany odbiór','Sprawdzić dokumentację anulowania i możliwość reuse'],
 ['Migracja DNS','DNS ma nowy adres, ale istniejące połączenie używa starego.','Reuse zachowuje dotychczasowy peer','Porównać nową sesję z połączeniem użytym ponownie'],
 ['Wielu odbiorców','Jeden cel wyczerpuje zasoby i opóźnia inne cele.','Izolacja limitów zależy od projektu klienta','Przejrzeć limity per cel i całkowite oraz kolejki'],
 ['Zatrzymanie klienta','Aplikacja kończy klienta, lecz pozostawiła aktywne strumienie.','Niedokończone odbiory mogą zatrzymać poprawne zakończenie','Sprawdzić wszystkie zwrócone body i ich cykl życia'],
 ['Sukces nagłówków','W kodzie zaliczono pobranie po samym otrzymaniu statusu.','Treść może nadal być w trakcie odbioru','Zmierzyć kompletność i czas odczytu body'],
 ['Duże wahania','Średnie opóźnienie jest małe, lecz okresowe bursty budują kolejkę.','Średni model nie opisuje całego rozkładu ruchu','Sprawdzić percentyle, bursty i limity oczekiwania'],
 ['Korelacja','Log klienta nie ma identyfikatora pozwalającego znaleźć próbę upstreamu.','Brakuje połączenia perspektyw pomiaru','Dodać bezpieczną korelację prób i operacji'],
 ['Odbiór','Po poprawce zniknął wyciek, ale wydajność nie została zmierzona.','Poprawność zwolnienia i pojemność są odrębnymi wynikami','Wykonać kontrolowany pomiar opóźnień i zasobów']
];
cases.forEach(([name,obs,meaning,next],i)=>{
 // W tych przypadkach opcje o niedokonczonym odbiorze tez bylyby prawdziwe.
 const odbior=['Cały plik','Zatrzymanie klienta','Sukces nagłówków'].includes(name);
 const other=col=>cases.filter(row=>row[0]!==name&&!(odbior&&row[0]==='Nieodczytane body')).map(row=>row[col]);
 add('Pula '+(i+1)+' — '+name+': jakie wyjaśnienie pasuje?',meaning,other(2),'Sprawdź etap, w którym żądanie rzeczywiście się znajduje.',obs);
 add('Pula '+(i+1)+' — '+name+': jaki następny pomiar wykonać?',next,other(3),'Pomiar powinien odpowiadać wskazanemu ograniczeniu.',obs);
 ex('Pula '+(i+1)+' — rozpisz hipotezę i sposób odbioru.\n'+obs,'Oddziel lokalne oczekiwanie, transport i body.',meaning+'. '+next+'. Zapisz wynik i porównanie przed/po.');
});
const loads=[[100,200,16],[80,250,24],[40,100,4],[200,150,30],[120,50,8],[50,400,12],[250,80,16],[300,100,20],[60,500,30],[1000,20,25]];
loads.forEach(([rate,ms,pool],i)=>{
 const seconds=ms/1000, demand=Math.round(rate*seconds*100)/100;
 const throughput=Math.round(pool/seconds*100)/100;
 const shortage=Math.max(0,Math.ceil(demand)-pool);
 const ratio=Math.round(demand/pool*10000)/100;
 const context='Model HTTP/1.1 bez pipeliningu, jeden aktywny na połączenie. Stały czas, brak innych ograniczeń.\nNapływ '+rate+'/s, zajęcie '+ms+' ms, pula '+pool+'.';
 // Bledne odpowiedzi to wyniki typowych pomylek: milisekundy zamiast sekund, odwrotne dzielenie, pominiete odejmowanie.
 const r2=x=>Math.round(x*100)/100;
 const num=(q,value,pomylki,why)=>add('Pojemność '+(i+1)+' — '+q,value,[...new Set(pomylki.map(r2))].filter(x=>x!==value).slice(0,3),why,context);
 num('jaka średnia współbieżność wynika z napływu i czasu?',demand,[rate*ms,rate/seconds,pool,rate],'λ × W po przeliczeniu ms na sekundy.');
 num('ile żądań/s daje idealna granica pool/W?',throughput,[rate,pool*seconds,pool,pool/ms],'To modelowa granica dla stałego czasu, bez narzutów.');
 num('ile slotów brakuje do zaokrąglonego zapotrzebowania?',shortage,[demand,demand-pool,pool,pool-demand,rate-pool,rate,1],'max(0, ceil(λW) − pool).');
 num('jaki procent wielkości puli stanowi zapotrzebowanie?',ratio,[pool/demand*100,Math.abs(100-ratio),demand,pool,rate],'100 × λW/pool. Ponad 100% to żądane obciążenie, nie fizyczna zajętość.');
 ex('Pojemność '+(i+1)+' — policz współbieżność, granicę tempa, brak slotów i proporcję.\n'+context,'Model służy szacowaniu, nie gwarantuje opóźnień.', 'Zapotrzebowanie '+demand+', granica '+throughput+'/s, brak '+shortage+', proporcja '+ratio+'%.');
});
[
 ['Czy HTTP persistence i TCP keepalive to ten sam mechanizm?', 'Nie','Tak','Tylko w Javie','Wyłącznie w HTTP/1.1','Pierwszy pozwala na kolejne wymiany, drugi bada transport.'],
 ['Co identyfikuje X-Lab-Connection w ćwiczeniu?', 'Zaakceptowane połączenie TCP po stronie serwera','Użytkownika konta','Nowy raport','TTL DNS','Serwer nadaje numer przy akceptacji połączenia.'],
 ['Czy ofInputStream dowodzi, że całe body już zostało przeczytane?', 'Nie','Tak','Tylko przy statusie 200','Wyłącznie dla JSON','Odczyt strumienia należy do odbiorcy.'],
 ['Czy nowa instancja HttpClient musi dzielić pulę z poprzednią?', 'Nie','Tak','Tylko po GET','Wyłącznie z portem 443','Instancje typowo zarządzają własnymi zasobami.'],
 ['Dlaczego trzeba zakończyć body odpowiedzi?', 'Dla poprawnej obsługi i zarządzania zasobami','Aby zmienić metodę na POST','Żeby odświeżyć DNS','Aby włączyć Cookie','Dokładne zachowanie zależy od biblioteki.'],
 ['Co oznacza czas oczekiwania na slot?', 'Czas przed uzyskaniem zasobu klienta','Zawsze RTT','Wyłącznie czas pracy bazy','Zawsze TLS handshake','Może wystąpić przed ruchem w sieci.'],
 ['Czy zwiększenie puli zawsze poprawia wynik?', 'Nie','Tak','Tylko dla GET','Wyłącznie w nocy','Upstream i lokalne zasoby także mają ograniczenia.'],
 ['Czy model średniego czasu gwarantuje percentyl p99?', 'Nie','Tak','Tylko z całkowitym RPS','Zawsze przy HTTP/1.1','Rozkład i bursty wymagają pomiaru.'],
 ['Co sprawdzić przy zamykaniu zarządzanego klienta?', 'Aktywne żądania i stan zwróconych strumieni','Tylko DNS','Wyłącznie Cookie','Kolor logów','Poprawne zakończenie zależy od cyklu zasobów.'],
 ['Czy po zmianie DNS istniejące TCP automatycznie zmienia peer?', 'Nie','Tak','Tylko w JVM','Wyłącznie po GET','Nowa sesja i reuse mają odrębne znaczenie.'],
 ['Który limit obejmuje całe zadanie według kontraktu aplikacji?', 'Deadline operacji','Wyłącznie connect timeout','MSS','TTL','Sprawdź, jakie etapy faktycznie nim objęto.'],
 ['Dlaczego błąd starego połączenia nie uzasadnia dowolnego retry zapisu?', 'Nieznany wynik i kontrakt idempotencji nadal mają znaczenie','Bo POST nigdy nie działa','Ponieważ każda pula jest DNS','Bo retry jest zawsze zakazane','Decyzja wymaga semantyki operacji.'],
 ['Co odróżnia klienta HTTP/2 od modelu tego zadania?', 'Może obsługiwać wiele strumieni na jednym połączeniu','Nie używa żadnego transportu','Nie ma odpowiedzi','Zawsze używa UDP','Limity współbieżności wymagają właściwego modelu.'],
 ['Czy jeden read odpowiada całemu body?', 'Nie','Tak','Wyłącznie dla UTF-8','Tylko po HEAD','Odbiór musi respektować ramkowanie.'],
 ['Co może oznaczać rosnąca kolejka przy stałej pojemności?', 'Napływ lub czas zajęcia przekracza zdolność obsługi','Automatycznie błąd TLS','Wyłącznie stary DNS','Zawsze atak','Sprawdź pomiary zamiast przypisywać przyczynę.'],
 ['Jak mierzyć reuse bez zgadywania po samym opóźnieniu?', 'Porównać identyfikację transportu lub ślad połączeń','Tylko policzyć litery URI','Wyłącznie sprawdzić User-Agent','Zmierzyć sam rozmiar JSON','Lab używa jednoznacznych ID połączenia.'],
 ['Czy odpowiedź Connection: close oznacza niekompletne body?', 'Nie, body może być kompletne przed zamknięciem','Tak, zawsze','Tylko po gzip','Wyłącznie przy statusie 200','Ramkowanie i zamknięcie rozpatruj osobno.'],
 ['Co jest jednostką W w λ × W, gdy λ to żądania/s?', 'Sekundy','Bajty','Porty','Znaki','Uzgodnij jednostki przed obliczeniem.'],
 ['Jakie dane metryczne przydadzą się dla puli?', 'Aktywne, wolne, oczekujące, nowe połączenia i czasy','Tylko liczba kolorów','Same hasła','Wyłącznie TTL','Dobór metryk powinien rozdzielić etapy.'],
 ['Co stanowi odbiór naprawy wycieku body?', 'Zasoby wracają lub kończą się zgodnie z kontraktem także po błędzie','Wyłącznie jeden status 200','Samo utworzenie klienta','Tylko restart serwera','Sprawdź pozytywne i negatywne ścieżki.']
].forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
const output=process.argv[2]||'src/main/resources/content/_ns_06_http/07_PersistentConnectionsAndPooling.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(a=>a.length)&&JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz}))throw new Error('Inna treść');
writeLesson(output,theory,exercises,quiz);
writeSvgs('frontend/public/lesson-assets/netsec',images);
