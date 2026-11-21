// Laboratorium WebAuthn dla Chromium. Jeden użytkownik demonstracyjny, stan w pamięci.
// Uruchom: node scripts/content-migration/netsec/lessons/ns16_02_webauthn_lab.cjs
// Otwórz wypisany adres localhost, zarejestruj metodę, potem wykonaj logowanie.
// Zakres: demonstracja challenge, origin, RP ID, UP/UV i podpisu ES256.
// Rejestracja korzysta z getPublicKey() przeglądarki i nie weryfikuje attestation.
// Produkcyjna rejestracja wymaga pełnej biblioteki WebAuthn, powiązania konta i polityki.
const http = require('node:http');
const crypto = require('node:crypto');

const sha256 = value => crypto.createHash('sha256').update(value).digest();
const RP_ID = 'localhost';
let origin;
let credential = null;
const challenges = new Map();

function newChallenge(kind) {
  const value = crypto.randomBytes(32).toString('base64url');
  challenges.set(kind, { value, expires: Date.now() + 60000 });
  return value;
}

function checkCeremony(kind, clientData, authData) {
  const expected = challenges.get(kind);
  challenges.delete(kind); // Próba zużywa challenge także po odmowie.
  if (!expected || Date.now() >= expected.expires) throw new Error('Challenge nieaktywny');
  const client = JSON.parse(clientData.toString('utf8'));
  const expectedType = kind === 'register' ? 'webauthn.create' : 'webauthn.get';
  if (client.type !== expectedType) throw new Error('Niepoprawny typ ceremonii');
  if (client.challenge !== expected.value) throw new Error('Challenge nie pasuje');
  if (client.origin !== origin || client.crossOrigin === true) throw new Error('Origin nie pasuje');
  if (authData.length < 37) throw new Error('Za krótkie authenticatorData');
  if (!authData.subarray(0,32).equals(sha256(RP_ID))) throw new Error('RP ID hash nie pasuje');
  if ((authData[32] & 1) === 0) throw new Error('Brak UP');
  if ((authData[32] & 4) === 0) throw new Error('Brak wymaganego UV');
}

async function jsonBody(request) {
  const parts = [];
  let size = 0;
  for await (const part of request) {
    size += part.length;
    if (size > 16384) throw new Error('Limit danych');
    parts.push(part);
  }
  return JSON.parse(Buffer.concat(parts).toString('utf8'));
}

const html = [
 '<!doctype html><html lang="pl"><meta charset="utf-8"><title>Passkeys — lokalny lab</title>',
 '<style>body{max-width:760px;margin:48px auto;padding:20px;font:18px/1.6 system-ui;background:#17191d;color:#eee}button{font:inherit;padding:10px;margin:8px}pre{white-space:pre-wrap}</style>',
 '<h1>Lokalne laboratorium passkeys</h1>',
 '<p>Chromium, konto demonstracyjne. Użyj osobnego testowego uwierzytelniacza. Stan znika po restarcie.</p>',
 '<button id="register">Zarejestruj metodę</button><button id="login">Sprawdź logowanie</button><pre id="result" role="status"></pre>',
 '<script>',
 'const dec=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));',
 'const enc=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"");',
 'const show=x=>document.querySelector("#result").textContent=typeof x==="string"?x:JSON.stringify(x,null,2);',
 'async function post(route,data){const r=await fetch(route,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const j=await r.json();if(!r.ok)throw new Error(j.error);return j;}',
 'document.querySelector("#register").onclick=async()=>{try{',
 'const o=await (await fetch("/options/register")).json();',
 'const c=await navigator.credentials.create({publicKey:{challenge:dec(o.challenge),rp:{id:"localhost",name:"Atlas Lab"},user:{id:new Uint8Array([1,2,3,4]),name:"demo",displayName:"Demo"},pubKeyCredParams:[{type:"public-key",alg:-7}],timeout:60000,attestation:"none",authenticatorSelection:{residentKey:"required",userVerification:"required"}}});',
 'const key=c.response.getPublicKey();if(!key)throw new Error("Brak getPublicKey dla tego formatu");',
 'show(await post("/register",{id:c.id,clientData:enc(c.response.clientDataJSON),authData:enc(c.response.getAuthenticatorData()),publicKey:enc(key),algorithm:c.response.getPublicKeyAlgorithm()}));',
 '}catch(e){show(e.message);}};',
 'document.querySelector("#login").onclick=async()=>{try{',
 'const r=await fetch("/options/login");const o=await r.json();if(!r.ok)throw new Error(o.error);',
 'const c=await navigator.credentials.get({publicKey:{challenge:dec(o.challenge),rpId:"localhost",allowCredentials:[{type:"public-key",id:dec(o.id)}],userVerification:"required",timeout:60000}});',
 'const assertion={id:c.id,clientData:enc(c.response.clientDataJSON),authData:enc(c.response.authenticatorData),signature:enc(c.response.signature),userHandle:c.response.userHandle?enc(c.response.userHandle):null};',
 'window.lastAssertion=assertion;show(await post("/login",assertion));',
 '}catch(e){show(e.message);}};',
 '</script></html>'
].join('\n');

