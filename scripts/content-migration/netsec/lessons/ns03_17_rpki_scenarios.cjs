// Scenariusze walidacji ROV dla zadan i quizu lekcji _ns_03/17 (liczone modelem ns03_17_rov_model.cjs).
const { validate } = require('./ns03_17_rov_model.cjs');

const V = (prefix, maxLength, asn) => ({ prefix, maxLength, asn });
const SETS = {
  A: { label: 'ROA: 192.0.2.0/24, maxLength 24, AS64496', vrps: [V('192.0.2.0/24', 24, 64496)] },
  B: { label: 'ROA: 198.51.100.0/22, maxLength 24, AS64500', vrps: [V('198.51.100.0/22', 24, 64500)] },
  C: { label: 'ROA: 2001:db8::/32, maxLength 48, AS64496', vrps: [V('2001:db8::/32', 48, 64496)] },
  D: { label: 'ROA AS0: 203.0.113.0/24, maxLength 24, AS0 (przestrzeń nieużywana)', vrps: [V('203.0.113.0/24', 24, 0)] },
  E: { label: 'Migracja: dwie ROA 192.0.2.0/24 maxLength 24 — AS64496 i AS64511', vrps: [V('192.0.2.0/24', 24, 64496), V('192.0.2.0/24', 24, 64511)] },
  F: { label: 'Dwie ROA: 198.51.100.0/22 maxLength 22 AS64501 oraz 198.51.100.0/24 maxLength 24 AS64500', vrps: [V('198.51.100.0/22', 22, 64501), V('198.51.100.0/24', 24, 64500)] },
};

// [zestaw, prefiks trasy, AS_PATH]
const ROUTES = [
  ['A', '192.0.2.0/24', [3356, 64496]], ['A', '192.0.2.0/25', [3356, 64496]], ['A', '192.0.2.0/24', [174, 64666]], ['A', '192.0.2.128/25', [1299, 64666]],
  ['A', '192.0.0.0/16', [3356, 64496]], ['A', '198.51.100.0/24', [3356, 64496]], ['A', '192.0.2.0/24', [64666, 64496]],
  ['B', '198.51.100.0/22', [5617, 64500]], ['B', '198.51.101.0/24', [5617, 64500]], ['B', '198.51.103.0/25', [5617, 64500]], ['B', '198.51.102.0/23', [5617, 64502]],
  ['C', '2001:db8::/32', [6939, 64496]], ['C', '2001:db8:abcd::/48', [6939, 64496]], ['C', '2001:db8:abcd::/56', [6939, 64496]], ['C', '2001:db9::/32', [6939, 64496]], ['C', '2001:db8:1::/48', [6939, 64497]],
  ['D', '203.0.113.0/24', [3356, 64496]], ['D', '203.0.113.0/25', [3356, 0 + 64499]],
  ['E', '192.0.2.0/24', [3356, 64511]], ['E', '192.0.2.0/24', [3356, 64496]], ['E', '192.0.2.0/24', [3356, 64512]],
  ['F', '198.51.100.0/24', [1299, 64500]], ['F', '198.51.100.0/24', [1299, 64501]], ['F', '198.51.101.0/24', [1299, 64501]], ['F', '198.51.100.0/22', [1299, 64501]],
];

const SCEN = ROUTES.map(([set, prefix, asPath], i) => {
  const origin = asPath[asPath.length - 1];
  const r = validate({ prefix, origin }, SETS[set].vrps);
  return { id: String(i + 1).padStart(2, '0'), set, setLabel: SETS[set].label, prefix, asPath, origin, ...r };
});

module.exports = { SETS, SCEN };
