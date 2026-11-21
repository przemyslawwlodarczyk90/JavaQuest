// Synthetic offline experiment: selected PKCE and ID Token checks.
// NOT an OAuth/OIDC server or a production validator. No discovery, JWKS,
// TLS, browser state, azp/multiple audiences, SAML, or full protocol handling.
'use strict';
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const enc=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
const s256=value=>crypto.createHash('sha256').update(value,'ascii').digest('base64url');
const config={issuer:'https://idp.example.test',client:'atlas-web',redirect:'https://atlas.example.test/login/callback',nonce:'synthetic-transaction-N1'};
const now=1000;
const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
function sign(claims,header={alg:'RS256',typ:'JWT'}){
 const input=enc(header)+'.'+enc(claims);
 return input+'.'+crypto.sign('RSA-SHA256',Buffer.from(input),privateKey).toString('base64url');
}
function validate(token,expectedNonce=config.nonce){
 // Narrow profile: trusted in-memory RSA key and one string audience only.
 assert.equal(typeof token,'string','token');
 assert.ok(token.length<8192,'size');
 const parts=token.split('.');
 assert.equal(parts.length,3,'segments');
 const header=JSON.parse(Buffer.from(parts[0],'base64url').toString('utf8'));
 assert.equal(header.alg,'RS256','algorithm');
 assert.equal(header.typ,'JWT','type');
 assert.ok(crypto.verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),publicKey,Buffer.from(parts[2],'base64url')),'signature');
 const claims=JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
 assert.equal(claims.iss,config.issuer,'issuer');
 assert.equal(claims.aud,config.client,'audience');
 assert.equal(claims.nonce,expectedNonce,'nonce');
 assert.ok(typeof claims.sub==='string'&&claims.sub.length>0,'subject');
 assert.ok(Number.isInteger(claims.exp)&&now<claims.exp,'expiry');
 assert.ok(Number.isInteger(claims.iat)&&claims.iat<=now,'issued at');
 if(claims.nbf!==undefined)assert.ok(Number.isInteger(claims.nbf)&&claims.nbf<=now,'not before');
 return {issuer:claims.iss,subject:claims.sub};
}
let assertions=0;
function rejected(name,fn,pattern){
 assert.throws(fn,pattern);assertions++;console.log('REJECT:',name);
}
const verifier='dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
const challenge='E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';
assert.equal(s256(verifier),challenge);assertions++;
console.log('PKCE RFC 7636 vector: OK');
const codes=new Map();
function issue(){
 const code=crypto.randomBytes(32).toString('base64url');
 codes.set(code,{challenge,client:config.client,redirect:config.redirect,expires:now+60});
 return code;
}
function exchange(code,input){
 const record=codes.get(code);assert.ok(record,'unknown or consumed code');
 assert.ok(now<record.expires,'code expiry');
 assert.equal(input.client,record.client,'client');
 assert.equal(input.redirect,record.redirect,'redirect');
 assert.ok(/^[A-Za-z0-9._~-]{43,128}$/.test(input.verifier),'verifier syntax');
 assert.equal(s256(input.verifier),record.challenge,'PKCE');
 codes.delete(code);
 return 'synthetic-access-token';
}
const input={client:config.client,redirect:config.redirect,verifier};
let code=issue();
rejected('wrong verifier',()=>exchange(code,{...input,verifier:'x'.repeat(43)}),/PKCE/);
assert.equal(exchange(code,input),'synthetic-access-token');assertions++;
rejected('replayed code',()=>exchange(code,input),/unknown or consumed/);
code=issue();
rejected('changed redirect',()=>exchange(code,{...input,redirect:'https://other.example.test/callback'}),/redirect/);
assert.equal(exchange(code,input),'synthetic-access-token');assertions++;
const base={iss:config.issuer,aud:config.client,sub:'synthetic-user-17',nonce:config.nonce,iat:990,exp:1100};
assert.deepEqual(validate(sign(base)),{issuer:config.issuer,subject:base.sub});assertions++;
for(const [name,patch,error] of [
 ['wrong audience',{aud:'other-client'},/audience/],
 ['wrong issuer',{iss:'https://other.example.test'},/issuer/],
 ['wrong nonce',{nonce:'other-transaction'},/nonce/],
 ['expired',{exp:999},/expiry/],
 ['expiry boundary',{exp:now},/expiry/],
 ['future issue time',{iat:1001},/issued at/],
 ['future nbf',{nbf:1001},/not before/],
 ['missing subject',{sub:''},/subject/]
])rejected(name,()=>validate(sign({...base,...patch})),error);
const original=sign(base).split('.');
rejected('changed payload',()=>validate(original[0]+'.'+enc({...base,sub:'synthetic-admin'})+'.'+original[2]),/signature/);
rejected('unapproved algorithm',()=>validate(sign(base,{alg:'HS256',typ:'JWT'})),/algorithm/);
rejected('wrong token type',()=>validate(sign(base,{alg:'RS256',typ:'at+jwt'})),/type/);
const invalidSignature=Buffer.from(original[2],'base64url');invalidSignature[0]^=1;
rejected('changed signature',()=>validate(original[0]+'.'+original[1]+'.'+invalidSignature.toString('base64url')),/signature/);
assert.deepEqual(validate(sign(base)),{issuer:config.issuer,subject:base.sub});assertions++;
console.log('Fresh valid ID Token after failures: OK');
console.log('Assertions:',assertions);
console.log('RESULT: OK');
