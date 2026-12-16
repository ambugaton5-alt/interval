import { test } from 'node:test';
import assert from 'node:assert/strict';
import { session, routing } from '../tools/sound_audit.mjs';

// Exercise Jam's actual scores using in-memory player settings and no network.
const ctx = await session();
const B = ctx.band;
const { arrange } = B.mods.arranger;
const { TONICS, tonicPc, MODES } = B.mods.theory;
// Bar and interval of the characteristic note, relative to each preview.
const specs = [
  ['porch-light','major','D G A D',2,11],
  ['county-line','mixolydian','D C G D',1,10],
  ['kite-string','lydian','D D E/D D',2,6],
  ['long-shadows','minor','Em Em Am Am',2,8],
  ['green-line','dorian','Em Em A A',2,9]
];
const entries = specs.map(([slug]) => ctx.tracks.find(t=>t.id==='v2:'+slug));
const pitched = e => e.k==='on' || e.k==='pluck';

test('beginner modes have complete beat grids, distinct openings and working cues', () => {
  const kicks = new Set();
  for (const [i,t] of entries.entries()) {
    const [id,mode,chart] = specs[i];
    assert.ok(t,id);
    assert.equal(t.key.mode,mode);
    assert.ok(t.tags.includes('beginner'));
    assert.ok(t.seed > 0 && t.tempo <= 100);
    for (const sc of t.sections) {
      assert.equal(sc.roman.split(' ').length,sc.bars,id);
      assert.ok(!sc.roman.includes(','),id);
      if (sc.beat) assert.ok(t.patterns[sc.beat],id);
    }
    for (const pat of Object.values(t.patterns)) {
      assert.equal(pat.steps,16);
      for (const lane of Object.values(pat.lanes)) {
        assert.equal(lane.s.length,pat.steps*pat.bars,id);
        assert.match(lane.s,/^[Xxog.]+$/);
      }
    }
    const song = B.buildTrackV2Song(t);
    assert.equal(routing(ctx,song).route,['acoustic','nylon'].includes(t.parts.gtr.voice)?'bypass':'match');
    const opts = {only:t.previewSection};
    const a = arrange(song,opts);
    assert.deepEqual(a.events,arrange(song,opts).events,id);
    assert.equal(a.marks.slice(0,4).map(m=>m.name).join(' '),chart,id);
    const step = e => Math.round(e.t*t.tempo/15);
    const foot = a.events.filter(e=>e.p==='K' && step(e)<32).map(step);
    assert.equal(foot.join(','),Array.from(t.patterns[t.sections[t.previewSection].beat].lanes.K.s)
      .flatMap((c,n)=>c==='.'?[]:[n]).join(','),id);
    kicks.add(foot.join(','));
    const refs = [...new Set([...t.invitation.template.matchAll(/\{[rc](\d+)\}/g)].map(m=>+m[1]))];
    assert.deepEqual(refs,t.invitation.barRefs);
    assert.ok(refs.length && refs.every(b=>b<t.sections[0].bars));
    for (const role of t.playerRole.options.filter(r=>r.mutePart)) {
      const take = B.buildTrackV2Song(t,{roleId:role.id});
      const events = arrange(take,{ending:true}).events;
      assert.ok(!events.some(e=>pitched(e)&&e.inst.startsWith(role.mutePart)),id);
    }
  }
  assert.equal(kicks.size,entries.length);
});

test('the actual band sounds each modal colour in every key and stays in the written scale', () => {
  assert.equal(TONICS.length,12);
  for (const [i,t] of entries.entries()) {
    const [id,mode,,bar,colour] = specs[i];
    const start = t.sections.slice(0,t.previewSection).reduce((n,s)=>n+s.bars,0);
    for (const tonic of TONICS) {
      const label = id + ' in ' + tonic;
      const song = B.buildTrackV2Song(t,{keepKey:true,tonic,scale:mode});
      assert.equal(song.key.tonic,tonic,label);
      assert.equal(song.key.mode,mode,label);
      const cue = B.formatInvitation(t,tonic,mode);
      assert.ok(cue && !/\{[cr]\d+\}/.test(cue),label);
      const home = tonicPc(song.key);
      const interval = e => (e.n+12-home)%12;
      const a = arrange(song,{ending:true});
      const notes = a.events.filter(pitched);
      assert.ok(notes.every(e=>MODES[mode].steps.includes(interval(e))),label);
      // Count gently anticipated attacks with their own bar.
      const at = e => Math.floor(e.t*song.tempo/240+.03);
      const change = notes.filter(e=>at(e)===start+bar);
      assert.ok(change.some(e=>e.inst!=='bass' && interval(e)===colour),label);
      if (mode==='lydian') {
        const bass = change.filter(e=>e.inst==='bass');
        assert.ok(bass.length && bass.every(e=>interval(e)===0),label);
      }
      assert.equal(interval(notes.filter(e=>e.inst==='bass').at(-1)),0,label);
    }
  }
});
