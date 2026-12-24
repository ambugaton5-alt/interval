'use strict';
// Offline prints of the band in muted, disposable Chrome. Levels, peaks, tuning and the line's clearance.
// NODE_PATH=<folder with playwright> node measure.cjs [folder for WAVs]
const fs = require('node:fs'), path = require('node:path'), {chromium} = require('playwright');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
let browser;
(async () => {
  const {loudness, measure} = await import('../../tools/loudness.mjs');
  browser = await chromium.launch({channel: 'chrome', args: ['--mute-audio']});
  const p = await browser.newPage();
  await p.setContent('<!doctype html><title>measure</title>');
  for (const f of ['bank.js', 'src/score.js', 'src/audio.js']) await p.addScriptTag({content: read(f)});
  const grab = (fn, arg) => p.evaluate(`(async()=>{const b=await (${fn})(${JSON.stringify(arg)});const o=[];for(let c=0;c<2;c++){const u=new Uint8Array(b.getChannelData(c).slice().buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));o.push(btoa(s))}return o})()`)
    .then(o => o.map(s => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }));
  const bars = `const bars=(id,n,o={})=>Array.from({length:n},(_,i)=>{const s=Score.songs[id],e=s.band(i%4,i>>2,o).slice();
    if(o.guide)for(const [b,n2] of [[0,67],[2,69],[3,id==='morning'&&!o.minor?69:68]])if(i%4===b)e.push(Score.E('guide',0,b?3.8:2,n2,.7));
    if(o.call!=null&&i<4)for(const [t,d,n2,v] of Score.calls[o.call].notes)if(Math.floor(t/4)===i)e.push(Score.E('guide',t-i*4,d,n2,v));
    if(o.solo)Score.contacts(s.form(o)[i%4]).forEach(([s2,f],k)=>e.push({p:'solo',t:0,d:3.8,s:s2,f,v:.62,roll:k*.016}));
    return {events:e,swing:s.swing}});`;
  const render = (id, n, o, only, raw) => grab(`async a=>{${bars} return Band.print(bars(a.id,a.n,a.o),Score.songs[a.id].bpm,a.only,{raw:a.raw})}`, {id, n, o, only, raw});
  for (const [id, o] of [['minor', {guide: 1, solo: 1}], ['morning', {guide: 1, solo: 1, minor: 1}]]) {
    const row = {};
    for (const k of ['keys', 'guide', 'guitar', 'solo', 'bass', 'drums']) {
      const x = await render(id, 8, o, [k], true), m = measure(x, 48000);
      row[k] = m.integratedLUFS.toFixed(1) + ' LUFS ' + m.truePeakDBTP.toFixed(1) + ' dBTP';
    }
    console.log(id, row);
    for (const [label, only] of [['practice mix (no guitar)', ['keys', 'guide', 'bass', 'drums']], ['band only', ['keys', 'bass', 'drums']], ['everything', null]]) {
      const x = await render(id, 8, o, only), m = measure(x, 48000);
      console.log('  ' + label, m.integratedLUFS.toFixed(1), 'LUFS', m.truePeakDBTP.toFixed(1), 'dBTP, mono', m.monoDeltaLU.toFixed(2));
      // loudness per bar, to catch a jarring jump
      const n = Math.round(48000 * 240 / ({minor: 76, morning: 92})[id]);
      console.log('    per bar', Array.from({length: 8}, (_, i) => loudness(x.map(c => c.slice(4800 + i * n, 4800 + (i + 1) * n)), 48000).integratedLUFS.toFixed(1)).join(' '));
      if (process.argv[2]) fs.writeFileSync(path.join(process.argv[2], id + '-' + label.replace(/\W+/g, '-') + '.wav'), wav(x));
    }
  }
  // Tuning: one note at a time against equal temperament.
  const off = [];
  const tests = [];
  for (const n of [52, 53, 55, 56, 57, 60, 64, 65, 67, 68, 69, 71, 72]) tests.push(['keys', n, {p: 'guide', n, v: .7}]);
  for (const n of [28, 29, 31, 33, 35, 36, 40]) tests.push(['bass', n, {p: 'bass', n, v: .74}]);
  for (let s = 1; s <= 6; s++) for (const f of [0, 1, 2, 3, 4, 5, 8, 10]) tests.push([`string ${s} fret ${f}`, [0, 64, 59, 55, 50, 45, 40][s] + f, {p: 'solo', s, f, v: .62}]);
  for (const [what, n, e] of tests) {
    const x = (await grab(`async e=>Band.print([{events:[{t:0,d:3,...e}],swing:.5}],120,null,{raw:true})`, e))[0];
    const hz = 440 * 2 ** ((n - 69) / 12), c = cents(x, hz);
    off.push([what, n, c]);
  }
  console.log('tuning, cents:', off.map(([w, n, c]) => `${w}/${n} ${c.toFixed(0)}`).join(', '));
  await browser.close();
  // Phase advance of the fundamental between two windows gives a fine pitch estimate.
  function cents(x, hz) {
    const win = 12000, step = 2400, ph = at => { let re = 0, im = 0; for (let i = 0; i < win; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * i / win), a = 2 * Math.PI * hz * (at + i) / 48000; re += w * x[at + i] * Math.cos(a); im -= w * x[at + i] * Math.sin(a); } return Math.atan2(im, re); };
    const ds = []; for (let k = 0; k < 8; k++) { let d = ph(14400 + (k + 1) * step) - ph(14400 + k * step); d -= 2 * Math.PI * Math.round(d / 2 / Math.PI); ds.push(d); }
    ds.sort((a, b) => a - b); const df = ds[4] / (2 * Math.PI) * 48000 / step;
    return 1200 * Math.log2((hz + df) / hz);
  }
  function wav(x) { const n = x[0].length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(192000, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[c][i])) * 32767), 44 + i * 4 + c * 2); return b; }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => browser?.close());
