import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import { pilot, pilotTrack } from '../tools/music_pilot.mjs';
import { session } from '../tools/sound_audit.mjs';

test('the current Four Chords arrangement reopens with its written piano and form', async () => {
  const { band, tracks } = await session();
  const chart = tracks.find(track => track.id === 'v2:four-chords-g');
  const song = band.buildTrackV2Song(chart);
  assert.equal(song.band.keys.part, chart.parts.keys.part);
  assert.equal(song.band.keys.part, 'ballad');
  assert.equal(song.sections.reduce((sum, sec) => sum + sec.bars, 0), 68);
  assert.ok(band.saveSong('current', song));
  const saved = band.mods.songs.normalizeSong(JSON.parse(JSON.stringify(band.songs.current)));
  const arrange = band.mods.arranger.arrange;
  const before = arrange(song), after = arrange(saved);
  // Compare across VM realms, including every attack and release.
  for (const key of ['marks', 'events'])
    assert.deepEqual(structuredClone(after[key]), structuredClone(before[key]));
});

const { rows, seed, tempo, factorySeedsDiffer } = await pilot();

test('Four Chords reopens at seed 21 and both arcs retain the chart', t => {
  t.diagnostic('Factory seeds varied across eight loads: ' + factorySeedsDiffer);
  assert.equal(seed, 21);
  assert.equal(tempo, 92);
  assert.equal(rows.length, 8);
  assert.ok(rows.every(r => r.bars === 36 && r.marks === rows[0].marks));
  assert.equal(new Set(rows.map(r => r.events)).size, 8);
  assert.deepEqual(rows.map(r => r.mid), [2135, 1382, 1673, 920, 2173, 1413, 1681, 921]);
  const first = rows[0];
  assert.deepEqual([first.lowGuitar, first.lowDouble, first.lowKeys], [193, 103, 38]);
});

for (const arc of ['flat', 'verse-chorus']) {
  test(arc + ' isolates the double and opens beat two of bar four with sustained piano', () => {
    const group = rows.filter(r => r.arc === arc);
    const [stock, pad] = group;
    assert.equal(group.length, 4);
    assert.ok(stock.parts.gtr2);
    assert.notEqual(pad.parts.keys, stock.parts.keys);
    for (const row of group) {
      const expected = { ...stock.parts };
      if (row.double === 'off') delete expected.gtr2;
      if (row.keys === 'pad') expected.keys = pad.parts.keys;
      assert.deepEqual(row.parts, expected);
      assert.equal(row.entryAttacks, row.keys === 'pulse' ? 9 : 0);
      assert.equal(row.entryKeys, row.entryAttacks);
      assert.deepEqual(row.heldKeys, row.keys === 'pad' ? [66, 69, 74] : [50]);
    }
  });
}

// Run directly with --browser. Exercise the normal save API, close the tab,
// then open both songs from the same disposable browser profile. No reseeding,
// resetting the curve, or reconstructing the songs from tracks on the return.
if (process.argv.includes('--browser')) test('the two saved piano parts survive a fresh Jam tab',async t=>{
  const {chromium}=createRequire(import.meta.url)('playwright');
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  t.after(()=>server.kill());
  const [msg]=await once(server.stdout,'data');
  const url=msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'#/jam';
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  t.after(()=>browser.close());
  const context=await browser.newContext({serviceWorkers:'block'});
  await context.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  const visit=async first=>{
    const page=await context.newPage();
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.keyboard.press('Shift');
    const data=await page.evaluate(async ({first,chart})=>{
      const B=IntervalBand;
      await Promise.all([B.ensureTracksV2(),B.mods.styles.ensureTurns(),IntervalRhythm.feelReady]);
      if(!await IntervalRhythm.feelReady) throw Error('Missing feel map after the first gesture');
      if(!window.IntervalBrain) throw Error('Music Brain unavailable');
      if(first){
        const song=B.buildTrackV2Song(chart);
        song.seed=21;
        B.setArc('verse-chorus');
        B.saveSong('pilot-pulse',structuredClone(song));
        song.band.keys.part='pad';
        B.saveSong('pilot-pad',song);
      }
      return ['pulse','pad'].map(part=>{
        const src=B.songs['pilot-'+part];
        if(!src) throw Error('Missing '+part);
        const song=B.mods.songs.normalizeSong(structuredClone(src));
        const {events,marks}=B.mods.arranger.arrange(song);
        return {part:song.band.keys.part,seed:song.seed,arc:B.getArc(),
          stored:JSON.stringify(src),events:JSON.stringify(events),marks:JSON.stringify(marks)};
      });
    },{first,chart:first ? pilotTrack : null});
    await page.close();
    return data.map(x=>{
      const digest=value=>createHash('sha256').update(value).digest('hex');
      return {...x,stored:digest(x.stored),events:digest(x.events),marks:digest(x.marks)};
    });
  };
  const before=await visit(true);
  const after=await visit(false);
  t.diagnostic(JSON.stringify(after));
  assert.deepEqual(after,before);
  for(const [i,item] of after.entries()){
    assert.equal(item.seed,21);
    assert.equal(item.arc,'verse-chorus');
    const row=rows[4+i];
    assert.equal(item.part,row.keys);
    assert.equal(item.events,row.events);
    assert.equal(item.marks,row.marks);
  }
});
