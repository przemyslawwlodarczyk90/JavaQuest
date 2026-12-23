const fs=require('node:fs');
const {quizBuilder,exerciseBuilder,writeLesson,C,svg,text,box,line,writeSvgs}=require('./lib.cjs');
const images={};
function diagram(file,title,panels,note){
 let body=text(28,34,title,{bold:true,size:21});
 panels.forEach(([heading,...rows],i)=>{
  const x=24+i*292;
  body+=box(x,70,268,164,[C.netFill,C.hostFill,C.okFill][i],[C.net,C.host,C.ok][i])
   +text(x+16,104,heading,{bold:true,size:18});
  rows.forEach((row,j)=>{body+=text(x+16,141+j*27,row,{size:15});});
  if(i<2)body+=line(x+270,151,x+290,151,{arrow:true});
 });
 if(note)body+=text(28,273,note,{size:15});
 images[file]=svg(900,298,title,body);
 return {image:'netsec/'+file,imageAlt:title+'. '+panels.map(p=>p.join(' — ')).join('. ')};
}
const b=(type,heading,body,extra={})=>({type,heading,body,code:null,...extra});
const theory=[
 b('INTRO','Ten sam raport w dwóch reprezentacjach','Atlas udostępnia raport jako JSON albo tekst i czasem kompresuje odpowiedź. Rozdzielisz wybór typu, wybór kodowania, długość bajtów i wariant w cache. Lokalny eksperyment koduje 1100 B powtarzalnego tekstu do gzip i odtwarza oryginał. Wynik kompresji zależy od danych, więc zmierzysz również przypadek małej treści.'),
 b('DEFINITION','Cztery pola, cztery role','Accept wyraża preferencje typów odpowiedzi. Content-Type opisuje faktyczną reprezentację tej wiadomości. Accept-Encoding dotyczy dopuszczanych kodowań treści, a Content-Encoding wskazuje zastosowane kodowanie. Nie utożsamiaj ich z Transfer-Encoding, który ma osobne znaczenie dla transferu HTTP/1.1.'),
 b('ANALOGY','Język dokumentu i sposób zapakowania','Klient może wybrać dokument tekstowy albo strukturalny, a gotowy dokument może być zapakowany. Odbiorca musi najpierw poprawnie wydzielić przesyłane bajty, a potem zdjąć opakowanie i zinterpretować format.'),
 b('VISUAL_EXAMPLE','Przebieg odpowiedzi gzip','Przykładowy tekst ma 1100 B UTF-8. W zmierzonym przebiegu gzip miał 42 B. Nagłówek długości opisuje zakodowane bajty.',
  diagram('ns06-04-pipeline.svg','Od reprezentacji do przesyłanych bajtów',[
   ['Reprezentacja','1100 B UTF-8','Content-Type: text/plain'],
   ['Kodowanie','gzip → 42 B','Content-Encoding: gzip'],
   ['Wiadomość','Content-Length: 42','Dekodowanie u klienta']
  ],'Wynik 42 B pochodzi z lokalnego eksperymentu i powtarzalnego tekstu.')),
 b('DEFINITION','Quality value i preferencja','Waga q mieści się od 0 do 1. Brak q oznacza 1, a q=0 wyklucza dopasowaną opcję. Bardziej szczegółowy media range wpływa na ocenę konkretnego typu. Serwer uwzględnia też swoje możliwości i politykę.\n\nW zadaniach liczbowych używamy tylko dokładnych typów application/json i text/plain. Przy równych wagach kontrakt ćwiczenia wybiera JSON. To uproszczony model, który nie implementuje wildcard i parametrów media range.'),
 b('CODE_BASIC','Oddziel preferencję od wyniku','Przykładowy kontrakt wybiera JSON spośród dostępnych typów. Zwrócony Content-Type musi opisywać rzeczywiste body, a nie być kopią całej listy Accept.',
  {code:'GET /report HTTP/1.1\nHost: api.example.test\nAccept: application/json;q=1, text/plain;q=0.5\nAccept-Encoding: gzip\n\nHTTP/1.1 200 OK\nContent-Type: application/json\nContent-Encoding: gzip\nVary: Accept, Accept-Encoding\nContent-Length: <liczba przesyłanych bajtów gzip>'}),
 b('CODE_PRACTICAL','Lokalny model i round-trip gzip','Program działa bez sieci. Najpierw sprawdza cztery decyzje prostego modelu dokładnych typów, potem kompresuje tekst i porównuje odtworzone bajty z wejściem.',
  {code:'python scripts/content-migration/netsec/lessons/ns06_04_negotiation_lab.py\n\nNEGOTIATION: 4 przypadki OK (model dokładnych typów)\nRAW_BYTES: 1100\nGZIP_BYTES: 42\nCONTENT_LENGTH_GZIP: 42\nREDUCTION_PERCENT: 96.18\nRESULT: round-trip OK\n\n# Rozmiar może różnić się między wersjami biblioteki kompresji.'}),
 b('STEP_BY_STEP','Sprawdź wariant przed interpretacją','1. Zachowaj żądane typy i kodowania.\n2. Ustal typ oraz kodowanie wybrane przez serwer.\n3. Odczytaj długość przesyłanej reprezentacji i pełne bajty.\n4. Zdejmij kodowania w odwrotnej kolejności ich zastosowania.\n5. Zinterpretuj dane według Content-Type i właściwego kodowania znaków.\n6. Porównaj semantyczny wynik, a nie tylko rozmiar transferu.',
  diagram('ns06-04-selection.svg','Preferencja i dostępność',[
   ['Klient','JSON q=0.4','text/plain q=0.8'],
   ['Serwer','Oba typy dostępne','Model dokładnych typów'],
   ['Wynik','text/plain','q=0 nie jest wyborem']
  ],'Rzeczywista negocjacja uwzględnia również reguły dopasowania media range.')),
 b('USAGE','Vary i cache pośrednika','Jeżeli dobór odpowiedzi zależy od Accept albo Accept-Encoding, odpowiedni Vary informuje cache o wymiarach wyboru. Sam Vary nie zezwala na przechowywanie wrażliwych danych. Zasady cache i autoryzacji pozostają oddzielne.',
  diagram('ns06-04-vary.svg','Jedno URI, różne warianty',[
   ['URI','/report','Wariant zależy od pól'],
   ['Wymiary','Accept','Accept-Encoding'],
   ['Cache','Właściwy wariant','Dodatkowa polityka cache']
  ],'Vary opisuje dopasowanie zapisanej odpowiedzi do kolejnego żądania.')),
 b('NOTE','Kompresja ma koszt i granice','Małe lub już skompresowane dane mogą po gzip zajmować więcej miejsca. Mierz całe zasoby, koszt CPU i czas. Ograniczaj rozmiar po dekodowaniu i nie zakładaj, że mała transmisja daje mały obiekt w pamięci.'),
 b('PITFALL','Dwa błędne utożsamienia','Content-Type: application/json nie dowodzi, że body jest poprawnym JSON. Accept-Encoding: gzip nie dowodzi, że serwer użył gzip. Faktyczną odpowiedź sprawdzaj przez jej pola i zachowanie dekodera.\n\nKompresowanie sekretów razem z danymi zależnymi od użytkownika może też wymagać oceny kanałów bocznych. Nie wyprowadzaj bezpieczeństwa z samego zmniejszenia rozmiaru.'),
 b('CODE_WRONG','Błąd długości przed kompresją','Ta wersja deklaruje rozmiar surowych danych, choć wysyła gzip. Odbiorca może oczekiwać kolejnych bajtów.',
  {code:'raw = ("Zażółć " * 100).encode("utf-8")\nencoded = gzip.compress(raw, mtime=0)\nheaders["Content-Encoding"] = "gzip"\nheaders["Content-Length"] = str(len(raw))  # BŁĄD\nsend(encoded)'}),
 b('CODE_RIGHT','Najpierw wybierz, potem zakoduj i policz','Przy Content-Length zadeklaruj rozmiar dokładnie wysyłanych bajtów. W modelu idealnego pomiaru redukcja to 1 minus iloraz kodowanej i surowej długości.',
  {code:'raw = ("Zażółć " * 100).encode("utf-8")\nencoded = gzip.compress(raw, mtime=0)\nheaders["Content-Type"] = "text/plain; charset=utf-8"\nheaders["Content-Encoding"] = "gzip"\nheaders["Content-Length"] = str(len(encoded))\nassert gzip.decompress(encoded) == raw',
   ...diagram('ns06-04-size.svg','Zmierz rozmiar na właściwym etapie',[
    ['Przed gzip','raw = 1100 B','Dane aplikacji'],
    ['Po gzip','encoded = 42 B','Przesyłane body'],
    ['Porównanie','Oszczędność 1058 B','Redukcja 96.18%']
   ],'Nagłówki, TLS i TCP są poza podaną długością body.')} ),
 b('SUMMARY','Karta diagnozy reprezentacji','Zapisz URI, preferencje, wybrany typ, kodowanie, wymiary Vary, długość przesłaną i odtworzoną. Wykaż zgodność danych po round-trip.\n\nŹródła\n- RFC 9110, sekcje 8 i 12 — https://www.rfc-editor.org/rfc/rfc9110.html\n- RFC 9111, warianty odpowiedzi — https://www.rfc-editor.org/rfc/rfc9111.html')
];
const {quiz,add}=quizBuilder(60604);
const {exercises,ex}=exerciseBuilder();

