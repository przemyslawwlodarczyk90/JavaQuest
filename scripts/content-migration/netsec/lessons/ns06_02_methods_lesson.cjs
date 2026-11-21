const fs=require('node:fs');
const {quizBuilder,exerciseBuilder,writeLesson,C,svg,text,box,line,writeSvgs}=require('./lib.cjs');
const img=(file,imageAlt)=>({image:'netsec/'+file,imageAlt});
const b=(type,heading,body,extra={})=>({type,heading,body,code:null,...extra});
const theory=[
 b('INTRO','Timeout po zapisie nie rozstrzyga wyniku','Klient Atlas wysłał utworzenie raportu. Serwer zapisał zadanie, lecz odpowiedź nie wróciła przed deadline klienta. Ponowienie może wykonać drugi zapis. W tej lekcji zaprojektujesz decyzję o retry na podstawie semantyki metody, kontraktu operacji i dostępnych dowodów.'),
 b('DEFINITION','Safe i idempotent to dwie właściwości','**Safe** oznacza metodę o zasadniczo odczytowej semantyce, w której klient nie prosi o zmianę stanu. Dodatkowe logowanie lub statystyki mogą nadal powstawać.\n\n**Idempotent** oznacza, że zamierzony skutek wielu identycznych żądań jest taki jak jednego. Odpowiedzi, logi i znaczniki czasu mogą się różnić. Oceniaj znaczenie operacji, nie liczbę wykonanych instrukcji.'),
 b('ANALOGY','Ustaw wartość i dodaj kolejną rzecz','Ustawienie stanu na „zamknięty” może pozostawić ten sam stan po powtórzeniu. Polecenie „dodaj nowy raport” może za każdym razem tworzyć inny identyfikator. Nazwa endpointu powinna odpowiadać semantyce metody i kontraktowi serwera.'),
 b('VISUAL_EXAMPLE','Mapa metod','GET, HEAD, OPTIONS i TRACE mają safe semantics. Safe metody są idempotent. PUT i DELETE są idempotent, lecz nie są safe. POST i PATCH nie mają ogólnej gwarancji idempotencji. TRACE bywa wyłączony; jego istnienie w semantyce nie jest zaleceniem uruchamiania go w środowisku.',
  img('ns06-02-matrix.svg','Tabela metod rozdziela safe od idempotent. PUT i DELETE są idempotent bez safe. POST i PATCH zależą od kontraktu, bez ogólnej gwarancji.')),
 b('CODE_BASIC','Dwa identyczne PUT','W modelu ustawiasz cały docelowy stan zasobu pod znanym URI. Jeżeli istnieje, serwer może odpowiedzieć np. 200 albo 204, a dla utworzenia 201. Metoda nie gwarantuje identycznego kodu za każdym razem.',
  {code:'PUT /reports/42 HTTP/1.1\nHost: api.example.test\nContent-Type: application/json\n\n{"kind":"monthly"}\n\nPowtórzenie tej samej reprezentacji pod /reports/42\nma ten sam zamierzony skutek: zasób ma wskazany stan.'}),
 b('CODE_PRACTICAL','Model ponowienia uruchomiony lokalnie','Program nie otwiera sieci i nie wykonuje prawdziwych płatności. Pokazuje różnicę stanu, audytu i odpowiedzi, a także kontrakt klucza dla kontrolowanego POST. Model jest jednowątkowy, trzyma stan w pamięci i służy wyłącznie nauce semantyki.',
  {code:'python scripts/content-migration/netsec/lessons/ns06_02_retry_semantics_lab.py\n\nPUT x2: 1 zasób, 2 zdarzenia audytu\nPOST x2 bez kontraktu deduplikacji: 2 różne zasoby\nDELETE x2: 204, 404; stan docelowy nadal brak zasobu\nPOST z kluczem w modelu: 1 wynik dla tej samej treści\nInna treść pod tym samym kluczem: REJECT\nRESULT: OK'}),
 b('STEP_BY_STEP','Zbadaj utraconą odpowiedź','1. Zapisz identyfikator żądania i ostatni znany etap.\n2. Ustal, czy żądanie mogło dotrzeć do serwera.\n3. Sprawdź status operacji po istniejącym identyfikatorze, jeżeli API to umożliwia.\n4. Oceń metodę i udokumentowany kontrakt ponowień.\n5. Uwzględnij warunki, limit prób i deadline całej operacji.\n6. Przy retry zachowaj właściwy klucz operacji i treść.\n7. Zweryfikuj wynik końcowy.',
  img('ns06-02-unknown.svg','Po zapisaniu zadania odpowiedź może zginąć. Klient zna timeout, a serwer może już znać sukces. Weryfikacja statusu lub kontraktu poprzedza retry.')),
 b('DEFINITION','DELETE i zmienne odpowiedzi','Pierwsze DELETE może usunąć zasób i zwrócić 204. Drugie może zwrócić 404, ponieważ zasobu już nie ma. Oba zachowania pozostawiają zamierzony stan „brak zasobu”. Konkretne API może przyjąć inną politykę odpowiedzi.'),
 b('DEFINITION','PATCH zależy od treści operacji','PATCH opisuje częściową zmianę. „Ustaw status na done” może być idempotentne w danym kontrakcie. „Zwiększ licznik o 1” zwykle nie jest. Sam wybór PATCH nie daje ogólnej gwarancji bezpiecznego ponawiania.'),
 b('USAGE','Klucz idempotencji i deduplikacja','Jeżeli API definiuje taki kontrakt dla POST, klient nadaje identyfikator jednej logicznej operacji i zachowuje go przy retry. Serwer musi powiązać go z właściwą tożsamością, zakresem i treścią, określić czas ważności oraz stan operacji.\n\nWspółbieżne próby i częściowy zapis wymagają spójności efektu oraz wpisu deduplikacji. Sama mapa w pamięci jednego procesu nie rozwiązuje tego w klastrze.',
  img('ns06-02-key.svg','Dwa ponowienia jednej operacji używają tego samego klucza i treści. Serwer zwraca istniejący wynik według kontraktu; nowa treść wymaga oddzielnej decyzji.')),
 b('PITFALL','Idempotencja nie chroni przed cudzą zmianą','Powtórzone PUT może nadpisać nowszy stan innego klienta. Gdy API obsługuje warunki reprezentacji, If-Match z ETag pozwala odmówić nieaktualnej modyfikacji. Dla niespełnionego warunku typowym wynikiem jest 412. Osobna lekcja rozwinie ETag i cache.'),
 b('CODE_WRONG','Błąd tworzenia nowej operacji po każdym timeout','Ten schemat tworzy nowy klucz przy ponowieniu. Serwer może widzieć odrębne logiczne operacje i zgodnie z kontraktem wykonać każdą.',
  {code:'for attempt in range(3):\n    key = new_random_key()  # BŁĄD dla retry tej samej operacji\n    send_create_report(key=key, body=payload)'}),
 b('CODE_RIGHT','Zachowaj tożsamość operacji','Pseudokod zakłada, że API ma jawny kontrakt kluczy i limitów. Ogranicz liczbę prób oraz czas. Nie traktuj każdej odmowy biznesowej jak błędu transportowego.',
  {code:'key = new_random_key()  # raz dla logicznej operacji\nfor attempt in bounded_attempts(deadline):\n    result = send_create_report(key=key, body=payload)\n    if result.is_final:\n        return result\n    # Następny krok wynika z kontraktu API i pozostałego czasu.\n    wait_according_to_policy()\n\n# W systemie wieloprocesowym serwer musi atomowo skoordynować\n# deduplikację i skutek. Ten pseudokod tego nie implementuje.',
   ...img('ns06-02-precondition.svg','Klient otrzymał ETag v1, a zasób zmienił się do v2. If-Match v1 pozwala odmówić nadpisania nieaktualnym stanem.')} ),
 b('SUMMARY','Karta decyzji o retry','Zapisz metodę, zamierzony skutek, wiedzę o wykonaniu, identyfikator operacji, kontrakt klucza, ewentualne warunki i limit czasu. Rozdziel safe, idempotent oraz możliwość ponowienia w konkretnym stanie.\n\nŹródła\n- RFC 9110, sekcje 9 i 13 — https://www.rfc-editor.org/rfc/rfc9110.html\n- RFC 5789, PATCH — https://www.rfc-editor.org/rfc/rfc5789.html\n\nDane raportów i przebiegi programu są lokalnymi przykładami.')
];
const {quiz,add}=quizBuilder(60602);
const {exercises,ex}=exerciseBuilder();

