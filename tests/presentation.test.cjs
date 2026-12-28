const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {JSDOM} = require('jsdom');
const {withGlobal} = require('@sinonjs/fake-timers');
function setup(query='') {
  const html=readFileSync('public/index.html','utf8');
  const dom=new JSDOM(html,{url:'https://countdown.example/'+query,runScripts:'outside-only',pretendToBeVisual:true});
  const w=dom.window;
  const clock=withGlobal(w).install({now:new Date('2026-12-28T20:00:00Z'),toFake:['Date','setTimeout','clearTimeout','setInterval','clearInterval','requestAnimationFrame','cancelAnimationFrame']});
  w.matchMedia=()=>({matches:false});
  w.HTMLCanvasElement.prototype.getContext=function(){return {canvas:this,scale(){},clearRect(){},beginPath(){},moveTo(){},arc(){},fill(){}}};
  w.fetch=async()=>({ok:true,json:async()=>[]});
  w.WebSocket=undefined;
  for(const path of ['public/config.js','public/countdown.js','public/vendor/qrcode.js']) w.eval(readFileSync(path,'utf8'));
  w.eval(html.split('<script>')[1].split('</script>')[0]);
  return {w,clock,close(){clock.uninstall();w.close()}};
}
test('TV repeats QR in empty album and preserves only room key',async()=>{
  const {w,clock,close}=setup('?k=demo&leve=1');
  try {
    const d=w.document;
    assert(d.querySelector('#qr svg'));
    assert.equal(d.querySelector('.qr-slide a').href,'https://countdown.example/?enviar=1&k=demo');
    await clock.tickAsync(16000);
    assert(d.querySelector('#relogio').classList.contains('visivel'));
    await clock.tickAsync(46000);
    assert(d.querySelector('#qr svg'));
    await clock.tickAsync(60000);
    assert.equal(d.querySelectorAll('#qr svg').length,1);
  } finally { close(); }
});
test('rehearsal runs 10-second countdown and celebration then returns to QR',async()=>{
  const {w,clock,close}=setup('?ensaio=1&leve=1');
  try {
    const d=w.document;
    await clock.tickAsync(6000);
    assert(d.querySelector('#celebracao .numero-virada'));
    await clock.tickAsync(10000);
    assert.match(d.querySelector('#celebracao').textContent,/Feliz Ano-Novo/);
    await clock.tickAsync(30000);
    assert.equal(d.querySelector('#celebracao'),null);
    assert(d.querySelector('#qr svg'));
    assert.equal(w.localStorage.length,0);
  } finally { close(); }
});
test('mobile shows upload without TV presentation',()=>{
  const {w,close}=setup('?enviar=1&k=demo');
  try {
    assert.equal(w.document.querySelector('#envio').hidden,false);
    assert.equal(w.document.querySelector('#palco').hidden,true);
    assert.equal(w.document.querySelector('#envio h1').textContent,'OpenCountdown');
  } finally { close(); }
});
