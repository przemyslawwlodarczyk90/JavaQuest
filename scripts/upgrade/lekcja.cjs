// Nanosi poprawki jednej lekcji z opisu scripts/upgrade/poprawki/_01_00.cjs. Mozna powtarzac: wynik jest ten sam.
//   node scripts/upgrade/lekcja.cjs _01/00
// Opis: {
//   teoria:  [{ naglowek, nowyNaglowek?, tekst?, kod?, grafika?: { plik, svg: [wzorzec, dane] } }],
//   zadania: { nr: { prompt?, hint?, solution? } },
//   zamiany: [[stare, nowe]],
//   quiz:    { nr: { q?, kod?, A?, B?, C?, D?, ok?, w? } },          w = wyjasnienie, ok = poprawna litera
//   grafiki: [{ plik, svg: [wzorzec, dane], pytania: [nr] }],
// }
const fs = require('node:fs'), path = require('node:path');
const wzorce = require('./grafika.cjs');
const ROOT = 'src/main/resources/content', ASSETS = 'frontend/public/lesson-assets';
const [ch, le] = process.argv[2].split('/');
const dir = path.join(ROOT, fs.readdirSync(ROOT).find((x) => x.startsWith(ch + '_')));
const file = path.join(dir, fs.readdirSync(dir).find((x) => x.startsWith(le + '_')));
const plikOpisu = path.join(__dirname, "poprawki", `${ch}_${le}.cjs`);
const opis = fs.existsSync(plikOpisu) ? require(plikOpisu) : {};
const raw = fs.readFileSync(file, 'utf8'), lesson = JSON.parse(raw);
const TOR = /^_\d/.test(ch) ? 'java' : ch.split('_')[1], prefiks = `${TOR}/${TOR === 'java' ? 'java-' : ''}${ch.replace(/^_/, '').replace(/_/g, '-')}-${le}-`;
fs.mkdirSync(path.join(ASSETS, TOR), { recursive: true });
const pliki = new Set();
// Sekcje dodane przez rozwiniecie (pole nowe) zdejmujemy na poczatku i dokladamy na koncu, zeby numery sekcji sie nie przesuwaly.
const plikRozw = path.join(__dirname, 'rozwiniecia', `${ch}_${le}.cjs`);
const rozw = fs.existsSync(plikRozw) ? require(plikRozw) : null;
const dodane = new Set((rozw?.nowe || []).map((s) => s.h));
// Zmiana naglowka w nakladce zostawialaby stara sekcje i przesuwala numery, dlatego stale naglowki zdejmujemy takze po wzorze.
const STALE = /^(Prześledź to sam:|Mały program od początku do końca:|Po objawie poznasz pomyłkę)/;
lesson.theory = lesson.theory.filter((t) => !dodane.has(t.heading) && !(dodane.size && STALE.test(t.heading)));
function rysuj({ plik, svg: [wzorzec, dane] }) {
  const image = `${prefiks}${plik}.svg`;
  if (!/^[a-z0-9-]+$/.test(plik) || pliki.has(image)) throw Error('Zla albo powtorzona nazwa: ' + image);
  pliki.add(image);
  const rysunek = wzorce[wzorzec](dane);
  if (/>undefined</.test(rysunek)) throw Error('Zle pola danych grafiki: ' + image);
  fs.writeFileSync(path.join(ASSETS, image), rysunek);
  return { image, imageAlt: dane.alt };
}
for (const t of opis.teoria || []) {
  const pasuje = lesson.theory.filter((x) => x.heading === t.naglowek || (t.nowyNaglowek && x.heading === t.nowyNaglowek));
  if (pasuje.length !== 1) throw Error(`Naglowek teorii pasuje ${pasuje.length} razy: ${t.naglowek}`);
  if (t.nowyNaglowek) pasuje[0].heading = t.nowyNaglowek;
  if (t.tekst) pasuje[0].body = t.tekst;
  if (t.kod !== undefined) pasuje[0].code = t.kod || null; // kod: '' usuwa stary kod, np. zastapiony grafika
  if (t.grafika) Object.assign(pasuje[0], rysuj(t.grafika));
}
for (const [nr, z] of Object.entries(opis.zadania || {})) {
  if (!lesson.exercises[nr - 1]) throw Error('Brak zadania ' + nr);
  Object.assign(lesson.exercises[nr - 1], z);
}
// zamiany: [[stare, nowe], ...] w tekstach teorii i zadan (bez kodu teorii); zamianyKod: to samo tylko w kodzie teorii
const brak = [];
for (const [stare, nowe, wKodzie] of [...(opis.zamiany || []), ...(opis.zamianyKod || []).map((z) => [...z, true])]) {
  let trafien = 0;
  const zamien = (o, k) => {
    if (!o[k]) return;
    if (o[k].includes(nowe)) trafien++;
    if (!nowe.includes(stare) && o[k].includes(stare)) { o[k] = o[k].replaceAll(stare, nowe); trafien++; }
  };
  lesson.theory.forEach((t) => zamien(t, wKodzie ? 'code' : 'body'));
  if (!wKodzie) lesson.exercises.forEach((e) => ['prompt', 'hint', 'solution'].forEach((k) => zamien(e, k)));
  if (!trafien) brak.push(stare);
}
// Rozwiniecie moze zastapic cala sekcje, w ktorej byl stary tekst. Wtedy brak trafienia jest w porzadku.
if (brak.length && !rozw?.teoria) throw Error('Nie znaleziono: ' + brak.join(' | '));
if (brak.length) console.log('bez trafienia (sekcja zastapiona?): ' + brak.join(' | '));
for (const [nr, p] of Object.entries(opis.quiz || {})) {
  const q = lesson.quiz[nr - 1];
  if (!q) throw Error('Brak pytania ' + nr);
  // samo "Co wypisze:" bez kodu skraca naglowek, a kod z dotychczasowej tresci zostaje
  const kodWTresci = p.q === 'Co wypisze:' && !p.kod && !q.code;
  if (kodWTresci && !q.question.includes('\n')) throw Error('Pytanie bez kodu: ' + nr);
  if (p.q) q.question = kodWTresci ? p.q + q.question.slice(q.question.indexOf('\n')) : p.q;
  if (p.kod) q.code = p.kod;
  for (const l of 'ABCD') if (p[l]) q.options[l] = p[l];
  if (p.ok) q.correct = p.ok;
  if (p.w) q.explanation = p.w;
  if (new Set(Object.values(q.options)).size !== 4) throw Error('Powtorzona opcja w pytaniu ' + nr);
}
// "\n" w odpowiedziach na "Co wypisze" to nowa linia wydruku, a nie dwa znaki
for (const q of lesson.quiz) {
  delete q.image; delete q.imageAlt;
  if (/^Co wypisze/.test(q.question) && !opis.zostawUkosniki) for (const l of 'ABCD') q.options[l] = q.options[l].replaceAll('\\n', '\n');
}
for (const g of opis.grafiki || []) {
  const pola = rysuj(g);
  for (const nr of g.pytania) {
    if (!lesson.quiz[nr - 1] || lesson.quiz[nr - 1].image) throw Error(`Pytanie ${nr}: nie istnieje albo ma juz grafike`);
    Object.assign(lesson.quiz[nr - 1], pola);
  }
}
// Etap N1: rozwiniecia/_01_00.cjs poglebia gotowa lekcje: { teoria: { nr: { h?, t?, k? } }, w: { nr: wyjasnienie }, o: { nr: { litera: bledna opcja } }, q: { nr: pytanie },
//   nowe: [{ h, t, k?, po?, grafika? }] } = dodatkowe sekcje teorii; po: numer sekcji, za ktora maja stanac (domyslnie przed podsumowaniem)
if (rozw) {
  const r = rozw;
  for (const [nr, t] of Object.entries(r.teoria || {})) {
    const s = lesson.theory[nr - 1];
    if (!s) throw Error('Brak sekcji teorii ' + nr);
    if (t.h) s.heading = t.h;
    if (t.t) s.body = t.t;
    if (t.k !== undefined) s.code = t.k || null;
  }
  for (const [nr, w] of Object.entries(r.w || {})) lesson.quiz[nr - 1].explanation = w;
  // d: zdania dopisane na koncu istniejacego wyjasnienia (drugi raz nie dopisuje)
  for (const [nr, d] of Object.entries(r.d || {})) { const q = lesson.quiz[nr - 1]; if (!q.explanation.endsWith(d)) q.explanation = q.explanation.trimEnd() + ' ' + d; }
  for (const [nr, q] of Object.entries(r.q || {})) lesson.quiz[nr - 1].question = q;
  for (const [nr, o] of Object.entries(r.o || {})) {
    const q = lesson.quiz[nr - 1];
    if (o[q.correct]) throw Error('Rozwiniecie nadpisuje poprawna odpowiedz ' + q.correct + ' w pytaniu ' + nr);
    Object.assign(q.options, o);
    if (new Set(Object.values(q.options)).size !== 4) throw Error('Powtorzona opcja w pytaniu ' + nr);
  }
  const ile = lesson.theory.length, za = new Map();
  // Bez pola type aplikacja nie wczyta kursu. Po CODE_BASIC nie dajemy CODE_PRACTICAL, bo widok ustawilby je obok siebie.
  const typ = (s, po) => s.typ || (/pomyłk/i.test(s.h) ? 'PITFALL' : !s.k ? 'NOTE' : /krok|prześledź/i.test(s.h) || lesson.theory[po - 1].type === 'CODE_BASIC' ? 'STEP_BY_STEP' : 'CODE_PRACTICAL');
  for (const s of r.nowe || []) {
    const po = s.po || ile - 1;
    if (!s.h || !s.t || po < 1 || po > ile) throw Error('Zla nowa sekcja: ' + s.h);
    za.set(po, [...(za.get(po) || []), { type: typ(s, po), heading: s.h, body: s.t, code: s.k || null, ...(s.grafika ? rysuj(s.grafika) : {}) }]);
  }
  lesson.theory = lesson.theory.flatMap((t, i) => [t, ...(za.get(i + 1) || [])]);
}
let out = JSON.stringify(lesson, null, 2) + (raw.endsWith('\n') ? '\n' : '');
if (raw.includes('\r\n')) out = out.replace(/\n/g, '\r\n');
if (out !== raw) fs.writeFileSync(file, out);
console.log(`${ch}/${le}: grafik ${pliki.size}, zmienione pytania ${Object.keys(opis.quiz || {}).length}`);