const methods=[
 ['GET',true,true,'Uzyskanie wybranej reprezentacji','Odczyt o safe semantics','Zwrócona reprezentacja odpowiada żądanemu zasobowi'],
 ['HEAD',true,true,'Metadane jak dla GET bez message body','Odpowiedź bez message body','Klient nie oczekuje body mimo przekazanych metadanych długości'],
 ['OPTIONS',true,true,'Uzyskanie informacji o możliwościach komunikacji','Pytanie o dostępne możliwości','Odpowiedź jest interpretowana jako informacja o możliwościach celu'],
 ['TRACE',true,true,'Diagnostyczne odtworzenie odebranego żądania','Metoda diagnostyczna często wyłączona','Polityka środowiska określa, czy obsługa jest włączona'],
 ['PUT',false,true,'Utworzenie albo zastąpienie stanu pod wskazanym URI','Docelowy stan wskazanej reprezentacji','Powtórzenie tej samej reprezentacji pozostawia ten sam zamierzony stan'],
 ['DELETE',false,true,'Usunięcie powiązania zasobu wskazanego URI','Docelowy brak zasobu według kontraktu','Kolejne wywołanie może dać inny status przy tym samym stanie końcowym'],
 ['POST',false,false,'Przetworzenie treści według semantyki zasobu docelowego','Brak ogólnej gwarancji idempotencji POST','Kontrakt zasobu określa skutki ponowienia'],
 ['PATCH',false,false,'Zastosowanie częściowej zmiany do zasobu','Idempotencja zależy od opisanej zmiany','Kontrakt formatu i operacji rozstrzyga zachowanie przy ponowieniu']
];
methods.forEach(([method,safe,idem,purpose,property,evidence])=>{
 add(method+' — czy standardowa semantyka jest safe?',safe?'Tak':'Nie',['Tak','Nie','Tylko na IPv6','Zależy wyłącznie od User-Agent'],'Safe opisuje zamierzone znaczenie, a nie całkowity brak efektów ubocznych.');
 add(method+' — czy metoda ma ogólną semantykę idempotent?',idem?'Tak':'Nie',['Tak','Nie','Tylko gdy status jest 200','Zależy wyłącznie od portu'],'Safe metody oraz PUT i DELETE są idempotent. POST i PATCH nie mają ogólnej gwarancji.');
 add(method+' — jaki cel najlepiej oddaje semantykę?',purpose,methods.filter(m=>m[0]!==method).map(m=>m[3]),'Dobierz operację do standardowego znaczenia metody.');
 add(method+' — która własność pasuje do tej metody?',property,methods.filter(m=>m[0]!==method).map(m=>m[4]),'Własność dotyczy semantyki metody, a nie samego statusu.');
 add(method+' — jakie kryterium należy sprawdzić w odbiorze?',evidence,methods.filter(m=>m[0]!==method).map(m=>m[5]),'Sprawdź rzeczywisty kontrakt obsługi tej metody.');
 ex(method+' — zapisz cel, safe, idempotent i dowód odbioru.','Oddziel właściwość metody od odpowiedzi pojedynczej próby.',purpose+'. Safe: '+safe+'. Idempotent ogólnie: '+idem+'. '+evidence+'.');
});
const cases=[
 ['Raport pod znanym URI','Identyczny PUT do /reports/42 wykonano dwa razy. Każde zdarzenie zapisano w audycie.',
  'Stan jednego zasobu może być taki sam przy dwóch wpisach audytu','Porównać zamierzony stan zasobu zamiast wymagać jednego logu','Zasób ma oczekiwaną reprezentację','Idempotencja wymaga dokładnie jednego wpisu w logu'],
 ['Kasowanie','DELETE zwrócił 204, a powtórzenie dało 404. Zasobu nie ma.',
  'Różne odpowiedzi mogą zachować idempotentny skutek','Sprawdzić końcowy brak zasobu według kontraktu','Po obu próbach zasób pozostaje usunięty','Dwa różne statusy zawsze łamią idempotencję'],
 ['Tworzenie bez deduplikacji','Dwa POST do kolekcji utworzyły raporty o różnych ID.',
  'POST nie ma ogólnej gwarancji idempotencji','Sprawdzić kontrakt tworzenia i możliwość identyfikacji operacji','Ponowienie jest oceniane zgodnie z kontraktem tworzenia','Każdy POST wolno ponawiać bez dodatkowych warunków'],
 ['Jeden klucz','Ponowiony POST ma ten sam klucz i identyczną treść w API z kontraktem deduplikacji.',
  'Dwie próby mogą odnosić się do tej samej logicznej operacji','Odczytać istniejący wynik zgodnie z kontraktem','Powstaje jeden zamierzony wynik operacji','Każda próba musi dostać nowy klucz'],
 ['Inna treść','Ten sam klucz użyto dla dwóch różnych parametrów w API wymagającym zgodności treści.',
  'Kontrakt klucza został naruszony','Odrzucić niespójne ponowienie zgodnie z kontraktem','Druga treść nie zostaje cicho potraktowana jako pierwsza','Serwer powinien dowolnie mieszać obie treści'],
 ['Nieaktualny klient','Klient pobrał v1, inny klient zapisał v2, pierwszy wysyła zmianę z If-Match v1.',
  'Warunek może chronić przed nadpisaniem nowszego stanu','Zweryfikować warunek i zwrócić odmowę, gdy jest niespełniony','Aktualna v2 nie jest nadpisana przez nieaktualną próbę','Idempotencja PUT sama gwarantuje ochronę przed cudzą zmianą'],
 ['Zwiększenie licznika','PATCH dodaje 1 do wartości, a dwie identyczne próby dają dwa przyrosty.',
  'Treść tej częściowej zmiany nie jest idempotentna','Ustalić kontrakt ponowienia tej operacji','Klient nie powtarza nieznanego wyniku bez określonej ochrony','Sama nazwa PATCH zapewnia identyczny skutek dowolnej liczby prób'],
 ['Ustawienie statusu','PATCH według kontraktu ustawia status na done, a ponowienie zostawia done.',
  'Ta konkretna operacja może być idempotentna','Sprawdzić też powiązane skutki i warunki kontraktu','Ponowienie nie dodaje niezamierzonych efektów','Każdy PATCH musi być nieidempotentny w każdej aplikacji'],
 ['Brak odpowiedzi','Po wysłaniu operacji klient ma timeout, a wynik serwera jest nieznany.',
  'Przekroczenie terminu nie dowodzi braku zapisu','Sprawdzić status po identyfikatorze albo jawny kontrakt retry','Wynik logicznej operacji jest rozstrzygnięty','Timeout zawsze oznacza, że serwer niczego nie wykonał'],
 ['Równoległe próby','Dwie instancje backendu jednocześnie dostały ten sam klucz logicznej operacji.',
  'Wymagana jest koordynacja deduplikacji i skutku','Sprawdzić atomowość oraz zachowanie przy częściowej awarii','Jedna logiczna operacja ma spójny wynik przy równoległych żądaniach','Mapa lokalna jednego procesu automatycznie rozwiązuje problem klastra']
];
cases.forEach(([name,obs,meaning,action,result,falseClaim],i)=>{
 const tag='Incydent retry '+(i+1)+' — '+name;
 const other=col=>cases.filter(row=>row[0]!==name).map(row=>row[col]);
 add(tag+': jaki wniosek pasuje?',meaning,other(2),'Wniosek wynika z zamierzonego skutku i kontraktu.',obs);
 add(tag+': jaki krok wykonać?',action,other(3),'Czynność powinna sprawdzać konkretny kontrakt operacji.',obs);
 add(tag+': który wynik potwierdzi poprawność?',result,other(4),'Odbiór dotyczy logicznej operacji i stanu po próbach.',obs);
 add(tag+': który wniosek jest błędny?',falseClaim,[meaning,action,result],'Ten wniosek przypisuje gwarancję, której w opisie nie ma.',obs);
 ex(tag+' — zapisz znaczenie obserwacji, następny krok i kryterium odbioru.\n'+obs,'Oddziel wynik próby od skutku logicznej operacji.',meaning+'. '+action+'. Oczekiwany wynik: '+result+'.');
});
const conceptual=[
 ['Co oznacza idempotencja?', 'Ten sam zamierzony skutek wielu identycznych żądań jak jednego','Identyczne bajty każdej odpowiedzi','Brak jakichkolwiek wpisów w audycie','Zawsze status 200','Oceniamy zamierzony skutek dla serwera.'],
 ['Czy safe wyklucza zapis metryk?', 'Nie','Tak, każda metryka narusza safe','Tylko dla HEAD','Tylko dla OPTIONS','Safe dotyczy żądanej semantyki, a serwer może wykonywać uboczne logowanie.'],
 ['Czy GET /delete-all powinien usuwać dane na życzenie klienta?', 'Nie, takie znaczenie łamie safe semantics GET','Tak, nazwa URI wszystko uzasadnia','Tak, przy query confirm=true','Tylko po HTTPS','Metoda powinna odpowiadać zamierzonemu działaniu.'],
 ['Jaki jest sens zachowania klucza przy retry POST w odpowiednim API?', 'Zachowanie tożsamości jednej logicznej operacji','Zmiana użytkownika','Zaszyfrowanie wszystkich pól','Wymuszenie statusu 200','Kontrakt może wiązać wynik z kluczem oraz treścią.'],
 ['Czy standardowa semantyka POST wystarcza do automatycznego retry po dowolnym timeout?', 'Nie','Tak, jeśli dane są JSON','Tak, każdy timeout unieważnia zapis','Tylko przy porcie 443','Potrzebna jest dodatkowa wiedza o wykonaniu lub kontrakcie.'],
 ['Dlaczego nowy klucz przy każdym retry może być błędem?', 'Serwer zobaczy różne operacje','Nowy klucz zawsze usuwa poprzedni','Każdy klucz działa tylko przez TCP','HTTP nie akceptuje żadnych identyfikatorów','Klucz powinien reprezentować logikę, a nie liczbę prób.'],
 ['Co powinno określać API obsługujące klucze operacji?', 'Zakres klucza, treść, czas ważności i stan wyniku','Tylko kolor strony','Wyłącznie nazwę metody','Wyłącznie liczbę serwerów','Bez tych reguł nie da się spójnie ocenić powtórzenia.'],
 ['Czy model jednowątkowy w pamięci dowodzi poprawności rozwiązania w klastrze?', 'Nie','Tak, w każdym przypadku','Tak, jeżeli używa Pythona','Tylko przy dwóch wątkach','Współbieżność, trwałość i atomowość wymagają odrębnego projektu.'],
 ['Co może się stać przy zapisie efektu bez trwałego wpisu deduplikacji?', 'Ponowienie po awarii może wykonać drugi skutek','Zawsze cofnie się pierwszy skutek','Znika potrzeba klucza','Każdy POST zmienia się w GET','Stan deduplikacji i efekt muszą być odpowiednio skoordynowane.'],
 ['Czy idempotent PUT sam rozwiązuje utraconą aktualizację?', 'Nie','Tak, nigdy nie nadpisuje cudzych zmian','Tak, gdy zwraca 204','Wyłącznie przy UTF-8','Warunki wersji lub inna kontrola współbieżności są osobnym mechanizmem.'],
 ['Jaki status typowo oznacza niespełnione If-Match?', '412','200','201','100','Precondition Failed opisuje niespełniony warunek żądania.'],
 ['Co powinien określać budżet retry?', 'Limit prób oraz deadline całej operacji','Tylko liczbę liter URI','Jedynie czas DNS','Wyłącznie status ostatniego logowania','Ponowienia także zużywają czas i zasoby.'],
 ['Czy błąd autoryzacji należy traktować jak przejściową stratę pakietu?', 'Nie, wymaga rozróżnienia przyczyn i kontraktu','Tak, ponawiaj bez końca','Zawsze trzy razy bez zmiany','Wyłącznie dla POST','Nie każda odmowa jest przejściową awarią transportową.'],
 ['Dlaczego sprawdzenie statusu po ID pomaga przy timeout?', 'Może rozstrzygnąć nieznany wynik już rozpoczętej operacji','Automatycznie cofa zapis','Wymusza nowy klucz','Zamienia POST w DNS','Jeżeli API to udostępnia, użyj identyfikacji operacji.'],
 ['Czy odpowiedź 202 zawsze oznacza ukończenie zadania?', 'Nie, oznacza przyjęcie do przetwarzania','Tak, raport jest już gotowy','Tak, dane są już zapisane na zawsze','Tylko gdy jest JSON','Kontrakt powinien określać dalszą obserwację statusu.'],
 ['Jaką treść ma odpowiedź HEAD?', 'Zero bajtów message body','Zawsze całe body GET','Pierwsze 100 bajtów','Jeden chunk','HEAD służy metadanym bez transferu message body.'],
 ['Co oznacza safe dla automatycznego odczytu przez klienta?', 'Zamierzona semantyka jest odczytowa','Każda implementacja może dowolnie usuwać dane','Każdy odczyt musi ominąć autoryzację','Żądanie nie może mieć logów','Autoryzacja i poprawność implementacji nadal są wymagane.'],
 ['Czy ten sam rezultat JSON dowodzi idempotencji całej operacji?', 'Nie, trzeba sprawdzić również zamierzony skutek','Tak, JSON jest jedynym stanem','Tak, przy statusie 200','Tylko gdy kolejność pól jest taka sama','Możliwe są różne efekty uboczne przy tej samej odpowiedzi.'],
 ['Jak połączyć audyt różnych prób z jedną operacją?', 'Stałe ID logicznej operacji i odrębne ID prób','Nowe niepowiązane ID przy każdym kliknięciu','Usunięcie wszystkich logów','Zapisywanie sekretów w kluczu','Dwa poziomy identyfikacji pomagają rozliczać ponowienia.'],
 ['Co stanowi dobry odbiór poprawki retry?', 'Próba pojedyncza, utracona odpowiedź, powtórzenie i równoległe wywołania według kontraktu','Wyłącznie jeden udany GET','Sam nowy nagłówek w logu','Tylko odświeżenie strony','Test powinien obejmować sytuacje, w których powstawał dodatkowy skutek.']
];
conceptual.forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
if(conceptual.length!==20)throw new Error('Pojęcia retry: '+conceptual.length);
[
 ['Uruchom model ponowień lokalnie.','Program używa wyłącznie pamięci.','Oczekuj jednego zasobu po dwóch PUT, dwóch po POST bez klucza, 204 i 404 po DELETE oraz jednego wyniku z tym samym kluczem.'],
 ['Wyjaśnij dwa wpisy audytu po idempotent PUT.','Oddziel efekt biznesowy od obserwacji.','Każda próba może być zalogowana. Stan zasobu po identycznych PUT może pozostać ten sam.'],
 ['Rozpisz utratę odpowiedzi po utworzeniu raportu.','Stan serwera i wiedza klienta osobno.','Serwer mógł utworzyć raport. Klient zna tylko timeout. Status operacji lub kontrakt retry rozstrzyga następny krok.'],
 ['Zaprojektuj dane kontraktu klucza.','Uwzględnij treść i tożsamość.','Zakres konta i operacji, powiązanie treści, czas ważności, stan w toku, wynik oraz reguła kolizji.'],
 ['Przygotuj scenariusz częściowej awarii.','Efekt zapisany, wpis deduplikacji nieutrwalony.','Po restarcie powtórzenie nie może nieświadomie wykonać drugiego efektu. Zweryfikuj atomowość albo procedurę uzgadniania.'],
 ['Zaplanuj test równoległych prób.','Ten sam klucz i treść.','Kontrolowane równoległe żądania mają doprowadzić do jednego wyniku logicznego, zgodnie z kontraktem stanów w toku.'],
 ['Zaplanuj odbiór If-Match.','Użyj dwóch klientów.','A odczytuje v1, B zapisuje v2, A próbuje v1. Serwer odmawia nieaktualnej modyfikacji.'],
 ['Odróżnij PATCH ustawiający wartość i zwiększający licznik.','Powtórz tę samą treść.','Ustawianie może mieć idempotentny skutek, zwiększenie może za każdym razem dodać 1.'],
 ['Wyjaśnij, czemu retry musi mieć deadline.','Sprawdź wpływ na użytkownika i serwer.','Nieograniczone próby mogą trwać bez końca i obciążać usługę. Ustal limit całej operacji i warunki kolejnej próby.'],
 ['Oceń GET usuwający raport.','Porównaj z safe.','Operacja usuwania żądana przez klienta nie odpowiada semantyce GET. Dobierz metodę i autoryzację do zamierzonej zmiany.'],
 ['Przygotuj audyt bez sekretów.','Oddziel ID operacji i próby.','Zapisz oba ID, metodę, czas, wynik i etap. Nie umieszczaj sekretów użytkownika w identyfikatorze.'],
 ['Przygotuj notatkę po naprawie podwójnego raportu.','Stan i liczba logicznych wyników.','Opis kontraktu, test pierwszej próby, utraconej odpowiedzi, ponowienia, odmiennej treści i współbieżności oraz znane ograniczenia.']
].forEach(row=>ex(...row));
const output=process.argv[2]||'src/main/resources/content/_ns_06_http/02_MethodsSemanticsAndIdempotency.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(items=>items.length)
    && JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz})){
  throw new Error('Lekcja ma inną treść: '+output);
}
writeLesson(output,theory,exercises,quiz);

