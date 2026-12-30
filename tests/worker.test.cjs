const test = require('node:test');
const assert = require('node:assert/strict');
const {Fotos,default:worker}=require('../worker.js');
const jpeg = new Uint8Array([255,216,1,2,255,217]);
const jpeg2 = new Uint8Array([255,216,3,4,255,217]);
const a='a'.repeat(32),b='b'.repeat(32),reset='r'.repeat(48);
function create(env={}) {
 const store=new Map(), messages=[];let tail=Promise.resolve();
 const state={storage:{get:async k=>store.get(k),transaction:fn=>{
   const run=tail.then(()=>fn({get:async k=>store.get(k),put:async(k,v)=>store.set(k,v),delete:async k=>store.delete(k)}));
   tail=run.catch(()=>{});return run;
 }},getWebSockets:()=>[{send:x=>messages.push(JSON.parse(x))}]};
 return {obj:new Fotos(state,env),store,messages};
}
function req(path,method='GET',device,body,headers={}){return new Request('https://example.test'+path,{method,headers:{...headers,...(device?{'x-aparelho':device}:{})},body})}
const raw=(bytes,type='image/jpeg')=>req('/api/fotos','POST',null,bytes,{'Content-Type':type});
function multipart(bytes,type='image/jpeg'){const form=new FormData();form.append('foto',new Blob([bytes],{type}),'foto.jpg');return req('/upload','POST',null,form)}
const read=async(obj,path,device)=>obj.fetch(req(path,'GET',device));
const json=async(obj,path,device)=>(await read(obj,path,device)).json();
const claim=(obj,device)=>json(obj,'/moderador',device);
test('first claimant wins atomically, stays moderator, new object preserves role',async()=>{
 const {obj}=create();
 const roles=await Promise.all([claim(obj,a),claim(obj,b),claim(obj,a)]);
 assert.equal(roles.filter(r=>r.moderador).length,2);
 assert.deepEqual(roles,[{moderador:true},{moderador:false},{moderador:true}]);
 assert.deepEqual(await claim(new Fotos(obj.state),b),{moderador:false});
 assert.equal((await read(obj,'/moderador')).status,401);
});
test('multipart upload waits for approval; no public access or broadcast',async()=>{
 const {obj,messages}=create();await claim(obj,a);
 let res=await obj.fetch(multipart(jpeg));assert.equal(res.status,200);assert.deepEqual(await res.json(),{ok:true,id:1,pendente:true});
 assert.deepEqual(await json(obj,'/api/fotos'),[]);assert.deepEqual(messages,[]);
 assert.equal((await read(obj,'/api/foto/1')).status,404);
 assert.deepEqual(await json(obj,'/moderacao/pendentes',a),['1']);
 res=await read(obj,'/moderacao/fotos/1',a);assert.equal(res.status,200);assert.deepEqual(new Uint8Array(await res.arrayBuffer()),jpeg);assert.equal(res.headers.get('Cache-Control'),'no-store');
 res=await obj.fetch(req('/moderacao/fotos/1/aprovar','POST',a));assert.equal(res.status,200);
 assert.deepEqual(await json(obj,'/api/fotos'),[1]);assert.deepEqual(messages,[[1]]);
 assert.deepEqual(await json(obj,'/moderacao/pendentes',a),[]);
 assert.deepEqual(new Uint8Array(await (await read(obj,'/api/foto/1')).arrayBuffer()),jpeg);
 res=await obj.fetch(req('/moderacao/fotos/1/aprovar','POST',a));assert.equal((await res.json()).repetida,true);assert.deepEqual(messages,[[1]]);
});
test('legacy raw endpoint also queues; duplicate pending and approved are idempotent',async()=>{
 const {obj,messages}=create();await claim(obj,a);
 let res=await obj.fetch(raw(jpeg));assert.equal((await res.json()).pendente,true);
 res=await obj.fetch(multipart(jpeg));assert.deepEqual(await res.json(),{ok:true,repetida:true,id:1,pendente:true});
 await obj.fetch(req('/moderacao/fotos/1/aprovar','POST',a));
 res=await obj.fetch(raw(jpeg));assert.deepEqual(await res.json(),{ok:true,repetida:true,id:1,pendente:false});
 assert.deepEqual(messages,[[1]]);
});
test('moderation routes deny strangers, absent or malformed identity',async()=>{
 const {obj}=create();await claim(obj,a);await obj.fetch(raw(jpeg));
 for(const token of [b,undefined,'short']){
   for(const [path,method] of [['/moderacao/pendentes','GET'],['/moderacao/fotos/1','GET'],['/moderacao/fotos/1/aprovar','POST'],['/moderacao/fotos/1','DELETE'],['/moderacao/reset','POST'],['/moderacao/modo','GET'],['/moderacao/modo/automatico','POST'],['/moderacao/modo/manual','POST']]){
    assert.equal((await obj.fetch(req(path,method,token))).status,401);
   }
 }
 assert.deepEqual(await json(obj,'/moderacao/pendentes',a),['1']);
});
test('reject deletes pending bytes and hash, never publishes or reuses ID',async()=>{
 const {obj,store,messages}=create();await claim(obj,a);await obj.fetch(raw(jpeg));
 assert.equal((await obj.fetch(req('/moderacao/fotos/1','DELETE',a))).status,200);
 assert.equal(store.has('pending:1'),false);assert.equal([...store.keys()].some(k=>k.startsWith('hash:')),false);
 assert.equal((await read(obj,'/api/foto/1')).status,404);
 assert.equal((await read(obj,'/moderacao/fotos/1',a)).status,404);
 assert.deepEqual(messages,[]);
 const res=await obj.fetch(raw(jpeg));assert.equal((await res.json()).id,2);
});
test('approved legacy data survives; pending appends on approval; cannot reject approved',async()=>{
 const {obj,store,messages}=create();store.set('ids',[7,11]);store.set('foto:11',{bytes:jpeg.buffer});
 await claim(obj,a);const res=await obj.fetch(raw(jpeg2));assert.equal((await res.json()).id,12);
 assert.deepEqual(await json(obj,'/api/fotos'),[7,11]);
 assert.equal((await read(obj,'/api/foto/11')).status,200);
 assert.equal((await obj.fetch(req('/moderacao/fotos/11','DELETE',a))).status,404);
 await obj.fetch(req('/moderacao/fotos/12/aprovar','POST',a));assert.deepEqual(messages,[[7,11,12]]);
 assert.deepEqual(await json(obj,'/api/fotos'),[7,11,12]);
});
test('moderator reset revokes old token, preserves pending photos and allows next claimant',async()=>{
 const {obj}=create();await claim(obj,a);await obj.fetch(raw(jpeg));
 assert.equal((await obj.fetch(req('/moderacao/reset','POST',a))).status,200);
 assert.equal((await read(obj,'/moderacao/fotos/1',a)).status,401);
 assert.deepEqual(await claim(obj,b),{moderador:true});
 assert.deepEqual(await json(obj,'/moderacao/pendentes',b),['1']);
 assert.equal((await obj.fetch(req('/moderacao/fotos/1/aprovar','POST',a))).status,401);
});
test('owner recovery is fail-closed, requires secret, preserves queue',async()=>{
 const disabled=create(),{obj}=create({MODERATOR_RESET_TOKEN:reset});
 assert.equal((await disabled.obj.fetch(req('/admin/moderador/reset','POST',a,undefined,{Authorization:'Bearer '+reset}))).status,503);
 await claim(obj,a);await obj.fetch(raw(jpeg));
 assert.equal((await obj.fetch(req('/admin/moderador/reset','POST',b,undefined,{Authorization:'Bearer wrong'}))).status,401);
 assert.equal((await obj.fetch(req('/admin/moderador/reset','POST',b,undefined,{Authorization:'Bearer '+reset}))).status,200);
 assert.equal((await read(obj,'/moderacao/pendentes',a)).status,401);
 assert.deepEqual(await claim(obj,b),{moderador:true});assert.deepEqual(await json(obj,'/moderacao/pendentes',b),['1']);
});
test('reject wrong type, invalid JPEG, missing multipart field and oversized file',async()=>{
 const {obj,store}=create();
 assert.equal((await obj.fetch(raw(jpeg,'text/plain'))).status,415);
 assert.equal((await obj.fetch(raw(new Uint8Array([1,2])))).status,400);
 assert.equal((await obj.fetch(raw(new Uint8Array(1350001)))).status,413);
 assert.equal((await obj.fetch(multipart(jpeg,'image/png'))).status,415);
 assert.equal((await obj.fetch(multipart(new Uint8Array(1350001)))).status,413);
 const form=new FormData();form.append('wrong','value');
 assert.equal((await obj.fetch(req('/upload','POST',null,form))).status,400);
 assert.equal(store.size,0);
});
test('album cap counts approved and pending; no writes or broadcast above cap',async()=>{
 const {obj,store,messages}=create();
 store.set('ids',Array.from({length:199},(_,i)=>i+1));store.set('pending:ids',[200]);
 assert.equal((await obj.fetch(raw(jpeg))).status,507);
 assert.equal(store.size,2);assert.deepEqual(messages,[]);
});
test('room rejects malformed code and cross-origin browser upload',async()=>{
 assert.equal((await worker.fetch(req('/moderador?k=bad%20key','GET',a),{})).status,400);
 assert.equal((await worker.fetch(req('/upload','POST',null,new FormData(),{Origin:'https://evil.example'}),{})).status,403);
});
test('routing isolates every moderation room and passes compatible paths into DO',async()=>{
 const names=[],rooms=new Map();
 const env={FOTOS:{idFromName:n=>n,get:n=>{names.push(n);if(!rooms.has(n))rooms.set(n,create().obj);return rooms.get(n)}}};
 const r1=await worker.fetch(req('/moderador?k=one','GET',a),env);
 const r2=await worker.fetch(req('/moderador?k=two','GET',b),env);
 assert.deepEqual(await r1.json(),{moderador:true});assert.deepEqual(await r2.json(),{moderador:true});
 await worker.fetch(req('/api/fotos?k=one','POST',undefined,jpeg,{'Content-Type':'image/jpeg'}),env);
 assert.deepEqual(await (await worker.fetch(req('/moderacao/pendentes?k=two','GET',b),env)).json(),[]);
 assert.deepEqual(names,['open-countdown:one','open-countdown:two','open-countdown:one','open-countdown:two']);
});

