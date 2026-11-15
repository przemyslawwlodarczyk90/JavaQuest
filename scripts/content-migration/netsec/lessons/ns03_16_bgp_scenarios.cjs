// Scenariusze wyboru sciezki BGP i LPM wspolne dla zadan i quizu lekcji _ns_03/16.
const { bestPath } = require('./ns03_16_bgp_model.cjs');

const P = (name, asPath, o = {}) => ({ name, asPath, ebgp: true, rid: '192.0.2.1', origin: 'IGP', ...o });

// [opis, sciezki]
const SCENARIOS = [
  ['Trzy ścieżki do 142.250.0.0/15 bez żadnej polityki', [P('przez Orange', [5617, 3356, 15169]), P('przez IXP', [15169], { rid: '192.0.2.9' }), P('przez Cogent', [174, 15169], { rid: '192.0.2.5' })]],
  ['Jak wyżej, ale na ścieżce przez Orange ustawiono LOCAL_PREF 200', [P('przez Orange', [5617, 3356, 15169], { localPref: 200 }), P('przez IXP', [15169], { rid: '192.0.2.9' }), P('przez Cogent', [174, 15169], { rid: '192.0.2.5' })]],
  ['Dwa łącza do tego samego operatora AS 3356, MED 50 i MED 10', [P('łącze A', [3356, 15169], { med: 50 }), P('łącze B', [3356, 15169], { med: 10, rid: '192.0.2.2' })]],
  ['Dwie ścieżki o równej długości, ORIGIN IGP i INCOMPLETE', [P('przez AS 174', [174, 64496], { origin: 'INCOMPLETE' }), P('przez AS 1299', [1299, 64496], { rid: '192.0.2.7' })]],
  ['Ścieżka eBGP od operatora i ta sama trasa przez iBGP od drugiego routera brzegowego', [P('eBGP od AS 1299', [1299, 16509], { rid: '192.0.2.20' }), P('iBGP od R2', [1299, 16509], { ebgp: false, rid: '10.255.0.2' })]],
  ['Dwie ścieżki iBGP z identycznymi atrybutami, metryka IGP do next hop 20 i 10', [P('iBGP przez R2', [3356, 13335], { ebgp: false, igp: 20, rid: '10.255.0.2' }), P('iBGP przez R3', [3356, 13335], { ebgp: false, igp: 10, rid: '10.255.0.3' })]],
  ['Pełny remis aż do Router ID: 10.0.0.9 i 10.0.0.3', [P('sąsiad 10.0.0.9', [64511, 64497], { rid: '10.0.0.9' }), P('sąsiad 10.0.0.3', [64510, 64497], { rid: '10.0.0.3' })]],
  ['Ścieżka z prependingiem 64500 64500 64500 i zwykła przez innego operatora', [P('łącze zapasowe', [64510, 64500, 64500, 64500]), P('łącze główne', [64511, 64500], { rid: '192.0.2.4' })]],
  ['Krótsza ścieżka z LOCAL_PREF 80 (drogi tranzyt) i dłuższa z domyślnym 100', [P('drogi tranzyt', [1299, 8075], { localPref: 80 }), P('tani operator', [5617, 3356, 8075], { rid: '192.0.2.6' })]],
  ['MED różny, ale ścieżki od różnych sąsiednich AS (3356 z MED 0, 1299 z MED 500), dalej remis aż do Router ID', [P('przez AS 3356', [3356, 15169], { med: 0, rid: '192.0.2.30' }), P('przez AS 1299', [1299, 15169], { med: 500, rid: '192.0.2.10' })]],
  ['Weight 32768 (trasa lokalna na Cisco) kontra dowolna ścieżka eBGP', [P('trasa z network (lokalna)', [], { weight: 32768, local: true }), P('eBGP od sąsiada', [64511], { rid: '192.0.2.8' })]],
  ['Ścieżka ORIGIN EGP i ścieżka ORIGIN INCOMPLETE o tej samej długości', [P('ORIGIN EGP', [174, 64499], { origin: 'EGP' }), P('ORIGIN INCOMPLETE', [3356, 64499], { origin: 'INCOMPLETE', rid: '192.0.2.3' })]],
];

const solved = SCENARIOS.map(([label, paths]) => {
  const r = bestPath(paths);
  if (!r.winner) throw new Error('niejednoznaczny scenariusz: ' + label);
  return { label, paths, winner: r.winner.name, decidedBy: r.decidedBy };
});

const describe = (p) => `${p.name}: AS_PATH [${p.asPath.join(' ') || 'pusta'}]` +
  `${p.localPref !== undefined ? `, LOCAL_PREF ${p.localPref}` : ''}${p.weight !== undefined ? `, weight ${p.weight}` : ''}` +
  `${p.origin !== 'IGP' ? `, ORIGIN ${p.origin}` : ''}${p.med !== undefined ? `, MED ${p.med}` : ''}${p.ebgp ? '' : ', iBGP'}` +
  `${p.igp !== undefined ? `, IGP ${p.igp}` : ''}, RID ${p.rid}`;

// Longest prefix match — ktory wpis wygra dla adresu
const ipNum = (ip) => ip.split('.').reduce((x, o) => x * 256 + Number(o), 0);
function lpm(routes, dst) {
  const d = ipNum(dst);
  const hits = routes.filter(([pfx]) => {
    const [net, len] = pfx.split('/'); const size = 2 ** (32 - Number(len));
    return Math.floor(d / size) === Math.floor(ipNum(net) / size);
  });
  hits.sort((a, b) => Number(b[0].split('/')[1]) - Number(a[0].split('/')[1]));
  return hits[0] ?? null;
}

module.exports = { SCENARIOS: solved, describe, lpm };
