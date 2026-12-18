// node przegladaj.cjs KATALOG CHROME : Chrome bez okna odwiedza lokalne strony *.example, pobiera plik, potem kasuje historię. Profil jest nowy i jednorazowy.
const http=require('http'),{spawn}=require('child_process'),path=require('path'),fs=require('fs');
const [dir,chrome]=process.argv.slice(2),prof=path.join(dir,'profil'),pob=path.join(dir,'pobrane');
fs.mkdirSync(pob,{recursive:true});
const czekaj=ms=>new Promise(r=>setTimeout(r,ms)),html=(t,h)=>`<!doctype html><title>${t}</title><a id="a" href="${h}">dalej</a>`;
const srv=http.createServer((q,r)=>{
 const h=q.headers.host.split(':')[0];r.setHeader('content-type','text/html; charset=utf-8');
 if(h==='szukaj.example')return r.end(html('brak czcionki w raporcie - szukaj','http://forum.example/watek/17'));
 if(h==='forum.example'){r.setHeader('set-cookie','gosc=lab; Max-Age=86400');return r.end(html('Forum: brak czcionki','http://skroty.example/x7'))}
 if(h==='skroty.example'){r.writeHead(302,{location:'http://pliki.example/czcionki.zip'});return r.end()}
 if(h==='pliki.example'){r.writeHead(200,{'content-type':'application/zip','content-disposition':'attachment; filename="czcionki.zip"'});return r.end('LAB-ZIP'.repeat(100))}
 r.writeHead(404);r.end();
});
async function sesja(port,praca){
 const e=spawn(chrome,['--headless=new','--user-data-dir='+prof,'--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-sync','--disable-component-update','--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable','--remote-debugging-port=0',`--host-resolver-rules=MAP *.example 127.0.0.1:${port}, MAP * ~NOTFOUND, EXCLUDE 127.0.0.1`,'about:blank'],{stdio:['ignore','ignore','pipe']});
 try{
  const ws=new WebSocket(await new Promise((ok,zle)=>{let b='';e.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)ok(m[0])});setTimeout(()=>zle(Error('Chrome nie wystartował')),15000).unref()}));
  await new Promise(r=>ws.onopen=r);let n=0;const cz=new Map();
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){cz.get(d.id)(d);cz.delete(d.id)}};
  const c=(method,params={},sessionId)=>new Promise(r=>{cz.set(++n,r);ws.send(JSON.stringify({id:n,method,params,sessionId}))});
  const karta=async url=>{const {result:{targetId}}=await c('Target.createTarget',{url});const {result:{sessionId}}=await c('Target.attachToTarget',{targetId,flatten:true});await czekaj(1500);return x=>c('Runtime.evaluate',{expression:x,userGesture:true,awaitPromise:true,returnByValue:true},sessionId)};
  const w=await praca(c,karta);
  await czekaj(800);await c('Browser.close');await new Promise(r=>e.on('exit',r));return w;
 }finally{e.kill()}
}
srv.listen(0,'127.0.0.1',async()=>{
 const p=srv.address().port;
 await sesja(p,async(c,karta)=>{
  await c('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:pob});
  const js=await karta('http://szukaj.example/szukaj?q=brak+czcionki+w+raporcie');
  for(let i=0;i<2;i++){await js('document.getElementById("a").click()');await czekaj(1600)}
 });
 fs.cpSync(path.join(prof,'Default'),path.join(dir,'przed'),{recursive:true});
 const w=await sesja(p,async(c,karta)=>{
  const js=await karta('chrome://settings/clearBrowserData');
  const r=await js('(async()=>{const m=await import("chrome://resources/js/cr.js");await Promise.race([m.sendWithPromise("clearBrowsingData",["browser.clear_data.browsing_history","browser.clear_data.cookies","browser.clear_data.cache"],4),new Promise((_,z)=>setTimeout(()=>z(Error("limit czasu")),8000))]);return "ok"})()');
  return r.result.result.value||JSON.stringify(r.result.exceptionDetails||r).slice(0,400);
 });
 fs.cpSync(path.join(prof,'Default'),path.join(dir,'po'),{recursive:true});
 console.log(JSON.stringify({kasowanie:w}));srv.close();
});
