'use strict';
// node tools/listen-hands.cjs [pictures directory]   With serve.mjs running. Use --ear for the page-free checks alone.
const assert = require('node:assert/strict'), path = require('node:path');
const key = p => p.s * 32 + p.f, sorted = a => a.map(key).sort((a, b) => a - b);
// Count from the open pitches, including the banjo's short string and the capo.
function places(inst, note) {
  return inst.midi.flatMap((m, s) => {
    const f = note - m;
    return f >= Math.max(inst.capo, inst.starts[s]) && f <= inst.frets ? [{ s, f }] : [];
  });
}
async function ear() {
  const { listen, model } = await require('./engines.cjs').load('listen', 'model');
  const tunings = globalThis.IntervalInstruments.TUNINGS;
  let count = 0, shared = 0;
  for (const t of tunings) for (const capo of [0, 3, 7]) {
    const inst = model.instrument(model.clean({ inst: t.instrument, tuning: t.id, capo }));
    assert.deepEqual(inst.midi, t.midi);
    assert.equal(inst.capo, capo);
    const e = listen.makeSense({ inst });
    let hints = 0;
    for (let note = 0; note <= 127; note++) {
      const all = places(inst, note), h = e.hear({ note, cents: 0, hits: note, t: note });
      assert.equal(h.on.length, all.length ? 1 : 0);
      assert.deepEqual(sorted([...h.on, ...h.others]), sorted(all));
      if (h.on.length) {
        assert.deepEqual(sorted(h.on[0].others), sorted(h.others));
        if (h.on[0].hint) hints++;
      }
      if (all.length > 1) assert.equal(hints, 1, 'explain the first choice just once');
      else assert(!h.on[0]?.hint);
      if (all.length) count++;
      if (all.length > 1) shared++;
    }
  }
  console.log(tunings.length, 'tunings × 3 capo settings,', count, 'playable pitches,', shared, 'with a choice');
  const inst = model.instrument(model.clean({})), note = 60, here = { s: 4, f: 1 }, there = { s: 2, f: 10 };
  for (const midi of [false, true]) for (const release of [false, true]) {
    let front = here;
    const e = listen.makeSense({ inst, midi, notes: () => [{ ...front, solid: true }] });
    const hit = (t, cents = 0, hits = 1) => e.hear({ note, t, cents, hits }).key;
    assert.equal(hit(0), key(here));
    front = there;
    e.at(there.s, there.f);
    for (const [i, cents] of [0, 20, 45, -45, 35, 0].entries())
      assert.equal(hit((i + 1) / 10, cents), key(here), 'a ringing note moved');
    if (release) e.hear(null);
    assert.equal(hit(1, 0, release ? 1 : 2), key(there), 'the next note ignored the hand');
  }
  console.log('Held C stays on B1 through a change of view, a press and a bend. The next C takes D10.');

  // The very same E can be played on three strings or used to tune the lowest one.
  const e = listen.makeSense({ inst }), octave = inst.midi[0] + 12;
  const read = t => e.hear({ note: octave, cents: 0, hits: 1, clear: 1, level: .2, t });
  const checkPlay = h => {
    assert.equal(h.string, null);
    assert.equal(h.midi, octave);
    assert.equal(h.on.length, 1);
    assert.deepEqual(sorted([...h.on, ...h.on[0].others]), sorted(places(inst, octave)));
  };
  checkPlay(read(0));
  e.aim('tune');
  const attack = read(.5);
  assert.equal(attack.said, '', 'the tuner spoke on the attack');
  assert.equal(attack.tuned, false);
  const held = read(1);
  assert.equal(held.string.harmonic, true);
  assert.equal(held.midi, inst.midi[0]);
  assert.equal(held.tuned, true);
  assert.deepEqual(held.on, [{ key: 0, s: 0, f: 0 }]);
  assert.deepEqual(held.others, []);
  e.aim('play');
  checkPlay(read(1.1));
  console.log('E3 on one listener: playable places, quiet attack, low E harmonic, playable places again.');
}
// This checks the ink sent to the board, including the path through stage.js.
function picture({ on, ink, inst, caption, spoken }, note) {
  const all = places(inst, note);
  assert.equal(on.length, 1, 'only the likely place should light');
  const first = on[0], rings = ink.filter(x => x.t === 'ring');
  assert.deepEqual(sorted(rings.filter(x => x.kind === 'same')), sorted(all.filter(p => key(p) !== key(first))), 'other places in ink');
  assert.deepEqual(sorted(rings.filter(x => x.kind === 'selected')), [key(first)], 'one place in front');
  assert.deepEqual(sorted(rings), sorted(all));
  const label = ink.find(i => i.t === 'name' && key(i) === key(first));
  if (label) assert.equal(label.ring, false, 'a second circle at the front would mean another place');
  assert.match(caption, /likely|guess/);
  assert.match(caption, /double rings/i);
  assert.equal(spoken, caption);
}
async function page() {
  const { chromium } = require(process.env.PW || 'playwright'), browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio'] });
  const out = process.argv[2], errors = [];
  try {
    for (const [width, height] of [[1720, 900], [3440, 1440]]) for (const day of [true, false]) {
      const name = (day ? 'day-' : 'night-') + width, p = await browser.newPage({ viewport: { width, height } });
      p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(() => {
        navigator.mediaDevices.enumerateDevices = async () => [];
        navigator.mediaDevices.getUserMedia = async () => {
          const c = new AudioContext(), src = c.createOscillator(), gain = c.createGain(), mic = c.createMediaStreamDestination();
          src.frequency.value = 440 * 2 ** ((window.note - 69) / 12);
          gain.gain.setValueAtTime(.2, c.currentTime).exponentialRampToValueAtTime(.01, c.currentTime + 10);
          src.connect(gain).connect(mic);
          src.start();
          window.source = src;
          return mic.stream;
        };
      });
      await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute' + (day ? '&day' : ''));
      await p.waitForFunction(() => window.stage && document.body.dataset.ready === 'plain');
      await p.evaluate(() => {
        const overlay = stage.board.overlay, follow = stage.player.follow;
        window.log = { ink: [], frames: [], draws: 0 };
        stage.board.overlay = ink => { log.draws++; log.ink = ink; return overlay(ink); };
        stage.player.follow = h => { log.frames.push(h?.on || []); return follow(h); };
      });
      const hear = p.locator('[data-k="listen"]');
      for (const [note, hand] of [[60, 'right'], [64, 'left']]) {
        await p.evaluate(({ hand, note }) => {
          if (stage.state.hand !== hand) stage.change({ hand });
          window.note = note;
          window.log = { ink: [], frames: [], draws: 0 };
        }, { note, hand });
        await hear.click();
        await p.waitForFunction(() => log.frames.length >= 10);
        const seen = await p.evaluate(() => ({ ...log, on: log.frames.at(-1), inst: stage.model.instrument(stage.state),
          night: stage.state.night, hand: stage.state.hand, caption: document.getElementById('caption').innerText,
          spoken: document.getElementById('spoken').textContent }));
        assert.equal(seen.night, !day);
        assert.equal(seen.hand, hand);
        picture(seen, note);
        if (note === 64) assert(!seen.ink.some(i => i.t === 'name'), 'the chord already names this E');
        assert(seen.frames.every(frame => frame.length === 1 && key(frame[0]) === key(seen.on[0])), 'the light moved');
        assert.equal(seen.draws, 1, 'rewrote the same ink while the note rang');
        if (out) await p.screenshot({ path: path.join(out, (hand === 'left' ? 'left-' : '') + name + '.png') });
        await p.evaluate(() => source.stop());
        await p.waitForFunction(() => !log.frames.at(-1).length);
        assert.deepEqual(await p.evaluate(() => log.ink), []);
        await hear.click();
      }
      // Feed the same stage adapter a tuner reading and a pitch that can have only one place.
      const other = await p.evaluate(async () => {
        const { makeSense } = await import('/dev/render/face/listen.js'), inst = stage.model.instrument(stage.state);
        return [['tune', 64], ['play', 40], ['play', 39]].map(([aim, note]) => {
          const h = makeSense({ inst, aim }).hear({ note, cents: 0, hits: 1, t: 0 });
          stage.player.follow({ on: h.on, others: [], name: h.string?.name });
          return log.ink.filter(i => i.t === 'ring');
        });
      });
      assert.deepEqual(other, [[], [], []]);
      assert.deepEqual(errors, []);
      await p.close();
      console.log(name, 'C4, one light, four other places, steady ink, clears on release. Left-handed E4 on a chord.');
    }
  } finally { await browser.close(); }
}
(async () => {
  await ear();
  if (process.argv[2] !== '--ear') await page();
})().catch(e => { console.error(e); process.exitCode = 1; });
