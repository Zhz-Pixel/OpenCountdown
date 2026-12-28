const test = require('node:test');
const assert = require('node:assert/strict');
const {Fotos,default:worker}=require('../worker.js');
const jpeg = new Uint8Array([255,216,1,2,255,217]);
function create() {
 const store=new Map(), messages=[];
 const state={storage:{get:async k=>store.get(k),transaction:async fn=>fn({get:async k=>store.get(k),put:async(k,v)=>store.set(k,v)})},getWebSockets:()=>[{send:x=>messages.push(JSON.parse(x))}]};
 return {obj:new Fotos(state),store,messages};
}
function req(body,contentType='image/jpeg'){return new Request('https://example.test/api/fotos',{method:'POST',headers:{'Content-Type':contentType},body})}
test('upload, deduplication, broadcast, list and fetch',async()=>{
 const {obj,messages}=create();
 let res=await obj.fetch(req(jpeg));assert.equal(res.status,200);assert.equal((await res.json()).id,1);
 res=await obj.fetch(req(jpeg));assert.equal((await res.json()).repetida,true);
 assert.deepEqual(messages,[[1]]);
 assert.deepEqual(await (await obj.fetch(new Request('https://example.test/api/fotos'))).json(),[1]);
 res=await obj.fetch(new Request('https://example.test/api/foto/1'));
 assert.deepEqual(new Uint8Array(await res.arrayBuffer()),jpeg);
 assert.equal(res.headers.get('Content-Type'),'image/jpeg');
});
test('reject wrong content type, invalid JPEG and oversized file',async()=>{
 const {obj,store}=create();
 assert.equal((await obj.fetch(req(jpeg,'text/plain'))).status,415);
 assert.equal((await obj.fetch(req(new Uint8Array([1,2])))).status,400);
 assert.equal((await obj.fetch(req(new Uint8Array(1350001)))).status,413);
 assert.equal(store.size,0);
});
test('album cap does not write or broadcast',async()=>{
 const {obj,store,messages}=create();
 store.set('ids',Array.from({length:200},(_,i)=>i+1));
 assert.equal((await obj.fetch(req(jpeg))).status,507);
 assert.equal(store.size,1);assert.deepEqual(messages,[]);
});
test('room rejects malformed code',async()=>{
 const result=await worker.fetch(new Request('https://example.test/api/fotos?k=bad%20key'),{});
 assert.equal(result.status,400);
});
