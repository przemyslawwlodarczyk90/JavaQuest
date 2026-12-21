// Podglad wzorcow: node scripts/upgrade/podglad.cjs PLIK.html
// Pokazuje cztery prawdziwe pytania z kursu: obecne wyjasnienie obok proponowanego, z grafika.
const fs = require('node:fs');
const g = require('./grafika.cjs');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const items = [
  { track: 'Sieci', file: '_ns_02_ethernet_lan/04_UnicastBroadcastMulticast', q: 'Jaki jest adres broadcast podsieci dla 10.20.30.40/22?',
    after: 'Dla /22 sieci zmieniają się w trzecim oktecie co 4. Liczba 30 leży w przedziale 28–31, więc sieć to 10.20.28.0, a następna zaczyna się od 10.20.32.0. Adres rozgłoszeniowy jest tuż przed nią. Częsty błąd to 10.20.30.255: tak byłoby przy /24.',
    pic: g.skala({ title: '10.20.30.40/22: w trzecim oktecie krok wynosi 4', alt: 'Trzy kolejne sieci /22: 10.20.24.0, 10.20.28.0 i 10.20.32.0. Host 10.20.30.40 leży w środkowej, której ostatnim adresem jest 10.20.31.255.',
      parts: [{ label: '10.20.24.0/22', sub: 'trzeci oktet 24–27' }, { label: '10.20.28.0/22', sub: 'trzeci oktet 28–31', tone: 'net' }, { label: '10.20.32.0/22', sub: 'trzeci oktet 32–35' }],
      marks: [{ part: 1, at: 0.54, label: 'host .30.40', tone: 'host' }, { part: 1, at: 0.98, label: 'broadcast .31.255', tone: 'no' }], note: 'Broadcast = początek następnej sieci minus 1.' }) },
  { track: 'Java', file: '_05_multithreading/07_RaceCondition', q: 'Czy operacja counter++ jest atomowa?',
    after: 'Nie. To trzy kroki: odczyt, dodanie i zapis. Drugi wątek może odczytać starą wartość, zanim pierwszy zapisze nową, i wtedy z dwóch zwiększeń zostaje jedno. Typ int nic tu nie zmienia. Pomaga AtomicInteger albo synchronized.',
    pic: g.osCzasu({ title: 'counter++ w dwóch wątkach: z dwóch zwiększeń zostaje jedno', alt: 'Oba wątki odczytują wartość 5, każdy dodaje 1 i każdy zapisuje 6. Licznik kończy na 6 zamiast na 7.', actors: ['Wątek 1', 'Wątek 2'],
      steps: [{ who: 0, text: 'odczyt 5', tone: 'net' }, { who: 1, text: 'odczyt 5', tone: 'host' }, { who: 0, text: '5 + 1 = 6', tone: 'net' }, { who: 1, text: '5 + 1 = 6', tone: 'host' }, { who: 0, text: 'zapis 6', tone: 'net' }, { who: 1, text: 'zapis 6', tone: 'no' }],
      note: 'Powinno być 7, jest 6: krok 6 nadpisuje wynik kroku 5.' }) },
  { track: 'Java', file: '_03_collections/01_ArrayList', q: 'Co sie stanie, jesli zmodyfikujemy mutowalny obiekt wewnatrz plytkiej kopii listy?',
    after: 'Płytka kopia tworzy nową listę, ale nie nowe elementy: obie listy trzymają referencję do tego samego obiektu. Zmiana jego stanu setterem jest więc widoczna w obu. Dodanie elementu do kopii oryginału już nie zmieni.',
    pic: g.pamiec({ title: 'Płytka kopia: dwie listy, ten sam obiekt', alt: 'Zmienne lista i kopia wskazują dwie różne listy ArrayList, a obie listy wskazują ten sam obiekt User, w którym zmieniono imię na Ola.',
      vars: [{ name: 'lista', to: 0 }, { name: 'kopia', to: 1 }],
      objects: [{ name: 'ArrayList', lines: ['[0] = ref'], col: 0, row: 0, tone: 'net', to: 2 }, { name: 'ArrayList (kopia)', lines: ['[0] = ref'], col: 0, row: 1, tone: 'host', to: 2 }, { name: 'User', lines: ['name = "Ola"'], col: 1, row: 0.5, tone: 'no' }],
      note: 'setName("Ola") przez kopię zmienia jedyny obiekt User.' }) },
  { track: 'Linux', file: '_lx_17_uprawnienia/03_ChmodSymbolic', q: 'Jaki zapis symboliczny odpowiada chmod 640?',
    after: 'Każda cyfra to suma r=4, w=2, x=1. 6 = 4 + 2, więc właściciel ma rw; 4 to samo r dla grupy; 0 to brak praw dla reszty. Zapis „o=” z pustą prawą stroną odbiera wszystkie prawa. Wariant go=r dałby 644.',
    pic: g.rozbior({ title: 'chmod 640: trzy cyfry, trzy grupy odbiorców', alt: 'Cyfra 6 daje właścicielowi odczyt i zapis, cyfra 4 daje grupie odczyt, cyfra 0 nie daje pozostałym żadnych praw.',
      parts: [{ code: '6 = 4+2', name: 'u: właściciel', desc: 'rw- (odczyt i zapis)', tone: 'net' }, { code: '4', name: 'g: grupa', desc: 'r-- (tylko odczyt)', tone: 'host' }, { code: '0', name: 'o: pozostali', desc: '--- (brak praw)', tone: 'no' }],
      note: 'Zapis symboliczny: u=rw,g=r,o=' }) },
];
let html = `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Wyjaśnienia: teraz i po ulepszeniu</title>
<style>body{font:17px/1.6 system-ui,'Segoe UI',sans-serif;background:#141619;color:#cbd0d7;margin:0 auto;padding:32px 20px;max-width:900px}h1,h2{color:#f2f3f5;line-height:1.3}h1{font-size:28px}h2{font-size:20px;margin:48px 0 4px}small{color:#a0a8b4}.t{border:1px solid #333840;border-radius:8px;padding:14px 18px;margin:14px 0;background:#1c1f24}.t b{display:block;color:#a0a8b4;font-size:14px}.n{border-color:#648d72}svg{width:100%;height:auto;margin-top:12px}</style><h1>Wyjaśnienia w quizach: teraz i po ulepszeniu</h1>`;
for (const i of items) {
  const q = JSON.parse(fs.readFileSync(`src/main/resources/content/${i.file}.json`, 'utf8')).quiz.find((x) => x.question === i.q);
  if (!q) throw Error('Brak pytania: ' + i.q);
  html += `<h2>${esc(i.q)}</h2><small>${i.track}, ${esc(i.file)}. Poprawna odpowiedź: ${esc(q.options[q.correct])}</small><div class="t"><b>Teraz</b>${esc(q.explanation)}</div><div class="t n"><b>Po ulepszeniu</b>${esc(i.after)}${i.pic.replace(/^<\?xml.*\n/, '')}</div>`;
}
fs.writeFileSync(process.argv[2], html + '</html>\n');
