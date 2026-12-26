// Run beside serve.mjs with PORT set. CORE=1 tests the band clock directly.
// PLANT=early reports the requested arrangement as already audible.
const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async (p,ready) => {
  if (process.env.PLANT==='early') {
    await p.route('**/ensemble.js',async route=>{
      const response = await route.fetch(), source = await response.text();
      const body = source.replace('active = versions.get(s?.setting?.id) ?? accepted','active = requested');
      assert.notEqual(source,body);
      await route.fulfill({response,body});
    });
    await p.reload();
    await ready();
  }
  await p.waitForFunction(() => stage.library && stage.words && stage.catalogue);
  await p.evaluate(() => {
    stage.go('play');
    stage.over.begin('C','major','rock');
    stage.halt();
    stage.reform({...stage.song.form,text:'| C |',bpm:120,soloist:'trade',blocks:1,loop:true,tune:false});
    stage.ui.count = false;
    stage.start(0);
  });
  await p.waitForFunction(() => stage.band.isNew() && stage.band.raw()?.position()?.chord==='C',null,{timeout:50000});
  if (process.env.CORE) {
    const trace = await p.evaluate(async () => {
      const b = stage.band.ours, raw = b.raw(), pause = ms => new Promise(r=>setTimeout(r,ms));
      const rows = [], at = () => {
        const {id,form,bpm,pending:q} = b.landing();
        const row = { id, bpm, key:form.key, heard:raw.position().seg.bpm, next:q?.id, target:q?.bpm, eta:q?.seconds };
        rows.push(row);
        return row;
      };
      const first = at();
      b.tempo(125); b.tempo(130);
      const latest = b.tempo(132);
      const requested = at();
      for (let i=0; i<300 && at().id!==latest; ++i) await pause(30);
      const last = at();
      // The final request matches one that is still in flight.
      const same = b.tempo(138);
      b.tempo(150);
      const again = b.tempo(138);
      for (let i=0; i<200 && at().bpm!==138; ++i) await pause(30);
      const arrived = at();
      const edit = raw.editFor;
      raw.editFor = async () => { throw Error('test rejection'); };
      b.tempo(146);
      await pause(100);
      const failed = at(), error = b.trouble();
      raw.editFor = edit;
      let moved;
      const remove = b.onMove(d=>{
        b.round(null);
        moved = { requested:d.bpm, heard:raw.position().seg.bpm, pending:b.landing().pending };
      });
      b.round({faster:2,every:1,top:140,turn:'up'});
      for (let i=0; i<300 && !moved; ++i) await pause(30);
      remove();
      b.tempo(150);
      stage.halt();
      return {first,latest,requested,last,same,again,arrived,failed,error,moved,stopped:b.landing(),rows};
    });
    assert.equal(trace.requested.id,trace.first.id);
    assert.equal(trace.requested.next,trace.latest);
    assert.equal(trace.requested.target,132);
    assert.ok(trace.rows.some(r=>r.eta>0));
    assert.ok(trace.rows.every(r=>r.bpm===r.heard));
    assert.equal(trace.last.id,trace.latest);
    assert.equal(trace.last.bpm,132);
    assert.equal(trace.last.next,undefined);
    assert.equal(trace.again,trace.same);
    assert.equal(trace.arrived.next,undefined);
    assert.equal(trace.arrived.bpm,138);
    assert.deepEqual(trace.failed,trace.arrived);
    assert.match(trace.error,/test rejection/);
    assert.deepEqual(trace.moved,{requested:140,heard:140,pending:null});
    assert.equal(trace.stopped,null);
    console.log('Landing · fast tempo requests, audible version, queued time, failure and Stop');
    return;
  }
  const checks = await p.evaluate(async () => {
    const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
    const text = sel => document.querySelector(sel)?.innerText?.trim() || '';
    function sample() {
      // The first band can already have scheduled another cycle. The new
      // band can have received another segment before it reaches the ears.
      const b = stage.band.raw(), next = stage.band.isNew();
      const heard = next ? b.position() : b.clock.position();
      if (!heard || heard.counting || heard.inCountIn) return null;
      const status = document.querySelector('[data-k="pending-change"]');
      return {
        chord:next ? heard.chord : heard.mark?.name,
        bpm:next ? heard.seg.bpm : Math.round(60/(heard.mark?.secPerBeat ?? heard.arr.secPerBeat)),
        chart:text('.barr.now').split('\n')[0], neck:stage.scene.title,
        key:text('#bar [data-k="key"]'), speed:Number(text('#feet b.num')),
        pending:status?.getClientRects().length ? status.innerText.trim() : ''
      };
    }
    const result = [];
    async function observe(what, ask, chord, bpm) {
      const before = sample();
      ask();
      const t0 = performance.now(), waiting = [];
      let at = null, after;
      while (performance.now()-t0 < 15000) {
        await delay(30);
        const w = sample();
        if (!w) continue;
        if (w.chord===chord && w.bpm===bpm) {
          at ??= performance.now();
          if (performance.now()-at > 150) { after = w; break; }
        } else if (performance.now()-t0>75) {
          waiting.push({ t:performance.now(), w });
        }
      }
      if (!after) throw Error(what+' never sounded '+JSON.stringify([sample(), stage.band.ours.trouble(),stage.band.raw()?.song?.doc?.text]));
      // A paint can lead the ear slightly to account for the display's own latency.
      result.push({what,before,after,waiting:waiting.filter(x=>x.t<at-90).map(x=>x.w)});
    }
    await observe('key',()=>stage.over.rekey('D','major'),'D',120);
    await observe('tempo',()=>stage.change({tempo:144}),'D',144);
    await observe('arrangement',()=>stage.reform({...stage.song.form,controls:{...stage.song.form.controls,energy:.8},text:'| G |',chosen:null}),'G',144);
    stage.halt();
    stage.openSong(stage.list.find(x=>x.id==='v2:four-chords-g'));
    stage.change({tempo:120});
    stage.loopBars(0,0,{a:0,z:3});
    for (let i=0; i<600 && (stage.band.isNew() || sample()?.chord!=='Em'); ++i) await delay(25);
    await observe('loop tempo',()=>stage.change({tempo:150}),'Em',150);
    await observe('same position',()=>{
      const f = structuredClone(stage.whole());
      f.sections[0].chords[0] = [{root:0,q:'maj'}];
      stage.reform(f);
    },'G',150);
    stage.change({tempo:80});
    stage.halt();
    await delay(100);
    if (document.querySelector('[data-k="pending-change"]')?.getClientRects().length) throw Error('Stale request after Stop');
    return result;
  });
  const expected = {key:/\bD\b/,tempo:/144/,'loop tempo':/150/,arrangement:/funk|arrangement|style|chord|chart/i,
    'same position':/arrangement|style|chord|chart|part|song|\bG\b/i};
  function agrees(s, label) {
    assert.equal(s.chart,s.chord,label+' chart');
    assert.equal(s.neck.split(' ')[0],s.chord,label+' neck');
    assert.equal(s.speed,s.bpm,label+' speed');
  }
  for (const {what,before,waiting,after} of checks) {
    agrees(before,what+' before');
    assert.ok(waiting.length,what+' must be pending before it lands');
    for (const sample of waiting) {
      agrees(sample,what+' waiting');
      assert.equal(sample.key,before.key,what+' changed the home early');
      assert.match(sample.pending,expected[what],what+' requested value');
    }
    agrees(after,what+' landed');
    if (what==='key') assert.match(after.key,/^D major/);
    assert.equal(after.pending,'',what+' left the request on screen');
  }
  console.log('Landing · soloist key, speed and arrangement, first-band loop speed, unchanged position and Stop');
});
