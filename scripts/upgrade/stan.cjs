// Stan ulepszania kursu. Uruchamiaj z katalogu glownego repozytorium:
//   node scripts/upgrade/stan.cjs                     podsumowanie etapow i nastepna lekcja
//   node scripts/upgrade/stan.cjs lista ETAP [n]      kolejne n lekcji etapu z brakami
//   node scripts/upgrade/stan.cjs lekcja _ns_02/01    pomiar jednej lekcji
//   node scripts/upgrade/stan.cjs gotowe ETAP _ns_02/01   oznacz (odmawia, gdy pomiar pokazuje braki)
// Miejsce, w ktorym przerwano prace, wynika z pomiaru tresci i z pliku postep.json, a nie z pamieci.
const fs = require('node:fs'), path = require('node:path');
const ROOT = 'src/main/resources/content', ASSETS = 'frontend/public/lesson-assets';
const STATE = path.join(__dirname, 'postep.json');

const cache = new Map();
function measure(id) {
  if (cache.has(id)) return cache.get(id);
  const lesson = JSON.parse(fs.readFileSync(path.join(ROOT, id + '.json'), 'utf8'));
  const quiz = lesson.quiz || [], theory = lesson.theory || [], n = quiz.length || 1;
  const words = quiz.map((q) => q.question + ' ' + q.explanation).join(' ');
  const letters = { A: 0, B: 0, C: 0, D: 0 };
  let longest = 0;
  for (const q of quiz) {
    letters[q.correct]++;
    const other = Math.max(...Object.entries(q.options).filter(([k]) => k !== q.correct).map(([, v]) => v.length));
    if (q.options[q.correct].length > other * 1.15) longest++;
  }
  const images = [...theory, ...quiz].filter((x) => x.image);
  const m = {
    zadania: (lesson.exercises || []).length,
    pytania: quiz.length,
    powtorzone: quiz.length - new Set(quiz.map((q) => q.question + '\0' + (q.code || ''))).size,
    wyjasnienie: Math.round(quiz.reduce((a, q) => a + (q.explanation || '').length, 0) / n),
    skape: quiz.filter((q) => (q.explanation || '').length < 70).length,
    bezTypu: theory.filter((t) => !t.type).length,
    teoria: theory.reduce((a, t) => a + (t.body || '').length, 0),
    kod: theory.reduce((a, t) => a + (t.code || '').length, 0),
    krotkie: quiz.filter((q) => (q.explanation || '').length < 35).length,
    znaki: (words.match(/[ąćęłńóśźż]/gi) || []).length / (words.length || 1) * 100,
    litera: quiz.length ? Math.max(...Object.values(letters)) / n * 100 : 0,
    najdluzsza: longest / n * 100,
    grafiki: theory.filter((x) => x.image).length,
    grafikiQuiz: quiz.filter((x) => x.image).length,
    brakPliku: images.filter((x) => !fs.existsSync(path.join(ASSETS, x.image))).length,
  };
  cache.set(id, m);
  return m;
}

// Warunki sprawdzane z tresci. Kazdy zwraca opis braku albo pusty napis.
const short = (m) => (m.krotkie ? `krótkie wyjaśnienia: ${m.krotkie}` : '');
const files = (m) => (m.brakPliku ? `brak plików grafik: ${m.brakPliku}` : '');
const PACKAGE = [
  short, files,
  (m) => (m.pytania && m.znaki < 2 ? 'tekst quizu bez polskich znaków' : ''),
  (m) => (m.pytania >= 40 && m.litera > 32 ? `jedna litera poprawna w ${Math.round(m.litera)}% pytań` : ''),
  (m) => (m.pytania >= 40 && m.najdluzsza > 45 ? `poprawna odpowiedź najdłuższa w ${Math.round(m.najdluzsza)}% pytań` : ''),
  (m) => (m.grafiki < 2 ? `grafiki w teorii: ${m.grafiki} z 2` : ''),
];
const volume = (m) => (m.zadania < 30 || m.pytania < 100 ? `objętość ${m.zadania}/30 zadań, ${m.pytania}/100 pytań` : '');
const between = (a, b) => (d) => /^_\d\d_/.test(d) && +d.slice(1, 3) >= a && +d.slice(1, 3) <= b;
const starts = (p) => (d) => d.startsWith(p);
const fileContains = (file, needle) => fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(needle);

// Lekcja nie moze byc ubozsza niz przed ulepszaniem (decyzja z 2026-12-31).
// norma.json: [znaki teorii, znaki kodu w teorii, srednie wyjasnienie, zadania, pytania] w commicie a96b985f.
const NORMA = JSON.parse(fs.readFileSync(path.join(__dirname, 'norma.json'), 'utf8'));
const DEPTH = [
  (m) => (m.bezTypu ? `sekcje teorii bez typu: ${m.bezTypu} (aplikacja nie wczyta kursu)` : ''),
  (m, id) => { const min = Math.max(130, NORMA[id]?.[2] || 0); return m.pytania && m.wyjasnienie < min ? `średnie wyjaśnienie ${m.wyjasnienie} z ${min} znaków` : ''; },
  (m) => (m.skape ? `wyjaśnienia poniżej 70 znaków: ${m.skape}` : ''),
  (m, id) => { const min = NORMA[id]?.[0] || 0; return m.teoria < min ? `teoria ${m.teoria} z ${min} znaków` : ''; },
  (m, id) => { const [t = 0, k = 0] = NORMA[id] || []; return m.teoria + m.kod < t + k ? `teoria z kodem ${m.teoria + m.kod} z ${t + k} znaków` : ''; },
  (m, id) => { const [, , , z = 0, p = 0] = NORMA[id] || []; return m.zadania < z || m.pytania < p ? 'ubyło zadań albo pytań' : ''; },
];

