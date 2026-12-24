// Local Chrome, disposable profiles and muted playback. Run with node --test.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright');
const C = require('../src/fretboard/circle.js');

async function setup(t,fast) {
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  t.after(()=>server.kill());
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio',...(fast?['--disable-webgl']:[])]});
  t.after(()=>b.close());
  const p=await b.newPage({viewport:{width:412,height:749},isMobile:true,hasTouch:true,
    deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:fast?'reduce':'no-preference'});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  t.after(()=>assert.deepEqual(errors,[]));
  p.setDefaultTimeout(10000);
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  await p.goto(base+'#/fretboard/keys');
  const circle=p.locator('.iv-cf:visible').first();
  const lens=circle.locator('.iv-cf-lens');
  await lens.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  return {p,circle,lens,step:d=>circle.locator('[data-cf-step="'+d+'"]')};
}
test('All 36 variations keep the written guitar frets, backing and listening parts together',()=>{
  for (const {idx,pc} of C.FIFTHS) {
    const [change,home,pull]=[0,1,2].map(kind=>C.circleStudy(idx,kind));
    assert.deepEqual(change.lines.map(l=>l.beats[1].part[0]),[65+pc,66+pc]);
    assert.equal(change.diff.enteringPc,(66+pc)%12);
    assert.deepEqual(home.lines[0].beats.map(b=>b.part),home.lines[1].beats.map(b=>b.part));
    assert.deepEqual(pull.voices.map(v=>v.notes),[[59+pc,60+pc],[65+pc,64+pc]]);
    for (const study of [change,home,pull]) {
      const listen=C.studyScore(study,false,2), play=C.studyScore(study,true,2);
      assert.equal(listen.length,study===pull?4:16);
      listen.forEach((note,i)=>{
        const beat=study.lines[note.row].beats[note.col];
        const open=study===pull?[59,64]:[64];
        assert.deepEqual(note.midis,play[i].midis.concat(beat.frets.map((f,j)=>f+open[j])));
        assert.equal(note.at,play[i].at);
        assert.ok(!i || note.at>listen[i-1].at);
      });
    }
  }
});

test('Practice stays local, follows the score and returns to the same sketch',async t=>{
  const {p,circle,lens,step}=await setup(t,true);
  const q=s=>circle.locator('[data-cf-'+s+']');
  const last=()=>p.evaluate(()=>window.results.at(-1));
  const context=()=>p.evaluate(()=>[interval.context.get(),interval.context.prefs().instrument]);
  await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('circle-nylon-v1.wav')));
  await p.evaluate(()=>{
    const a=interval.api.audio,play=a.playScore;
    window.results=[];
    a.playScore=function(score,opts){
      results.push({owner:opts.owner,clicks:opts.countIn,notes:score.map(n=>n.midis||[n.midi]),
        soft:score.map(n=>n.recording instanceof AudioBuffer && n.recording.getChannelData(0).some(x=>x!==0))});
      return play.call(this,score,opts);
    };
  });
  await step(1).click();
  assert.deepEqual((await last()).notes,[[65],[66]]);
  assert.deepEqual((await last()).soft,[true,true]);
  await q('practice').click();
  assert.equal(await q('base').inputValue(),'0');
  await q('pair="1"').click();
  await circle.locator('.is-playing[data-cf-cell="1-1"]').waitFor();
  assert.equal(await lens.getAttribute('data-home'),'G');
  assert.equal(await circle.locator('.iv-cf-shared').count(),6);
  await q('lock="1"').click();
  await q('idx="1"').first().dispatchEvent('click');
  assert.deepEqual((await last()).soft,[false]);
  const sketch=await q('sk-idx').allTextContents(),original=await context();
  assert.equal(sketch.length,1);
  await q('practice').click();
  await q('base').selectOption('0');
  await q('study').selectOption('1');
  await q('line="1"').click();
  await circle.locator('.is-playing[data-cf-cell="1-0"]').waitFor();
  assert.equal(await lens.getAttribute('data-home'),'Am');
  await q('study').selectOption('2');
  await q('voice="0"').click();
  assert.deepEqual((await last()).notes,[[59],[60]]);
  await q('passes').selectOption('2');
  await q('play="along"').click();
  const along=await last();
  assert.deepEqual(along.notes,[[43,50],[48,55],[43,50],[48,55]]);
  assert.ok(along.soft.every(Boolean));
  assert.equal(along.clicks,2);
  await circle.locator('.is-playing[data-cf-cell="0-0"]').waitFor();
  await q('play="along"').click();
  assert.equal(await p.evaluate(()=>interval.api.audio.isPlaying()),false);
  assert.equal(await circle.locator('.is-playing[data-cf-cell]').count(),0);
  await q('play="listen"').click();
  assert.deepEqual((await last()).notes[0],[43,50,59,65]);
  await q('lock="1"').click();
  assert.equal(await p.evaluate(()=>interval.api.audio.isPlaying()),false);
  assert.deepEqual(await q('sk-idx').allTextContents(),sketch);
  assert.deepEqual(await context(),original);
  await q('hear-sk').click();
  assert.deepEqual((await last()).soft,[false]);
  await p.evaluate(()=>interval.context.setPrefs({sound:false}));
  await q('practice').click();
  const count=await p.evaluate(()=>results.length);
  await q('play="listen"').click();
  assert.match(await circle.locator('.cf-status').innerText(),/Sound is off/);
  assert.equal(await p.evaluate(()=>results.length),count);
});
