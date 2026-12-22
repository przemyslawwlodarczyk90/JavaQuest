// Grafiki w wyjasnieniach quizow sieciowych: node scripts/content-migration/netsec/grafiki_quizu.cjs _ns_XX
// Opis: grafiki_quizu/_ns_XX.cjs zwraca { '01': [{ plik, svg: [wzorzec, dane], pytania: [numery od 1] }] }.
// Powtorne uruchomienie daje ten sam wynik: najpierw czysci grafiki opisanych lekcji, potem wpisuje je od nowa.
const fs = require('node:fs'), path = require('node:path');
const wzorce = require('../../upgrade/grafika.cjs');
const root = 'src/main/resources/content', assets = 'frontend/public/lesson-assets';
const ch = process.argv[2], dir = path.join(root, fs.readdirSync(root).find((x) => x.startsWith(ch)));
const opis = require(`./grafiki_quizu/${ch}.cjs`), pliki = new Set();
for (const [nr, grafiki] of Object.entries(opis)) {
  const file = path.join(dir, fs.readdirSync(dir).find((x) => x.startsWith(nr + '_')));
  const raw = fs.readFileSync(file, 'utf8'), lesson = JSON.parse(raw);
  for (const q of lesson.quiz) { delete q.image; delete q.imageAlt; }
  for (const { plik, svg: [wzorzec, dane], pytania } of grafiki) {
    const image = `netsec/ns${ch.slice(4)}-${nr}-q-${plik}.svg`;
    if (pliki.has(image)) throw Error('Powtorzona nazwa: ' + image);
    pliki.add(image);
    fs.writeFileSync(path.join(assets, image), wzorce[wzorzec](dane));
    for (const n of pytania) {
      const q = lesson.quiz[n - 1];
      if (!q || q.image) throw Error(`${nr}.${n}: brak pytania albo ma juz grafike`);
      Object.assign(q, { image, imageAlt: dane.alt });
    }
  }
  const next = JSON.stringify(lesson, null, 2) + '\n';
  if (next !== raw.replace(/\r\n/g, '\n')) fs.writeFileSync(file, next);
  console.log(nr, 'grafik', grafiki.length, 'pytan', lesson.quiz.filter((q) => q.image).length);
}