const STAGES = [
  { id: 'S1', name: 'Sieci: rozwinięcie krótkich wyjaśnień', dirs: starts('_ns_'), checks: [short, files] },
  { id: 'A1', name: 'Aplikacja: formatowanie tekstu i grafika w wyjaśnieniu quizu', app: [
    ['QuizQuestion.java zna pole image', () => fileContains('src/main/java/com/example/javaquest/platform/content/QuizQuestion.java', 'imageAlt')],
    ['QuizView.jsx pokazuje grafikę wyjaśnienia', () => fileContains('frontend/src/components/QuizView.jsx', 'imageAlt')],
    ['TheoryView.jsx używa komponentu FormattedText', () => fileContains('frontend/src/components/TheoryView.jsx', 'FormattedText')],
  ] },
  { id: 'S2', name: 'Sieci: grafiki w wyjaśnieniach', dirs: starts('_ns_'), manual: true,
    checks: [files, (m) => (m.grafikiQuiz < 3 ? `grafiki w quizie: ${m.grafikiQuiz} z 3` : '')] },
  { id: 'N1', name: 'Java 01–13: naprawa skróconych lekcji', dirs: between(1, 13), checks: [...PACKAGE, ...DEPTH], manual: true },
  { id: 'J1', name: 'Java 01–31: pakiet jakości', dirs: between(1, 31), checks: PACKAGE, manual: true },
  { id: 'J2', name: 'Java 32–41: pakiet jakości i pełna objętość', dirs: between(32, 41), checks: [volume, ...PACKAGE, ...DEPTH], manual: true },
  { id: 'L1', name: 'Linux: pakiet jakości', dirs: starts('_lx_'), checks: [...PACKAGE, ...DEPTH], manual: true },
  { id: 'R1', name: 'React: pakiet jakości', dirs: starts('_react_'), checks: [...PACKAGE, ...DEPTH], manual: true },
  { id: 'W1', name: 'JavaScript: pakiet jakości', dirs: starts('_js_'), checks: [...PACKAGE, ...DEPTH], manual: true },
  { id: 'O1', name: 'OCP: pakiet jakości', dirs: starts('_ocp_'), checks: [...PACKAGE, ...DEPTH], manual: true },
];

const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const done = (stage, id) => Boolean(state[stage.id]?.[id]);
const lessons = (stage) => fs.readdirSync(ROOT).filter((d) => stage.dirs(d)).sort()
  .flatMap((d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.json')).sort().map((f) => `${d}/${f.slice(0, -5)}`));
// J1: lekcje zamkniete przed naprawa przechodza przez N1, nowe musza miec pelna glebie od razu.
const gaps = (stage, id) => [...stage.checks, ...(stage.id === 'J1' && !done(stage, id) ? DEPTH : [])].map((c) => c(measure(id), id)).filter(Boolean);
// manual: tresc moze byc poprawna w pomiarze, ale lekcje trzeba jeszcze przeczytac i oznaczyc.
const missing = (stage, id) => {
  const g = gaps(stage, id);
  if (!g.length && stage.manual && !done(stage, id)) g.push('do przeczytania i oznaczenia');
  return g;
};
const open = (stage) => (stage.app ? stage.app.filter(([, ok]) => !ok()).map(([n]) => [n, ['do zrobienia']])
  : lessons(stage).map((id) => [id, missing(stage, id)]).filter(([, g]) => g.length));

function find(ref) {
  const [d, l] = String(ref).split('/');
  const all = fs.readdirSync(ROOT).filter((x) => x === d || x.startsWith(d + '_'));
  const hits = all.flatMap((x) => fs.readdirSync(path.join(ROOT, x)).filter((f) => f.endsWith('.json') && (f === l + '.json' || f.startsWith(l + '_'))).map((f) => `${x}/${f.slice(0, -5)}`));
  if (hits.length !== 1) throw Error(`Lekcja „${ref}”: znaleziono ${hits.length}`);
  return hits[0];
}
const stageOf = (id) => STAGES.find((s) => s.id === id) || (() => { throw Error('Nieznany etap: ' + id); })();

const [cmd, a, b] = process.argv.slice(2);
if (!cmd) {
  let next = null;
  for (const s of STAGES) {
    const o = open(s), all = s.app ? s.app.length : lessons(s).length;
    console.log(`${s.id}  ${String(all - o.length).padStart(4)} / ${String(all).padEnd(4)} ${s.name}`);
    if (!next && o.length) next = [s, o[0]];
  }
  console.log(next ? `\nNASTĘPNE: etap ${next[0].id}, ${next[1][0]} — ${next[1][1].join('; ')}` : '\nWszystkie etapy zakończone.');
} else if (cmd === 'lista') {
  for (const [id, g] of open(stageOf(a)).slice(0, Number(b) || 20)) console.log(`${id}: ${g.join('; ')}`);
} else if (cmd === 'lekcja') {
  const id = find(a);
  console.log(id, measure(id));
} else if (cmd === 'gotowe') {
  const s = stageOf(a);
  if (s.app) throw Error('Etap aplikacji jest sprawdzany z kodu, nie oznacza się go ręcznie.');
  const id = find(b), g = gaps(s, id);
  if (!s.dirs(id.split('/')[0])) throw Error(`${id} nie należy do etapu ${s.id}`);
  if (g.length) { console.error(`Nie oznaczam ${id}: ${g.join('; ')}`); process.exit(1); }
  (state[s.id] ??= {})[id] = new Date().toISOString().slice(0, 10);
  state[s.id] = Object.fromEntries(Object.entries(state[s.id]).sort(([x], [y]) => (x < y ? -1 : 1)));
  fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
  console.log('oznaczone:', s.id, id);
} else throw Error('Nieznane polecenie: ' + cmd);