const conceptual=[
 ['Co opisuje Accept?', 'Preferowane typy odpowiedzi','Kodowanie transferu TCP','Faktyczny rozmiar żądania','Wersję TLS','Preferencję odróżnij od wybranego Content-Type.'],
 ['Co opisuje Content-Type?', 'Typ faktycznej reprezentacji','Wszystkie metody serwera','Wyłącznie szyfrowanie','Klasę statusu','Dotyczy treści tej wiadomości.'],
 ['Do czego służy Accept-Encoding?', 'Do określenia akceptowalnych kodowań treści','Do wskazania wersji UTF-8','Do zmiany metody POST','Do wybrania portu','Przykładową wartością jest gzip.'],
 ['Co opisuje Content-Encoding?', 'Kodowanie zastosowane do reprezentacji','Wyłącznie liczbę pakietów','Tylko język interfejsu','To samo co Host','Odbiorca używa go do dekodowania.'],
 ['Co oznacza q=0?', 'Dana dopasowana opcja jest nieakceptowalna','Najwyższy priorytet','Domyślnie brak kompresji całego HTTP','Wymuszenie JSON','To wykluczenie w modelu jakości.'],
 ['Jaką wartość q przyjmuje wpis bez jawnego q?', '1','0','0.5','10','Domyślna jakość to jeden.'],
 ['Która wartość q jest poza dopuszczalnym zakresem?', '1.2','1','0.7','0','Zakres jakości to zero do jednego.'],
 ['Czy przy równych wagach każdy serwer musi wybrać JSON?', 'Nie','Tak, wymaga tego HTTP','Tylko przy gzip','Zawsze, jeśli port ma 443','Model lekcji ma własną jawną regułę rozstrzygającą remis.'],
 ['Czy Content-Length po kompresji opisuje surowy tekst?', 'Nie, opisuje przesyłane zakodowane bajty','Tak, zawsze znaki','Wyłącznie liczbę słów','Długość nagłówka gzip','Odczyt długości poprzedza dekodowanie reprezentacji.'],
 ['Co oznacza charset=utf-8 w Content-Type?', 'Sposób kodowania tekstu','Algorytm kompresji','Poziom TLS','Limit czasu','Kodowanie znaków to odrębna warstwa.'],
 ['Czy gzip gwarantuje mniejszy wynik dla każdej treści?', 'Nie','Tak, zawsze o połowę','Tak, także dla pustych danych','Tylko przy GET','Narzut i właściwości wejścia mogą zwiększyć rozmiar.'],
 ['Co sprawdza round-trip gzip?', 'Równość odtworzonych bajtów z wejściem','Brak potrzeby autoryzacji','Spójność DNS','Status TCP LISTEN','Poprawne odzyskanie danych jest odrębnym testem od współczynnika kompresji.'],
 ['Co może sprawić, że mała transmisja mocno obciąży pamięć?', 'Duży rozmiar po dekompresji','Wyłącznie małe litery nagłówków','Liczba znaków Host','Metoda OPTIONS','Kontroluj rozmiary po dekodowaniu.'],
 ['Co opisuje Vary: Accept-Encoding?', 'Wymiar wyboru wariantu przez cache','Gwarancję gzip w każdej odpowiedzi','Zakaz TLS','Liczbę kompresowanych plików','Cache musi dopasować istotne wartości żądania.'],
 ['Czy Vary samo zezwala na publiczny cache danych konta?', 'Nie','Tak, zawsze','Tylko z JSON','Wyłącznie przy IPv4','Polityka przechowywania pozostaje osobna.'],
 ['Dlaczego cache może pomylić JSON i tekst dla tego samego URI?', 'Nie uwzględniono właściwego wymiaru negocjacji','Bo URI zawsze musi zawierać rozszerzenie','Bo JSON nie ma Content-Type','Bo TCP nie przenosi tekstu','Sprawdź Vary i konfigurację klucza cache.'],
 ['Jaki kod może wskazać brak akceptowalnej reprezentacji?', '406','401','201','100','Serwer może odmówić negocjacji, a szczegóły zachowania określa kontrakt.'],
 ['Czy 415 jest tym samym co 406?', 'Nie, 415 dotyczy formatu treści żądania, a 406 akceptowalności odpowiedzi','Tak, identyczne znaczenie','Tylko dla gzip','Oba dotyczą DNS','Rozdziel kierunki reprezentacji.'],
 ['Czy Accept: application/json zmienia body żądania na JSON?', 'Nie','Tak, koduje automatycznie każdą treść','Tylko przy GET','Tylko w HTTP/1.1','Preferencja odpowiedzi nie określa formatu wysłanej treści.'],
 ['Czy nagłówek typu zwalnia z parsowania rzeczywistego body?', 'Nie','Tak, zawsze','Tylko przy statusie 200','Tylko dla tekstu','Treść może nie spełniać deklarowanego formatu.'],
 ['W jakiej kolejności zdejmować kilka Content-Encoding?', 'Odwrotnej do kolejności zastosowania','Zawsze alfabetycznej','Dowolnej','Według portu','Dekodowanie odwraca przekształcenia.'],
 ['Czy chunked jest tym samym co gzip?', 'Nie','Tak, tylko inne słowo','Tylko w Pythonie','Oba zawsze oznaczają brak body','Transfer-Encoding i Content-Encoding mają różne role.'],
 ['Czy biblioteka może automatycznie zdjąć gzip?', 'Tak, zależnie od API i konfiguracji','Nie, nigdy','Tylko w serwerze DNS','Wyłącznie dla POST','Sprawdź, na którym etapie mierzysz bajty.'],
 ['Po automatycznej dekompresji body ma inną długość niż pole Content-Length. Co najpierw ustalić?', 'Etap pomiaru i zachowanie biblioteki','Założyć utratę pakietu','Wyłączyć TLS','Zmienić status na 500','Zakodowana i odtworzona długość mogą się różnić.'],
 ['Co może wprowadzać wildcard media range?', 'Dopasowanie grupy typów','Numer nowego portu','Algorytm CRC','Zawsze najwyższy priorytet','Rzeczywista negocjacja musi uwzględnić szczegółowość dopasowania.'],
 ['Dlaczego model labu nie jest gotowym parserem Accept?', 'Obsługuje tylko jawne wagi dokładnych typów','Bo nie ma sieci Wi-Fi','Bo używa JSON','Bo nie ma konta użytkownika','Zakres przykładu jest celowo ograniczony.'],
 ['Czy identity oznacza kolejną kompresję?', 'Nie, brak kodowania treści','Tak, biometrię','Tak, gzip z PIN-em','Wyłącznie TLS','Identity dotyczy niezakodowanej reprezentacji.'],
 ['Co daje Accept-Language?', 'Preferencje językowe reprezentacji','Gwarancję konkretnego charsetu','Listę kluczy TLS','Limit pamięci','Język tekstu i kodowanie znaków to różne sprawy.'],
 ['Jak ocenić wpływ kompresji na czas?', 'Zmierzyć transfer i koszt przetwarzania','Tylko policzyć litery','Założyć, że mniejszy wynik zawsze jest szybszy','Zignorować CPU','Ocena wymaga własnego profilu ruchu.'],
 ['Które porównanie jest poprawne dla redukcji rozmiaru body?', '1 minus encoded/raw','raw plus encoded','Status podzielony przez port','Długość Host minus TTL','Przyjmujemy raw większe od zera.'],
 ['Czy większy wynik gzip jest automatycznie błędem dekodera?', 'Nie','Tak, zawsze','Tylko przy pustej treści','Wyłącznie na Windows','Mała treść może mieć duży względny narzut.'],
 ['Co trzeba ustalić przed porównaniem pomiaru klienta i proxy?', 'Czy oba dotyczą tych samych bajtów i etapu kodowania','Wyłącznie ten sam kolor logów','Tylko nazwę konta','Jedynie liczbę pakietów','Proxy może zmienić kodowanie i ramkowanie.'],
 ['Dlaczego kompresja sekretów i danych zależnych od użytkownika wymaga oceny?', 'Rozmiar może ujawniać informacje w określonych scenariuszach','Bo gzip zawsze szyfruje hasła','Bo kompresja zastępuje MFA','Bo każdy tekst jest publiczny','Właściwości poufności wymagają osobnego projektu.'],
 ['Czy limit zakodowanego body wystarczy jako limit obiektu po dekodowaniu?', 'Nie','Tak, oba rozmiary zawsze są równe','Tylko przy HTTPS','Wyłącznie dla ASCII','Stosuj odpowiednie limity na obu etapach.'],
 ['Co powinno znaleźć się w logu negocjacji?', 'Wybrany typ, kodowanie, wariant i czasy bez sekretów','Pełne hasło i Cookie','Tylko status 200','Wyłącznie rozmiar okna TCP','Metadane powinny umożliwić odtworzenie wyboru.'],
 ['Czy q wybiera element niedostępny na serwerze?', 'Nie','Tak, jeśli jest 1','Tylko dla JSON','Wyłącznie w HTTP/2','Wybór musi uwzględniać oferowane reprezentacje.'],
 ['Co zrobić, gdy deklaracja gzip nie odpowiada rzeczywistym bajtom?', 'Zgłosić błąd dekodowania i porównać punkt transformacji','Cicho uznać treść za poprawną','Dopisać losowe bajty','Zmienić Host','Nieinterpretowalne kodowanie wymaga weryfikacji.'],
 ['Czy treść JSON może być przesłana z Content-Encoding gzip?', 'Tak','Nie','Tylko po zmianie metody na PATCH','Tylko jako DNS','Typ i kodowanie są odrębnymi metadanymi.'],
 ['Czy Content-Type jest nazwą bez rozróżniania wielkości liter?', 'Tak','Nie','Tylko w odpowiedzi','Tylko po UTF-8','Reguły wartości trzeba analizować osobno.'],
 ['Jak sprawdzić odbiór poprawki negocjacji?', 'Porównać typy, kodowania, warianty i odtworzone dane','Tylko odczytać jeden status','Tylko uruchomić ping','Wyłącznie zmienić nagłówek UI','Test powinien obejmować właściwe kombinacje żądań.']
];
conceptual.forEach(([q,a,b,c,d,e])=>add(q,a,[b,c,d],e));
if(conceptual.length!==40)throw new Error('Pojęcia: '+conceptual.length);
const preferences=[[1,.5],[.4,.8],[0,1],[1,0],[.7,.7],[0,0],[.2,.9],[.9,.2],[.1,0],[0,.1]];
preferences.forEach(([json,plain],i)=>{
 const winner=json===0&&plain===0?'Brak akceptowalnego typu':json>=plain?'application/json':'text/plain';
 const context='Model dokładnych typów, obie reprezentacje dostępne. Remis wybiera JSON.\nAccept: application/json;q='+json+', text/plain;q='+plain;
 add('Negocjacja '+(i+1)+' — jaki wynik modelu?',winner,['application/json','text/plain','Brak akceptowalnego typu','Zawsze gzip'],'Porównaj dodatnie wagi i jawną regułę remisu.',context);
 const count=Number(json>0)+Number(plain>0);
 add('Negocjacja '+(i+1)+' — ile oferowanych typów ma dodatnią wagę?',count,[count+1,count+2,count+3],'q=0 wyklucza opcję w modelu.',context);
 ex('Negocjacja '+(i+1)+' — wskaż wynik i liczbę dopuszczonych typów.\n'+context,'q=0 nie bierze udziału w wyborze.','Wynik: '+winner+'. Dodatnia waga: '+count+' typów.');
});
const sizes=[[1100,42],[1000,500],[2000,300],[100,120],[64,80],[4096,1024],[8000,1000],[1500,600],[500,100],[12000,9000]];
sizes.forEach(([raw,encoded],i)=>{
 const delta=raw-encoded, percent=Math.round((1-encoded/raw)*10000)/100;
 const context='Kontrolowane dane liczbowe, nie pomiar konkretnej biblioteki.\nPrzed kodowaniem '+raw+' B. Zakodowane body '+encoded+' B. Brak chunked.';
 // Bledne odpowiedzi to wyniki typowych pomylek, np. rozmiar przed kompresja.
 const numeric=(suffix,value,pomylki,why)=>add('Rozmiar '+(i+1)+' — '+suffix,value,[...new Set(pomylki)].filter(x=>x!==value).slice(0,3),why,context);
 const zostalo=Math.round(encoded/raw*10000)/100;
 numeric('jaką wartość Content-Length wybrać?',encoded,[raw,Math.abs(delta),raw+encoded,encoded+20],'Liczy się przesyłane zakodowane body.');
 numeric('ile bajtów oszczędzono?',delta,[encoded,-delta,raw+encoded,raw],'raw − encoded. Wynik ujemny oznacza wzrost.');
 numeric('ile bajtów powinien odtworzyć poprawny dekoder?',raw,[encoded,Math.abs(delta),raw+encoded,raw+20],'Round-trip powinien odtworzyć dokładne wejście.');
 numeric('jaka redukcja procentowa po zaokrągleniu do dwóch miejsc?',percent,[zostalo,-percent,Math.round(percent/2),percent+10],'(1 − encoded/raw) × 100. Ujemny wynik oznacza zwiększenie.');
 ex('Rozmiar '+(i+1)+' — oblicz długość w polu, różnicę i redukcję.\n'+context,'Rozróżnij raw i encoded.','Content-Length '+encoded+'. Oszczędność '+delta+' B. Redukcja '+percent+'%.');
});
[
 ['Uruchom eksperyment gzip i zapisz własny wynik.','Zapisz wersję Pythona.','Dla podanego tekstu raw ma 1100 B. Zmierz gzip i potwierdź round-trip; w opisanym przebiegu wynik miał 42 B.'],
 ['Porównaj Accept i Content-Type.','Żądanie preferencji i faktyczne metadane.','Accept dotyczy wyboru odpowiedzi. Content-Type opisuje faktycznie dołączoną reprezentację.'],
 ['Przygotuj test Vary.','To samo URI, dwa Accept-Encoding.','Cache powinien dopasować odpowiedni wariant gzip albo identity i zachować osobną politykę przechowania.'],
 ['Zaplanuj limit po dekompresji.','Małe wejście nie daje gwarancji małego wyniku.','Sprawdzaj limit zakodowanych i odtworzonych bajtów oraz zasoby dekodowania.'],
 ['Wykaż błąd Content-Length sprzed gzip.','Użyj wyników labu.','Deklaracja 1100 przy wysłanych 42 B nie opisuje transferu i może prowadzić do niekompletnego odbioru.'],
 ['Porównaj JSON gzip z tekstem identity.','Osobno typ i kodowanie.','Zapisz Content-Type, Content-Encoding, długości i semantyczny wynik dla każdego wariantu.'],
 ['Zaprojektuj próbę nieobsługiwanego typu.','Rozdziel odpowiedź i żądanie.','Brak akceptowalnej reprezentacji może dać 406. Nieobsługiwane body klienta może prowadzić do 415.'],
 ['Dlaczego model labu nie rozwiązuje wildcard?', 'Sprawdź zakres funkcji select_exact.','Przyjmuje już ustalone wagi konkretnych typów. Produkcyjna obsługa wymaga pełnej składni i reguł dopasowania.'],
 ['Zmierz kompresję małej treści.','Nie zakładaj korzyści.','Porównaj len(raw) i len(gzip), potwierdź round-trip i zapisz, czy narzut przeważył.'],
 ['Przygotuj kartę odbioru negocjacji.','Metadane oraz treść.','Każda wspierana kombinacja typu i kodowania ma poprawne pola, wydzielone body, odtworzone dane i właściwy wariant cache.']
].forEach(row=>ex(...row));
const output=process.argv[2]||'src/main/resources/content/_ns_06_http/04_HeadersNegotiationAndCompression.json';
const previous=JSON.parse(fs.readFileSync(output,'utf8'));
if(Object.values(previous).some(a=>a.length)&&JSON.stringify(previous)!==JSON.stringify({theory,exercises,quiz}))throw new Error('Istniejąca inna treść');
writeLesson(output,theory,exercises,quiz);
writeSvgs('frontend/public/lesson-assets/netsec',images);
