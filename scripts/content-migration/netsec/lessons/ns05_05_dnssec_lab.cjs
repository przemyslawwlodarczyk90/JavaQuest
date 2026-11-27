// Lab 05/05: DNSSEC na prawdziwej kryptografii (algorytm 13, ECDSA P-256/SHA-256) i DoH w formacie RFC 8484.
//
// Klucze KSK i ZSK strefy atlas.example. powstają ze stałych skalarów prywatnych (powtarzalne key tag i DS).
// Skrypt buduje rekordy DNSKEY, DS (RFC 4509), RRSIG nad zbiorem A (forma kanoniczna RFC 4034 §6),
// podpisuje je ZSK/KSK i waliduje łańcuch DS → DNSKEY → RRSIG → RRset jak resolver walidujący.
// Scenariusze: secure, podmieniony rekord, wygasły podpis, rotacja KSK bez nowego DS u rodzica,
// delegacja bez DS (insecure). Do tego URL zapytania DoH (GET, base64url bez dopełnienia, ID 0).
// Klucze są jawne i tylko do nauki. Uruchom: node ns05_05_dnssec_lab.cjs [--json]
const crypto = require('node:crypto');

const ALG = 13, PROTO = 3;
const nameWire = n => Buffer.concat([...n.toLowerCase().replace(/\.$/, '').split('.').filter(Boolean)
  .map(l => Buffer.concat([Buffer.from([l.length]), Buffer.from(l, 'ascii')])), Buffer.from([0])]);
const u16 = v => { const b = Buffer.alloc(2); b.writeUInt16BE(v); return b; };
const u32 = v => { const b = Buffer.alloc(4); b.writeUInt32BE(v >>> 0); return b; };
const ts = iso => Math.floor(Date.parse(iso) / 1000);

function keyFromScalar(hex) {
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.setPrivateKey(Buffer.from(hex, 'hex'));
  const pub = ecdh.getPublicKey(); // 04 || X || Y
  const x = pub.subarray(1, 33), y = pub.subarray(33, 65);
  const b64u = b => b.toString('base64url');
  const priv = crypto.createPrivateKey({ key: { kty: 'EC', crv: 'P-256', d: b64u(Buffer.from(hex, 'hex')), x: b64u(x), y: b64u(y) }, format: 'jwk' });
  const pubKey = crypto.createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: b64u(x), y: b64u(y) }, format: 'jwk' });
  return { priv, pubKey, raw: Buffer.concat([x, y]) };
}

const dnskeyRdata = (flags, raw) => Buffer.concat([u16(flags), Buffer.from([PROTO, ALG]), raw]);

function keyTag(rdata) { // RFC 4034 dodatek B
  let ac = 0;
  for (let i = 0; i < rdata.length; i++) ac += (i & 1) ? rdata[i] : rdata[i] << 8;
  ac += (ac >> 16) & 0xffff;
  return ac & 0xffff;
}

function ds(owner, rdata) {
  const digest = crypto.createHash('sha256').update(Buffer.concat([nameWire(owner), rdata])).digest();
  return { keyTag: keyTag(rdata), alg: ALG, digestType: 2, digest: digest.toString('hex') };
}

const T = { A: 1, DNSKEY: 48 };
const ipBytes = ip => Buffer.from(ip.split('.').map(Number));

function rrsetWire(owner, type, ttl, rdatas) {
  const sorted = [...rdatas].sort(Buffer.compare); // kanoniczna kolejność RDATA
  return Buffer.concat(sorted.map(rd => Buffer.concat([nameWire(owner), u16(type), u16(1), u32(ttl), u16(rd.length), rd])));
}

function rrsigHeader({ type, owner, ttl, exp, inc, tag, signer }) {
  const labels = owner.replace(/\.$/, '').split('.').length;
  return Buffer.concat([u16(type), Buffer.from([ALG, labels]), u32(ttl), u32(ts(exp)), u32(ts(inc)), u16(tag), nameWire(signer)]);
}

function sign(key, header, rrset) {
  return crypto.sign('sha256', Buffer.concat([header, rrset]), { key: key.priv, dsaEncoding: 'ieee-p1363' });
}

function verify(pubRaw, header, rrset, sig) {
  const b64u = b => b.toString('base64url');
  const k = crypto.createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: b64u(pubRaw.subarray(0, 32)), y: b64u(pubRaw.subarray(32)) }, format: 'jwk' });
  return crypto.verify('sha256', Buffer.concat([header, rrset]), { key: k, dsaEncoding: 'ieee-p1363' }, sig);
}

const ZONE = 'atlas.example.', OWNER = 'api.atlas.example.';
const INC = '2026-11-20T00:00:00Z', EXP = '2026-12-04T00:00:00Z', NOW = '2026-11-27T10:00:00Z';
const KSK = keyFromScalar('1f3c5a7e9b2d4f6081a3c5e7092b4d6f8091a2b3c4d5e6f708192a3b4c5d6e7f');
const ZSK = keyFromScalar('6e5d4c3b2a1908f7e6d5c4b3a2918070f1e2d3c4b5a69788796a5b4c3d2e1f0a');
const KSK2 = keyFromScalar('0a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f9');

function buildZone({ ksk = KSK, aRecords = ['198.51.100.80', '198.51.100.81'], exp = EXP } = {}) {
  const kskRd = dnskeyRdata(257, ksk.raw), zskRd = dnskeyRdata(256, ZSK.raw);
  const dnskeySet = rrsetWire(ZONE, T.DNSKEY, 3600, [kskRd, zskRd]);
  const hK = rrsigHeader({ type: T.DNSKEY, owner: ZONE, ttl: 3600, exp, inc: INC, tag: keyTag(kskRd), signer: ZONE });
  const aRds = aRecords.map(ipBytes);
  const aSet = rrsetWire(OWNER, T.A, 60, aRds);
  const hA = rrsigHeader({ type: T.A, owner: OWNER, ttl: 60, exp, inc: INC, tag: keyTag(zskRd), signer: ZONE });
  return { kskRd, zskRd, dnskeySet, hK, sigK: sign(ksk, hK, dnskeySet), aRds, aSet, hA, sigA: sign(ZSK, hA, aSet) };
}