function reply(response, status, data, type='application/json') {
  const body = type === 'application/json' ? JSON.stringify(data) : data;
  response.writeHead(status, {
    'Content-Type': type + '; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(body);
}

const server = http.createServer(async (request,response) => {
  try {
    if (request.headers.host !== new URL(origin).host) throw new Error('Niepoprawny Host');
    if (request.method === 'GET' && request.url === '/') return reply(response,200,html,'text/html');
    if (request.method === 'GET' && request.url === '/options/register') {
      return reply(response,200,{challenge:newChallenge('register')});
    }
    if (request.method === 'GET' && request.url === '/options/login') {
      if (!credential) throw new Error('Najpierw rejestracja');
      return reply(response,200,{challenge:newChallenge('login'),id:credential.id});
    }
    if (request.method === 'POST' && ['/register','/login'].includes(request.url)) {
      if (request.headers.origin !== origin) throw new Error('Niepoprawny Origin żądania');
      const body = await jsonBody(request);
      const clientData = Buffer.from(body.clientData,'base64url');
      const authData = Buffer.from(body.authData,'base64url');
      checkCeremony(request.url.slice(1),clientData,authData);
      if (request.url === '/register') {
        if (body.algorithm !== -7) throw new Error('W labie wymagamy ES256');
        const key = crypto.createPublicKey({key:Buffer.from(body.publicKey,'base64url'),format:'der',type:'spki'});
        if (key.asymmetricKeyType !== 'ec' || key.asymmetricKeyDetails.namedCurve !== 'prime256v1') {
          throw new Error('Nieoczekiwany klucz');
        }
        credential = {id:body.id,key};
        return reply(response,200,{result:'REGISTERED',up:true,uv:true});
      }
      if (!credential || credential.id !== body.id) throw new Error('Nieprzypisana metoda');
      if (body.userHandle !== Buffer.from([1,2,3,4]).toString('base64url')) throw new Error('Niepoprawny userHandle');
      const signed = Buffer.concat([authData,sha256(clientData)]);
      const signature = Buffer.from(body.signature,'base64url');
      if (!crypto.verify('sha256',signed,credential.key,signature)) throw new Error('Niepoprawny podpis');
      return reply(response,200,{result:'VERIFIED',challenge:'consumed',origin,rpId:RP_ID,up:true,uv:true});
    }
    reply(response,404,{error:'Brak trasy'});
  } catch (error) {
    reply(response,400,{error:error.message});
  }
});
server.requestTimeout=10000;
server.headersTimeout=10000;
server.listen(0,'127.0.0.1',()=>{
  origin='http://localhost:'+server.address().port;
  console.log('READY '+origin);
});
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
