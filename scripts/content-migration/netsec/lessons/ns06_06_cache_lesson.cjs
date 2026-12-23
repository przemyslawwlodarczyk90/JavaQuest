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
 b('INTRO','304 w logu, raport nadal widoczny','Przeglądarka Atlasu wyświetla raport, mimo że odpowiedź warunkowego GET ma 304 i zero bajtów treści. Ustalisz, skąd pochodzi reprezentacja, kiedy cache może ją wykorzystać i jak zabezpieczyć dane konta.'),
 b('DEFINITION','Przechowanie, świeżość i walidacja','Cache może przechowywać odpowiedź, ale do jej ponownego użycia musi spełnić właściwe reguły. Świeżość oznacza możliwość użycia w określonych warunkach bez nowej walidacji. Walidacja porównuje stan za pomocą ETag albo daty.\n\nCache prywatny dotyczy jednego użytkownika, a shared cache może obsługiwać wielu klientów. Jawnie wybierz wymagane własności.'),
 b('ANALOGY','Kopia dokumentu i potwierdzenie wersji','Masz lokalną kopię z numerem wersji. Możesz dostać potwierdzenie, że nadal jest aktualna, bez kolejnego przesyłania całej treści. To działa tylko wtedy, gdy kopia odpowiada właściwemu zasobowi i wariantowi.'),
 b('VISUAL_EXAMPLE','Cykl 200, 304 i nowego 200','Pierwsza odpowiedź przenosi reprezentację oraz ETag v1. Kolejne warunkowe pytanie może otrzymać 304. Po zmianie serwera następuje 200 z nowym body i ETag.',
  diagram('ns06-06-cycle.svg','Walidacja istniejącej reprezentacji',[
   ['Pierwszy GET','200 + body','ETag: "v1"'],
   ['Warunkowy GET','If-None-Match: "v1"','Stan nadal v1 → 304'],
   ['Po zmianie','Stan v2 → 200','Nowe body i ETag']
  ],'304 nie dostarcza nowego message body. Klient potrzebuje właściwej zapisanej kopii.')),
 b('DEFINITION','Cache-Control w praktyce','**no-store** zabrania przechowywania odpowiedzi przez cache w zakresie tej dyrektywy. **no-cache** bez kwalifikacji pozwala przechować, ale wymaga udanej walidacji przed użyciem. **private** wyklucza przechowanie w shared cache. **max-age** określa czas świeżości; **s-maxage** ma zastosowanie do shared cache.\n\nZachowanie zależy także od żądania, statusu i pozostałych reguł. Vary opisuje wymiary dopasowania wariantu.'),
 b('CODE_BASIC','Porównaj no-store i no-cache','Nie zamieniaj nazw miejscami. Dla danych konta dobierz politykę zgodnie z wymaganiem prywatności i architekturą. Sam Set-Cookie nie stanowi uniwersalnego zakazu shared cache.',
  {code:'# Wrażliwy wynik, którego cache nie ma przechowywać:\nCache-Control: no-store\n\n# Reprezentacja przechowywana z walidacją przed użyciem:\nCache-Control: no-cache\nETag: "v1"\n\n# Zwykły przykład polityki prywatnego cache:\nCache-Control: private, max-age=60'}),
 b('CODE_PRACTICAL','Jawny eksperyment 200/304','Program uruchamia serwer na loopbacku i sam wysyła If-None-Match. Nie udaje pełnego cache przeglądarki. Kontrolowana zmiana stanu pomiędzy żądaniami daje inny ETag i nową reprezentację.',
  {code:'python scripts/content-migration/netsec/lessons/ns06_06_cache_lab.py\n\nGET bez warunku: 200, ETag v1\nIf-None-Match v1, stan v1: 304, 0 B body\nIf-None-Match v1, stan v2: 200, nowa reprezentacja\nW modelu max-age=10: age=9 fresh, age=10 stale\nRESULT: OK'}),
 b('STEP_BY_STEP','Odtwórz wynik bez przesyłania body','1. Zachowaj body oraz jego ETag z pierwszej odpowiedzi.\n2. Do walidacji wyślij If-None-Match z zapisaną etykietą.\n3. Jeżeli serwer odpowie 304, wykorzystaj właściwą zapisaną reprezentację i zaktualizuj metadane zgodnie z regułami.\n4. Przy 200 odczytaj kompletną nową treść i jej metadane.\n5. Rozdziel oszczędność body od kosztu samego żądania walidacyjnego.'),
 b('DEFINITION','Świeżość i wiek','W zadaniach dostajesz już wyliczony current_age. Odpowiedź jest fresh, gdy freshness_lifetime jest od niego większe. Przy równości jest stale. remaining = max(0, lifetime − age).\n\nW rzeczywistym cache wiek uwzględnia metadane, opóźnienia i czas przebywania; nie odczytuj go wyłącznie jako liczby sekund od otwarcia karty.',
  diagram('ns06-06-age.svg','Granica świeżości w modelu',[
   ['Limit','max-age = 60 s','lifetime = 60 s'],
   ['Pomiar','current_age = 45 s','remaining = 15 s'],
   ['Po 15 sekundach','age = 60 s','stale, nie fresh']
  ],'Wyliczony wiek to wejście zadania. Pełne reguły wieku określa RFC 9111.')),
 b('USAGE','ETag, warianty i metody warunkowe','ETag jest etykietą reprezentacji. Silny i słaby walidator mają różne reguły porównania. If-None-Match przy GET lub HEAD używa słabego porównania, a If-Match silnego. Jeżeli żądanie ma oba mechanizmy czasowe i If-None-Match, ten ostatni ma pierwszeństwo w ocenie zgodnie z regułami.\n\nNie zakładaj, że ten sam ETag dotyczy dowolnego wariantu gzip, języka lub typu.',
  diagram('ns06-06-validators.svg','Warunek i cel operacji',[
   ['If-None-Match','GET/HEAD: walidacja','Słabe porównanie'],
   ['If-Match','Ochrona modyfikacji','Silne porównanie'],
   ['Wariant','Właściwa reprezentacja','Dopasowanie Vary']
  ],'Przy niespełnionych warunkach modyfikacji rozpatruj 412 zgodnie z protokołem.')),
 b('PITFALL','Prywatny raport we wspólnym cache','Cache pośrednika nie może dowolnie serwować odpowiedzi konta A dla konta B. Sprawdź klucz wariantu, reguły dla Authorization oraz Cache-Control. no-cache nie jest synonimem no-store. Nie oceniaj poufności na podstawie samego 304.'),
 b('CODE_WRONG','Błędne wykorzystanie odpowiedzi warunkowej','Ten schemat traktuje puste body 304 jako nowy raport i nadpisuje poprzednią treść.',
  {code:'response = conditional_get(saved_etag)\ncache.body = response.body  # BŁĄD przy 304: zastąpienie treści pustymi bajtami\nshow(cache.body)'}),
 b('CODE_RIGHT','Wybierz właściwy wynik kontraktu','Pseudokod zakłada już dopasowany wariant i poprawną implementację metadanych cache. Pełne zachowanie warto powierzyć bibliotece lub warstwie przeglądarki.',
  {code:'response = conditional_get(saved.etag)\nif response.status == 304:\n    require_matching_saved_representation()\n    update_cache_metadata(saved, response)\n    return saved.body\nif response.status == 200:\n    body = read_complete_body(response)\n    return apply_storage_policy(body, response)\nreturn handle_other_status(response)',
   ...diagram('ns06-06-policy.svg','Dwie niezależne decyzje',[
    ['Przechowanie','Czy polityka pozwala?','private / no-store'],
    ['Użycie','Czy pasuje wariant?','fresh lub walidacja'],
    ['Wynik','Właściwa reprezentacja','Właściwy użytkownik']
   ],'Oszczędność transferu nie zastępuje ochrony dostępu i poufności.')} ),
 b('SUMMARY','Odbiór poprawki cache','Sprawdź pierwszy odczyt, fresh hit, walidację 304, zmianę z nowym 200, granicę wieku i izolację użytkowników. Mierz bajty body osobno od liczby żądań.\n\nŹródła\n- RFC 9111 — https://www.rfc-editor.org/rfc/rfc9111.html\n- RFC 9110, warunki i walidatory — https://www.rfc-editor.org/rfc/rfc9110.html\n- MDN Cache-Control — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control')
];
const {quiz,add}=quizBuilder(60606);
const {exercises,ex}=exerciseBuilder();

