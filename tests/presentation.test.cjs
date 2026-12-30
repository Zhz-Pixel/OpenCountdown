const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {JSDOM} = require('jsdom');
const {withGlobal} = require('@sinonjs/fake-timers');
function setup(query='',options={}) {
  const html=readFileSync('public/index.html','utf8');
  const dom=new JSDOM(html,{url:'https://countdown.example/'+query,runScripts:'outside-only',pretendToBeVisual:true});
  const w=dom.window;
  const clock=withGlobal(w).install({now:new Date('2026-12-28T20:00:00Z'),toFake:['Date','setTimeout','clearTimeout','setInterval','clearInterval','requestAnimationFrame','cancelAnimationFrame']});
  w.matchMedia=()=>({matches:false});
  let paints=0, effectPaints=0, fireworksPaints=0;const loaded=[];
  const gradient=()=>({addColorStop(){}});
  w.HTMLCanvasElement.prototype.toDataURL=()=> 'data:image/png;base64,AA==';
  w.HTMLCanvasElement.prototype.getContext=function(){
    const canvas=this;
    const ctx={canvas,scale(){},clearRect(){if(canvas.id==='oc-efeitos-tv')effectPaints++;else if(canvas.classList.contains('finale-canvas'))fireworksPaints++;else if(canvas.isConnected)paints++},beginPath(){},moveTo(){},arc(){},fill(){}};
    if(!options.fireworksUnsupported)ctx.stroke=()=>{};
    if(options.effectsSupported===false)return ctx;
    if(options.effectsCanvasUnavailable && !canvas.isConnected)return null;
    return Object.assign(ctx,{createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(){},createRadialGradient:gradient,createLinearGradient:gradient,fillRect(){},drawImage(){},save(){},restore(){},translate(){},rotate(){},lineTo(){}});
  };
  w.fetch=options.fetch|| (async()=>({ok:true,json:async()=>options.photos||[]}));
  if(options.prepare)options.prepare(w);
  if(options.photos) w.Image=function(){
    const img=w.document.createElement('img');
    const dims=()=>options.photoDimensions?.[Number((img.getAttribute('src')||'').match(/foto\/(\d+)/)?.[1])]||[1600,900];
    Object.defineProperties(img,{naturalWidth:{get(){return dims()[0]}},naturalHeight:{get(){return dims()[1]}},
      src:{get(){return this.getAttribute('src')},set(value){this.setAttribute('src',value);loaded.push(this);w.setTimeout(()=>this.onload?.(),5)}}});
    return img;
  };
  w.WebSocket=undefined;
  for(const path of ['public/config.js','public/countdown.js','public/vendor/qrcode.js']) w.eval(readFileSync(path,'utf8'));
  for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g))w.eval(script[1]);
  return {w,clock,loaded,paints:()=>paints,effectPaints:()=>effectPaints,fireworksPaints:()=>fireworksPaints,close(){clock.uninstall();w.close()}};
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

test('static QR and clock do not repeatedly redraw the background',async()=>{
 const {w,clock,paints,close}=setup('?leve=1');
 try{
  assert(w.document.body.classList.contains('leve'));
  assert(w.document.querySelector('canvas').width<=640);
  const inicial=paints();
  await clock.tickAsync(10000);
  assert.equal(paints(),inicial);
  await clock.tickAsync(6000);
  const noRelogio=paints();
  await clock.tickAsync(10000);
  assert.equal(paints(),noRelogio);
 }finally{close()}
});
test('gallery uses the already loaded image and resumes with bounded slides',async()=>{
 const {w,clock,loaded,close}=setup('?leve=1',{photos:[1,2,3,4,5]});
 try{
  await clock.tickAsync(32000);
  const img=w.document.querySelector('.moldura-foto img');
  assert(img);
  assert(loaded.includes(img));
  for(let i=0;i<4;i++){
   await clock.tickAsync(7100);
   assert(w.document.querySelectorAll('.slide').length<=2);
  }
  assert(w.document.querySelectorAll('.memoria-tile').length<=3);
 }finally{close()}
});
test('hidden tab stops paint and clock and restores a presentation on return',async()=>{
 const {w,clock,paints,close}=setup('?leve=1');
 try {
  let hidden=false;
  Object.defineProperty(w.document,'hidden',{configurable:true,get:()=>hidden});
  hidden=true;w.document.dispatchEvent(new w.Event('visibilitychange'));
  const before=paints(), seconds=w.document.querySelectorAll('#relogio strong')[3].textContent;
  await clock.tickAsync(15000);
  assert.equal(paints(),before);
  assert.equal(w.document.querySelectorAll('#relogio strong')[3].textContent,seconds);
  hidden=false;w.document.dispatchEvent(new w.Event('visibilitychange'));
  assert(!w.document.body.classList.contains('pausada'));
  assert.notEqual(w.document.querySelectorAll('#relogio strong')[3].textContent,seconds);
 }finally{close()}
});

