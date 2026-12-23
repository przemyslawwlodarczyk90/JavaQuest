// Recznie napisane wyjasnienia pytan, dla ktorych quiz_quality nie znajduje cytatu w teorii.
// Plik wyjasnienia/_ns_XX.json: { "01_NazwaLekcji": { "pytanie": "wyjasnienie" } }.
const fs = require('node:fs'), path = require('node:path');
const DIR = path.join(__dirname, '..', 'wyjasnienia');
const cache = {};

function forLesson(file) {
  const m = /(_ns_\d\d)[^\\/]*[\\/]([^\\/]+)\.json$/.exec(file);
  if (!m) return null;
  if (!(m[1] in cache)) {
    const f = path.join(DIR, m[1] + '.json');
    cache[m[1]] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  }
  return cache[m[1]][m[2]] || null;
}

// Zwraca liczbe wpisanych wyjasnien; pytanie usuniete z lekcji jest bledem, bo mapa bylaby nieaktualna.
function wyjasnij(lesson, file) {
  const map = forLesson(file);
  if (!map) return 0;
  for (const [question, explanation] of Object.entries(map)) {
    const q = lesson.quiz.find((x) => x.question === question);
    if (!q) throw Error(`Wyjasnienie bez pytania w ${file}: ${question}`);
    q.explanation = explanation;
  }
  return Object.keys(map).length;
}
// Pytania z recznym wyjasnieniem sa juz dopracowane, wiec quiz_quality nie dobiera im odpowiedzi od nowa.
const reczne = (file) => { const map = forLesson(file) || {}; return (question) => question in map; };
module.exports = { wyjasnij, reczne };
