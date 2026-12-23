// Jakosc quizow toru Sieci i Cyberbezpieczenstwo: rownomierne bledne odpowiedzi i wyjasnienia, ktore ucza.
// Wszystko powstaje z tresci samej lekcji (pozostale przypadki, teoria, rozwiazania zadan), bez zewnetrznych danych.
// ulepsz() jest deterministyczne i idempotentne: kolejne uruchomienie niczego nie zmienia.
const CASE = / — (jaki wniosek wynika z obserwacji|jakie sprawdzenie najlepiej rozróżni przyczyny|jakie kryterium odbioru odpowiada problemowi)\?$/;
const KIND = { jaki: 0, 'jakie sprawdzenie': 1, 'jakie kryterium': 2 };
const SOLUTION = /^Wniosek: ([\s\S]*?)\.\nSprawdzenie: ([\s\S]*?)\.\nOdbiór: ([\s\S]*?)\.\nNie zastępuj dowodu/;
const DONE = /W teorii \(„|ozwiązani[ae] zadania: |Powtórz w teorii: „/;
const PROMPT = ' — przygotuj analizę i test poprawki.\n';
const OLD_HINT = 'Zapisz hipotezę, pomiar rozróżniający oraz dodatni i ujemny przypadek. ';
const OLD_PREFIX = /^(Zacznij od wskazanego punktu przepływu\. |Sprawdzenie powinno obejmować także przypadek negatywny\. )/;
// Same nazwy blokow i etykiety robocze generatorow nie sa wyjasnieniem.
const LABEL = /^(lab(oratorium)?|drill|obliczenie|java|teoria|definicja|[A-Z]+(_[A-Z]+)*)\.?$/i;
const STOP = new Set('jest oraz albo tylko przez przed jaki jaka jakie ktory ktora ktore czego czym dlaczego kiedy moze mozna trzeba nalezy jego jako tego tych sie nie dla lub czy ile gdy aby tak tez juz pod nad bez ten co to na do od po za ze we z w i o a'.split(' '));

const plain = (s) => String(s).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const stems = (s) => [...new Set((plain(s).match(/[a-z0-9]+/g) || [])
  .filter((w) => !STOP.has(w) && (w.length > 2 || /\d/.test(w)))
  .map((w) => (/\d/.test(w) ? w : w.slice(0, 5))))];
const overlap = (a, b) => {
  const x = stems(a), y = new Set(stems(b));
  return x.length && y.size ? x.filter((w) => y.has(w)).length / Math.min(x.length, y.size) : 0;
};
const dot = (s) => { const t = String(s).trim(); return /[.!?…]$/.test(t) ? t : t + '.'; };
const ownHint = (s) => {
  const t = String(s || '').replace(OLD_PREFIX, '').trim();
  return !t || /^[A-Z]+(_[A-Z]+)+\.?$/.test(t) || LABEL.test(t) ? '' : dot(t);
};

// Wyjasnienie jest zwyklym tekstem, wiec znaczniki list i Markdown tylko by przeszkadzaly.
const clean = (s) => s.trim().replace(/^([-•*]|\d{1,2}[.)]|[a-z]\))\s+/, '').replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/(^|[\s(„])\*([^\s*][^*]*)\*(?=[\s.,;:)”]|$)/g, '$1$2').replace(/`([^`]+)`/g, '$1').trim();

// Zdania z teorii i rozwiazan. Bloki kodu pomijamy.
function sentences(body) {
  return String(body).split('\n').flatMap((l) => l.trim().split(/(?<=[a-ząćęłńóśźż0-9)”%][.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„])/))
    .map(clean).filter((s) => s.length >= 20 && s.length <= 330 && /[a-ząćęłńóśźż]{3}/.test(s));
}

function index(lesson) {
  const theory = lesson.theory.flatMap((t) => sentences(t.body).map((s) => ({ s, heading: t.heading, type: t.type })));
  const df = new Map();
  for (const p of theory) { p.k = new Set(stems(p.s)); p.k.forEach((w) => df.set(w, (df.get(w) || 0) + 1)); }
  const N = theory.length + 1;
  const idf = (w) => Math.log(1 + N / ((df.get(w) || 0) + 0.5));
  // Zdanie musi pokrywac wiekszosc odpowiedzi i czesc pytania, inaczej cytat bylby przypadkowy.
  const find = (pool, question, answer, minAnswer, minQuestion) => {
    const a = stems(answer), q = stems(question).filter((w) => !a.includes(w));
    const sum = (ws) => ws.reduce((x, w) => x + idf(w), 0);
    if (!a.length) return null;
    // Sama liczba (np. „4”) trafia sie wszedzie, wiec wtedy zdanie musi pasowac tez do pytania.
    if (a.every((w) => /^\d+$/.test(w))) minQuestion = Math.max(minQuestion, 0.5);
    let best = null;
    for (const p of pool) {
      const k = p.k || new Set(stems(p.s));
      const ca = sum(a.filter((w) => k.has(w))) / sum(a), cq = q.length ? sum(q.filter((w) => k.has(w))) / sum(q) : 1;
      if (ca < minAnswer || cq < minQuestion) continue;
      const score = 1.5 * ca + cq - p.s.length / 2500;
      if (!best || score > best.score) best = { ...p, score };
    }
    return best;
  };
  // Blok do powtorki: musi pokrywac wiekszosc slow pytania i odpowiedzi. Analogie i podsumowania nie tlumacza szczegolow.
  const blocks = lesson.theory.filter((t) => !/^(ANALOGY|INTRO|SUMMARY)$/.test(t.type) && !/podsumowanie|analogi/i.test(t.heading))
    .map((t) => ({ heading: t.heading, type: t.type, k: new Set(stems(t.heading + ' ' + t.body)) }));
  const block = (text, type) => {
    const ws = stems(text), all = ws.reduce((x, w) => x + idf(w), 0);
    let best = null;
    for (const b of type ? blocks.filter((x) => x.type === type) : blocks) {
      const c = ws.filter((w) => b.k.has(w)).reduce((x, w) => x + idf(w), 0) / (all || 1);
      if (c >= (type ? 0.25 : 0.6) && (!best || c > best.c)) best = { heading: b.heading, c };
    }
    return best;
  };
  return { theory, find, block };
}

function caseRows(lesson) {
  return lesson.exercises.filter((e) => SOLUTION.test(e.solution) && e.prompt.includes(PROMPT)).map((e) => {
    const m = SOLUTION.exec(e.solution);
    return { e, name: e.prompt.slice(0, e.prompt.indexOf(PROMPT)), v: [m[1], m[2], m[3]] };
  });
}

// Trzy bledne odpowiedzi z innych przypadkow: najrzadziej uzyte, niepodobne do poprawnej.
function pickWrong(rows, i, kind, used) {
  const right = rows[i].v[kind];
  const pool = rows.map((r, j) => ({ r, j, t: r.v[kind] })).filter((x) => x.j !== i && plain(x.t) !== plain(right));
  const picked = [];
  for (const limit of [0.34, 0.5, 2]) {
    const ok = pool.filter((x) => overlap(x.t, right) < limit)
      .sort((x, y) => (used.get(x.t) || 0) - (used.get(y.t) || 0)
        || Math.abs(x.t.length - right.length) - Math.abs(y.t.length - right.length) || x.j - y.j);
    for (const x of ok) {
      if (picked.length === 3) break;
      if (!picked.some((p) => plain(p.t) === plain(x.t))) picked.push(x);
    }
    if (picked.length === 3) break;
  }
  if (picked.length !== 3) throw Error('Za malo roznych odpowiedzi: ' + rows[i].name);
  picked.forEach((x) => used.set(x.t, (used.get(x.t) || 0) + 1));
  return picked;
}

function ulepsz(lesson, gotowe = () => false) {
  const { theory, find, block } = index(lesson);
  const rows = caseRows(lesson);
  const used = [new Map(), new Map(), new Map()];
  const stats = { cases: 0, theory: 0, solution: 0, pointer: 0, weak: [] };
  for (const q of lesson.quiz) {
    const m = CASE.exec(q.question);
    if (m) {
      const name = q.question.slice(0, m.index);
      const i = rows.findIndex((r) => r.name === name);
      if (i < 0) throw Error('Pytanie bez zadania: ' + q.question);
      const kind = m[1].startsWith('jaki ') ? KIND.jaki : m[1].startsWith('jakie sprawdzenie') ? 1 : 2;
      if (rows[i].v[kind] !== q.options[q.correct]) throw Error('Odpowiedz niezgodna z zadaniem: ' + q.question);
      if (gotowe(q.question) || q.explanation.includes('Inne odpowiedzi pasują do innych sytuacji: ')) { stats.cases++; continue; }
      const wrong = pickWrong(rows, i, kind, used[kind]);
      const from = {};
      'ABCD'.split('').filter((l) => l !== q.correct).forEach((l, n) => { q.options[l] = wrong[n].t; from[l] = wrong[n].r.name; });
      const [diagnosis, check, accept] = rows[i].v;
      const hint = ownHint(q.explanation);
      const why = [
        `Wniosek potwierdza to sprawdzenie: ${dot(check)}`,
        `Przypuszczenie do potwierdzenia lub odrzucenia: ${dot(diagnosis)}`,
        `Problem, który ma zniknąć: ${dot(diagnosis)}`,
      ][kind];
      const quote = kind === 0 ? find(theory, name + ' ' + (q.code || ''), diagnosis, 0.6, 0.12) : null;
      q.explanation = [hint, why, quote && `W teorii („${quote.heading}”): ${dot(quote.s)}`,
        'Inne odpowiedzi pasują do innych sytuacji: ' + Object.entries(from).map(([l, n]) => `${l} — „${n}”`).join('; ') + '.']
        .filter(Boolean).join(' ');
      stats.cases++;
      continue;
    }
    if (q.explanation.length >= 60 || DONE.test(q.explanation)) continue;
    const hint = ownHint(q.explanation);
    const answer = q.options[q.correct];
    const ex = q.code && lesson.exercises.find((e) => e.prompt === q.code);
    const inSolution = ex && find(sentences(ex.solution).map((s) => ({ s })), q.question, answer, 0.5, 0.18);
    if (inSolution) { q.explanation = [hint, 'Z rozwiązania zadania: ' + dot(inSolution.s)].filter(Boolean).join(' '); stats.solution++; continue; }
    const quote = find(theory, q.question, answer, 0.55, 0.2);
    if (quote) { q.explanation = [hint, `W teorii („${quote.heading}”): ${dot(quote.s)}`].filter(Boolean).join(' '); stats.theory++; continue; }
    // Krotkie rozwiazanie zadania w calosci; przy dluzszym i bez cytatu wskazujemy blok teorii do powtorki.
    if (ex && ex.solution.length <= 320 && !/[{};]\s*(\n|$)/.test(ex.solution)) {
      q.explanation = [hint, 'Rozwiązanie zadania: ' + dot(ex.solution.split('\n').map(clean).filter(Boolean).join(' '))].filter(Boolean).join(' ');
      stats.solution++; continue;
    }
    const near = block(q.question + ' ' + answer)
      || (/^[A-Z]+(_[A-Z]+)*\.$/.test(q.explanation) && block(q.question + ' ' + answer, q.explanation.slice(0, -1)));
    if (near) {
      q.explanation = [hint, `Powtórz w teorii: „${near.heading}”.`].filter(Boolean).join(' ');
      stats.pointer++; continue;
    }
    if (!hint) stats.weak.push(q);
  }
  for (const r of rows) {
    if (!r.e.hint.startsWith(OLD_HINT)) continue;
    const own = ownHint(r.e.hint.slice(OLD_HINT.length));
    r.e.hint = `${own ? own + ' ' : ''}Zacznij od tego: ${dot(r.v[1])} Jaki wynik potwierdzi Twoje przypuszczenie, a jaki je obali?`;
  }
  return stats;
}
module.exports = { ulepsz };