test('mobile claims moderator for its room and exposes moderation only to winner',async()=>{
 const calls=[];
 const {w,clock,close}=setup('?enviar=1&k=demo',{fetch:async(url,op)=>{calls.push({url,op});return {ok:true,json:async()=>({moderador:true})};}});
 try{
  await clock.tickAsync(5);
  assert.equal(w.document.querySelector('#abrir-mod').hidden,false);
  assert.equal(calls[0].url,'/moderador?k=demo');
  assert.match(calls[0].op.headers['x-aparelho'],/^[a-f0-9]{32}$/);
  assert.equal(w.localStorage.getItem('oc-aparelho:demo'),calls[0].op.headers['x-aparelho']);
  assert.equal(w.document.querySelector('#enviar-fotos').textContent,'Enviar fotos');
 }finally{close()}
 const second=setup('?enviar=1&k=demo',{fetch:async()=>({ok:true,json:async()=>({moderador:false})})});
 try{await second.clock.tickAsync(5);assert.equal(second.w.document.querySelector('#abrir-mod').hidden,true);}finally{second.close();}
});
test('owner recovery panel never claims moderation on entry',async()=>{
 const calls=[];
 const {w,clock,close}=setup('?admin=1&k=demo',{fetch:async(...args)=>{calls.push(args);return {ok:true,json:async()=>({ok:true})}}});
 try{await clock.tickAsync(5);assert.equal(w.document.querySelector('#admin-painel').hidden,false);assert.equal(w.document.querySelector('#envio').hidden,true);assert.equal(w.document.querySelector('#palco').hidden,true);assert.equal(calls.length,0);}finally{close()}
});

test('moderator can toggle approval mode; confirmation required to enable',async()=>{
 let automatico=false,confirmed=false,changes=0;
 const {w,clock,close}=setup('?enviar=1&k=demo',{prepare:w=>{
  w.confirm=()=>confirmed;
  const d=w.document.querySelector('#mod-painel');
  d.showModal=()=>d.setAttribute('open','');d.close=()=>d.removeAttribute('open');
 },fetch:async(url,op)=>{
  if(url.startsWith('/moderador?'))return {ok:true,json:async()=>({moderador:true})};
  if(url.startsWith('/moderacao/pendentes?'))return {ok:true,json:async()=>[]};
  if(url.startsWith('/moderacao/modo?'))return {ok:true,json:async()=>({automatico})};
  if(url.startsWith('/moderacao/modo/')){
   assert.equal(op.method,'POST');assert.match(op.headers['x-aparelho'],/^[a-f0-9]{32}$/);
   changes++;automatico=url.includes('/automatico?');return {ok:true,json:async()=>({automatico})};
  }
  throw Error('Unexpected route '+url);
 }});
 try{
  await clock.tickAsync(5);const d=w.document,button=d.querySelector('#mod-alternar');
  d.querySelector('#abrir-mod').click();await clock.tickAsync(5);
  assert.equal(d.querySelector('#mod-modo').textContent,'Aprovação manual');
  assert.equal(button.disabled,false);button.click();await clock.tickAsync(5);assert.equal(changes,0);
  confirmed=true;button.click();await clock.tickAsync(5);
  assert.equal(changes,1);assert.equal(button.getAttribute('aria-pressed'),'true');
  assert.equal(d.querySelector('#mod-modo').textContent,'Aprovação automática');
  button.click();await clock.tickAsync(5);assert.equal(changes,2);assert.equal(button.getAttribute('aria-pressed'),'false');
  assert.equal(d.querySelector('#mod-modo').textContent,'Aprovação manual');
 }finally{close()}
});

