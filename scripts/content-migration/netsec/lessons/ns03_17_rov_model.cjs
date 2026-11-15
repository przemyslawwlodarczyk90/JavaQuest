// Model do lekcji _ns_03/17 (RPKI, ROA, ROV): walidacja pochodzenia trasy wg RFC 6811 dla IPv4 i IPv6.
// VRP = { prefix: '192.0.2.0/24', maxLength: 24, asn: 64496 }; trasa = { prefix, origin }.
function parsePrefix(p) {
  const [addr, len] = p.split('/');
  const v6 = addr.includes(':');
  let n = 0n;
  if (v6) {
    const [head, tail = ''] = addr.split('::');
    const h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
    const groups = addr.includes('::') ? [...h, ...Array(8 - h.length - t.length).fill('0'), ...t] : h;
    for (const g of groups) n = (n << 16n) + BigInt(parseInt(g || '0', 16));
  } else {
    for (const o of addr.split('.')) n = (n << 8n) + BigInt(Number(o));
  }
  const bits = v6 ? 128 : 32;
  return { v6, bits, len: Number(len), net: n >> BigInt(bits - Number(len)) };
}

// czy prefiks `inner` zawiera sie w `outer` (lub jest rowny)
function covers(outer, inner) {
  const o = parsePrefix(outer), i = parsePrefix(inner);
  if (o.v6 !== i.v6 || i.len < o.len) return false;
  return (i.net >> BigInt(i.len - o.len)) === o.net;
}

function validate(route, vrps) {
  const covering = vrps.filter((v) => covers(v.prefix, route.prefix));
  if (!covering.length) return { state: 'NotFound', reason: 'żaden VRP nie obejmuje prefiksu' };
  const len = parsePrefix(route.prefix).len;
  const match = covering.find((v) => v.asn !== 0 && v.asn === route.origin && len <= (v.maxLength ?? parsePrefix(v.prefix).len));
  if (match) return { state: 'Valid', reason: `pasuje VRP ${match.prefix}-${match.maxLength} AS${match.asn}` };
  if (covering.every((v) => v.asn === 0)) return { state: 'Invalid', reason: 'ROA AS0 — tej przestrzeni nikt nie powinien ogłaszać' };
  const sameAs = covering.some((v) => v.asn === route.origin);
  return { state: 'Invalid', reason: sameAs ? 'prefiks dłuższy niż maxLength' : 'origin AS nie zgadza się z żadnym VRP' };
}

module.exports = { parsePrefix, covers, validate };
