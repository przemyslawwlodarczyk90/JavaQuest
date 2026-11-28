// Lab 07/01: kryptografia potrzebna do zrozumienia TLS — na wektorach testowych z RFC.
//  1. Diffie-Hellman na małych liczbach (ręcznie sprawdzalny) i kilka zestawów do ćwiczeń.
//  2. X25519 (RFC 7748 §6.1) — wektor testowy Alice/Bob: ten sam sekret po obu stronach.
//  3. HKDF-SHA256 (RFC 5869, przypadek testowy 1) — wyprowadzanie kluczy jak w TLS 1.3.
//  4. AES-128-GCM: szyfrowanie z uwierzytelnieniem; zmiana jednego bajtu → odrzucenie.
//  5. Ponowne użycie nonce w GCM/CTR: XOR szyfrogramów = XOR tekstów jawnych (dlaczego nonce musi być unikalny).
//  6. SHA-256("abc") (FIPS 180-4) i podpis ECDSA P-256: weryfikacja i odrzucenie po zmianie wiadomości.
// Uruchom: node ns07_01_crypto_lab.cjs [--json]
const crypto = require('node:crypto');
const hex = b => Buffer.from(b).toString('hex');
const pw = (g, e, p) => { let r = 1n, B = BigInt(g) % BigInt(p), E = BigInt(e); const P = BigInt(p); while (E > 0n) { if (E & 1n) r = r * B % P; B = B * B % P; E >>= 1n; } return Number(r); };

function dh(p, g, a, b) { const A = pw(g, a, p), B = pw(g, b, p); const s1 = pw(B, a, p), s2 = pw(A, b, p); if (s1 !== s2) throw Error('DH'); return { p, g, a, b, A, B, shared: s1 }; }
const dhSets = [dh(23, 5, 6, 15), dh(23, 5, 4, 3), dh(29, 2, 5, 9), dh(97, 5, 11, 20), dh(47, 5, 13, 7)];
if (dhSets[0].A !== 8 || dhSets[0].B !== 19 || dhSets[0].shared !== 2) throw Error('DH klasyczny');

// X25519, RFC 7748 §6.1
const x = (privHex) => crypto.createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), Buffer.from(privHex, 'hex')]), format: 'der', type: 'pkcs8' });
const aPriv = x('77076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c2a');
const bPriv = x('5dab087e624a8a4b79e17f8b83800ee66f3bb1292618b6fd1c2f8b27ff88e0eb');
const raw = k => crypto.createPublicKey(k).export({ format: 'der', type: 'spki' }).subarray(-32);
const aPub = raw(aPriv), bPub = raw(bPriv);
const sAB = crypto.diffieHellman({ privateKey: aPriv, publicKey: crypto.createPublicKey(bPriv) });
const sBA = crypto.diffieHellman({ privateKey: bPriv, publicKey: crypto.createPublicKey(aPriv) });
const X = { aPub: hex(aPub), bPub: hex(bPub), shared: hex(sAB) };
if (X.aPub !== '8520f0098930a754748b7ddcb43ef75a0dbf3a0d26381af4eba4a98eaa9b4e6a' || X.bPub !== 'de9edb7d7b7dc1b4d35b61c2ece435373f8343c85b78674dadfc7e146f882b4f'
  || X.shared !== '4a5d9d5ba4ce2de1728e3bf480350f25e07e21c947d19e3376f09b3c1e161742' || hex(sBA) !== X.shared) throw Error('X25519 != RFC 7748');

// HKDF, RFC 5869 test case 1
const okm = Buffer.from(crypto.hkdfSync('sha256', Buffer.alloc(22, 0x0b), Buffer.from('000102030405060708090a0b0c', 'hex'), Buffer.from('f0f1f2f3f4f5f6f7f8f9', 'hex'), 42));
const prk = crypto.createHmac('sha256', Buffer.from('000102030405060708090a0b0c', 'hex')).update(Buffer.alloc(22, 0x0b)).digest();
if (hex(okm) !== '3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865'
  || hex(prk) !== '077709362c2e32df0ddc3f0dc47bba6390b6c73bb50f9c3122ec844ad7c2b3e5') throw Error('HKDF != RFC 5869');