test('procedural effects stay on TV, mirror the static QR and clock frame and use low resolution in lightweight mode',async()=>{
 const {w,clock,effectPaints,close}=setup('?leve=1');
 try{
  const layer=w.document.querySelector('#oc-efeitos-tv');
  assert(layer);assert.equal(layer.width,640);assert.equal(layer.style.pointerEvents,'none');
  assert.equal(w.document.querySelectorAll('#oc-efeitos-tv').length,1);
  const start=effectPaints();assert(start>0);
  await clock.tickAsync(10000);assert.equal(effectPaints(),start);
  await clock.tickAsync(6000);const current=effectPaints();
  assert(w.document.querySelector('#relogio').classList.contains('visivel'));
  await clock.tickAsync(10000);assert.equal(effectPaints(),current);
 }finally{close()}
 const mobile=setup('?enviar=1');try{assert.equal(mobile.w.document.querySelector('#oc-efeitos-tv'),null)}finally{mobile.close()}
 const admin=setup('?admin=1');try{assert.equal(admin.w.document.querySelector('#oc-efeitos-tv'),null)}finally{admin.close()}
});
test('procedural effects animate photo slides, pause while hidden and stop during the final celebration',async()=>{
 const {w,clock,effectPaints,close}=setup('?leve=1',{photos:[1,2,3]});
 try{
  await clock.tickAsync(32000);
  assert(w.document.querySelector('.moldura-foto img'));
  const before=effectPaints();await clock.tickAsync(500);assert(effectPaints()>before);
  let hidden=true;Object.defineProperty(w.document,'hidden',{configurable:true,get:()=>hidden});
  w.document.dispatchEvent(new w.Event('visibilitychange'));const paused=effectPaints();
  await clock.tickAsync(1000);assert.equal(effectPaints(),paused);
  hidden=false;w.document.dispatchEvent(new w.Event('visibilitychange'));
  await clock.tickAsync(1000);assert(effectPaints()>paused);
 }finally{close()}
 const ensaio=setup('?ensaio=1&leve=1');
 try{await ensaio.clock.tickAsync(6000);assert(ensaio.w.document.querySelector('#celebracao'));
 const before=ensaio.effectPaints();await ensaio.clock.tickAsync(10000);assert.equal(ensaio.effectPaints(),before);assert.match(ensaio.w.document.querySelector('#celebracao').textContent,/Feliz Ano-Novo/);
 await ensaio.clock.tickAsync(30000);assert.equal(ensaio.w.document.querySelector('#celebracao'),null);assert(ensaio.w.document.querySelector('#qr svg'));assert(ensaio.effectPaints()>before);
 }finally{ensaio.close()}
});
test('procedural effect is optional when Canvas cannot create graphical buffers',()=>{
 for (const options of [{effectsSupported:false},{effectsCanvasUnavailable:true}]){
  const {w,close}=setup('?leve=1',options);try{assert.equal(w.document.querySelector('#oc-efeitos-tv'),null);assert(w.document.querySelector('#qr svg'));}finally{close()}
 }
});

