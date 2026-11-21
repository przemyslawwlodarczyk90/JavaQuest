// Node built-in HTTP/2, prior knowledge, cleartext on loopback.
// This is a stream/cancellation experiment, not a TLS or HPACK wire decoder.
'use strict';
const h2=require('node:http2');
const assert=require('node:assert/strict');
const {once}=require('node:events');
async function main(){
 let accepted=0,client,exportStream;
 const sessions=new Set(),serverIds=[];
 const server=h2.createServer();
 server.on('session',s=>{accepted++;sessions.add(s);s.on('close',()=>sessions.delete(s));s.on('error',()=>{});});
 server.on('stream',(stream,headers)=>{
  serverIds.push(stream.id);
  stream.on('error',()=>{});
  stream.respond({':status':200,'content-type':'text/plain'});
  if(headers[':path']==='/export'){
   exportStream=stream;
   stream.write('first-chunk\n');
   // No timer needed: deliberately keep the response open until cancellation.
  } else if(headers[':path']==='/summary'){
   assert.ok(exportStream&&!exportStream.closed);
   stream.end('summary-while-export-open');
  } else if(headers[':path']==='/after')stream.end('session-still-usable');
  else stream.end('unexpected');
 });
 const timeout=setTimeout(()=>{console.error('Timeout');process.exitCode=1;client?.destroy();for(const s of sessions)s.destroy();server.close();},8000);
 try{
  server.listen(0,'127.0.0.1');await once(server,'listening');
  client=h2.connect('http://127.0.0.1:'+server.address().port);
  await once(client,'connect');
  const exportRequest=client.request({':path':'/export'});
  exportRequest.on('error',()=>{});
  exportRequest.end();
  await once(exportRequest,'data');
  assert.equal(exportRequest.readableEnded,false);
  const get=path=>new Promise((resolve,reject)=>{
   const request=client.request({':path':path});
   const result={id:undefined,body:'',status:undefined};
   request.setEncoding('utf8');
   request.on('response',h=>result.status=h[':status']);
   request.on('data',chunk=>result.body+=chunk);
   request.on('error',reject);
   request.on('end',()=>{result.id=request.id;resolve(result);});
   request.end();
  });
  const summary=await get('/summary');
  assert.equal(summary.status,200);
  assert.equal(summary.body,'summary-while-export-open');
  assert.notEqual(summary.id,exportRequest.id);
  assert.equal(exportRequest.readableEnded,false);
  const serverClosed=once(exportStream,'close');
  const clientClosed=once(exportRequest,'close');
  exportRequest.close(h2.constants.NGHTTP2_CANCEL);
  await Promise.all([serverClosed,clientClosed]);
  assert.equal(exportRequest.rstCode,h2.constants.NGHTTP2_CANCEL);
  const after=await get('/after');
  assert.equal(after.body,'session-still-usable');
  assert.equal(after.status,200);
  assert.equal(accepted,1);
  assert.equal(new Set(serverIds).size,3);
  console.log('Accepted TCP sessions:',accepted);
  console.log('Stream IDs:',serverIds.join(','));
  console.log('Summary completed with export open; cancellation kept session usable.');
  console.log('RESULT: OK');
 }finally{
  clearTimeout(timeout);
  client?.destroy();
  for(const session of sessions)session.destroy();
  await new Promise(resolve=>server.close(resolve));
 }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
