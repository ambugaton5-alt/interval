import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL('../../'+name, import.meta.url), 'utf8');
const files = 'dev/src/page/band/';
const source = read(files+'ORDER.txt').trim().split(/\r?\n/).map(f => read(files+f)).join('\n');
const tracks = JSON.parse(read('tracks-v2.json')).tracks;
function session(warm) {
  const timers = [], scripts = [];
  const g = {URL, Blob, performance, addEventListener(){}, clearTimeout(){},
    setTimeout(fn,ms){ timers.push({fn,ms}); }, fetch: async () => ({ok:false}),
    document:{baseURI:'http://localhost/',createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}}};
  g.window=g;
  vm.createContext(g);
  const load = () => vm.runInContext(read('music-brain.js'),g);
  if (warm) load();
  vm.runInContext(source.replace('mods: { theory:', 'mods: { exporters: __mods.exporters, transport: __mods.transport, theory:'),g);
  const B = g.IntervalBand;
  const boot = B.mods.styles.ensureTurns();
  scripts.find(s=>s.src.includes('moments.js')).onerror();
  const brain = scripts.find(s=>s.src.includes('music-brain.js'));
  return { B, g, boot, load(){load();brain.onload();}, timeout(){timers.filter(t=>t.ms===4000).forEach(t=>t.fn());} };
}
test('live and offline guitar routing agree on style, chosen rig and tempo', async () => {
  const {B,g,boot} = session(true);
  await boot;
  let live, offline;
  g.IntervalAmp = {
    setRig(id) { live=id; }, voice(){},
    offlineSpec(voice,id,bpm) { offline=[voice,id,bpm]; return null; }
  };
  const song=B.buildTrackV2Song(tracks[0]);
  song.style='djent';
  song.tempo=112;
  Object.assign(song.band.gtr,{voice:'heavy',on:true,vol:0.8});
  for(const rig of [null,'british_crunch']) {
    song.rigId=rig;
    B.transport.configure(song);
    await B.mods.exporters.renderWavAmped(song,'',B.mods.transport.configMessage(song),[]);
    assert.equal(live,rig || 'djent_8string');
    assert.deepEqual(offline,['heavy',live,112]);
  }
});
test('arrangement waits past the optional sounds deadline and matches a warm session', async t => {
  const warm = session(true), cold = session(false), delayed = session(false);
  cold.load();
  delayed.timeout();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(delayed.B.mods.styles.turnsReady(),false);
  delayed.load();
  await Promise.all([warm.boot,cold.boot,delayed.boot]);
  let count=0;
  function score({B},track) {
    const song = B.buildTrackV2Song(track);
    song.seed = 21;
    const arr = B.mods.arranger.arrange(song);
    assert.ok(arr.brain);
    return JSON.stringify(arr.events);
  }
  for(const track of tracks) {
    const ref=score(warm,track);
    assert.ok(ref===score(cold,track) && ref===score(delayed,track),track.id);
    count++;
  }
  t.diagnostic(count+' seeded full event lists match');
});
