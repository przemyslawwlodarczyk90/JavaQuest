// Pomoc dla lekcji 13/12-32 pisanych od razu w pelnej wersji.
// U([[pytanie, [poprawna, zla, zla, zla], wyjasnienie, kod?, sp?], ...]): poprawna zawsze pierwsza, litery rozdziela staly wzor (po 25 na litere).
// Pytanie z kodem jest uruchamiane (sp.lib), chyba ze sp === 0 (kod tylko do czytania).
const ROZKLAD = '2031130220313102120302313120102332010213';
const U = (lista, start = 1) => Object.fromEntries(lista.map(([q, o, w, kod, sp], i) => {
  if (!q || o.length !== 4 || !w) throw Error('Zle pytanie ' + (i + start));
  const p = +ROZKLAD[(i + Math.floor(i / 40)) % 40], k = o.slice(1); k.splice(p, 0, o[0]);
  return [i + start, { q, A: k[0], B: k[1], C: k[2], D: k[3], ok: 'ABCD'[p], w, ...(kod ? { kod } : {}), ...(kod && sp !== 0 ? { sp: { lib: 1, ...sp } } : {}) }];
}));
module.exports = { U };
