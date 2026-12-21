// Wyrownuje rozklad liter A/B/C/D poprawnych odpowiedzi w lekcjach, w ktorych jedna litera przewaza.
//   node scripts/upgrade/litery.cjs [--zapisz] [prefiks rozdzialu]
// Poprawna opcja zamienia sie miejscem z inna; tresc opcji, kolejnosc pytan i wyjasnienia sie nie zmieniaja.
// Wynik jest deterministyczny, a po zapisie kolejne uruchomienie niczego nie zmienia.
const fs = require('node:fs'), path = require('node:path');
const ROOT = 'src/main/resources/content', LET = ['A', 'B', 'C', 'D'];
const save = process.argv.includes('--zapisz'), show = process.argv.includes('--pominiete');
const prefix = process.argv.slice(2).find((a) => !a.startsWith('--')) || '_';
// Opcja zalezna od polozenia ("wszystkie powyzsze", "A i B") i tekst wskazujacy litere opcji.
const POSITION = /powy[żz]sz|poprzedni(e|ch) odpowied|(wszystkie|obie|[żz]adna z) (tych |wymienion\S+ )?(odpowied|opcj)|^\s*\(?[ABCD]\)?\s*(,|i|oraz|lub)\s*\(?[ABCD]\)?(\s*(,|i|oraz)\s*[ABCD])?\W*$/i;
const LETTER = /(^|[^\p{L}])([Oo]pcj|OPCJ|[Oo]dpowied[zź]|[Ww]ariant|[Pp]unk[tc])\p{L}*\s*[„"'(]?[ABCD](?![\p{L}\d])|(^|[\s,;])\(?[ABCD]\)? (jest|to|odpada|nie) (błędn|bledn|poprawn|fałsz|falsz|niepopr)/u;
const rng = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

let lessons = 0, moved = 0; const skipped = [];
for (const d of fs.readdirSync(ROOT).filter((x) => x.startsWith(prefix)).sort()) {
  for (const f of fs.readdirSync(path.join(ROOT, d)).filter((x) => x.endsWith('.json')).sort()) {
    const file = path.join(ROOT, d, f), raw = fs.readFileSync(file, 'utf8'), lesson = JSON.parse(raw), quiz = lesson.quiz || [];
    const count = { A: 0, B: 0, C: 0, D: 0 };
    quiz.forEach((q) => count[q.correct]++);
    if (quiz.length < 8 || Math.max(...Object.values(count)) <= Math.max(quiz.length * 0.3, quiz.length / 4 + 1)) continue;
    const free = quiz.filter((q) => {
      // Bledna opcja zalezna od polozenia zostaje na miejscu; poprawna blokuje cale pytanie.
      const why = (POSITION.test(q.options[q.correct]) && q.options[q.correct]) || (LETTER.exec(q.explanation + ' ' + q.question) || [])[0];
      if (why) skipped.push(`${d}/${f}: ${why} | ${q.explanation.slice(0, 160)}`);
      return !why && LET.every((l) => l in q.options);
    });
    free.forEach((q) => count[q.correct]--);
    const rnd = rng([...d + f].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483648, 7));
    // Najpierw wyrownana pula liter, potem losowa kolejnosc, zeby nie powstal powtarzalny wzor.
    const letters = free.map(() => { const l = LET.reduce((x, y) => (count[y] < count[x] ? y : x)); count[l]++; return l; });
    for (let i = letters.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [letters[i], letters[j]] = [letters[j], letters[i]]; }
    const fixed = (q, l) => POSITION.test(q.options[l]);
    // Litera zajeta przez opcje stala: wymiana z pytaniem, ktoremu obie litery pasuja.
    free.forEach((q, i) => {
      if (!fixed(q, letters[i])) return;
      const j = free.findIndex((r, k) => k !== i && !fixed(q, letters[k]) && !fixed(r, letters[i]));
      if (j < 0) throw Error(`Nie da się rozłożyć liter: ${d}/${f}`);
      [letters[i], letters[j]] = [letters[j], letters[i]];
    });
    free.forEach((q, i) => {
      const to = letters[i], from = q.correct;
      if (to === from) return;
      [q.options[from], q.options[to]] = [q.options[to], q.options[from]];
      q.correct = to; moved++;
    });
    lessons++;
    if (save) fs.writeFileSync(file, JSON.stringify(lesson, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
  }
}
console.log(`lekcje: ${lessons}, przestawione pytania: ${moved}, pominięte pytania: ${skipped.length}${save ? '' : ' (na sucho)'}`);
if (show) console.log(skipped.join('\n'));
