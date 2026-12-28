const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { midnight, uploadURL, qrDue } = require('../public/countdown.js');
test('midnight respects Bahia and UTC', () => {
  assert.equal(new Date(midnight(2027,'America/Sao_Paulo')).toISOString(),'2027-01-01T03:00:00.000Z');
  assert.equal(new Date(midnight(2027,'UTC')).toISOString(),'2027-01-01T00:00:00.000Z');
});
test('midnight respects half-hour and positive offsets',()=> {
  assert.equal(new Date(midnight(2028,'Asia/Kolkata')).toISOString(),'2027-12-31T18:30:00.000Z');
  assert.equal(new Date(midnight(2028,'Australia/Sydney')).toISOString(),'2027-12-31T13:00:00.000Z');
});
test('QR preserves only the room key and upload route',()=>{
  assert.equal(uploadURL('https://example.test/?k=abc&ensaio=1#test'),'https://example.test/?enviar=1&k=abc');
  assert.equal(uploadURL('https://example.test/?leve=1'),'https://example.test/?enviar=1');
});
test('QR appears on startup and repeatedly thereafter',()=>{
  assert(qrDue(0,null,60000)); assert(!qrDue(59999,0,60000)); assert(qrDue(60000,0,60000));
  assert(!qrDue(119999,60000,60000)); assert(qrDue(120000,60000,60000));
});
test('root mirrors public assets',()=>{
  for(const f of ['config.js','index.html','countdown.js','favicon.svg','vendor/qrcode.js']) assert.deepEqual(fs.readFileSync(f),fs.readFileSync('public/'+f));
});
test('QR code generates local SVG without a service',()=>{
  const qrcode = require('../public/vendor/qrcode.js');
  const code=qrcode(0,'M'); code.addData('https://example.test/?enviar=1&k=abc'); code.make();
  const svg=code.createSvgTag(8,32);
  assert.match(svg,/<svg/);assert.match(svg,/<path/);
});
