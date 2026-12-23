const fs=require('node:fs');
const {quizBuilder,exerciseBuilder}=require('./lib.cjs');
const {flow,writeDiagrams}=require('./netsec_flow_svg.cjs');
const b=(type,heading,body,img={})=>({type,heading,body,code:null,...img});
const theory=[
b('INTRO','Serwer ma setki gniazd CLOSE-WAIT','Po zmianie w kliencie raportowym rośnie liczba gniazd widocznych na serwerze. Zanim zmienisz parametry systemowe, ustal, która strona wysłała FIN i na jakie zdarzenie czeka drugi koniec.'),
b('DEFINITION','FIN zamyka jeden kierunek','Strona wysyłająca FIN informuje, że nie wyśle dalszych danych. Odbiór w drugim kierunku może nadal działać. FIN zajmuje jeden numer po ostatnim bajcie danych.',
 flow('ns04-07-half-close.svg','Zamknięcie jednego kierunku',[['Klient','Wysyła dane i FIN'],['Serwer','Potwierdza FIN','Nadal może wysyłać'],['Klient','Odczytuje odpowiedź','Czeka na FIN serwera']])),
b('EXAMPLE','Zamknięcie aktywne i pasywne','W typowym zamknięciu A po FIN ma FIN-WAIT-1, a po potwierdzeniu FIN-WAIT-2. B po odebraniu FIN ma CLOSE-WAIT. Po wysłaniu własnego FIN B pozostaje w LAST-ACK do potwierdzenia.',
 flow('ns04-07-states.svg','Typowa kolejność zamknięcia',[['Pierwszy FIN','A: FIN-WAIT-1','B po odbiorze: CLOSE-WAIT'],['ACK pierwszego FIN','A: FIN-WAIT-2','B nadal: CLOSE-WAIT'],['FIN ze strony B','B: LAST-ACK','A po odbiorze: TIME-WAIT']])),
b('DEFINITION','Po co TIME-WAIT?','Zwykły aktywnie zamykający koniec może jeszcze powtórzyć końcowe ACK, jeżeli peer ponownie wyśle FIN. Czas oczekiwania ogranicza też wpływ starych segmentów na późniejsze użycie tych samych końców. TIME-WAIT jest normalnym stanem.'),
b('EXAMPLE','Wiele CLOSE-WAIT','Stale rosnąca liczba CLOSE-WAIT może oznaczać, że aplikacja po odebraniu EOF nie zamyka zasobów. Sprawdź czas trwania, właściciela gniazd, ścieżki zamykania, błędy i anulowanie. Sam stan może też wystąpić podczas poprawnego kończenia pracy.',
 flow('ns04-07-diagnosis.svg','Od stanu do dowodu',[['Stan gniazda','Kierunek i czas trwania'],['Proces','Właściciel i kod obsługi','EOF lub anulowanie'],['Weryfikacja','Kontrolowana próba','Połączenia są zwalniane']])),
b('EXAMPLE','RST ma inne znaczenie','RST przerywa połączenie. Aplikacja może zobaczyć błąd zamiast uporządkowanego końca strumienia. Nie utożsamiaj resetu z normalnym półzamknięciem.'),
b('SUMMARY','Kolejność zależy od śladu','FIN i ACK mogą być połączone, a obie strony mogą inicjować zamknięcie. W ćwiczeniach zakładamy oddzielne segmenty i pierwsze zamknięcie przez A. Źródło: RFC 9293, sekcja 3.6.')
];
const {quiz,add}=quizBuilder(407);
const {exercises,ex}=exerciseBuilder();
const cases=[
 ['A wysłał FIN, B jeszcze go nie odebrał','A','FIN-WAIT-1','Odebrać ACK potwierdzający lokalny FIN'],
 ['B odebrał FIN, ale jeszcze nie zamknął zapisu','B','CLOSE-WAIT','Zakończyć lokalny zapis po wykonaniu pracy'],
 ['A odebrał ACK, B jeszcze nie wysłał FIN','A','FIN-WAIT-2','Odebrać FIN drugiej strony'],
 ['B wysłał swój FIN po zamknięciu lokalnego zapisu','B','LAST-ACK','Odebrać ACK potwierdzający FIN B'],
 ['A potwierdził FIN B, a B nie dostał jeszcze ACK','A','TIME-WAIT','Pozostać gotowym do ponowienia końcowego ACK'],
 ['B odebrał końcowy ACK dla własnego FIN','B','CLOSED','Zakończyć stan tego połączenia'],
 ['A wysłał FIN ponownie, wciąż nie dostając ACK','A','FIN-WAIT-1','Oczekiwać potwierdzenia FIN A'],
 ['B po FIN A nadal wysyła wynik raportu','B','CLOSE-WAIT','Zamknąć zapis po wysłaniu odpowiedzi'],
 ['A potwierdza zwykłe dane B po potwierdzeniu FIN A','A','FIN-WAIT-2','Poczekać na koniec strumienia B'],
 ['B retransmituje swój FIN po utracie końcowego ACK','B','LAST-ACK','Oczekiwać końcowego ACK od A'],
 ['A w czasie oczekiwania odbiera retransmitowany FIN B','A','TIME-WAIT','Ponownie potwierdzić FIN B'],
 ['A doczekał końca timera po ostatnim poprawnym FIN bez dalszych segmentów','A','CLOSED','Usunąć stan kończącego się połączenia']
];
for(const [i,[event,side,state,step]] of cases.entries()){
 const n='Ślad '+(i+1);
 const seq=500+i*100, bytes=10+i*3;
 add(n+' — jaki jest stan '+side+'?',state,['FIN-WAIT-1','FIN-WAIT-2','CLOSE-WAIT','LAST-ACK','TIME-WAIT','CLOSED'],'W opisanym punkcie oczekiwany stan to '+state+'.',event);
 add(n+' — jaka reakcja pasuje do końca '+side+'?',step,['Natychmiast wysłać nowy SYN w tym samym połączeniu','Uznawać FIN peer za reset','Przejść do LISTEN dla tej sesji'],'Zachowanie wynika z etapu '+state+'.',event);
 add(n+' — niezależnie od stanu: jaki ACK obejmuje '+bytes+' B od SEQ='+seq+' i końcowy FIN?',seq+bytes+1,[seq+bytes,seq+1,seq+bytes+2],'FIN zajmuje jednostkę po danych.');
 add(n+' — co potwierdza ACK dla FIN?', 'Odbiór FIN przez TCP peera',['Zapis danych w bazie','Zamknięcie obu kierunków','Natychmiastowe usunięcie obu gniazd'],'ACK opisuje odbiór numeru sekwencyjnego, bez gwarancji biznesowych.',event);
 add(n+' — jaki dowód uzupełnia pojedynczy zrzut stanu?', 'Oś czasu z obu stron i właściciel gniazda',['Wyłącznie adres DNS','Wyłącznie port nasłuchujący','Tylko typ przeglądarki'],'Sekwencja zdarzeń pozwala ustalić etap i związać go z procesem.',event);
 ex(n+' — określ stan '+side+' i najbliższe oczekiwane zdarzenie. '+event+'.','Rozrysuj FIN i ACK.',state+'. '+step+'.');
}
[
['Pokaż półzamknięcie podczas eksportu.','Klient kończy tylko wysyłanie.','Klient kończy zapis, ale nadal czyta. Serwer odbiera EOF, wysyła wynik i zamyka własny zapis.'],
['Co zmierzysz przy powolnym wzroście CLOSE-WAIT?','Sprawdź własność i czas.','Zlicz według procesu, mierz wiek i obserwuj zamknięcie po EOF oraz błędach i anulowaniu.'],
['Jak zinterpretujesz RST w środku raportu?','Reset przerywa strumień.','Sprawdź, czy aplikacja obsługuje przerwany odczyt i czy raport ukończono na poziomie jej protokołu.'],
['Rozpisz FIN przy SEQ=300 i 40 B danych.','FIN jest po danych.','Dane 300–339, FIN zajmuje 340, ACK wynosi 341 przy kompletnym ciągu.'],
['Wyjaśnij utratę ostatniego ACK.','B może przesłać FIN ponownie.','A w TIME-WAIT może ponowić ACK. B oczekuje na to potwierdzenie w LAST-ACK.'],
['Jak odróżnić koszt normalnego TIME-WAIT od wycieku gniazd?','Porównaj przebieg i właścicieli.','Zestaw tempo otwarć i zamknięć, wiek stanów oraz zużycie zasobów przez proces.'],
['Podaj dane do zgłoszenia problemu ze zwalnianiem połączeń.','Zapisz stronę i czas.','Kierunek FIN, stan lokalny, wiek, właściciel i obserwowane zdarzenia aplikacji.'],
['Czy cztery oddzielne segmenty są obowiązkowe?','ACK i FIN mogą współwystąpić.','Liczba segmentów zależy np. od połączenia ACK z FIN oraz retransmisji.']
].forEach(row=>ex(...row));
const dest='src/main/resources/content/_ns_04_tcp_udp_quic/07_ConnectionTeardownTimeWaitCloseWait.json';
if(theory.length!==7||exercises.length!==20||quiz.length!==60)throw new Error('Nieprawidłowe liczniki');
if(!Object.values(JSON.parse(fs.readFileSync(dest,'utf8'))).every(x=>Array.isArray(x)&&!x.length))throw new Error('Lekcja zawiera treść');
fs.writeFileSync(dest,JSON.stringify({theory,exercises,quiz},null,2)+'\n');
writeDiagrams('frontend/public/lesson-assets/netsec');