// Walidator: DS rodzica → KSK → zbiór DNSKEY → ZSK → zbiór A. Zwraca stan i kod EDE (RFC 8914).
function validate({ parentDs, zone, servedA, now = NOW }) {
  if (!parentDs) return { state: 'insecure', ede: null, why: 'brak DS u rodzica — delegacja niepodpisana' };
  const keys = [zone.kskRd, zone.zskRd];
  const ksk = keys.find(k => keyTag(k) === parentDs.keyTag && ds(ZONE, k).digest === parentDs.digest);
  if (!ksk) return { state: 'bogus', ede: [9, 'DNSKEY Missing'], why: 'żaden DNSKEY nie pasuje do DS u rodzica' };
  const t = ts(now);
  const window = h => t >= h.readUInt32BE(12) && t <= h.readUInt32BE(8);
  if (!window(zone.hK) || !window(zone.hA)) return { state: 'bogus', ede: [7, 'Signature Expired'], why: 'czas walidatora poza oknem RRSIG' };
  if (!verify(ksk.subarray(4), zone.hK, zone.dnskeySet, zone.sigK)) return { state: 'bogus', ede: [6, 'DNSSEC Bogus'], why: 'zły podpis zbioru DNSKEY' };
  const aSet = rrsetWire(OWNER, T.A, 60, servedA.map(ipBytes));
  if (!verify(zone.zskRd.subarray(4), zone.hA, aSet, zone.sigA)) return { state: 'bogus', ede: [6, 'DNSSEC Bogus'], why: 'podpis RRSIG nie pasuje do zbioru A' };
  return { state: 'secure', ede: null, why: 'łańcuch DS → DNSKEY → RRSIG → A zweryfikowany' };
}

function dohUrl(qname) {
  const q = Buffer.concat([Buffer.from([0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0]), nameWire(qname), u16(1), u16(1)]);
  return { hex: q.toString('hex'), b64u: q.toString('base64url'), url: 'https://dns.example/dns-query?dns=' + q.toString('base64url') };
}

const zone = buildZone();
const dsParent = ds(ZONE, zone.kskRd);
const scen = {
  secure: validate({ parentDs: dsParent, zone, servedA: ['198.51.100.80', '198.51.100.81'] }),
  tampered: validate({ parentDs: dsParent, zone, servedA: ['198.51.100.80', '203.0.113.66'] }),
  expired: validate({ parentDs: dsParent, zone, servedA: ['198.51.100.80', '198.51.100.81'], now: '2026-12-05T08:00:00Z' }),
  rollover: validate({ parentDs: dsParent, zone: buildZone({ ksk: KSK2 }), servedA: ['198.51.100.80', '198.51.100.81'] }),
  insecure: validate({ parentDs: null, zone, servedA: ['198.51.100.80', '198.51.100.81'] }),
  order: validate({ parentDs: dsParent, zone, servedA: ['198.51.100.81', '198.51.100.80'] }),
};
const expect = { secure: 'secure', tampered: 'bogus', expired: 'bogus', rollover: 'bogus', insecure: 'insecure', order: 'secure' };
for (const [k, v] of Object.entries(expect)) if (scen[k].state !== v) throw Error(k + ': ' + scen[k].state);
if (scen.expired.ede[0] !== 7 || scen.rollover.ede[0] !== 9 || scen.tampered.ede[0] !== 6) throw Error('EDE');
const doh = dohUrl('api.atlas.example.');
const hoursLeft = (ts(EXP) - ts(NOW)) / 3600, validDays = (ts(EXP) - ts(INC)) / 86400;
const out = {
  ksk: { flags: 257, tag: keyTag(zone.kskRd), pub: KSK.raw.toString('base64') }, zsk: { flags: 256, tag: keyTag(zone.zskRd), pub: ZSK.raw.toString('base64') },
  ksk2tag: keyTag(dnskeyRdata(257, KSK2.raw)), ds: dsParent, rrsigA: { labels: zone.hA[3], ttl: 60, inc: INC, exp: EXP, tag: zone.hA.readUInt16BE(16),
    rdataLen: zone.hA.length + zone.sigA.length, sigLen: zone.sigA.length },
  dnskeyLen: zone.kskRd.length, scen, doh, now: NOW, hoursLeft, validDays,
};
if (process.argv.includes('--json')) { console.log(JSON.stringify(out)); return; }
console.log(`${ZONE} IN DNSKEY 257 3 13 ${out.ksk.pub}  ; KSK, key tag ${out.ksk.tag}`);
console.log(`${ZONE} IN DNSKEY 256 3 13 ${out.zsk.pub}  ; ZSK, key tag ${out.zsk.tag}`);
console.log(`${ZONE} IN DS ${dsParent.keyTag} 13 2 ${dsParent.digest}`);
console.log(`RRSIG A: labels ${out.rrsigA.labels}, TTL 60, ${INC} → ${EXP}, key tag ${out.rrsigA.tag}, RDATA ${out.rrsigA.rdataLen} B (podpis ${out.rrsigA.sigLen} B)`);
for (const [k, v] of Object.entries(scen)) console.log(`${k.padEnd(9)} ${v.state.padEnd(8)} ${v.ede ? 'EDE ' + v.ede.join(' ') : ''} — ${v.why}`);
console.log('DoH GET:', doh.url);
console.log('RESULT: OK');