const cases=[
 ['Pierwszy odczyt','Klient nie ma kopii i otrzymał 200 z body i ETag.','To nowa reprezentacja z walidatorem','Odczytać pełne body i zastosować politykę przechowania'],
 ['Trafienie świeże','Pasujący wariant ma age 10 s, lifetime 60 s i brak wymogu walidacji.','Reprezentacja jest fresh w tym modelu','Użyć jej zgodnie z pozostałymi regułami cache'],
 ['Równość granicy','current_age zrównał się z freshness_lifetime.','Reprezentacja jest stale','Ocenić reguły walidacji i dozwolonego użycia stale'],
 ['304','Warunkowy GET dostał 304, a klient ma pasującą kopię.','Nowe message body nie jest przesyłane','Wykorzystać zapisaną reprezentację i zaktualizować metadane'],
 ['Nowy 200','Po starym If-None-Match serwer zwrócił 200 i nowy ETag.','Reprezentacja wymaga aktualizacji','Odczytać nowe body i zastosować politykę zapisu'],
 ['Brak lokalnej kopii','Klient dostał 304, ale nie ma właściwej reprezentacji.','Brakuje danych potrzebnych do odtworzenia wyniku','Rozstrzygnąć nieprawidłowy stan klienta według kontraktu'],
 ['No-store','Odpowiedź ma Cache-Control: no-store.','Cache nie ma przechowywać odpowiedzi w zakresie tej dyrektywy','Sprawdzić zachowanie warstwy cache bez przypisywania jej prawa przechowania'],
 ['No-cache','Odpowiedź ma niekwalifikowane Cache-Control: no-cache.','Przechowanie nie jest tym samym co prawo użycia bez walidacji','Wymagać udanej walidacji przed ponownym użyciem'],
 ['Private','Wrażliwy wynik ma Cache-Control: private.','Shared cache nie powinien przechowywać tej odpowiedzi','Sprawdzić izolację w pośredniku i prywatny cache'],
 ['Shared lifetime','Odpowiedź ma max-age=60 i s-maxage=10.','Shared cache ma właściwy dla niego limit 10 s','Wybrać odpowiedni lifetime dla rodzaju cache'],
 ['Vary','To samo URI zwraca inne dane dla Accept-Language.','Wariant wymaga dopasowania istotnego pola','Sprawdzić Vary i klucz wariantu dla języka'],
 ['Gzip','Serwer negocjuje gzip i identity dla tej samej nazwy zasobu.','Walidator powinien odpowiadać właściwej reprezentacji','Porównać warianty i ich metadane zamiast mieszać odpowiedzi'],
 ['Weak','ETag ma prefiks W/ przy żądaniu If-None-Match GET.','Porównanie warunku GET używa reguły słabej','Zastosować semantykę If-None-Match zgodnie z protokołem'],
 ['Strong','Klient modyfikuje zasób z If-Match.','Ten warunek wymaga silnego porównania','Sprawdzić bieżący walidator i rozstrzygnąć warunek zapisu'],
 ['Dwa warunki','Żądanie zawiera If-None-Match i If-Modified-Since.','If-None-Match ma pierwszeństwo według reguł','Nie zastępować oceny etykiety samym czasem modyfikacji'],
 ['Dwa konta','Pośrednik zwraca raport konta A zalogowanemu kontu B.','Naruszono izolację odpowiedzi użytkowników','Sprawdzić klucz, uprawnienia i politykę przechowania'],
 ['Auth','Wynik pochodzi z żądania z Authorization.','Obowiązują szczególne reguły shared cache','Zweryfikować dopuszczenie przechowania i ponownego użycia zamiast zakładać publiczność'],
 ['No body w logu','Log widzi 304 i 0 B, a strona pokazuje pełny raport.','Treść mogła pochodzić z pasującego cache','Powiązać odpowiedź z wcześniej zapisaną reprezentacją'],
 ['Wiek z pośrednika','Age w odebranej odpowiedzi nie jest zerowe.','Odpowiedź już ma historię wieku w cache','Uwzględnić obliczony wiek zgodnie z pełnym modelem'],
 ['Eksperyment','Lokalny lab jawnie wysyła If-None-Match i zmienia stan serwera.','To kontrolowana walidacja, nie pełny cache przeglądarki','Sprawdzić sekwencję 200, 304 i nowego 200 oraz asercje body']
];
cases.forEach(([name,obs,meaning,next],i)=>{
 // Nowy 200 to tez nowa reprezentacja, wiec opcje pierwszego odczytu bylyby tu prawdziwe.
 const other=col=>cases.filter(row=>row[0]!==name&&!(name==='Nowy 200'&&row[0]==='Pierwszy odczyt')).map(row=>row[col]);
 add('Cache przypadek '+(i+1)+' — '+name+': co wynika z danych?',meaning,other(2),'Właściwość wynika z konkretnego kodu, pola lub stanu.',obs);
 add('Cache przypadek '+(i+1)+' — '+name+': jaki krok jest właściwy?',next,other(3),'Rozdziel możliwość przechowania, dobór wariantu i prawo użycia.',obs);
 ex('Cache przypadek '+(i+1)+' — oceń wynik i przygotuj weryfikację.\n'+obs,'Nie traktuj samego statusu jako całego kontraktu.',meaning+'. '+next+'.');
});
const ages=[[0,60,5],[10,60,20],[59,60,1],[60,60,1],[61,60,10],[12,30,18],[80,120,50],[300,300,20],[1,0,5],[20,90,30]];
// Bledne odpowiedzi to wyniki typowych pomylek, np. pominiete odejmowanie albo wynik ujemny.
const pomylki=(ok,lista)=>[...new Set(lista)].filter(x=>x!==ok).slice(0,3);
ages.forEach(([age,lifetime,delay],i)=>{
 const fresh=age<lifetime, remaining=Math.max(0,lifetime-age), nextAge=age+delay, later=Math.max(0,lifetime-nextAge);
 const code='Model z już obliczonym current_age, bez odświeżenia i wyjątków stale.\ncurrent_age='+age+' s; freshness_lifetime='+lifetime+' s; dalszy upływ='+delay+' s.';
 add('Świeżość '+(i+1)+' — jaki stan wynika z porównania wieku?',fresh?'fresh':'stale',['fresh','stale','automatycznie no-store','niepoprawny ETag'],'Fresh wtedy, gdy lifetime > current_age.',code);
 add('Świeżość '+(i+1)+' — ile sekund pozostało do granicy?',remaining,pomylki(remaining,[lifetime,age,lifetime-age,lifetime+age,later,delay]),'remaining=max(0,lifetime-age).',code);
 add('Świeżość '+(i+1)+' — jaki wiek po wskazanym upływie?',nextAge,pomylki(nextAge,[age,delay,Math.abs(age-delay),lifetime,lifetime+delay]),'Bez odświeżenia dodaj czas do wieku.',code);
 add('Świeżość '+(i+1)+' — ile świeżości pozostanie potem?',later,pomylki(later,[remaining,lifetime-delay,lifetime-nextAge,nextAge,lifetime+nextAge]),'Ponownie policz maksimum z zera i lifetime minus nowy wiek.',code);
 ex('Świeżość '+(i+1)+' — policz oba stany i pozostały czas.\n'+code,'Równość oznacza stale.', 'Początkowo '+(fresh?'fresh':'stale')+', pozostaje '+remaining+' s. Potem age '+nextAge+' s i remaining '+later+' s.');
});
[
 ['Czy no-cache oznacza zakaz przechowania?', 'Nie','Tak, to dokładnie no-store','Tylko dla JSON','Tylko w HTTP/1.1','Niekwalifikowane no-cache wymaga walidacji przed użyciem.'],
 ['Czy private oznacza, że treść jest szyfrowana?', 'Nie','Tak, to szyfr','Tylko dla HTTPS','Zawsze przy ETag','Private dotyczy shared cache.'],
 ['Czy 304 ma nowe message body?', 'Nie','Tak, całe poprzednie','Zawsze 304 B','Tylko jeden bajt','Klient korzysta z istniejącej reprezentacji.'],
 ['Co oznacza stale?', 'Minęła granica świeżości według właściwego obliczenia','Treść na pewno uległa zmianie','Serwer nie istnieje','Konto zostało usunięte','Stale nie dowodzi zmiany wartości zasobu.'],
 ['Czy świeża odpowiedź jest automatycznie właściwa dla każdego użytkownika?', 'Nie','Tak','Tylko z gzip','Wyłącznie przy GET','Wariant, uprawnienia i reguły ponownego użycia nadal mają znaczenie.'],
 ['Jaka dyrektywa dotyczy lifetime shared cache?', 's-maxage','charset','Secure','Path','W odpowiednim zakresie s-maxage ma pierwszeństwo przed max-age.'],
 ['Co może zmniejszyć transfer bez usunięcia samego żądania do serwera?', 'Walidacja z 304','Wyłącznie no-store','Dodanie losowego Host','Zmiana portu','Oszczędność body nie oznacza braku komunikacji.'],
 ['Czy If-Match i If-None-Match mają identyczne reguły porównania?', 'Nie','Tak','Tylko przy statusie 200','Wyłącznie dla JSON','Silne porównanie i słabe porównanie mają odrębne zastosowania.'],
 ['Czy ETag musi być skrótem pliku obliczonym przez klienta?', 'Nie, to etykieta nadana przez serwer według właściwych reguł','Tak, zawsze SHA-256','Tylko MD5','To zawsze data UTC','Nie zakładaj konkretnej konstrukcji etykiety.'],
 ['Czy każdą odpowiedź 200 można bezwarunkowo zapisać we wspólnym cache?', 'Nie','Tak','Tylko jeśli jest krótka','Zawsze po logowaniu','Znaczenie mają reguły cache i żądania.'],
 ['Co trzeba znać przy diagnozie Vary?', 'Istotne pola żądania oraz zapisany wariant','Wyłącznie hasło','Tylko typ dysku','Wyłącznie rozmiar okna TCP','Dopasowanie wariantu jest częścią użycia kopii.'],
 ['Czy Set-Cookie zawsze uniemożliwia shared cache?', 'Nie, potrzebna jest właściwa polityka','Tak, automatycznie w każdym cache','Tylko z Lax','Wyłącznie na Linuksie','Nie opieraj poufności na samym wydaniu cookie.'],
 ['Co zrobić z 304 bez dostępnej kopii?', 'Rozstrzygnąć stan klienta i uzyskać właściwą reprezentację zgodnie z kontraktem','Zapisać pusty plik jako poprawny raport','Wymyślić body','Użyć danych innego konta','Wynik walidacji wymaga właściwych wcześniejszych danych.'],
 ['Czy każde ponowne użycie wymaga pytania origin?', 'Nie, fresh odpowiedź może być użyta zgodnie z regułami','Tak, bez wyjątków','Tylko gdy nie ma ETag','Wyłącznie dla HTML','Rozdziel fresh hit od walidacji.'],
 ['Czy rozmiar body 0 przy 304 dowodzi, że raport jest pusty?', 'Nie','Tak','Tylko dla JSON','Zawsze przy ETag v1','Nie otrzymano nowego body.'],
 ['Co mierzyć dla korzyści cache?', 'Trafienia, walidacje, bajty, opóźnienia i zgodność danych','Tylko liczbę nagłówków','Wyłącznie liczbę użytkowników','Tylko rozmiar cookie','Korzyść powinna zachować poprawność i izolację.'],
 ['Czy pamięć DNS i cache HTTP to ta sama warstwa?', 'Nie','Tak','Tylko w przeglądarce','Zawsze w JVM','Dotyczą innych danych, kluczy i reguł.'],
 ['Czy poprawny ETag gwarantuje prawo odczytu zasobu?', 'Nie','Tak','Tylko jeśli jest silny','Wyłącznie z max-age','Autoryzacja pozostaje osobnym warunkiem.'],
 ['Jaki jest wynik lokalnego labu po zmianie v1 na v2?', 'Warunkowy GET ze starym ETag dostaje 200 z nowymi danymi','Zawsze 304 bez względu na stan','Obowiązkowo 401','Automatyczne usunięcie serwera','Asercja pokazuje nową reprezentację.'],
 ['Co powinien zawierać odbiór polityki prywatności cache?', 'Próby różnych kont i perspektyw zgodne z wymaganiem','Wyłącznie jeden GET administratora','Tylko pomiar DNS','Wyłącznie tekst dyrektywy w dokumentacji','Weryfikuj zachowanie właściwych pośredników i klientów.']
].forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
const output=process.argv[2]||'src/main/resources/content/_ns_06_http/06_HttpCachingAndConditionalRequests.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(a=>a.length)&&JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz}))throw new Error('Inna treść');
writeLesson(output,theory,exercises,quiz);
writeSvgs('frontend/public/lesson-assets/netsec',images);
