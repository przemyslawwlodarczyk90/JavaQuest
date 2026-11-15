// Generuje lekcje _ns_04_tcp_udp_quic/03_SequenceNumbersAndAcks.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_03_seq_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/03_SequenceNumbersAndAcks.json
// Przechwyt: Docker (netns, netem delay 10ms loss 2%, plik 1 MB) — fragmenty w ns04_03_capture.txt.
// ReceiverSim (Java) i model JS odtwarzaja ten przechwyt identycznie.
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { receiver, fmt } = require('./ns04_03_seq_model.cjs');
const buildQuiz = require('./ns04_03_seq_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_03_ReceiverSim.java.txt'), 'utf8').trim();
const CAPTURE = fs.readFileSync(path.join(__dirname, 'ns04_03_capture.txt'), 'utf8').trim();
const W32 = 2 ** 32;
const run = (init, list) => { const r = receiver(init); return list.map((s) => fmt(r.receive(s))); };

const theory = [
  { type: 'INTRO', heading: 'Jak TCP wie, czego brakuje', ...img('ns04-03-range.svg', 'Strumień 30 bajtów podzielony na trzy segmenty po 10 bajtów: A z seq 1, B z seq 11, C z seq 21. Zakres seq 1:11 oznacza bajty od 1 do 10. Po odebraniu A i B odbiorca wysyła kumulatywne ack 21. SYN i FIN zużywają po jednym numerze, każdy kierunek ma osobny licznik, numery zawijają się po 2 do 32.'),
    body:
`TCP obiecuje aplikacji **uporządkowany, kompletny strumień bajtów** — choć pod spodem pakiety giną, przychodzą w złej kolejności albo w dwóch kopiach. Cała ta magia opiera się na dwóch liczbach w nagłówku: **numerze sekwencyjnym (seq)** i **numerze potwierdzenia (ack)**. Kluczowe zdanie tej lekcji: **TCP numeruje bajty, nie segmenty**.

Gdy umiesz czytać seq i ack, przechwyt przestaje być ścianą liczb. Widzisz, ile bajtów odpowiedzi już przyszło, gdzie jest dziura, który segment trzeba było powtórzyć i czy problem leży w sieci, czy w aplikacji. Ta wiedza przyda się też w kodzie: skoro TCP to **strumień bajtów**, nie ma w nim granic wiadomości — \`read()\` w Javie może zwrócić pół Twojego komunikatu albo półtora. A **ACK oznacza, że dane dotarły do jądra odbiorcy**, nie że aplikacja je przetworzyła.

W tej lekcji: numeracja bajtów i zakresy półotwarte, numery względne i bezwzględne, kumulatywne ACK, dane poza kolejnością i duplikaty, **SACK** (RFC 2018) z prawdziwego przechwytu, zawijanie numerów, filtry analizy Wiresharka, odbiorca TCP zaimplementowany w Javie oraz **Packet Lab z planu**: prześledź transfer pliku, policz bajty po seq/ack i znajdź brakujący segment. Cele: Network+ N10-009 (TCP — niezawodność), CCNA v2 (TCP: sekwencjonowanie, potwierdzenia), CySA+ (analiza pakietów).` },

  { type: 'DEFINITION', heading: 'Słownik: seq, ack, SACK', body:
`- **Numer sekwencyjny (seq)** — numer **pierwszego bajtu danych** w segmencie (32 bity). Kolejny segment zaczyna się od seq + len.
- **Długość (len)** — liczba bajtów danych w segmencie (nagłówki się nie liczą). Typowo do MSS (1460 B, a z opcją znaczników czasu 1448 B).
- **Zakres półotwarty** \`seq a:b\` (tcpdump) — bajty od a do b − 1; len = b − a.
- **Numer potwierdzenia (ack)** — numer **następnego bajtu, którego odbiorca oczekuje**; potwierdza wszystkie bajty przed nim. Ważny, gdy ustawiona jest flaga ACK.
- **Potwierdzenie kumulatywne** — jeden ACK potwierdza całą ciągłą część strumienia; dziura zatrzymuje ACK na swoim początku.
- **Dane poza kolejnością (out-of-order)** — segment z seq większym niż oczekiwany; odbiorca trzyma go w buforze, ale ack nie rośnie.
- **Duplikat ACK (dup ACK)** — ACK z tym samym numerem co poprzedni, wysłany w odpowiedzi na segment poza kolejnością; sygnał „coś przede mną zginęło”. Trzy duplikaty to klasyczny próg **fast retransmit** (lekcja 04).
- **SACK (Selective Acknowledgment, RFC 2018)** — opcja z listą bloków {lewa:prawa} odebranych **poza** ciągłą częścią; pierwszy blok zawiera najnowszy segment; mieszczą się 3 bloki (4 bez znaczników czasu). Wymaga uzgodnienia „SACK permitted” w handshake.
- **D-SACK (RFC 2883)** — SACK zgłaszający dane odebrane **dwa razy**; pozwala nadawcy wykryć zbędne retransmisje.
- **Numery względne** — numer minus ISN danego kierunku; Wireshark i tcpdump pokazują je domyślnie (seq 1 = pierwszy bajt danych).
- **Zawinięcie (wraparound)** — po 2^32 − 1 następuje 0; porównania robi się modulo 2^32. Przy szybkich łączach chroni przed pomyłkami **PAWS** (znaczniki czasu, RFC 7323).
- **Strumień bajtów** — TCP nie zachowuje granic wywołań \`write()\`: jeden zapis może przyjść w kilku odczytach, a kilka zapisów — w jednym.` },

  { type: 'ANALOGY', heading: 'Książka wysyłana kartkami', body:
`Wysyłasz komuś książkę, wyrywając po kilka stron i wkładając do kopert (segmentów). **Nie numerujesz kopert, tylko strony**: na kopercie piszesz „strony 1–10”, „11–20”…
- Odbiorca odpisuje: „mam wszystko do strony 20, czekam na **21**” — to **ACK** (następna oczekiwana strona). Jedna kartka potwierdza wiele kopert naraz (**kumulatywnie**).
- Jeśli koperta „21–30” zaginie, a dotrze „31–40”, odbiorca dalej pisze „czekam na 21” (**duplikat ACK**) — ale może dodać: „mam też 31–40” (**SACK**). Nadawca wie, że wystarczy dosłać tylko 21–30.
- Dwie osoby piszące do siebie prowadzą **osobne numeracje** — Ty liczysz swoje strony, druga strona swoje.
- Numeracja nie zaczyna się od 1, tylko od losowej strony (ISN, lekcja 02); dla wygody narzędzia przeliczają ją na „od 1” (**numery względne**).
- Odbiorca czyta książkę ciągiem stron — **nie wie, gdzie kończyły się Twoje rozdziały** (granice wiadomości). Jeśli chcesz, żeby wiedział, musisz je oznaczyć w tekście (ramkowanie: długość, separator).
- Kartka „mam strony do 20” znaczy, że strony leżą na biurku odbiorcy — **nie że je przeczytał** (ACK ≠ przetworzenie w aplikacji).` },

  { type: 'VISUAL_EXAMPLE', heading: 'Prawdziwy przechwyt: dziura, duplikaty ACK, SACK i retransmisja', ...img('ns04-03-sack.svg', 'Sekwencja z przechwytu: po segmencie 398406–399854 przychodzi segment 443294–444742 za dziurą; klient wysyła duplikaty ACK 399854 z rosnącym blokiem SACK; po trzecim duplikacie nadawca może wykonać fast retransmit; retransmisja 399854–401302 przesuwa ACK do 401302 z dwoma blokami SACK.'),
    body:
`Transfer pliku 1 MB przez łącze z opóźnieniem 10 ms i losową utratą 2% (netem), przechwycony po stronie klienta. MSS wynosi 1448 B (1460 minus 12 B opcji znaczników czasu). Zwróć uwagę: ACK zatrzymuje się na 399854, a prawa krawędź bloku SACK rośnie o 1448 z każdym kolejnym segmentem. Po retransmisji ACK przesuwa się o jeden segment, a SACK pokazuje już **dwa** odebrane bloki — w strumieniu są dwie dziury.`,
    code: CAPTURE },

  { type: 'CODE_BASIC', heading: 'Strumień bajtów w Javie: ramkowanie wiadomości', body:
`Skoro TCP nie zna granic wiadomości, protokół aplikacyjny musi je oznaczyć: **prefiks długości** (jak w Kafce, gRPC, PostgreSQL), **separator** (linie w Redis/SMTP, \`\\r\\n\\r\\n\` w nagłówkach HTTP/1.1) albo stała długość. Klasyczny błąd: \`in.read(buf)\` w nadziei, że zwróci cały komunikat.`,
    code:
`// ŹLE: read() zwraca TYLE, ILE AKURAT JEST w buforze jądra — może 3 bajty z 10 000
byte[] buf = new byte[10_000];
int n = in.read(buf);                       // n może być < 10_000 nawet przy działającym połączeniu
process(Arrays.copyOf(buf, n));             // przetwarzasz pół komunikatu

// DOBRZE: ramka = 4 bajty długości + treść
void send(DataOutputStream out, byte[] msg) throws IOException {
    out.writeInt(msg.length);
    out.write(msg);
    out.flush();
}
byte[] receive(DataInputStream in) throws IOException {
    int len = in.readInt();                 // dokładnie 4 bajty (czeka na komplet)
    if (len < 0 || len > 16 * 1024 * 1024) throw new IOException("podejrzana długość " + len);  // limit = ochrona pamięci
    return in.readNBytes(len);              // dokładnie len bajtów (lub EOF)
}` },

  { type: 'STEP_BY_STEP', heading: 'Packet Lab z planu: policz bajty i znajdź brakujący segment', ...img('ns04-03-gap.svg', 'Oś bajtów z przechwytu w labie: dane do 399854 odebrane w kolejności, dziura od 399854 do 443294, blok odebrany 443294–450534, druga dziura 450534–465014, kolejny blok od 465014. ACK klienta wynosi 399854, a opcja SACK zawiera bloki 465014–660494 i 443294–450534.'),
    body:
`Lab sprawdzony w kontenerze \`eclipse-temurin:25\` z dwoma namespace'ami (jak w lekcji 02).

1. Przygotuj: \`apt-get install -y iproute2 iptables python3 tcpdump curl ethtool\`, namespace'y \`cli\` (10.9.0.1) i \`srv\` (10.9.0.2) połączone parą veth.
2. Wyłącz offloady, żeby widzieć segmenty o rozmiarze MSS: \`ethtool -K vB tso off gso off gro off\` (i to samo dla vA). Z włączonymi offloadami tcpdump pokaże „segmenty” po kilkadziesiąt KB — sklejone przez kartę/jądro.
3. Zakłócenia: \`ip netns exec srv tc qdisc add dev vB root netem delay 10ms loss 2%\`.
4. Serwer: plik 1 MB (\`head -c 1000000 /dev/urandom > /tmp/www/file.bin\`) i \`python3 -m http.server 8080\`.
5. Przechwyt i transfer: \`tcpdump -ni vA -w transfer.pcap tcp port 8080 &\`, potem \`curl -o /dev/null http://10.9.0.2:8080/file.bin\`. Statystyka netem po teście: \`tc -s qdisc show dev vB\` (u nas: 703 pakiety, 4 porzucone).
6. **Policz bajty**: ostatni ACK klienta minus 1 = liczba bajtów odpowiedzi (nagłówki HTTP + plik). Sprawdź: ok. 205 B nagłówków + 1 000 000 B treści.
7. **Znajdź dziurę**: w Wiresharku \`tcp.analysis.duplicate_ack\` lub \`tcp.options.sack_le\`; w tcpdump \`grep sack\`. Pierwszy ACK z SACK: \`ack 399854, sack 1 {443294:444742}\` → brakuje bajtów 399854–443294 = **43 440 B = 30 segmentów po 1448 B**.
8. **Znajdź retransmisję**: segment z seq 399854 pojawia się w przechwycie drugi raz (filtr \`tcp.analysis.retransmission\`). Po nim \`ack 401302\` i SACK z dwoma blokami → druga dziura 450534–465014 (10 segmentów).
9. Wniosek: dziury mogą być większe niż „utracone pakiety” z licznika netem — część segmentów porzuciła też kolejka odbiorcza przy wysyłaniu paczkami. **Przechwyt pokazuje skutek, nie przyczynę** — dlatego warto przechwytywać po obu stronach.` },

  { type: 'NOTE', heading: 'Arytmetyka numerów i pułapki interpretacji', ...img('ns04-03-relative.svg', 'Porównanie numerów bezwzględnych i względnych z przechwytu w labie: SYN klienta 3034112111 to względnie 0, żądanie GET 85 bajtów to seq 1:86, odpowiedź serwera seq 1:206, ACK klienta 206. Względny numer to bezwzględny minus ISN danego kierunku.'),
    body:
`- **Następny seq** = seq + len (mod 2^32). Przykład z zawinięciem: seq 4294966796 + 1000 B → następny seq = ${(4294966796 + 1000) % W32}.
- **Bajty przesłane w kierunku** = ostatni ACK drugiej strony − (ISN + 1) — z numerami względnymi po prostu ack − 1.
- **Seq w segmencie bez danych** (czysty ACK) nie zmienia się — kolejny segment z danymi ma ten sam seq.
- **SYN i FIN** zajmują po 1 numerze: dlatego po FIN klienta ack serwera rośnie o 1, choć nie było danych.
- **Zawinięcie**: 2^32 B = 4 GiB. Przy 10 Gb/s licznik obiega w ok. ${Math.round((W32 * 8) / 10e9 * 10) / 10} s — dlatego opcja znaczników czasu (PAWS) jest standardem.
- Wireshark oznacza zdarzenia: **[TCP Previous segment not captured]** (dziura — mogła zginąć w sieci ALBO tylko w przechwycie), **[TCP Dup ACK #n]**, **[TCP Out-Of-Order]**, **[TCP Retransmission]**, **[TCP Fast Retransmission]**, **[TCP ACKed unseen segment]** (ACK potwierdza coś, czego przechwyt nie zawiera — utrata w przechwycie, nie w sieci).
- **Przechwyt po stronie odbiorcy** pokazuje dziury i duplikaty ACK; **po stronie nadawcy** — retransmisje i to, czy ACK wracały. Pełny obraz wymaga obu.
- **Offloady** (TSO/GSO/GRO) sprawiają, że na hoście widzisz segmenty większe niż MTU — to nie błąd sieci.` },

  { type: 'CODE_PRACTICAL', heading: 'Odbiorca TCP w Javie: kumulatywny ACK i bloki SACK (przetestowany)', body:
`Miniaturowy odbiorca składa strumień z segmentów \`[start, end)\` przychodzących w dowolnej kolejności. Bufor danych poza kolejnością to \`TreeMap\` (start → end) z łączeniem sąsiednich bloków; ACK to pierwszy brakujący bajt; SACK to do 3 bloków, najnowszy pierwszy. Program odtwarza fragment przechwytu z labu — wynik (\`ack 399854, sack {465014:469358}{443294:450534}\`, a po retransmisji \`ack 401302\`) jest identyczny z tym, co wysłało jądro Linuksa. Uruchom: \`java ReceiverSim.java\`.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Gdzie te liczby pomagają w codziennej pracy', body:
`**Jako Java developer:**
- **„Odpowiedź urywa się w połowie”**: w przechwycie sprawdź ostatni ACK klienta i Content-Length — wiesz od razu, ile bajtów doszło i czy brakuje końca (serwer przerwał), czy środka (utrata, retransmisje).
- **Własne protokoły na socketach** (integracje z bankami, terminale, IoT, legacy po TCP): zawsze ramkowanie i \`readNBytes\`/\`readFully\` — błąd „czasem przychodzi pół wiadomości” wychodzi dopiero pod obciążeniem lub przez WAN.
- **ACK ≠ przetworzenie**: dane potwierdzone przez TCP mogą zginąć, gdy aplikacja odbiorcy padnie przed ich obsłużeniem. Dlatego istnieją potwierdzenia aplikacyjne: \`acks=all\` w Kafce, odpowiedź HTTP 2xx, potwierdzenia w AMQP, idempotentne retry.
- **Netty/NIO**: \`ByteBuf\` zbiera bajty, a dekodery (\`LengthFieldBasedFrameDecoder\`, \`LineBasedFrameDecoder\`) robią ramkowanie — to ta sama zasada co w bloku z kodem.

**Jako obrońca / analityk:**
- **Wstrzykiwanie segmentów i reset**: atakujący bez podsłuchu musi trafić w okno numerów sekwencyjnych; dlatego losowy ISN, akceptowanie RST tylko w oknie (RFC 5961) i szyfrowanie (TLS) chronią przed przejęciem lub zerwaniem sesji.
- **IDS i ewazja**: nakładające się segmenty z różną treścią to klasyczna technika omijania IDS — sensory (Suricata, Zeek) składają strumień tak jak odbiorca; anomalie typu „overlap with different data” są alertem.
- **Analiza incydentu**: z seq/ack w pcap odtworzysz, ile danych naprawdę wyciekło lub ile ich przesłano (Follow TCP Stream, Statistics → Conversations).` },

  { type: 'PITFALL', heading: 'Częste błędy interpretacji', body:
`- **„Seq to numer pakietu”** — nie, numer pierwszego bajtu. Dwa kolejne segmenty po 1448 B mają seq różniące się o 1448, nie o 1.
- **Mylenie kierunków** — seq klienta i ack serwera dotyczą tego samego strumienia (klient → serwer); seq serwera i ack klienta — drugiego. Filtruj po kierunku (\`ip.src==\`), zanim zaczniesz liczyć.
- **„Previous segment not captured” = utrata w sieci** — niekoniecznie; przechwyt mógł zgubić pakiet (przeciążony tcpdump, SPAN). Jeśli kolejny ACK potwierdza ten zakres bez retransmisji — dane dotarły.
- **Liczenie nagłówków do len** — len to tylko dane TCP; nagłówki IP/TCP i opcje są poza numeracją.
- **Zakładanie, że jeden write() = jeden segment = jeden read()** — Nagle, MSS, bufory i offloady łączą i dzielą dane dowolnie.
- **Ufanie numerom względnym bez SYN w przechwycie** — „0” ustawi się w innym miejscu; porównuj \`tcp.seq_raw\`.
- **Mylenie retransmisji z duplikatem** — retransmisja to ten sam seq wysłany ponownie przez nadawcę; duplikat ACK to powtórzony ack od odbiorcy.
- **Wyłączanie SACK „dla bezpieczeństwa”** po starych podatnościach (SACK Panic, 2019) — poprawki są w jądrach od lat; bez SACK wydajność przy stratach wyraźnie spada.` },

  { type: 'CODE_WRONG', heading: 'Źle: protokół „linii” bez ramkowania i bez limitów', body:
`Kod działa lokalnie, bo każda wiadomość mieści się w jednym segmencie i przychodzi naraz. Przez WAN, przy dużych wiadomościach lub pod obciążeniem pęka.`,
    code:
`// Odbiorca zakłada, że jeden read() = jedna wiadomość JSON
try (Socket s = server.accept()) {
    byte[] buf = new byte[4096];
    int n;
    while ((n = s.getInputStream().read(buf)) > 0) {
        String json = new String(buf, 0, n, UTF_8);       // może być pół JSON-a lub dwa sklejone
        handle(objectMapper.readValue(json, Order.class));  // JsonParseException „losowo” w produkcji
    }
}
// Nadawca: out.write(json.getBytes()) bez długości, bez separatora, bez flush przy wielu małych wiadomościach
// Dodatkowo brak limitu rozmiaru — przy innym ramkowaniu klient może zażądać bufora 2 GB` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: ramka z długością, readNBytes i limit', body:
`Każda wiadomość ma 4-bajtowy prefiks długości; odbiorca czyta dokładnie tyle bajtów, ile zapowiedziano, z limitem chroniącym pamięć. Alternatywa w Netty: \`LengthFieldBasedFrameDecoder(maxFrameLength, 0, 4, 0, 4)\`.`,
    code:
`static final int MAX_FRAME = 1 << 20;   // 1 MiB

void serve(Socket s) throws IOException {
    s.setSoTimeout(30_000);
    DataInputStream in = new DataInputStream(new BufferedInputStream(s.getInputStream()));
    while (true) {
        int len;
        try { len = in.readInt(); } catch (EOFException eof) { return; }      // klient zamknął — koniec
        if (len <= 0 || len > MAX_FRAME) throw new ProtocolException("zła długość ramki: " + len);
        byte[] payload = in.readNBytes(len);
        if (payload.length != len) throw new EOFException("ramka urwana: " + payload.length + "/" + len);
        handle(objectMapper.readValue(payload, Order.class));
    }
}

void sendOrder(DataOutputStream out, Order o) throws IOException {
    byte[] json = objectMapper.writeValueAsBytes(o);
    out.writeInt(json.length);
    out.write(json);
    out.flush();
}` },

  { type: 'WHEN_TO_USE', heading: 'Kiedy schodzić do poziomu seq/ack', body:
`- **Odpowiedzi urwane lub niekompletne** (różnica między Content-Length a odebranymi bajtami) — sprawdź ostatni ACK i FIN/RST.
- **Wolne transfery przy działającym łączu** — szukaj duplikatów ACK, SACK i retransmisji (lekcja 04) oraz okna (lekcja 05).
- **Spór „sieć czy aplikacja”** — jeśli wszystkie dane są potwierdzone szybko, a odpowiedź przychodzi późno, problem jest w aplikacji; jeśli są dziury i retransmisje — w sieci.
- **Własne protokoły TCP** — zawsze ramkowanie, limit długości, timeouty i testy z dzieleniem danych (np. ToxiProxy z toksycznością „slicer”).
- **Analiza bezpieczeństwa** — rekonstrukcja strumieni, wykrywanie nakładających się segmentów, ocena ilości przesłanych danych.
- **Nie potrzebujesz** liczyć seq ręcznie przy zwykłym debugowaniu HTTP — Follow TCP Stream, kolumny tcp.analysis i wykresy Wiresharka (lekcja 12) zrobią to szybciej; ręczna arytmetyka jest po to, by rozumieć, co pokazują.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- **seq** = numer pierwszego bajtu segmentu; **ack** = następny oczekiwany bajt; TCP numeruje **bajty**, każdy kierunek osobno.
- Zakres \`seq a:b\` to bajty a…b−1; następny seq = seq + len (mod 2^32); SYN i FIN zużywają po 1 numerze.
- ACK jest **kumulatywny** — dziura zatrzymuje go na swoim początku; segmenty poza kolejnością wywołują **duplikaty ACK**.
- **SACK** (RFC 2018) dopisuje bloki odebrane za dziurą (najnowszy pierwszy, do 3 bloków) — nadawca powtarza tylko brakujące dane. Z labu: \`ack 399854, sack {443294:444742}\` → brakowało 43 440 B.
- Numery **względne** = bezwzględne − ISN; bez SYN w przechwycie bywają mylące.
- Wireshark: \`tcp.analysis.duplicate_ack\`, \`retransmission\`, \`lost_segment\`, \`ack_lost_segment\` — rozróżniaj utratę w sieci od utraty w przechwycie.
- Dla developera: TCP to **strumień bez granic wiadomości** — ramkuj (długość/separator) i czytaj \`readNBytes\`; **ACK ≠ przetworzenie** — potrzebne są potwierdzenia aplikacyjne.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
const SC = [
  ['Segmenty po 1000 B od seq 1 przychodzą w kolejności A[1:1001], B[1001:2001], C[2001:3001].', 1, [[1, 1001], [1001, 2001], [2001, 3001]]],
  ['A[1:1001], potem C[2001:3001], potem B[1001:2001].', 1, [[1, 1001], [2001, 3001], [1001, 2001]]],
  ['A[1:1001], D[3001:4001], C[2001:3001], B[1001:2001].', 1, [[1, 1001], [3001, 4001], [2001, 3001], [1001, 2001]]],
  ['A[1:1001], B[1001:2001], ponownie A[1:1001] (retransmisja zbędna).', 1, [[1, 1001], [1001, 2001], [1, 1001]]],
  ['A[1:1449], C[2897:4345], E[5793:7241], B[1449:2897].', 1, [[1, 1449], [2897, 4345], [5793, 7241], [1449, 2897]]],
  ['Od seq 500: [500:1000], [1500:2000], [2500:3000], [3500:4000], [1000:1500].', 500, [[500, 1000], [1500, 2000], [2500, 3000], [3500, 4000], [1000, 1500]]],
  ['Od seq 1: [2001:3001], [4001:5001], [1:1001], [1001:2001], [3001:4001].', 1, [[2001, 3001], [4001, 5001], [1, 1001], [1001, 2001], [3001, 4001]]],
  ['Od seq 1: [1:500], [600:900], [500:600], [900:1200].', 1, [[1, 500], [600, 900], [500, 600], [900, 1200]]],
  ['Od seq 1000: [1500:2000], [2000:2500], [1000:1500] — dwa segmenty za dziurą stykają się ze sobą.', 1000, [[1500, 2000], [2000, 2500], [1000, 1500]]],
];
for (const [desc, init, list] of SC) {
  ex(`Odbiorca czeka na bajt ${init}. ${desc} Podaj ACK (i ewentualne bloki SACK) po każdym segmencie.`, 'ACK = pierwszy brakujący bajt; SACK = bloki za dziurą, najnowszy pierwszy (maks. 3).', run(init, list).map((x, i) => `${i + 1}) ${x}`).join('; ') + '.');
}
for (const [seq, len] of [[1, 1448], [5001, 536], [4294966796, 1000], [4294967295, 1]]) {
  ex(`Segment ma seq ${seq} i ${len} B danych. Jaki zakres bajtów zawiera i jaki seq będzie miał następny segment?`, 'Zakres półotwarty, mod 2^32.', `Bajty ${seq}…${(seq + len - 1) % W32} (tcpdump: seq ${seq}:${(seq + len) % W32}); następny seq = ${(seq + len) % W32}.`);
}
for (const [isn, ackv] of [[1756662189, 1756662395], [3034112111, 3034112197], [4000000000, 10000000]]) {
  const rel = (ackv - isn + W32) % W32;
  ex(`ISN serwera = ${isn}. Klient wysłał ack ${ackv} (bezwzględnie). Jaki to ack względny i ile bajtów danych serwera klient już odebrał?`, 'Względny = bezwzględny − ISN (mod 2^32); SYN zajmuje 1.', `Ack względny = ${rel}; odebrano ${rel - 1} B danych (pierwszy bajt danych ma numer ISN + 1).`);
}
const more = [
  ['Wykonaj Packet Lab z planu: prześledź transfer pliku 1 MB przez łącze z netem loss 2%, policz bajty po seq/ack i znajdź brakujące segmenty.', 'Ostatni ACK, filtry duplicate_ack i retransmission, SACK.', 'Wynik referencyjny: ostatni ACK klienta ≈ 1 000 206 (względnie) → 205 B nagłówków HTTP + 1 000 000 B pliku. Pierwsza dziura: ack 399854 z sack {443294:444742} → brakuje 399854–443294 = 43 440 B = 30 segmentów po 1448 B; druga dziura 450534–465014 = 14 480 B (10 segmentów), widoczna jako drugi blok SACK. Retransmisja 399854:401302 przesuwa ACK do 401302. netem zgłosił 4 porzucone pakiety — reszta dziur to porzucenia w kolejce odbiorczej przy paczkach; przechwyt pokazuje skutek, nie przyczynę.'],
  ['Dlaczego MSS w przechwycie wynosi 1448, a nie 1460?', 'Opcja znaczników czasu.', 'Obie strony uzgodniły w SYN opcję Timestamps; każdy segment niesie ją w nagłówku TCP (10 B + 2 B wyrównania NOP = 12 B). MSS ogłoszony w SYN (1460) nie uwzględnia opcji, więc rzeczywisty ładunek = 1460 − 12 = 1448 B.'],
  ['Twoja aplikacja dostaje „JsonParseException: Unexpected end-of-input” tylko na produkcji przy dużych zamówieniach. Wyjaśnij przyczynę na poziomie TCP i napraw kod.', 'Strumień bez granic, read().', 'Kod zakłada, że jedno read() zwraca całą wiadomość. TCP dostarcza strumień bajtów: duże wiadomości są dzielone na wiele segmentów (MSS ~1448 B) i read() zwraca to, co akurat jest w buforze — lokalnie wiadomość przychodzi w całości, przez WAN — w kawałkach. Naprawa: ramkowanie (prefiks długości + readNBytes/readFully, albo separator i czytanie do niego), limit długości ramki, ewentualnie gotowy protokół (HTTP, gRPC) zamiast własnego.'],
  ['Wireshark pokazuje [TCP Previous segment not captured], a zaraz potem [TCP ACKed unseen segment]. Czy w sieci zginęły dane?', 'Utrata w przechwycie.', 'Najpewniej nie: odbiorca potwierdził zakres, którego nie ma w przechwycie — czyli dane dotarły do odbiorcy, a zgubił je tylko mechanizm przechwytywania (przeciążony tcpdump, port SPAN, bufor). Utrata w sieci wyglądałaby inaczej: duplikaty ACK, SACK i retransmisja tego zakresu.'],
  ['Opisz, czym różni się potwierdzenie TCP od potwierdzenia w Kafce (acks=all) i dlaczego aplikacje potrzebują tego drugiego.', 'ACK jądra vs zapis i replikacja.', 'ACK TCP oznacza tylko, że bajty dotarły do bufora jądra odbiorcy (brokera). Broker może paść, zanim je przetworzy lub zapisze. Kafka acks=all wysyła odpowiedź producentowi dopiero, gdy wpis jest w logu lidera i zreplikowany na wszystkie repliki w ISR — to potwierdzenie aplikacyjne trwałości. Bez niego producent mógłby uznać wiadomość za zapisaną, choć zginęła.'],
  ['Dlaczego wyłączenie SACK (net.ipv4.tcp_sack=0) pogarsza transfer przy stratach? Pokaż na przykładzie z labu.', 'Nadawca nie wie, co dotarło.', 'Bez SACK odbiorca może tylko powtarzać ack 399854. Nadawca wie, że brakuje „od 399854”, ale nie wie, że 443294–450534 i dalsze bloki dotarły; musi retransmitować ostrożnie po jednym segmencie na RTT albo powtarzać dane, które odbiorca już ma (go-back-N). Przy dwóch dziurach (30 i 10 segmentów) i RTT 20 ms odzyskiwanie trwa wiele RTT dłużej i marnuje przepustowość; SACK pozwala od razu wysłać tylko brakujące zakresy.'],
  ['Jak policzyć z przechwytu, ile danych wysłał podejrzany host w sesji TCP (np. przy podejrzeniu eksfiltracji)?', 'Ostatni ACK drugiej strony, Conversations.', 'Dla kierunku host → cel: (ostatni ack celu) − (ISN hosta + 1), z uwzględnieniem zawinięć dla bardzo dużych transferów; w Wiresharku Statistics → Conversations → TCP (bajty A→B) albo kolumna tcp.ack dla ostatniego segmentu drugiej strony. Uwaga: liczba potwierdzonych bajtów TCP obejmuje także TLS (nagłówki rekordów), więc to górne oszacowanie ładunku aplikacji.'],
  ['Jak działa atak „RST injection” i jak RFC 5961 utrudnia go bez podsłuchu?', 'Okno numerów, challenge ACK.', 'Atakujący wysyła sfałszowany RST z adresami i portami ofiar, licząc, że trafi w akceptowane okno numerów — wtedy połączenie zostaje zerwane (np. sesje BGP przed hasłami). RFC 5961 wymaga, by RST był przyjmowany tylko przy seq dokładnie równym oczekiwanemu; RST w oknie, ale nie dokładnie trafiony, powoduje wysłanie „challenge ACK” — prawdziwy nadawca odpowie poprawnym RST, a ślepy atakujący nie. Dodatkowo losowe porty i ISN, TCP-AO/TLS.'],
  ['Wireshark oznacza segment jako [TCP Retransmission], ale aplikacja działała szybko. Kiedy retransmisja jest nieszkodliwa lub „fałszywa”?', 'Spurious retransmission, D-SACK.', 'Gdy oryginał dotarł, a tylko ACK się spóźnił lub zginął — nadawca po RTO powtórzył dane niepotrzebnie (spurious retransmission). Odbiorca zgłasza wtedy D-SACK (RFC 2883) z blokiem zawierającym zduplikowany zakres, a Wireshark może pokazać [TCP Spurious Retransmission]. Pojedyncze takie zdarzenia są normalne; seria oznacza zbyt agresywne RTO lub opóźnienia ACK (lekcja 04 i 08).'],
  ['Zaimplementuj w myślach (lub w Javie) metodę seqLessThan(a, b) porównującą numery sekwencyjne z zawinięciem.', 'Różnica jako int ze znakiem.', 'W Javie: static boolean seqLessThan(int a, int b) { return (a - b) < 0; } — odejmowanie 32-bitowe z przepełnieniem daje wynik ze znakiem; a jest „przed” b, jeśli różnica jest ujemna (działa, dopóki odległość < 2^31). Np. a = 0xFFFFFF00, b = 0x00000100: a − b = −512 → a < b, choć jako liczby bez znaku a > b. Tak robi jądro (makro before()).'],
  ['Na co wskazuje sytuacja: ACK klienta rośnie szybko i bez dziur, ale między ostatnim ACK a odpowiedzią serwera mija 2 s?', 'Sieć vs aplikacja.', 'Sieć dostarczyła żądanie w całości i szybko (ACK bez dziur, bez retransmisji). Opóźnienie powstaje po stronie serwera: aplikacja przetwarza żądanie (baza, zewnętrzne API, GC, kolejka wątków). Kolejny krok to tracing/metryki aplikacji, nie sieć. Odwrotna sytuacja — dziury i retransmisje — wskazywałaby na sieć.'],
  ['W przechwycie po stronie klienta nie widać żadnych retransmisji, ale Wireshark pokazuje wiele [TCP Dup ACK]. Jak to możliwe i gdzie przechwycić ruch, by zobaczyć retransmisje?', 'Retransmisje widać u nadawcy.', 'Duplikaty ACK wysyła odbiorca (klient) — widzi je jego przechwyt. Retransmisje wysyła nadawca (serwer); po stronie klienta widać je tylko wtedy, gdy dotrą — i Wireshark rozpozna je po powtórzonym seq. Jeśli retransmisje też giną albo przyszły jako segmenty, które zapełniły dziurę bez oznaczenia (np. przechwyt zaczęty w środku), nie zobaczysz ich. Przechwyć po stronie serwera (lub na obu końcach naraz) i porównaj czasy.'],
  ['Wyjaśnij, czemu odbiorca z dziurą w strumieniu nie przekazuje aplikacji Javy danych spoza kolejności, choć ma je w buforze. Jaki ma to skutek dla opóźnień (head-of-line blocking)?', 'Uporządkowany strumień.', 'TCP gwarantuje uporządkowany strumień: aplikacja może dostać bajt N dopiero po wszystkich wcześniejszych. Dane za dziurą czekają w buforze jądra, aż retransmisja ją wypełni — read() w Javie blokuje się, choć część danych już dotarła. To head-of-line blocking na poziomie transportu: utrata jednego segmentu opóźnia wszystko, co za nim, także niezależne żądania multipleksowane w jednym połączeniu HTTP/2. QUIC (lekcja 11) rozwiązuje to osobnymi strumieniami.'],
  ['Dlaczego segmenty w przechwycie na hoście bywają większe niż MTU (np. length 26064) i jak to wyłączyć w labie?', 'Offloady TSO/GSO/GRO.', 'Karta sieciowa lub jądro dzieli duże bufory na segmenty dopiero przy wysyłce (TSO/GSO) i skleja przychodzące segmenty przed stosem (GRO/LRO); tcpdump widzi dane przed podziałem lub po sklejeniu. To nie błąd sieci. W labie: ethtool -K <iface> tso off gso off gro off (po obu stronach). W produkcji zostaw offloady włączone — oszczędzają CPU; w analizie pamiętaj o ich istnieniu albo przechwytuj na urządzeniu pośrednim (SPAN/TAP).'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