// AES-128-GCM
const key = Buffer.from('000102030405060708090a0b0c0d0e0f', 'hex'), nonce = Buffer.from('cafebabefacedbaddecaf888', 'hex');
const aad = Buffer.from('rekord TLS: typ 23, wersja 0303');
const pt = Buffer.from('GET /api/payouts HTTP/1.1');
function seal(k, n, p, a) { const c = crypto.createCipheriv('aes-128-gcm', k, n); c.setAAD(a); const ct = Buffer.concat([c.update(p), c.final()]); return { ct, tag: c.getAuthTag() }; }
function open(k, n, ct, tag, a) { try { const d = crypto.createDecipheriv('aes-128-gcm', k, n); d.setAAD(a); d.setAuthTag(tag); return Buffer.concat([d.update(ct), d.final()]).toString(); } catch { return null; } }
const s = seal(key, nonce, pt, aad);
const tampered = Buffer.from(s.ct); tampered[4] ^= 0x01;
const gcm = { ct: hex(s.ct), tag: hex(s.tag), ok: open(key, nonce, s.ct, s.tag, aad), tamperedOk: open(key, nonce, tampered, s.tag, aad), aadTampered: open(key, nonce, s.ct, s.tag, Buffer.from('inny AAD')), ptLen: pt.length, ctLen: s.ct.length, tagLen: s.tag.length };
if (gcm.ok !== pt.toString() || gcm.tamperedOk !== null || gcm.aadTampered !== null || gcm.ctLen !== gcm.ptLen) throw Error('GCM');

// nonce reuse
const p1 = Buffer.from('PIN klienta: 4821'), p2 = Buffer.from('PIN klienta: 0000');
const c1 = seal(key, nonce, p1, Buffer.alloc(0)).ct, c2 = seal(key, nonce, p2, Buffer.alloc(0)).ct;
const xc = Buffer.from(c1.map((v, i) => v ^ c2[i])), xp = Buffer.from(p1.map((v, i) => v ^ p2[i]));
const recovered = Buffer.from(xc.map((v, i) => v ^ p2[i])).toString(); // znając p2, odczytujemy p1
if (!xc.equals(xp) || recovered !== p1.toString()) throw Error('nonce reuse');
const reuse = { xorEqual: true, zeroPrefix: xc.subarray(0, 13).every(v => v === 0), recovered };

// SHA-256 i ECDSA
const sha = hex(crypto.createHash('sha256').update('abc').digest());
if (sha !== 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad') throw Error('SHA-256');
const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
const msg = Buffer.from('CertificateVerify: transcript hash'), sig = crypto.sign('sha256', msg, { key: privateKey, dsaEncoding: 'ieee-p1363' });
const ecdsa = { sigLen: sig.length, ok: crypto.verify('sha256', msg, { key: publicKey, dsaEncoding: 'ieee-p1363' }, sig), bad: crypto.verify('sha256', Buffer.from('CertificateVerify: inny'), { key: publicKey, dsaEncoding: 'ieee-p1363' }, sig) };
if (!ecdsa.ok || ecdsa.bad || ecdsa.sigLen !== 64) throw Error('ECDSA');

const out = { dhSets, X, hkdf: { prk: hex(prk), okm: hex(okm), len: okm.length }, gcm, reuse, sha, ecdsa };
if (process.argv.includes('--json')) { console.log(JSON.stringify(out)); return; }
console.log('DH:', dhSets.map(d => `p=${d.p} g=${d.g} a=${d.a} b=${d.b} → A=${d.A} B=${d.B} s=${d.shared}`).join('\n    '));
console.log('X25519 wspólny sekret (RFC 7748):', X.shared);
console.log('HKDF PRK:', out.hkdf.prk, '\n     OKM:', out.hkdf.okm);
console.log('AES-128-GCM ct:', gcm.ct, 'tag:', gcm.tag, '| zmieniony bajt →', gcm.tamperedOk, '| inny AAD →', gcm.aadTampered);
console.log('Nonce reuse: XOR szyfrogramów = XOR jawnych; odzyskano:', reuse.recovered);
console.log('SHA-256("abc"):', sha, '| ECDSA podpis', ecdsa.sigLen, 'B, poprawny', ecdsa.ok, 'zmieniony', ecdsa.bad);
console.log('RESULT: OK');
