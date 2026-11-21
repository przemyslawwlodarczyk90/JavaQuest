// Demonstracja cyklu sesji. Nie implementuje weryfikacji hasła ani kont produkcyjnych.
// Node.js, loopback. Otwórz wypisany URL; Ctrl+C kończy serwer.
// HTTP localhost: w tym labie cookie celowo nie ma Secure. Produkcja używa HTTPS i Secure.
const http = require('node:http');
const crypto = require('node:crypto');
const sessions = new Map();
let origin;
const html = [
 '<!doctype html><html lang="pl"><meta charset="utf-8"><title>Lab sesji</title>',
 '<style>body{max-width:760px;margin:40px auto;padding:20px;font:18px/1.6 system-ui;background:#17191d;color:#eee}button{font:inherit;padding:10px;margin:8px}pre{white-space:pre-wrap}</style>',
 '<h1>Cykl sesji — lokalne konto demonstracyjne</h1>',
 '<p>Przycisk tworzy sesję syntetycznego użytkownika bez sprawdzania hasła. Stan jest tylko w pamięci.</p>',
 '<button id="login">Utwórz nową sesję</button><button id="me">Sprawdź sesję</button><button id="logout">Wyloguj</button><pre id="result" role="status"></pre>',
 '<script>',
 'for(const [id,url,method] of [["login","/login","POST"],["me","/me","GET"],["logout","/logout","POST"]]){',
 'document.getElementById(id).onclick=async()=>{const r=await fetch(url,{method});document.getElementById("result").textContent=r.status+" "+JSON.stringify(await r.json());};',
 '}',
 '</script></html>'
].join('\n');
function cookieId(request) {
 const matches=(request.headers.cookie||'').split(';').map(p=>p.trim()).filter(p=>p.startsWith('sid='));
 if(matches.length!==1)return null;
 return matches[0].slice(4);
}
function reply(response,status,data,cookie) {
 const body=JSON.stringify(data);
 const headers={'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(body),'Cache-Control':'no-store'};
 if(cookie)headers['Set-Cookie']=cookie;
 response.writeHead(status,headers);
 response.end(body);
}
const server=http.createServer((request,response)=>{
 if(request.headers.host!==new URL(origin).host)return reply(response,400,{error:'Host'});
 if(request.method==='GET'&&request.url==='/'){
  response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  return response.end(html);
 }
 if(request.method==='POST'&&request.headers.origin!==origin)return reply(response,403,{error:'Origin'});
 const id=cookieId(request);
 if(request.method==='POST'&&request.url==='/login'){
  // Model zatwierdzonego logowania. Nigdy nie adoptujemy ID dostarczonego przez klienta.
  if(id)sessions.delete(id);
  const next=crypto.randomBytes(32).toString('base64url');
  sessions.set(next,{user:'demo',expires:Date.now()+60000});
  return reply(response,200,{result:'SESSION_CREATED'},'sid='+next+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=60');
 }
 if(request.method==='GET'&&request.url==='/me'){
  const session=sessions.get(id);
  if(!session||Date.now()>=session.expires){
   if(id)sessions.delete(id);
   return reply(response,401,{error:'SESSION_INVALID'});
  }
  return reply(response,200,{user:session.user});
 }
 if(request.method==='POST'&&request.url==='/logout'){
  if(id)sessions.delete(id);
  return reply(response,200,{result:'LOGGED_OUT'},'sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
 }
 reply(response,404,{error:'Not found'});
});
server.requestTimeout=5000;
server.listen(0,'127.0.0.1',()=>{
 origin='http://localhost:'+server.address().port;
 console.log('READY '+origin);
});
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
