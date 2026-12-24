// INK_DIR=<frozen page tree> node dev/tests/common_transport.cjs
// Check actual Fretboard score commands first, then two test-only loops on
// the shared transport. This is independent of Jam Write, seeking and export.
// The observations are scheduled samples, not speaker or screen timestamps.
'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {root, serve, snapshot} = require('../render/truth/set-1121/jam/build.cjs');

// Chrome logpoints read arguments without replacing the player, clock, port
// or scheduler. Always continue. Listen separately for the band's own pulses.
async function observe(page) {
  await page.evaluate(() => {
    window.scores = [];
    window.posts = [];
    window.pulses = [];
    window.recordScore = (events, {tempo, exact, countIn, label}) =>
      scores.push(structuredClone({events, tempo, exact, countIn, label}));
    window.recordPost = msg => {
      if (msg.type === 'events' || msg.type === 'retire') posts.push(structuredClone(msg));
    };
    addEventListener('ivl-notes', ({detail:d}) => {
      if (d.src === 'band') pulses.push({gen:d.gen, midis:d.midis, frames:d.frames});
    });
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Debugger.enable');
  for (const [expression, observer] of [['interval.audio.playScore', 'recordScore'],
      ['IntervalBand.transport.post', 'recordPost']]) {
    const {result} = await cdp.send('Runtime.evaluate', {expression});
    assert.equal(result.type, 'function', expression);
    await cdp.send('Debugger.setBreakpointOnFunctionCall', {
      objectId:result.objectId, condition:'(window.' + observer + '(...arguments), false)'
    });
  }
}

function verifyLive(mode,{score,posts,sr}) {
  const notes=score.events.filter(e=>e.pos);
  const events=posts.flatMap(m=>m.list || []).filter(e=>e.inst==='gtr');
  const starts=events.filter(e=>e.k==='pluck'), ends=events.filter(e=>e.k==='damp');
  console.log('Live',score.label,{sr,plucks:starts.length,damps:ends.length});
  assert.equal(starts.length,mode==='tie'?7:12);
  assert.equal(ends.length,starts.length,'Every written note has an explicit release');
  assert.equal(new Set(starts.map(e=>e.scoreAttack)).size,starts.length);
  const frame=beat=>starts[0].f+beat*60/score.tempo*sr;
  const off=new Map();
  for (const [i,n] of notes.entries()) {
    const a=starts[i], d=ends.find(e=>e.scoreAttack===a.scoreAttack);
    assert.ok(Number.isSafeInteger(a.scoreAttack) && d && a.scoreAttack>0);
    assert.deepEqual([a.n,a.s,d.s],[n.midi,n.str,n.str]);
    // The absolute clock is rounded once per event. Subtracting the
    // rounded first attack leaves less than a sample of uncertainty.
    assert.ok(Math.abs(a.f-frame(n.at))<=1,'onset left the score clock');
    assert.ok(Math.abs(d.f-frame(n.end))<=1,'release left the score clock');
    if(off.has(n.end))assert.equal(d.f,off.get(n.end),'split release');
    off.set(n.end,d.f);
  }
  if(mode==='tie'){
    assert.equal(off.get(2),starts[6].f,'release A as A-flat starts');
    assert.ok(events.indexOf(ends.find(e=>e.f===off.get(2)))<events.indexOf(starts[6]));
  }else assert.ok(off.get(1.8)<starts[6].f,'leave the written gap before the second strum');
  assert.equal(off.size,2);
  assert.ok(off.has(4));
}

// Leave a place, start another take and stop it immediately, all within
// the old fade. The second stop must retire the newly queued minor chord.
async function verifyStop(page,button) {
  const result=await button.evaluate(el=>{
    const audio=interval.audio, t=IntervalBand.transport;
    posts.length=0;
    el.click();
    audio.stopAll(600);
    const fade=t.gen;
    el.click();
    const queued=posts.some(m=>m.gen===fade && m.list?.some(e=>e.n===56));
    audio.stopAll();
    return {fade,queued,final:t.gen,fades:posts.filter(m=>m.type==='retire').map(m=>m.fade)};
  });
  assert.ok(result.queued,'new minor attack queued during the previous fade');
  assert.deepEqual(result.fades,[600,60]);
  assert.equal(result.final,result.fade+1);
}

// Explicit loop adapter for this check. at/end are score beats, t is seconds.
// Silent steps are visual boundaries, never attacks. Release before reuse.
function asPlan({events:score, tempo, exact, countIn}) {
  assert.ok(exact && countIn === 0 && tempo > 0);
  const secPerBeat = 60 / tempo, barSec = secPerBeat * 4;
  const events = [];
  for (const {pos, str, midi, vel, at, end, len} of score) {
    if (!pos) {
      assert.equal(midi, undefined);
      assert.equal(len, 0);
      continue;
    }
    assert.equal(str, pos.s);
    assert.ok(Math.abs(at + len - end) < 1e-6);
    events.push({t:at*secPerBeat, inst:'gtr', k:'pluck', s:str, fr:pos.f, n:midi, v:vel, mute:0},
      {t:end*secPerBeat, inst:'gtr', k:'damp', s:str});
  }
  events.sort((a,b) => a.t-b.t || (a.k === b.k ? a.s-b.s : a.k === 'damp' ? -1 : 1));
  return {events, length:barSec, barSec, secPerBeat, beatsPerBar:4, countIn:0,
    marks:[{t:0, si:0, bi:0, seg:0}, {t:2*secPerBeat, si:0, bi:0, seg:1}]};
}

async function loop(page, score) {
  const plan = asPlan(score);
  const start = await page.evaluate(async ({plan, tempo}) => {
    const B = IntervalBand, t = B.transport;
    posts.length = pulses.length = 0;
    await B.playPlan(() => plan, {tempo, drums:false, clickVol:0});
    return {sr:t.sr, first:t.startFrame, gen:t.gen, active:B.clock.planning,
      worklet:t.node instanceof AudioWorkletNode && t.ctx.state === 'running'};
  }, {plan, tempo:score.tempo});
  assert.ok(start.active && start.worklet);
  const {sr, first, gen} = start;
  const length = Math.round(plan.length * sr), third = first + 2*length;

  // Complete two passes. Stop in the third major chord once the scheduler
  // has already posted the minor change, while it is still in the future.
  const stopHandle = await page.waitForFunction(({third, gen, half}) => {
    const B = IntervalBand, t = B.transport;
    const future = posts.some(m => m.gen === gen && m.list?.some(e => e.k === 'pluck' && e.n === 56 && e.f >= third + half));
    if (!future) return;
    const frame = t.nowFrame(), cycle = t.cycle;
    B.stop();
    return {frame, cycle, gen:t.gen, playing:B.playing, position:t.position()};
  }, {third, gen, half:Math.round(length/2)}, {timeout:15000});
  const stop = await stopHandle.jsonValue();
  assert.equal(stop.cycle, 2);
  assert.ok(stop.frame > third && stop.frame < third + length/2, 'stop before the queued minor change');
  assert.ok(stop.gen > gen && !stop.playing && stop.position === null);
  // Keep listening beyond every queued attack, including the last string
  // of the strummed minor, so a stale dispatcher callback fails this check.
  await page.waitForFunction(f => IntervalBand.transport.nowFrame() > f, third + length*.7);
  const {posts, pulses} = await page.evaluate(() => ({posts, pulses}));
  const retired = posts.findIndex(m => m.type === 'retire' && m.gen === stop.gen);
  assert.ok(retired > 0 && !posts.slice(retired).some(m => m.type === 'events'),
    'no events after retirement');
  const queued = posts.flatMap(m => {
    if (m.type !== 'events') return [];
    assert.equal(m.gen, gen);
    return m.list;
  });
  const attacks = pulses.flatMap(p => {
    assert.equal(p.gen, gen);
    assert.equal(p.midis.length, p.frames.length);
    return p.midis.map((n,i) => [p.frames[i], n]);
  }).sort((a,b) => a[0]-b[0]);
  assert.ok(queued.some(e => e.k === 'pluck' && e.n === 56 && e.f > stop.frame),
    'the moving voice was already queued');
  return {sr, first, length, queued, attacks, stopFrame:stop.frame,
    ahead:Math.round((third + length/2 - stop.frame)*1000/sr)};
}

// Independent oracle. String indices run low to high. The two written grips
// are 133211 and 133111, with MIDI 57 → 56 on index 3. Every loop opens
// afresh, even in the tied take. Compare ordered commands including seams.
function verify(mode, score, {sr, first, length, queued, attacks, stopFrame, ahead}) {
  const tie = mode === 'tie';
  const F = [41,48,53,57,60,65], Fm = [41,48,53,56,60,65];
  const expected = [], heard = [];
  for (let pass = 0; pass < 3; pass++) {
    const frame = beat => first + pass*length + Math.round(beat * 60 / score.tempo * sr);
    function pluck(notes, s, beat) {
      const n = notes[s], fret = n - [40,45,50,55,59,64][s];
      expected.push([frame(beat),'pluck',s,fret,n]);
      heard.push([frame(beat),n]);
    }
    F.forEach((_,s) => pluck(F,s,s*.03));
    if (pass === 2) break;
    if (tie) {
      expected.push([frame(2),'damp',3]);
      pluck(Fm,3,2);
    } else {
      F.forEach((_,s) => expected.push([frame(1.8),'damp',s]));
      Fm.forEach((_,s) => pluck(Fm,s,2+s*.03));
    }
    Fm.forEach((_,s) => expected.push([frame(4),'damp',s]));
  }
  const actual = queued.filter(e => e.f <= stopFrame).map(({f,k,s,fr,n,inst}) => {
    assert.equal(inst,'gtr');
    return k === 'pluck' ? [f,k,s,fr,n] : [f,k,s];
  });
  assert.deepEqual(actual, expected, 'onsets and releases through both loop seams');
  assert.deepEqual(attacks, heard, 'band pulses through stop, with no retired change');
  console.log(score.label, {tempo:score.tempo, sr, framesPerLoop:length,
    plucksPerLoop:tie ? 7 : 12, completed:2, dispatchedNotes:attacks.length, stoppedBeforeChangeMs:ahead});
}

async function run(browser, url) {
  const page = await browser.newPage({serviceWorkers:'block', reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('interval.tour.v1', 'done'));
  const button = k => page.locator('[data-k="'+k+'"]:visible').first();
  await page.goto(url+'index.html#/fretboard/common?key=F&scale=major');
  await button('lc-to:minor').click();
  await button('ln-hear-tie').waitFor();
  await page.waitForFunction(()=>IntervalBand.primeVoice() &&
    IntervalBand.transport.node instanceof AudioWorkletNode && IntervalBand.transport.ctx.state==='running');
  await observe(page);
  for (const mode of ['tie','strum']) {
    await page.evaluate(()=>posts.length=0);
    await button('ln-hear-'+mode).click();
    await page.waitForFunction(() => scores.length && !interval.audio.isPlaying());
    const take = await page.evaluate(() => ({score:scores.shift(),posts,sr:IntervalBand.transport.sr}));
    verifyLive(mode,take);
    await page.evaluate(() => IntervalBand.mods.styles.ensureTurns());
    await page.waitForFunction(() => window.IntervalMoments?.heard);
    verify(mode, take.score, await loop(page, take.score));
  }
  await verifyStop(page,button('ln-hear-tie'));
  assert.deepEqual(errors, []);
}

(async () => {
  const dir = process.env.INK_DIR || root;
  const names = ['index.html','lenses.js','moments.js'];
  const initial = snapshot(dir, names);
  console.log(initial, 'Live score commands, then independent loop adapter.');
  const server = await serve(dir);
  try {
    const browser = await chromium.launch({channel:'chrome', args:['--mute-audio','--disable-webgl']});
    try {await run(browser, server.url)} finally {await browser.close()}
    assert.deepEqual(snapshot(dir, names), initial, 'app changed during run');
  } finally {server.close()}
})().catch(error => {console.error(error); process.exitCode = 1});
