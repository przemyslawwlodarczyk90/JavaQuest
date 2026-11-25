// Model of HTTP/3 discovery and fallback (RFC 7838 Alt-Svc, RFC 9460 HTTPS RR, RFC 9000 anti-amplification).
// It is a decision model with assertions, not a QUIC implementation and not a capture of real traffic.
'use strict';
const assert=require('node:assert/strict');

function parseAltSvc(value){
 const v=value.trim();
 if(v==='clear')return {clear:true,alternatives:[]};
 const alternatives=v.split(',').map(s=>s.trim()).filter(Boolean).map(entry=>{
  const [first,...params]=entry.split(';').map(s=>s.trim());
  const m=/^([A-Za-z0-9-]+)="([^"]*)"$/.exec(first);
  if(!m)throw Error('Bad alternative: '+entry);
  const [,alpn,authority]=m;
  const idx=authority.lastIndexOf(':');
  const host=authority.slice(0,idx),port=Number(authority.slice(idx+1));
  const p=Object.fromEntries(params.map(x=>x.split('=')));
  return {alpn,host,port,ma:p.ma===undefined?86400:Number(p.ma),persist:p.persist==='1'};
 });
 return {clear:false,alternatives};
}

class AltSvcCache{
 constructor(){this.byOrigin=new Map();this.broken=new Map();}
 update(origin,header,now){
  const parsed=parseAltSvc(header);
  if(parsed.clear){this.byOrigin.delete(origin);return;}
  this.byOrigin.set(origin,parsed.alternatives.map(a=>({...a,expires:now+a.ma*1000})));
 }
 usable(origin,now){
  return (this.byOrigin.get(origin)||[]).filter(a=>a.expires>now&&!(this.broken.get(origin+'|'+a.alpn)>now));
 }
 markBroken(origin,alpn,now,ms){this.broken.set(origin+'|'+alpn,now+ms);}
 networkChanged(){this.broken.clear();for(const [o,list] of this.byOrigin)this.byOrigin.set(o,list.filter(a=>a.persist));}
}

// Picks the protocol attempt order; the origin certificate is always validated, whatever the alternative.
function plan(origin,{cache,httpsRR,now}){
 const viaRR=httpsRR&&httpsRR.alpn.includes('h3');
 const viaAltSvc=cache.usable(origin,now).some(a=>a.alpn==='h3');
 return viaRR||viaAltSvc?['h3','h2']:['h2'];
}
function connect(order,{udpBlocked}){
 for(const proto of order){
  if(proto==='h3'&&udpBlocked)continue; // In reality: a timeout or racing against TCP, not an instant answer.
  return proto;
 }
 throw Error('No protocol');
}
const amplificationBudget=receivedBytes=>3*receivedBytes;

const origin='https://atlas.example:443';
const cache=new AltSvcCache();
let now=0;

// 1. First visit without HTTPS RR: TCP + TLS + h2; the response advertises h3.
let order=plan(origin,{cache,now});
assert.deepEqual(order,['h2']);
assert.equal(connect(order,{udpBlocked:false}),'h2');
cache.update(origin,'h3=":443"; ma=3600, h2=":443"',now);
const alts=cache.usable(origin,now);
assert.equal(alts.length,2);
assert.equal(alts[0].host,'');           // empty host = same host as origin
assert.equal(alts[1].ma,86400);          // default ma = 24 h

// 2. Next request in the Alt-Svc lifetime tries h3.
now+=60_000;
order=plan(origin,{cache,now});
assert.deepEqual(order,['h3','h2']);
assert.equal(connect(order,{udpBlocked:false}),'h3');

// 3. Corporate network blocks UDP/443: fallback to h2, alternative marked broken for 5 min.
assert.equal(connect(order,{udpBlocked:true}),'h2');
cache.markBroken(origin,'h3',now,300_000);
assert.deepEqual(plan(origin,{cache,now:now+1000}),['h2']);
assert.deepEqual(plan(origin,{cache,now:now+300_001}),['h3','h2']);

// 4. ma expires -> back to h2 only; persist=0 entry dropped after network change.
assert.deepEqual(plan(origin,{cache,now:3_600_001}),['h2']);
cache.update(origin,'h3=":443"; ma=3600',now);
cache.networkChanged();
assert.deepEqual(plan(origin,{cache,now}),['h2']);
cache.update(origin,'h3=":443"; ma=3600; persist=1',now);
cache.networkChanged();
assert.deepEqual(plan(origin,{cache,now}),['h3','h2']);

// 5. clear removes all alternatives of the origin.
cache.update(origin,'clear',now);
assert.deepEqual(plan(origin,{cache,now}),['h2']);

// 6. HTTPS RR with alpn=h3 enables HTTP/3 already on the first connection.
assert.deepEqual(plan(origin,{cache:new AltSvcCache(),httpsRR:{alpn:['h3','h2']},now:0}),['h3','h2']);

// 7. Anti-amplification: before address validation the server sends at most 3x received bytes.
assert.equal(amplificationBudget(1200),3600);
const serverFirstFlight=5200;
assert.ok(serverFirstFlight>amplificationBudget(1200)); // must wait for more client bytes
assert.equal(serverFirstFlight-amplificationBudget(1200),1600);

console.log('h2 -> Alt-Svc -> h3 -> UDP blocked -> h2 (broken 5 min) -> ma/persist/clear -> HTTPS RR -> 3x budget');
console.log('RESULT: OK');