test('TV click advances QR and clock, resets the automatic slide timer and keeps the QR link usable',async()=>{
 const {w,clock,close}=setup('?leve=1');
 try {
  const d=w.document, palco=d.querySelector('#palco');
  const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,button:0}));
  const qr=d.querySelector('.slide.on.qr');
  const link=qr.querySelector('a');link.addEventListener('click',e=>e.preventDefault());
  click(link);assert.equal(d.querySelector('.slide.on'),qr);
  await clock.tickAsync(2000);click(palco);
  assert(d.querySelector('.slide.on.horario'));
  const horario=d.querySelector('.slide.on');
  click(palco);assert.equal(d.querySelector('.slide.on'),horario);
  await clock.tickAsync(13000);assert.equal(d.querySelector('.slide.on'),horario);
  click(d.body);assert(d.querySelector('.slide.on.qr'));
 }finally{close()}
});
test('TV manual navigation advances photos, mosaic and clock without losing album items',async()=>{
 const {w,clock,close}=setup('?leve=1',{photos:[1,2]});
 try {
  const d=w.document,click=()=>d.querySelector('#palco').click();
  await clock.tickAsync(2500);click();assert(d.querySelector('.slide.on.horario'));
  await clock.tickAsync(300);click();await clock.tickAsync(10);
  assert.match(d.querySelector('.slide.on img').src,/\/api\/foto\/1/);
  await clock.tickAsync(300);click();await clock.tickAsync(10);
  assert.match(d.querySelector('.slide.on img').src,/\/api\/foto\/2/);
  await clock.tickAsync(300);click();assert(d.querySelector('.slide.on.mosaico'));
  await clock.tickAsync(300);click();assert(d.querySelector('.slide.on.horario'));
 }finally{close()}
});
test('clicks cannot skip the countdown or the final celebration',async()=>{
 const {w,clock,close}=setup('?ensaio=1&leve=1');
 try{
  const d=w.document;await clock.tickAsync(6000);
  const celebration=d.querySelector('#celebracao');assert(celebration);
  celebration.click();assert.equal(d.querySelector('#celebracao'),celebration);
  await clock.tickAsync(10000);d.body.click();
  assert.match(d.querySelector('#celebracao').textContent,/Feliz Ano-Novo/);
  await clock.tickAsync(30000);assert.equal(d.querySelector('#celebracao'),null);
  d.body.click();assert(d.querySelector('.slide.on'));
 }finally{close()}
});
test('TV remote Enter advances once; fullscreen and unrelated keys do not skip',async()=>{
 const {w,clock,close}=setup('?leve=1');
 try{
  const d=w.document,qr=d.querySelector('.slide.on.qr');
  d.querySelector('#cheia').click();assert.equal(d.querySelector('.slide.on'),qr);
  d.body.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
  assert.equal(d.querySelector('.slide.on'),qr);
  const e=new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true});
  d.body.dispatchEvent(e);assert(e.defaultPrevented);assert(d.querySelector('.slide.on.horario'));
  const horario=d.querySelector('.slide.on');
  d.body.click();assert.equal(d.querySelector('.slide.on'),horario);
  await clock.tickAsync(300);
  d.body.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',repeat:true,bubbles:true,cancelable:true}));
  assert.equal(d.querySelector('.slide.on'),horario);
 }finally{close()}
});

test('one newly approved photo is displayed once, then clock instead of a duplicate mosaic',async()=>{
 let ids=[];
 const {w,clock,loaded,close}=setup('?leve=1',{photos:[],fetch:async()=>({ok:true,json:async()=>ids})});
 try{
  const d=w.document;
  await clock.tickAsync(2000);
  ids=[1,1]; // Even repeated notifications/IDs identify one photo.
  await clock.tickAsync(14500);
  assert.equal(d.querySelectorAll('.slide.on.foto img').length,1);
  assert.match(d.querySelector('.slide.on.foto img').src,/\/api\/foto\/1/);
  await clock.tickAsync(7100);
  assert(d.querySelector('.slide.on.horario'));
  assert.equal(d.querySelector('.slide.on.mosaico'),null);
  assert.equal(loaded.length,1);
  await clock.tickAsync(5100);
  assert(d.querySelector('.slide.on.foto img')); // At the next normal cycle it can repeat.
 }finally{close()}
});

