// Poprawia quizy zapisanych lekcji: node popraw_quizy.cjs [--zapisz] [prefiks rozdzialu, np. _ns_32]
const fs = require('node:fs'), path = require('node:path');
const { ulepsz } = require('./lessons/quiz_quality.cjs');
const { wyjasnij, reczne } = require('./lessons/quiz_explanations.cjs');
const root = 'src/main/resources/content', save = process.argv.includes('--zapisz');
const prefix = process.argv.slice(2).find((a) => !a.startsWith('--')) || '_ns_';
const sum = { lekcje: 0, zmienione: 0, przypadki: 0, zadania: 0, teoria: 0, powtorka: 0, reczne: 0, slabe: 0 };
for (const d of fs.readdirSync(root).filter((x) => x.startsWith(prefix)).sort()) {
  for (const f of fs.readdirSync(path.join(root, d)).filter((x) => x.endsWith('.json')).sort()) {
    const file = path.join(root, d, f), raw = fs.readFileSync(file, 'utf8'), lesson = JSON.parse(raw);
    const s = ulepsz(lesson, reczne(file)), own = wyjasnij(lesson, file), next = JSON.stringify(lesson, null, 2) + '\n';
    sum.lekcje++; sum.przypadki += s.cases; sum.zadania += s.solution; sum.teoria += s.theory; sum.powtorka += s.pointer; sum.reczne += own; sum.slabe += s.weak.filter((q) => q.explanation.length < 60).length;
    if (next !== raw.replace(/\r\n/g, '\n')) { sum.zmienione++; if (save) fs.writeFileSync(file, next); }
  }
}
console.log(JSON.stringify(sum));
