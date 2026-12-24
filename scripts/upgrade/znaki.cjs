// Przywraca polskie znaki w opisach lekcji (nie w kodzie).
//   node scripts/upgrade/znaki.cjs _01            podglad: ile zmian i najczestsze slowa
//   node scripts/upgrade/znaki.cjs _01/05 --zapisz
//   node scripts/upgrade/znaki.cjs _01 --komentarze [--zapisz]   zamiast opisow: komentarze // w kodzie teorii i rozwiazaniach
//   node scripts/upgrade/znaki.cjs _01 --reszta   slowa spoza slownika, do poprawienia recznie
// Slownik powstaje z lekcji sieciowych i OCP, pisanych od razu po polsku. Podmieniane jest tylko slowo,
// ktorego forma bez ogonkow tam (prawie) nie wystepuje i ma dokladnie jeden odpowiednik.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../src/main/resources/content');
const args = process.argv.slice(2), zapisz = args.includes('--zapisz'), reszta = args.includes('--reszta');
const [filtr = ''] = args.filter(a => !a.startsWith('--'));
const [fCh, fLe] = filtr.split('/');
const MAPA = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };
const goly = s => s.toLowerCase().replace(/[ąćęłńóśźż]/g, c => MAPA[c]);
const OGONKI = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
const LIT = 'A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż';

// Formy dwuznaczne ("sa", "ze", "moga"...) dopisane recznie, gdy w tych tekstach sa jednoznaczne.
const RECZNE = JSON.parse(fs.readFileSync(path.join(__dirname, 'znaki-slownik.json'), 'utf8'));

