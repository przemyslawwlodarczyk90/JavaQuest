module.exports = {
  '01': [
    { plik: 'gwiazdki', pytania: [1, 2, 3, 79], svg: ['przeplyw', {
      title: 'Router 4 milczy, ale przekazuje pakiety',
      alt: 'Wiersz 4 to gwiazdki, lecz wiersz 5 i cel odpowiadają, więc pakiety przechodzą przez router 4.',
      steps: [{ code: 'wiersz 3', lines: ['odpowiada', '12 ms'], tone: 'ok' }, { code: 'wiersz 4', lines: ['* * *', 'nie odpowiada'], tone: 'host' },
        { code: 'wiersz 5', lines: ['odpowiada', '18 ms'], tone: 'ok' }, { code: 'cel', lines: ['odpowiada', '19 ms, straty 0%'], tone: 'ok' }],
      note: 'Czasy są przykładowe. Awaria routera 4 dałaby gwiazdki aż do końca.' }] },
    { plik: 'peering', pytania: [7, 8, 9, 71, 72, 73, 83], svg: ['warstwy', {
      title: 'Peering skraca drogę, ale nie wozi cudzego ruchu',
      alt: 'Peering skrócił w labie drogę z 5 do 3 kroków, ale partner nie przewiezie za darmo ruchu do kolejnego partnera.',
      rows: [{ name: 'Tranzyt', desc: 'Dom → A → X → Y → B → Sklep', tag: '5 kroków', tone: 'host' }, { name: 'Peering A–B', desc: 'Dom → A → B → Sklep', tag: '3 kroki', tone: 'ok' },
        { name: 'Peering A–B i B–C', desc: 'A → B → C: B musiałby wozić obcy ruch za darmo', tag: 'brak drogi', tone: 'no' }],
      note: 'Kroki to strzałki między sieciami, a nie liczba sieci ani routerów.' }] },
    { plik: 'wspoldzielenie', pytania: [10, 11, 12, 62, 63, 64, 87], svg: ['warstwy', {
      title: 'Łącze 1 Mb/s: ile osób naraz?',
      alt: 'Rezerwacja mieści zawsze 10 osób, a pakiety pozwalają obsłużyć 35 z szansą tłoku 0,042%; przy 60 osobach rośnie ona do 3,4%.',
      rows: [{ name: 'Rezerwacja, 10 osób', desc: '10 × 100 kb/s; miejsce zajęte także podczas ciszy', tag: 'tłok 0%', tone: 'net' },
        { name: 'Pakiety, 35 osób', desc: 'średnio nadaje 3,5 osoby; tłok raz na ok. 2400 chwil', tag: 'tłok 0,042%', tone: 'ok' },
        { name: 'Pakiety, 60 osób', desc: 'średnio nadaje 6 osób; tłok raz na ok. 29 chwil', tag: 'tłok 3,4%', tone: 'no' }],
      note: 'Tłok jest wtedy, gdy naraz nadaje więcej niż 10 osób. Każda nadaje przez 10% czasu.' }] },
    { plik: 'adres-w-logu', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Dlaczego aplikacja widzi 10.4.7.20?',
      alt: 'Proxy na brzegu widzi publiczny adres klienta, a aplikacja widzi tylko prywatny adres proxy, więc blokada musi działać na brzegu.',
      steps: [{ code: 'Klient', lines: ['adres publiczny', '203.0.113.7'], tone: 'net' }, { code: 'Proxy na brzegu', lines: ['widzi 203.0.113.7', 'tu ustaw blokadę'], tone: 'ok' }, { code: 'Aplikacja', lines: ['widzi 10.4.7.20,', 'czyli adres proxy'], tone: 'host' }],
      note: 'Blokada 10.4.7.20 w aplikacji odcięłaby wszystkich, którzy wchodzą przez proxy.' }] },
    { plik: 'zapas', pytania: [28, 29, 30, 31, 32, 33, 89, 90], svg: ['warstwy', {
      title: 'Czy firma ma łączność? Dwie różne awarie',
      alt: 'Dwóch operatorów w jednym wejściu chroni przed awarią operatora, ale nie przed przecięciem kabla; dopiero światłowód i LTE innego operatora chronią przed obiema awariami.',
      rows: [{ name: 'Jeden operator', desc: 'awaria operatora: stoi · przecięty kabel: stoi', tag: 'brak zapasu', tone: 'no' },
        { name: 'Dwóch, jeden kabel', desc: 'awaria operatora: działa · przecięty kabel: stoi', tag: 'pozorny zapas', tone: 'host' },
        { name: 'Światłowód i LTE', desc: 'awaria operatora: działa · przecięty kabel: działa', tag: 'zapas', tone: 'ok' }],
      note: 'LTE musi być od innego operatora. Dowodem jest dopiero próba z odłączonym łączem.' }] },
    { plik: 'kolejnosc', pytania: [46, 47, 48], svg: ['osCzasu', {
      title: 'Odpowiedź na żądanie 2 wraca pierwsza',
      alt: 'Serwer kończy łatwiejsze żądanie 2 wcześniej, więc klient musi dopasować odpowiedzi po identyfikatorze, a nie po kolejności.',
      actors: ['Klient', 'Serwer'], steps: [{ who: 0, text: 'żądanie id=1', tone: 'net' }, { who: 0, text: 'żądanie id=2', tone: 'vio' }, { who: 1, text: 'odp. id=2', tone: 'vio' }, { who: 1, text: 'odp. id=1', tone: 'net' }],
      note: 'Kolejność wysłania: 1, 2. Kolejność odpowiedzi: 2, 1. Łączy je tylko id.' }] },
    { plik: 'konflikt-vpn', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Dokąd laptop w domu wyśle pakiet do serwera w biurze?',
      alt: 'Gdy dom i biuro mają ten sam zakres, laptop szuka serwera u siebie w domu; przy różnych zakresach wysyła pakiet przez VPN.',
      rows: [{ name: 'Dom', desc: '192.168.1.0/24', tag: 'laptop', tone: 'net' }, { name: 'Biuro 192.168.1.0/24', desc: 'cel 192.168.1.20: „to moja sieć”, szuka w domu', tag: 'nie dotrze', tone: 'no' },
        { name: 'Biuro 10.37.20.0/24', desc: 'cel 10.37.20.20: „inna sieć”, wysyła przez VPN', tag: 'dotrze', tone: 'ok' }],
      note: 'VPN może być połączony poprawnie, a serwer i tak nieosiągalny.' }] },
    { plik: 'zakres-172', pytania: [75, 97, 98], svg: ['skala', {
      title: 'Które adresy 172.x są prywatne?',
      alt: 'Prywatny jest tylko środkowy zakres od 172.16.0.0 do 172.31.255.255; adresy 172.32.0.5 i 172.40.5.1 są już publiczne.',
      parts: [{ label: '172.0–172.15', sub: 'publiczne', tone: 'no' }, { label: '172.16–172.31', sub: 'prywatne: 172.16.0.0/12', tone: 'ok' }, { label: '172.32–172.255', sub: 'publiczne', tone: 'no' }],
      marks: [{ part: 1, at: 0.28, label: '172.20.5.1', tone: 'ok' }, { part: 2, at: 0.05, label: '172.32.0.5', tone: 'no' }, { part: 2, at: 0.55, label: '172.40.5.1', tone: 'no' }],
      note: 'Szerokość pól nie jest w skali. Sam początek „172.” niczego nie rozstrzyga.' }] },
  ],
};
