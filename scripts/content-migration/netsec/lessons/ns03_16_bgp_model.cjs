// Model do lekcji _ns_03/16 (BGP): uproszczony proces wyboru najlepszej sciezki (kolejnosc jak w Cisco/FRR),
// AS_PATH (petle, prepending), wybor trasy w Internecie przy hijacku (LPM przed BGP).
const ORIGIN_RANK = { IGP: 0, EGP: 1, INCOMPLETE: 2 };
const STEPS = [
  ['weight (Cisco, lokalnie)', (a, b) => (b.weight ?? 0) - (a.weight ?? 0), 'wyższy'],
  ['LOCAL_PREF', (a, b) => (b.localPref ?? 100) - (a.localPref ?? 100), 'wyższy'],
  ['trasa lokalnie wygenerowana', (a, b) => (b.local ? 1 : 0) - (a.local ? 1 : 0), 'lokalna'],
  ['długość AS_PATH', (a, b) => a.asPath.length - b.asPath.length, 'krótsza'],
  ['ORIGIN', (a, b) => ORIGIN_RANK[a.origin ?? 'IGP'] - ORIGIN_RANK[b.origin ?? 'IGP'], 'IGP < EGP < ?'],
  ['MED (ten sam sąsiedni AS)', (a, b) => (a.asPath[0] === b.asPath[0] ? (a.med ?? 0) - (b.med ?? 0) : 0), 'niższy'],
  ['eBGP przed iBGP', (a, b) => (a.ebgp ? 0 : 1) - (b.ebgp ? 0 : 1), 'eBGP'],
  ['metryka IGP do next hop', (a, b) => (a.igp ?? 0) - (b.igp ?? 0), 'niższa'],
  ['najniższy Router ID sąsiada', (a, b) => ridNum(a.rid) - ridNum(b.rid), 'niższy'],
];
const ridNum = (rid) => rid.split('.').reduce((x, o) => x * 256 + Number(o), 0);

function bestPath(paths) {
  let cands = [...paths];
  for (const [name, cmp, rule] of STEPS) {
    const sorted = [...cands].sort(cmp);
    const best = sorted.filter((p) => cmp(p, sorted[0]) === 0);
    if (best.length < cands.length) return { winner: best.length === 1 ? best[0] : null, decidedBy: name, rule, remaining: best };
    cands = best;
  }
  return { winner: cands[0], decidedBy: 'remis do końca', rule: '', remaining: cands };
}

const hasLoop = (asPath, myAs) => asPath.includes(myAs);
const prepend = (asPath, as, n) => [...Array(n).fill(as), ...asPath];

module.exports = { STEPS, bestPath, hasLoop, prepend, ridNum };
