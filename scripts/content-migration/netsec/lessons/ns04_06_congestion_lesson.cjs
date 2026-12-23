const fs=require('node:fs');
const {quizBuilder,exerciseBuilder,writeLesson}=require('./lib.cjs');
const {flow,writeDiagrams}=require('./netsec_flow_svg.cjs');
const b=(type,heading,body,img={})=>({type,heading,body,code:null,...img});
const theory=[
 b('INTRO','Łącze może ograniczyć szybkiego nadawcę','Dwa strumienie konkurują o tę samą kolejkę. Wzrost wysyłanej liczby bajtów może wydłużyć opóźnienie i zwiększyć straty. Nadawca dopasowuje liczbę niepotwierdzonych bajtów do sygnałów o ścieżce.'),
 b('DEFINITION','cwnd i ssthresh','cwnd to okno przeciążeniowe nadawcy. ssthresh rozdziela fazy wzrostu. Przy cwnd mniejszym od ssthresh TCP stosuje slow start, przy większym congestion avoidance. RFC 5681 dopuszcza oba warianty przy równości.'),
 b('DEFINITION','W locie a dostępna przepustowość','FlightSize opisuje dane wysłane i jeszcze niepotwierdzone kumulatywnie. cwnd i rwnd mogą ograniczać ilość danych w locie. Faktyczny transfer może być niższy, np. gdy aplikacja wysyła krótkie porcje.'),
 b('EXAMPLE','Slow start i tempo przyrostu','W uproszczonym modelu każdy pełny segment przechodzi, jego ACK potwierdza go osobno, a nadawca ma pełny bufor. W jednym RTT cwnd rośnie w przybliżeniu dwukrotnie, dopóki działa slow start.',
 flow('ns04-06-growth.svg','Uproszczony wzrost okna',[['Faza początkowa','cwnd = 2 MSS'],['Po jednym RTT','cwnd ≈ 4 MSS'],['Po dwóch RTT','cwnd ≈ 8 MSS','Przed osiągnięciem progu']])),
 b('DEFINITION','Congestion avoidance','W klasycznym modelu Reno wzrost jest addytywny, w przybliżeniu o jeden SMSS na RTT pełnego wykorzystania okna. Szczegóły zależą m.in. od sposobu potwierdzania danych i algorytmu stosu.'),
 b('EXAMPLE','Porównaj dwa rodzaje ograniczenia','Przy cwnd=12 MSS i rwnd=8 MSS limit wynosi 8 MSS. Zmniejszenie cwnd z 12 do 10 MSS może być niewidoczne w tempie, jeśli rwnd nadal ogranicza przepływ.'),
 b('DEFINITION','Próg po sygnale straty','W ćwiczeniach stosujemy wartość graniczną z RFC 5681: ssthresh = max(FlightSize/2, 2 × SMSS). RFC pozwala ustawić próg niższy. Do szacowania użyj danych faktycznie w locie, ponieważ nadawca może nie wypełniać cwnd.'),
 b('EXAMPLE','Reakcja po wygaśnięciu RTO','W pokazanym klasycznym modelu po wygaśnięciu timera cwnd spada do najwyżej jednego pełnego segmentu. ssthresh ogranicza dalszą fazę wzrostu. Osobno mechanizm timera zmienia RTO.',
 flow('ns04-06-timeout.svg','Reakcja na wygaśnięcie RTO',[['Przed stratą','FlightSize = 12 MSS'],['Nowy próg','ssthresh ≤ 6 MSS'],['Nowe cwnd','Najwyżej 1 MSS','Potem slow start']])),
 b('DEFINITION','Fast retransmit w klasycznym Reno','Trzeci zduplikowany ACK może uruchomić retransmisję bez czekania na RTO. Fast recovery wiąże tymczasowe cwnd z progiem i duplikatami ACK. Wniosek o konkretnym mechanizmie wymaga więcej niż samego powtórzenia numeru ACK.'),
 b('EXAMPLE','Odczyt fast recovery','W uproszczonym przypadku trzy duplikaty dają cwnd = ssthresh + 3 × SMSS, a po ACK pokrywającym odzyskiwany zakres cwnd wraca do ssthresh. Inne warianty TCP inaczej obsługują kilka strat w jednym oknie.'),
 b('DEFINITION','ECN i sygnał przeciążenia','Jeżeli oba końce i ścieżka obsługują ECN, urządzenie sieciowe może oznaczyć przeciążenie dla pakietu zdolnego do ECN. Odbiorca przekazuje sygnał nadawcy, a algorytm odpowiednio dostosowuje tempo.',
 flow('ns04-06-ecn.svg','Przekazanie sygnału ECN',[['Ścieżka','Znacznik przeciążenia'],['Odbiorca TCP','Zwraca informację','o oznaczeniu'],['Nadawca TCP','Reaguje według','algorytmu przeciążenia']])),
 b('EXAMPLE','Algorytmy mają różne zachowania','Reno jest modelem do obliczeń. Nie przenoś dokładnej dynamiki cwnd na ślad CUBIC lub innego algorytmu bez sprawdzenia stosu i konfiguracji.'),
 b('EXAMPLE','Diagnoza spowolnienia','Zestaw RTT, bajty w locie, reklamowane okno i kolejkę wysyłania. cwnd pobierz z telemetrii nadawcy, o ile jest dostępna. Analiza jednego przechwycenia ma ograniczoną widoczność stanu nadawcy.'),
 b('SUMMARY','Najpierw nazwij model','Odróżnij stan nadawcy, sygnały ścieżki i okno odbiorcy. W zadaniach przyjmij uproszczony model Reno. Źródło: RFC 5681.')
];
const {quiz,add}=quizBuilder(406);
const {exercises,ex}=exerciseBuilder();
const cases=[[2,6,10,4],[4,5,18,8],[6,12,8,14],[8,10,22,12],[10,18,16,22],[12,19,24,15],[14,9,20,30],[16,30,28,23],[18,20,26,21],[20,30,36,24],[22,24,32,28],[24,40,30,31],[26,32,29,40],[28,44,38,33],[30,40,42,48],[32,37,40,35],[34,39,50,29],[36,41,38,30],[38,48,44,50],[40,45,54,42]];
for(const [i,[flight,cwnd,rwnd,old]] of cases.entries()){
 const tag='Przypadek '+(i+1);
 const data='FlightSize='+flight+' MSS; cwnd='+cwnd+' MSS; rwnd='+rwnd+' MSS; dotychczasowy ssthresh='+old+' MSS. SMSS=1 MSS.';
 const threshold=Math.max(flight/2,2), limit=Math.min(cwnd,rwnd), spare=Math.max(0,limit-flight);
 add(tag+' — oblicz ssthresh po stracie według granicy RFC 5681.',threshold,[threshold+1,threshold+2,threshold+3],'Połowa FlightSize z dolnym ograniczeniem 2 MSS w formule testowej.',data);
 add(tag+' — ile MSS dopuszczają oba okna przed reakcją na stratę?',limit,[limit+1,limit+2,limit+3],'Efektywny limit jest minimum z cwnd i rwnd.',data);
 add(tag+' — jaki jest budżet nowych danych przed reakcją na stratę?',spare,[spare+1,spare+2,spare+3],'Odejmij dane w locie od limitu, zastosuj minimum 0.',data);
 add(tag+' — jaki jest górny limit cwnd bezpośrednio po RTO w tym modelu?',1,[2,threshold+2,old,3],'Po wygaśnięciu RTO okno straty to najwyżej jeden pełny segment.',data);
 const phase=cwnd<old?'Slow start':cwnd>old?'Congestion avoidance':'Obie fazy są dopuszczalne';
 add(tag+' — jaka jest faza przy podanym cwnd i dotychczasowym progu?',phase,['Slow start','Congestion avoidance','Obie fazy są dopuszczalne','Stan LISTEN'],'Porównaj cwnd ze ssthresh przed zmianą.',data);
 ex(tag+' — wyznacz limit, zapas i ssthresh po stracie.\n'+data,'Użyj minimum dla okien i FlightSize dla progu.','Limit '+limit+' MSS, zapas '+spare+' MSS, ssthresh '+threshold+' MSS według przyjętej formuły.');
}
[
 ['Podaj dwa powody, dla których cwnd może być większe od faktycznych danych w locie.','Sprawdź aplikację i rwnd.','Odbiorca oferuje mniejsze okno albo aplikacja nie ma danych do wysłania.'],
 ['Czym różni się sygnał ECN od zniknięcia pakietu?','Rozdziel oznaczenie i dostarczenie.','ECN pozwala zgłosić przeciążenie nawet po dostarczeniu oznaczonego pakietu.'],
 ['Porównaj wzrost slow start i congestion avoidance w klasycznym modelu.','Licz w przybliżeniu po RTT.','Pierwszy może podwajać cwnd, drugi dodaje w przybliżeniu jeden MSS na RTT.'],
 ['Po trzech duplikatach ssthresh=10 MSS. Policz tymczasowe cwnd klasycznego Reno.','Dodaj 3 MSS.','13 MSS na wejściu do fast recovery.'],
 ['Czym różnią się timer retransmisji i okno przeciążeniowe?','Czas a ilość danych.','RTO wyznacza czas reakcji, cwnd ogranicza dane wysłane bez potwierdzenia.'],
 ['Dlaczego wolny transfer nie rozstrzyga o przeciążeniu?','Sprawdź możliwe ograniczenia.','Tempo może ograniczać aplikacja, rwnd, cwnd, dostępne pasmo lub opóźnienie.'],
 ['Który pomiar pomoże rozróżnić małe rwnd i małe cwnd?','Zestaw ślad i telemetrię.','Odczytaj reklamowane i przeskalowane okno z przechwycenia oraz lokalne cwnd z telemetrii nadawcy.'],
 ['Przy cwnd = ssthresh wskaż dopuszczalny wybór.','RFC dopuszcza dwa warianty.','Slow start albo congestion avoidance.'],
 ['Wyjaśnij ryzyko diagnozy CUBIC z samego modelu Reno.','Różne reguły wzrostu.','Zbliżone pola TCP nie oznaczają takiego samego przebiegu cwnd. Sprawdź algorytm nadawcy.'],
 ['Okno 20 MSS, SMSS=1000 B i RTT=40 ms. Oszacuj modelową granicę tempa.','Podziel liczbę bajtów przez sekundy.','20000 / 0,04 = 500000 B/s przy stałym pełnym oknie.']
].forEach(row=>ex(...row));
const file='src/main/resources/content/_ns_04_tcp_udp_quic/06_CongestionControl.json';
if (!Object.values(JSON.parse(fs.readFileSync(file,'utf8'))).every(x=>Array.isArray(x)&&!x.length)) throw new Error('Lekcja już zawiera treść');
writeLesson(file,theory,exercises,quiz);
writeDiagrams('frontend/public/lesson-assets/netsec');
