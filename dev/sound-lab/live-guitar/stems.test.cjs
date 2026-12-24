// Set INTERVAL_CANDIDATE to test an isolated dev/tools/candidate.mjs --regenerate build.
const test = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

test('Jam stem plan and PCM returns in muted Chrome', async t => {
  const root = process.env.INTERVAL_CANDIDATE || path.resolve(__dirname, '../../..');
  const server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], {cwd:root, windowsHide:true});
  t.after(() => server.kill());
  const base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  t.after(() => browser.close());
  const errors = [];
  async function open(plansOnly = false) {
    const page = await browser.newPage({serviceWorkers:'block'});
    page.on('pageerror',e => errors.push(e.message));
    await page.addInitScript(plansOnly => {
      localStorage.setItem('interval.tour.v1','done');
      // Don't decode every sample bank just to validate the chart metadata.
      if (plansOnly) localStorage.setItem('interval.quality.samples','model');
      else localStorage.setItem('interval.quality.audio','studio');
    }, plansOnly);
    await page.goto(base+'#/jam');
    await page.waitForFunction(() => window.IntervalBand?.jamSpec());
    await page.evaluate(async source => {
      const B = window.IntervalBand;
      await B.ensureTracksV2();
      const url = URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
      try { window.renderStems = (await import(url)).renderStems; }
      finally { URL.revokeObjectURL(url); }
      window.track = (id,roleId) => {
        const tr = B.tracksV2().tracks.find(x=>x.id===id);
        const song = B.buildTrackV2Song(tr,{roleId});
        B.applyStyle(song.style);
        B.usePlayers(song.band);
        return {song};
      };
    }, readFileSync(path.join(__dirname,'stems.mjs'),'utf8'));
    return page;
  }

  await t.test('every catalogue chart prepares the original form, timing and faders', async () => {
    const page = await open(true);
    const charts = await page.evaluate(async () => {
      const B = window.IntervalBand, charts = [];
      for (const tr of B.tracksV2().tracks) {
        const spec = track(tr.id);
        const result = await B.renderSong(spec.song, spec, null, {stems(song, plan, config) {
          return {
            bars:plan.bars, names:new Set(plan.marks.filter(m=>m.name).map(m=>m.bar)).size,
            expected:tr.sections.reduce((n,s)=>n+s.bars,0),
            seconds:plan.length, barSeconds:B.barSeconds(tr.metre,tr.tempo),
            valid:plan.countIn===0 && song.tempo===tr.tempo && song.meter===tr.metre &&
              !config.mix.click.vol && Boolean(config.mix.gtr.vol)===Boolean(song.band.gtr.on && song.band.gtr.vol)
          };
        }});
        charts.push({id:tr.id,...result});
      }
      return charts;
    });
    await page.close();
    assert.ok(charts.length >= 71);
    for (const c of charts) {
      assert.equal(c.bars,c.expected,c.id);
      assert.equal(c.names,c.expected,c.id);
      assert.ok(c.valid,c.id);
      assert.ok(c.seconds <= 300 && Math.abs(c.seconds-c.barSeconds*c.bars)<1/48000,c.id);
    }
  });

  const page = await open();
  await t.test('real stereo pairs sum to Jam, silent guitar parts and roles skip reference', async () => {
    const reports = await page.evaluate(async () => {
      const B = window.IntervalBand, render = B.renderSong, reports = [];
      async function check(spec) {
        const before = JSON.stringify([spec,B.prefs]), progress = [], passes = [];
        // Observe the actual exported samples ahead of the per-track conversion.
        B.renderSong = (song,opts,cb,{stems}) => render(song,opts,cb,{stems:(s,p,c,pass) =>
          stems(s,p,c,async (...args) => {
            const r = await pass(...args);
            passes.push({pcm:new Int16Array(await r.blob.arrayBuffer(),44),amped:r.amped,room:r.room});
            return r;
          })
        });
        const result = await renderStems({spec,onProgress:p=>progress.push(p)});
        B.renderSong = render;
        const {backing,reference,...details} = result;
        const band = new Int16Array(backing,44);
        const gtr = reference && new Int16Array(reference,44);
        let a=0,b=0,err=0;
        const original = passes.at(-1).pcm;
        for (let i=32; i<band.length-480; i++) {
          a=Math.max(a,Math.abs(band[i]));
          b=Math.max(b,Math.abs(gtr?.[i]||0));
          err=Math.max(err,Math.abs(original[2*(256+72)+i]-band[i]-(gtr?.[i]||0)));
        }
        const valid = wav => {
          const h = new DataView(wav);
          return wav.byteLength===44+result.frames*4 && h.getUint32(4,true)===wav.byteLength-8 &&
            h.getUint32(24,true)===48000 && h.getUint16(22,true)===2 && h.getUint16(34,true)===16 &&
            h.getUint32(40,true)===result.frames*4 && h.getInt32(44,true)===0 &&
            h.getInt32(wav.byteLength-4,true)===0;
        };
        reports.push({...details,a,b,err,passes:passes.length,amp:passes.at(-1).amped,room:passes.every(p=>p.room),
          ok:valid(backing) && (!reference || valid(reference)) && !B.playing &&
            before===JSON.stringify([spec,B.prefs]) && progress[0]===0 && progress.at(-1)===1 &&
            progress.every((p,i)=>!i || p>=progress[i-1])});
      }
      await check(track('v2:regional-salsa'));
      const heavy = track('v2:heavy-riff-pocket');
      await check({...heavy,loopExport:{section:1,passes:1}});
      await check({...heavy,loopExport:{section:0,passes:1}});
      const id = 'v2:math-rock-58';
      const role = B.tracksV2().tracks.find(t=>t.id===id).playerRole.options.find(r=>r.mutePart==='gtr');
      const muted = track(id,role.id);
      await check({...muted,loopExport:{section:1,passes:1}});
      // Section zero is solo guitar. With that role muted the chart is silent.
      try {
        await renderStems({spec:{...muted,loopExport:{section:0,passes:1}}});
        throw Error('Accepted a silent section');
      } catch (e) { if (!e.message.includes('Band mix')) throw e; }
      B.setPlayer('gtr',{on:true,vol:0});
      await check({...B.jamSpec(),song:null,bars:['I','IV,V','I','V'],meter:{n:6,d:8},tempo:109});
      // Unmute the solo guitar. Its backing should now contain dither alone,
      // including after the amp, recorded room and drum bleed have run.
      await check({...track(id),loopExport:{section:0,passes:1}});
      return reports;
    });
    for (const [i,r] of reports.entries()) {
      const guitar = i<2 || i===5;
      assert.ok(r.ok && (i===5 ? r.a<=2 : r.a>100) && r.err===0,JSON.stringify(r));
      assert.equal(r.rate,48000);
      assert.equal(r.frames,Math.round(r.seconds*48000));
      assert.equal(r.passes,guitar ? 2 : 1);
      assert.equal(r.b>20,guitar);
    }
    assert.equal(reports[0].bars.length,16);
    assert.equal(reports[1].amp,true);
    assert.ok(reports.some(r=>r.room));
    assert.equal(reports[1].bars.length,8);
    assert.equal(reports[1].seconds,16);
    assert.ok(reports[1].bars[1].includes(' '));
    assert.equal(reports[3].meter,'5/8');
    assert.equal(reports[3].beats,5);
    assert.equal(reports[4].beats,2);
    assert.equal(reports[4].frames,Math.round(4*2*60/109*48000));
  });
  await t.test('unsupported, cancelled or excessively long charts yield no files', async () => {
    const cases = await page.evaluate(async () => {
      const spec = track('v2:four-chords-g'), c = new AbortController();
      c.abort();
      const answers = [];
      for (const opts of [{spec:null},{spec,signal:c.signal},{spec:{...spec,tempo:40}}]) {
        try { await renderStems(opts); answers.push(false); }
        catch (e) { answers.push(e.name==='AbortError' ? e.name : e.message); }
      }
      return answers;
    });
    assert.match(cases[0],/playable/);
    assert.equal(cases[1],'AbortError');
    assert.match(cases[2],/five minutes/);
  });
  assert.deepEqual(errors,[]);
});