// Fragmenty nietykalne: kod w odwrotnych apostrofach, cudzyslowy proste, nazwy z kropka, nawiasem, podkresleniem lub cyfra.
const KOD = /```[\s\S]*?```|`[^`\n]*`|"[^"\n]*"|'[^'\n]*'|https?:\/\/\S+|\/\*[\s\S]*?\*\/|<[^<>\n]*>|[A-Za-z_][\w.]*\([^()\n]*\)/g;
const SLOWO = new RegExp(`(?<![${LIT}0-9_$@.#/\\\\-])[${LIT}]+(?![${LIT}0-9_$(=/\\\\]|\\.[${LIT}])`, 'g');

function poProzie(tekst, f) {
  let out = '', i = 0;
  for (const m of tekst.matchAll(KOD)) { out += tekst.slice(i, m.index).replace(SLOWO, f) + m[0]; i = m.index + m[0].length; }
  return out + tekst.slice(i).replace(SLOWO, f);
}

// Nazwy i napisy, ktore musza zostac takie jak w kodzie.
const tokeny = s => (s || '').match(new RegExp(`[${LIT}]+`, 'g')) || [];
function nazwy(tekst) { // zmienne zadeklarowane wprost w zdaniu, napisy w cudzyslowach
  const w = new Set(), t = tekst || '';
  for (const m of t.matchAll(/(?:\b(?:int|long|double|float|boolean|char|byte|short|String|Integer|Long|Double|Object|var|let|const|final|class|interface|record|enum|void)|(?<![-=])>|\])\s+(\w+)/g)) w.add(m[1]);
  for (const m of t.matchAll(/(\w+)\s*(?:=(?![=>])|->|=>|\+\+|--|\[)/g)) w.add(m[1]);
  for (const m of t.matchAll(/[{,]\s*(\w+)\s*:/g)) w.add(m[1]);
  for (const m of t.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`\n]*)`/g)) tokeny(m[0]).forEach(x => w.add(x));
  return w;
}
const WSKAZANIE = /(zmienn\S*|metod\S*|funkcj\S*|pol[eau]\S*|klas\S*|interfejs\S*|rekord\S*|enum\S*|parametr\S*|tablic\S*|tabel\S*|kolumn\S*|encj\S*|pakie\S*|plik\S*|obiekt\S*|nazw\S*|kluc\S*|bean\S*)\s+$/i;
// Pola opisowe lekcji; rozwiazania i bloki kodu zostaja bez zmian. Drugi argument: nazwy nietykalne w tym polu,
// trzeci: nazwy z kodu, nietykalne tylko po slowie typu "zmienna" albo jako nazwa wlasna w srodku zdania.
function pola(l, g, razy = 1) {
  const f = (...a) => { for (let i = 0; i < razy; i++) a[0] = g(...a); return a[0]; };
  for (const t of l.theory) {
    const kod = new Set(tokeny(t.code)), n = nazwy(t.body);
    if (t.heading) t.heading = f(t.heading, new Set(), kod); if (t.body) t.body = f(t.body, n, kod);
  }
  for (const e of l.exercises) {
    const kod = new Set(tokeny(e.solution)), n = new Set([...nazwy(e.prompt), ...nazwy(e.hint)]);
    e.prompt = f(e.prompt, n, kod); if (e.hint) e.hint = f(e.hint, n, kod);
  }
  for (const q of l.quiz) {
    const kod = new Set(tokeny(q.code)), n = new Set([...nazwy(q.question), ...nazwy(q.explanation), ...kod, ...Object.values(q.options).flatMap(o => [...nazwy(o)])]);
    q.question = f(q.question, n, kod); if (q.explanation) q.explanation = f(q.explanation, n, kod);
    for (const k of Object.keys(q.options)) q.options[k] = f(q.options[k], n, kod);
  }
}
// Komentarze //: slowa uzyte w samym kodzie sa nietykalne, a komentarz wygladajacy na kod zostaje bez zmian.
const KOMENTARZ = /(^|[\s;{}),])(\/\/+)([^\n]*)/g, JAK_KOD = /[;{}]\s*$|^\s*(?:@\w+|import |package |static |public |private |class |record |interface |enum )|\w\(\)\s*$/;
function komentarze(l, g) {
  const zrob = (kod) => {
    if (!kod) return kod;
    const n = new Set(tokeny(kod.replace(KOMENTARZ, (c, a, b, t) => (JAK_KOD.test(t) ? t : ' '))));
    return kod.replace(KOMENTARZ, (c, a, b, t) => (JAK_KOD.test(t) ? c : a + b + g(g(t, n, n), n, n)));
  };
  for (const t of l.theory) t.code = zrob(t.code);
  for (const e of l.exercises) e.solution = zrob(e.solution);
}
const pliki = test => fs.readdirSync(ROOT).filter(test).flatMap(ch =>
  fs.readdirSync(path.join(ROOT, ch)).filter(f => f.endsWith('.json')).map(f => [ch, f]));

const licz = new Map(); // goly -> Map(forma -> ile)
for (const [ch, f] of pliki(c => /^_(ns|ocp)_/.test(c))) {
  const l = JSON.parse(fs.readFileSync(path.join(ROOT, ch, f), 'utf8'));
  pola(l, s => poProzie(s, w => {
    const m = w.toLowerCase(), g = goly(m);
    if (!licz.has(g)) licz.set(g, new Map());
    licz.get(g).set(m, (licz.get(g).get(m) || 0) + 1);
    return w;
  }));
}
const slownik = new Map(), znane = new Set();
for (const [g, formy] of licz) {
  znane.add(g);
  const bez = formy.get(g) || 0, z = [...formy].filter(([w]) => w !== g).sort((a, b) => b[1] - a[1]);
  if (!z.length) continue;
  const suma = z.reduce((s, [, n]) => s + n, 0);
  // Jedyna znana forma dluzszego slowa wystarczy nawet raz; "-kę, -dę, -gę, -urę" nie ma odpowiednika na -e.
  if (!bez && z.length === 1 && g.length >= 6 && (!/[ąę]$/.test(z[0][0]) || /([kdg]|ur)ę$/.test(z[0][0]))) { slownik.set(g, z[0][0]); continue; }
  if (!(z[0][1] >= 3 && z[0][1] / suma >= 0.98 && bez / (suma + bez) <= (g.length >= 6 ? 0.02 : 0.005))) continue;
  // Koncowka a/ą i e/ę zalezy od przypadka, wiec rzadkie slowa nie rozstrzygaja. Wyjatki pewne: -ją, -ścią.
  if (/[ąę]$/.test(z[0][0]) && z[0][1] < 25 && !/(aj|uj|ej|ęj|śc)i?ą$/.test(z[0][0])) continue;
  slownik.set(g, z[0][0]);
}
// Imieslowy: "określają" + cy/ce/c... Mianownik "-jąca" jest w tych tekstach duzo czestszy niz "-jącą".
for (const g of [...slownik.keys()]) if (/jaca$/.test(g)) slownik.set(g, slownik.get(g).replace(/ą$/, 'a'));
const zPochodnych = new Map();
function znajdz(g) {
  if (slownik.has(g)) return slownik.get(g);
  if (zPochodnych.has(g)) return zPochodnych.get(g);
  let w = null; const m = /^(.+ja)(c|cy|ce|ca|cego|cej|cemu|cych|cym|cymi)$/.exec(g);
  if (m) w = (slownik.get(m[1]) || (/(uja|aja)$/.test(m[1]) && jednaForma(m[1].slice(0, -2) + 'e') ? jednaForma(m[1].slice(0, -2) + 'e').slice(0, -1) + 'ją' : null));
  if (w) w += m[2];
  else if (g.startsWith('nie') && g.length > 7) { const r = znajdz(g.slice(3)); if (r) w = 'nie' + r; }
  zPochodnych.set(g, w); return w;
}
// Formy zalezne od sasiadow: "ze/że", "własna/własną", "z klasą". null = nie wiadomo, false = na pewno bez zmian.
const PRZYIMEK = /(^|[^A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż])(z|ze(?= [szwm])|nad|pod|przed|między|poza|za pomocą)\s+$/i;
const maForme = w => (licz.get(goly(w)) || new Map()).has(w);
const bezKonca = w => w.replace(/ą$/, 'a').replace(/ę$/, 'e');
function zSasiadow(w, frag, poz) {
  const przed = frag.slice(Math.max(0, poz - 40), poz), po = frag.slice(poz + w.length, poz + w.length + 40);
  const pop = (/([A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]+)\s+$/.exec(przed) || [])[1] || '', nast = (/^\s+([A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż0-9]+)/.exec(po) || [])[1] || '';
  if (w === 'ze' && /^(?!system|wynikiem|zrodlem|źródłem)[sśzźżw].*(em|ami|[yi]mi?)$/i.test(nast) || w === 'ze' && /^(względów|sobą|strony|spacją|składnią|strzałką|ścieżką|stałą|zmienną|strukturą|stanu)$/i.test(nast)) return false;
  if (w === 'ze') return /(^|[,(])\s*$/.test(przed) && !/^(względu|wzgledu)/.test(nast) ? 'że' : !nast ? null : /^([szśźż0-9]|w[bcdgkpstwz]|mn[ąai])/i.test(nast) ? false : 'że';
  if (w === 'maja') return /\d\s*$/.test(przed) ? false : 'mają';
  if (w === 'odpowiedz') return /[aąej]$/.test(pop) ? 'odpowiedź' : null;
  if (!w.endsWith('a') || w === 'a') return null;
  const formy = [...(licz.get(goly(w)) || new Map()).keys()];
  const rdzenie = new Set(formy.filter(x => OGONKI.test(bezKonca(x))).map(bezKonca));
  const n = x => licz.get(goly(w)).get(x), suma = formy.reduce((a, x) => a + n(x), 0);
  const zwykle = formy.filter(x => bezKonca(x) === w).reduce((a, x) => a + n(x), 0) > suma * 0.03;
  if (rdzenie.size > 1 || (rdzenie.size && zwykle)) return null;
  const rdzen = rdzenie.size ? [...rdzenie][0] : w, a = rdzen.slice(0, -1) + 'ą';
  if (maForme(a) && !/^(ktora|sama)$/.test(w) && (PRZYIMEK.test(przed)
    || (/ę$/.test(nast) && !/^się$/.test(nast) && /[nwktrjcgz]a$/.test(w) && maForme(rdzen.slice(0, -1) + 'ej')) || (/ą$/.test(pop) && pop !== 'są' && maForme(rdzen.slice(0, -1) + 'ej')))) return a;
  if (rdzen === w) return null;
  // Znana tylko forma na -ą: przymiotnik dostaje mianownik, a "wiążą" i "wartością" zostaja z -ą.
  return maForme(rdzen) || maForme(rdzen.slice(0, -1) + 'ej') ? rdzen : a;
}
const jednaForma = g => slownik.get(g) || null;
for (const [g, w] of Object.entries(RECZNE).filter(([g]) => g[0] !== '#')) { if (w === g) slownik.delete(g); else slownik.set(g, w); znane.add(g); }

// Formy maja te sama dlugosc, wiec kazda litera zachowuje swoja wielkosc ("NIErowne").
const wielkosc = (wzor, w) => [...w].map((c, i) => (wzor[i] === wzor[i].toLowerCase() ? c : c.toUpperCase())).join("");

// IDE lub antywirus potrafi na chwile zablokowac plik.
function zapiszPlik(p, tresc) {
  for (let i = 0; ; i++) {
    try { return fs.writeFileSync(p, tresc); } catch (e) { if (i === 9) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300); }
  }
}

let zmian = 0, lekcji = 0; const ile = new Map(), obce = new Map(), blisko = new Map();
for (const [ch, f] of pliki(c => !/^_(ns|ocp)_/.test(c) && c.startsWith(fCh))) {
  if (fLe && !f.startsWith(fLe)) continue;
  const p = path.join(ROOT, ch, f), raw = fs.readFileSync(p, 'utf8'), l = JSON.parse(raw); let n = 0;
  (args.includes('--komentarze') ? komentarze : pola)(l, (s, nietykalne, kod) => poProzie(s, (w, poz, frag) => {
    if (OGONKI.test(w) || nietykalne.has(w)) return w;
    if (kod.has(w)) {
      const przed = frag.slice(Math.max(0, poz - 30), poz);
      if (WSKAZANIE.test(przed) || s.trim() === w || (/[A-Z]/.test(w[0]) && !/(^|[.!?:;\n(–—-]\s*)$/.test(przed))) return w;
    }
    if (/[a-z][A-Z]/.test(w)) return w; // camelCase
    if (w.length <= 3 && w === w.toUpperCase() && w.length > 1 && !/^(SIE|SA|ZE|BYC|NIZ|JUZ|TEZ)$/.test(w)) return w; // SPI, DAC, AZ
    const sas = zSasiadow(w.toLowerCase(), frag, poz); if (sas === false) return w;
    const nowe = sas || znajdz(w.toLowerCase());
    if (!nowe) { const g = w.toLowerCase(); if ([...(licz.get(g) || new Map()).keys()].some(x => x !== g)) blisko.set(g, (blisko.get(g) || 0) + 1); if (!znane.has(g) && w.length > 2) obce.set(g, (obce.get(g) || 0) + 1); return w; }
    n++; const k = w.toLowerCase() + ' → ' + nowe; ile.set(k, (ile.get(k) || 0) + 1);
    return wielkosc(w, nowe);
  }), 2);
  if (!n) continue;
  zmian += n; lekcji++;
  if (zapisz) {
    let out = JSON.stringify(l, null, 2); if (raw.endsWith('\n')) out += '\n';
    zapiszPlik(p, raw.includes('\r\n') ? out.replace(/\n/g, '\r\n') : out);
  }
}
if (args.includes('--sporne')) console.log([...blisko].sort((a, b) => b[1] - a[1]).slice(0, 700).map(([g, n]) => `${g} ${n}: ${[...licz.get(g)].map(x => x.join('')).join('|')}`).join('; '));
const top = m => [...m].sort((a, b) => b[1] - a[1]);
console.log(`${zapisz ? 'zapisano' : 'podglad'}: ${zmian} slow w ${lekcji} lekcjach, slownik ${slownik.size}`);
console.log(top(reszta ? obce : ile).slice(0, args.includes('--wszystko') ? 1e9 : reszta ? 600 : 400).map(([k, n]) => `${k} ${n}`).join(reszta ? ', ' : '; '));