const setMode=(obj,mode,token=a)=>obj.fetch(req('/moderacao/modo/'+mode,'POST',token));
test('optional automatic mode only affects new uploads, sends live update and is persisted',async()=>{
 const {obj,messages,store}=create();await claim(obj,a);
 assert.deepEqual(await json(obj,'/moderacao/modo',a),{automatico:false});
 assert.equal((await obj.fetch(multipart(jpeg))).status,200);
 let res=await setMode(obj,'automatico');assert.deepEqual(await res.json(),{automatico:true});
 const reopened=new Fotos(obj.state);
 assert.deepEqual(await json(reopened,'/moderacao/modo',a),{automatico:true});
 assert.deepEqual(await json(reopened,'/moderacao/pendentes',a),['1']);
 assert.deepEqual(await json(reopened,'/api/fotos'),[]);
 assert.equal((await read(reopened,'/api/foto/1')).status,404);
 res=await reopened.fetch(multipart(jpeg2));assert.deepEqual(await res.json(),{ok:true,id:2,pendente:false});
 assert.deepEqual(await json(reopened,'/api/fotos'),[2]);
 assert.deepEqual(await json(reopened,'/moderacao/pendentes',a),['1']);
 assert.equal((await read(reopened,'/api/foto/2')).status,200);
 assert.deepEqual(new Uint8Array(await (await read(reopened,'/api/foto/2')).arrayBuffer()),jpeg2);
 assert.equal(store.has('pending:2'),false);
 assert.deepEqual(messages,[[2]]);
 res=await reopened.fetch(raw(jpeg2));assert.deepEqual(await res.json(),{ok:true,repetida:true,id:2,pendente:false});
 res=await reopened.fetch(raw(jpeg));assert.deepEqual(await res.json(),{ok:true,repetida:true,id:1,pendente:true});
 assert.deepEqual(messages,[[2]]);
 const jpeg3=new Uint8Array([255,216,9,8,255,217]);
 res=await setMode(reopened,'manual');assert.deepEqual(await res.json(),{automatico:false});
 res=await reopened.fetch(raw(jpeg3));assert.equal((await res.json()).pendente,true);
 assert.deepEqual(await json(reopened,'/moderacao/pendentes',a),['1','3']);
 assert.deepEqual(messages,[[2]]);
});
test('both reset methods restore manual approval and preserve pending and approved photos',async()=>{
 for(const viaAdmin of [false,true]){
  const {obj}=create({MODERATOR_RESET_TOKEN:reset});await claim(obj,a);
  await obj.fetch(raw(jpeg));await setMode(obj,'automatico');
  assert.equal((await (await obj.fetch(raw(jpeg2))).json()).pendente,false);
  const res=viaAdmin?await obj.fetch(req('/admin/moderador/reset','POST',b,undefined,{Authorization:'Bearer '+reset})):await obj.fetch(req('/moderacao/reset','POST',a));
  assert.equal(res.status,200);assert.equal((await read(obj,'/moderacao/modo',a)).status,401);
  assert.equal((await setMode(obj,'automatico',a)).status,401);
  await claim(obj,b);assert.deepEqual(await json(obj,'/moderacao/modo',b),{automatico:false});
  assert.deepEqual(await json(obj,'/api/fotos'),[2]);assert.deepEqual(await json(obj,'/moderacao/pendentes',b),['1']);
  const jpeg3=new Uint8Array([255,216,11,12,255,217]);
  assert.equal((await (await obj.fetch(raw(jpeg3))).json()).pendente,true);
 }
});
test('automatic mode still validates images and respects combined album cap',async()=>{
 const {obj,store,messages}=create();await claim(obj,a);await setMode(obj,'automatico');
 assert.equal((await obj.fetch(raw(jpeg,'text/plain'))).status,415);
 assert.equal((await obj.fetch(raw(new Uint8Array([1,2])))).status,400);
 store.set('ids',Array.from({length:199},(_,i)=>i+1));store.set('pending:ids',[200]);
 assert.equal((await obj.fetch(raw(jpeg))).status,507);assert.deepEqual(messages,[]);
 assert.deepEqual(await json(obj,'/moderacao/pendentes',a),['200']);
});
test('automatic mode is isolated by room',async()=>{
 const rooms=new Map();
 const env={FOTOS:{idFromName:n=>n,get:n=>{if(!rooms.has(n))rooms.set(n,create().obj);return rooms.get(n)}}};
 await worker.fetch(req('/moderador?k=one','GET',a),env);
 await worker.fetch(req('/moderador?k=two','GET',b),env);
 await worker.fetch(req('/moderacao/modo/automatico?k=one','POST',a),env);
 const r1=await worker.fetch(req('/api/fotos?k=one','POST',undefined,jpeg,{'Content-Type':'image/jpeg'}),env);
 const r2=await worker.fetch(req('/api/fotos?k=two','POST',undefined,jpeg,{'Content-Type':'image/jpeg'}),env);
 assert.equal((await r1.json()).pendente,false);assert.equal((await r2.json()).pendente,true);
 assert.deepEqual(await (await worker.fetch(req('/api/fotos?k=one'),env)).json(),[1]);
 assert.deepEqual(await (await worker.fetch(req('/api/fotos?k=two'),env)).json(),[]);
});

test('simultaneous approval retries can publish an image only once',async()=>{
 const {obj,messages,store}=create();
 await claim(obj,a);
 const uploaded=await (await obj.fetch(multipart(jpeg))).json();
 const results=await Promise.all(Array.from({length:5},()=>obj.fetch(req('/moderacao/fotos/'+uploaded.id+'/aprovar','POST',a)).then(x=>x.json())));
 assert.equal(results.filter(x=>x.repetida).length,4);
 assert.deepEqual(await json(obj,'/api/fotos'),[uploaded.id]);
 assert.deepEqual(await json(obj,'/moderacao/pendentes',a),[]);
 assert.deepEqual(messages,[[uploaded.id]]);
 assert.equal([...store.keys()].filter(k=>k.startsWith('foto:')).length,1);
});