test('photo frames keep horizontal, vertical and square images proportional, including after resizing',async()=>{
 const dims={1:[1600,900],2:[900,1600],3:[1200,1200]};
 let areaWidth=1920,areaHeight=1080;
 const {w,clock,close}=setup('?leve=1',{photos:[1,2,3],photoDimensions:dims,prepare:w=>{
  const d=w.document, width=Object.getOwnPropertyDescriptor(w.Element.prototype,'clientWidth').get,height=Object.getOwnPropertyDescriptor(w.Element.prototype,'clientHeight').get;
  Object.defineProperties(w.Element.prototype,{
   clientWidth:{configurable:true,get(){return this.classList.contains('foto')?areaWidth:this.classList.contains('memoria-slot')?300:width.call(this)}},
   clientHeight:{configurable:true,get(){return this.classList.contains('foto')?areaHeight:this.classList.contains('memoria-slot')?250:height.call(this)}}
  });
  const size=img=>dims[Number((img.getAttribute('src')||'').match(/foto\/(\d+)/)?.[1])]||[0,0];
  Object.defineProperties(w.HTMLImageElement.prototype,{
   naturalWidth:{configurable:true,get(){return size(this)[0]}},naturalHeight:{configurable:true,get(){return size(this)[1]}}
  });
  const css=w.getComputedStyle.bind(w);
  w.getComputedStyle=el=>{
   if(el.classList.contains('foto'))return {paddingLeft:'60px',paddingRight:'60px',paddingTop:'90px',paddingBottom:'90px'};
   if(el.classList.contains('memoria-slot'))return {};
   if(el.classList.contains('moldura-foto')||el.classList.contains('memoria-tile'))return {paddingLeft:'7px',paddingRight:'7px',paddingTop:'7px',paddingBottom:'7px',borderLeftWidth:'2px',borderRightWidth:'2px',borderTopWidth:'2px',borderBottomWidth:'2px'};
   return css(el);
  };
 }});
 function check(frame, ratio,maxW,maxH){
  const width=parseFloat(frame.style.width),height=parseFloat(frame.style.height);
  assert(Math.abs(width/height-ratio)<1e-9);
  assert(width<=maxW+1e-8 && height<=maxH+1e-8);
  assert(Math.abs(width-maxW)<1e-8 || Math.abs(height-maxH)<1e-8);
 }
 try {
  const d=w.document,click=()=>d.querySelector('#palco').click();
  await clock.tickAsync(2500);click();await clock.tickAsync(300);click();await clock.tickAsync(10);
  let frame=d.querySelector('.slide.on .moldura-foto');assert(frame);check(frame,1600/900,1782,882);
  areaWidth=1280;areaHeight=720;
  w.dispatchEvent(new w.Event('resize'));await clock.tickAsync(210);
  check(frame,1600/900,1142,522);
  await clock.tickAsync(100);click();await clock.tickAsync(10);
  frame=d.querySelector('.slide.on .moldura-foto');check(frame,900/1600,1142,522);
  await clock.tickAsync(300);click();await clock.tickAsync(10);
  frame=d.querySelector('.slide.on .moldura-foto');check(frame,1,1142,522);
  await clock.tickAsync(300);click();
  const tiles=[...d.querySelectorAll('.slide.on .memoria-tile')];assert.equal(tiles.length,3);
  for(const tile of tiles){const img=tile.querySelector('img');img.dispatchEvent(new w.Event('load'));check(tile,img.naturalWidth/img.naturalHeight,282,232);assert.equal(tile.style.visibility,'visible')}
 }finally{close()}
});


test('supplied visual fireworks start only at midnight, pause when hidden and release resources after the show',async()=>{
 const {w,clock,fireworksPaints,close}=setup('?ensaio=1&leve=1');
 try{
  const d=w.document;
  assert.equal(d.querySelector('.finale-canvas'),null);
  await clock.tickAsync(6000);assert(d.querySelector('.numero-virada'));
  assert.equal(d.querySelector('.finale-canvas'),null);
  await clock.tickAsync(10000);
  const canvas=d.querySelector('.finale-canvas');assert(canvas);
  assert(canvas.width<=640 && canvas.height<=360);
  assert(d.querySelector('#celebracao').classList.contains('fogos-canvas-ativo'));
  assert.match(d.querySelector('.mensagem-virada').textContent,/Feliz Ano-Novo/);
  const painted=fireworksPaints();assert(painted>0);
  let hidden=true;Object.defineProperty(d,'hidden',{configurable:true,get:()=>hidden});
  d.dispatchEvent(new w.Event('visibilitychange'));await clock.tickAsync(1000);
  assert.equal(fireworksPaints(),painted);
  hidden=false;d.dispatchEvent(new w.Event('visibilitychange'));await clock.tickAsync(1000);
  assert(fireworksPaints()>painted);
  await clock.tickAsync(28000);
  assert.equal(d.querySelector('#celebracao'),null);assert.equal(canvas.width,1);assert.equal(canvas.height,1);
  const after=fireworksPaints();await clock.tickAsync(1000);assert.equal(fireworksPaints(),after);
  assert(d.querySelector('#qr svg'));
 }finally{close()}
});
test('old TVs and reduced motion keep the previous SVG fallback and exact celebration timing',async()=>{
 for(const options of [{fireworksUnsupported:true},{prepare:w=>{w.matchMedia=()=>({matches:true})}}]){
  const {w,clock,close}=setup('?ensaio=1',options);
  try{
   await clock.tickAsync(16000);const panel=w.document.querySelector('#celebracao');
   assert(!panel.classList.contains('fogos-canvas-ativo'));assert(panel.querySelector('.finale-fogo svg'));
   assert.match(panel.textContent,/Feliz Ano-Novo/);
   await clock.tickAsync(30000);assert.equal(w.document.querySelector('#celebracao'),null);
  }finally{close()}
 }
});