const files={};
{
 let body=text(28,34,'Safe i idempotent — różne własności',{bold:true,size:22});
 body+=text(44,75,'Metoda',{bold:true,size:17})+text(320,75,'Safe',{bold:true,size:17})+text(570,75,'Idempotent ogólnie',{bold:true,size:17});
 methods.forEach(([name,safe,idem],i)=>{
  const y=93+i*43;
  body+=box(24,y,852,36,i%2?C.card:C.netFill,C.line,4)
   +text(44,y+25,name,{mono:true,bold:true,size:16})
   +text(320,y+25,safe?'tak':'nie',{fill:safe?C.ok:C.no,bold:true,size:16})
   +text(570,y+25,idem?'tak':'brak gwarancji',{fill:idem?C.ok:C.host,bold:true,size:16});
 });
 body+=text(28,466,'Konkretna operacja POST lub PATCH może mieć dodatkowy kontrakt ponowień.',{size:15});
 files['ns06-02-matrix.svg']=svg(900,492,'Tabela safe i idempotent dla ośmiu metod HTTP',body);
}
{
 let body=text(28,34,'Ta sama chwila, różna wiedza',{bold:true,size:22});
 body+=box(24,74,370,162,C.hostFill,C.host)
  +text(44,110,'Klient',{bold:true,size:21})
  +text(44,153,'Wysłał utworzenie raportu',{size:17})
  +text(44,185,'Timeout: wynik nieznany',{bold:true,size:17});
 body+=box(506,74,370,162,C.okFill,C.ok)
  +text(526,110,'Serwer',{bold:true,size:21})
  +text(526,153,'Zapisał raport i ID',{size:17})
  +text(526,185,'Odpowiedź nie dotarła',{bold:true,size:17});
 body+=line(402,144,496,144,{arrow:true});
 body+=box(24,272,852,70,C.netFill,C.net)
  +text(44,302,'Sprawdź status po ID lub użyj jawnego kontraktu retry.',{bold:true,size:18})
  +text(44,328,'Przekroczenie limitu klienta nie cofa automatycznie skutku na serwerze.',{size:15});
 files['ns06-02-unknown.svg']=svg(900,369,'Timeout klienta może współistnieć z zakończonym zapisem na serwerze',body);
}
{
 let body=text(28,34,'Jedna logiczna operacja przy dwóch próbach',{bold:true,size:21});
 const columns=[
 ['Klient','Próba 1: klucz K','Próba 2: klucz K'],
 ['Kontrakt serwera','Tożsamość i zakres','Ta sama treść'],
 ['Wynik','Jedna operacja','Wspólny rezultat']
 ];
 columns.forEach(([h,a,b],i)=>{
  const x=24+i*292;
  body+=box(x,74,268,150,i===2?C.okFill:C.card,i===2?C.ok:C.line)
   +text(x+16,110,h,{bold:true,size:18})+text(x+16,154,a,{size:16})+text(x+16,185,b,{size:16});
  if(i<2)body+=line(x+270,149,x+290,149,{arrow:true});
 });
 body+=text(28,267,'Współbieżność i awarie wymagają spójnego zapisu deduplikacji oraz efektu.',{size:15});
 files['ns06-02-key.svg']=svg(900,296,'Klucz wiąże próby tej samej treści z jedną logiczną operacją według kontraktu',body);
}
{
 let body=text(28,34,'Ochrona przed nadpisaniem nieaktualnym stanem',{bold:true,size:21});
 const rows=[
 ['A odczytuje','Reprezentacja z ETag v1',C.netFill,C.net],
 ['B zmienia','Zasób ma teraz ETag v2',C.hostFill,C.host],
 ['A próbuje zapisać','If-Match: v1 nie pasuje do v2',C.card,C.line],
 ['Serwer odmawia','412 — warunek niespełniony',C.okFill,C.ok]
 ];
 rows.forEach(([h,t,fill,stroke],i)=>{
  const y=65+i*72;
  body+=box(24,y,852,61,fill,stroke)+text(44,y+27,h,{bold:true,size:17})
   +text(360,y+37,t,{size:17});
 });
 files['ns06-02-precondition.svg']=svg(900,375,'Warunek If-Match może odmówić nadpisania zmienionej reprezentacji',body);
}
writeSvgs('frontend/public/lesson-assets/netsec',files);
