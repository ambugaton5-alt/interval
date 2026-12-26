'use strict';
// The installed browser, in a throwaway profile. Only counts leave this process.
const { chromium } = require(process.env.PW || 'playwright-core');
const fs = require('node:fs'), assert = require('node:assert/strict');
const { chrome } = require('../pc-check.cjs');
async function play() {
  const { fromMidi } = await import('../../../../src/ensemble/midi.mjs');
  const executablePath = chrome();
  assert(executablePath);
  const browser = await chromium.launch({ executablePath, headless: false, args: ['--use-fake-device-for-media-stream', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await browser.newPage({ viewport: { width: 3440, height: 1440 } });
    const errors = [];
    await p.addInitScript(() => {
      // The app listens for errors after startup. Also report a failed
      // module import before the band can answer its very first message.
      const worklet = Worklet.prototype.addModule;
      Worklet.prototype.addModule = async function(...args) {
        console.log('Startup worklet',args[0]);
        const result = await worklet.apply(this,args);
        console.log('Startup worklet loaded',args[0]);
        return result;
      };
      const Native = window.Worker;
      window.Worker = class extends Native {
        constructor(...args) {
          super(...args);
          this.addEventListener('error',e => console.log('Startup worker error',e.message,e.filename,e.lineno));
          this.addEventListener('message',e => console.log('Startup reply',e.data.k), {once:true});
        }
      };
      const send = Worker.prototype.postMessage;
      Worker.prototype.postMessage = function(m,...rest) {
        if (['start','watch','load'].includes(m.k)) console.log('Startup request',m.k);
        return send.call(this,m,...rest);
      };
    });
    const outstanding = new Set();
    p.on('request',r=>outstanding.add(r));
    p.on('requestfinished',r=>outstanding.delete(r));
    p.on('pageerror', e => errors.push(e.name));
    p.on('requestfailed', r => console.log('Request failed', new URL(r.url()).pathname, r.failure().errorText));
    p.on('response', r => { if (r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname); });
    p.on('console', m => { if (/^Startup|^No new band|^The band|^The sound|^\[Deprecation\]/.test(m.text())) console.log(m.text().slice(0,150)); });
    p.on('worker', w => console.log('Worker', new URL(w.url()).pathname));
    await p.goto('http://127.0.0.1:41731/stage.html');
    await p.waitForFunction(() => window.stage?.library && stage.band.ready() && stage.ui.panel?.firstVisit);
    // Run Chrome's own audio graph on its silent output. Hosted VMs
    // have no physical speakers. Still require a moving clock and signal.
    await p.evaluate(async () => {
      const { clock } = await import('/dev/render/face/sound.js');
      const ctx = clock();
      await ctx.setSinkId({type:'none'});
      await ctx.resume();
      console.log('The sound clock', ctx.state, ctx.sampleRate);
    });
    if (process.argv.includes('--probe')) {
      await p.evaluate(async () => {
        const checks = [
          new OfflineAudioContext(2, 48000, 48000),
          new AudioContext({sampleRate:48000}),
          new AudioContext({sampleRate:48000,sinkId:{type:'none'}}),
          (await import('/dev/render/face/sound.js')).clock()
        ];
        await Promise.all(checks.map(async (ctx,i) => {
          const timeout = new Promise(res=>setTimeout(()=>res('late'),4000));
          const result = await Promise.race([timeout,ctx.audioWorklet.addModule('data:text/javascript,void%200').then(()=>'ok',e=>e.message)]);
          console.log('Startup module', i, ctx.state,ctx.currentTime, result);
        }));
      });
    }
    const key = k => p.keyboard.press(k), pick = k => p.click('[data-k="' + k + '"]');
    await key('/');
    assert(await p.evaluate(() => stage.ui.panel?.id === 'find'), 'First slash did not open Find');
    await p.keyboard.type('E phrygian prog metal');
    await key('Enter');
    console.log('First slash opened Find. Enter pressed.');
    const playing = () => p.waitForFunction(() => stage.band.playing() && stage.band.beats(.15), null, { timeout: process.argv.includes('--probe') ? 30000 : 120000 });
    try { await playing(); }
    catch (e) {
      console.log('Still loading', [...outstanding].map(r=>new URL(r.url()).pathname).slice(0,15));
      console.log('Playback failure', await p.evaluate(async () => ({
        panel:stage.ui.panel?.id, style:stage.song.form?.style, state:stage.band.ours.status(),
        clock:(await import('/dev/render/face/sound.js')).clock().currentTime, playing:stage.band.playing(),
        reason:stage.band.reason(), last:performance.getEntriesByType('resource').slice(-6).map(x=>new URL(x.name).pathname)
      })), errors);
      console.log('Module graph', await p.evaluate(async () => {
        try { await import('/dev/src/ensemble/live/brain.mjs'); return 'imports OK'; }
        catch (err) {return err.message;}
      }));
      throw e;
    }
    if (process.argv.includes('--probe')) { console.log('Clock and band both moving'); return; }
    assert(await p.evaluate(() => stage.state.tonic === 'E' && stage.state.scale === 'phrygian' && stage.song.form.style === 'lowriff'));
    const learned = await p.evaluate(() => stage.band.ours.forms().face.learned);
    assert.equal(learned, !!process.env.IV_WRITTEN, 'Wrong players for this drive');
    console.log('Players from the book:', learned);
    const peak = await p.evaluate(async () => {
      const b = stage.band.ours.raw(), a = b.ctx.createAnalyser(), data = new Float32Array(a.fftSize);
      b.out.connect(a);
      let peak = 0;
      for (let i = 0; i < 50; i++) {
        await new Promise(r => setTimeout(r, 60));
        a.getFloatTimeDomainData(data);
        for (const x of data) peak = Math.max(peak, Math.abs(x));
      }
      b.out.disconnect(a);
      return peak;
    });
    assert(peak > .01, 'Silent band');
    console.log('Chrome', browser.version(), 'E Phrygian prog metal, peak', peak.toFixed(3));
    if (!await p.locator('[data-k=solotrade]').isVisible()) await key('b');
    await pick('solotrade');
    console.log("Asked the soloist to trade fours.");
    await p.waitForFunction(() => stage.song.form.soloist === 'trade' && stage.band.ours.moment()?.turn === 'them', null, { timeout: 90000 });
    await key('Escape');
    await key('Space');
    await p.waitForFunction(() => !stage.band.playing());
    await pick('song');
    const download = async kind => {
      const [file] = await Promise.all([p.waitForEvent('download', { timeout: 420000 }), pick(kind)]);
      assert(file.suggestedFilename().endsWith('.' + (kind === 'midi' ? 'mid' : kind)));
      return fs.readFileSync(await file.path());
    };
    const lead = bytes => assert(fromMidi(bytes).tracks.some(t => t.name === 'Lead' && t.notes.length > 0), 'Missing soloist');
    const midi = await download('midi');
    lead(midi);
    assert.throws(() => lead(Buffer.from(midi.toString('latin1').replace('Lead', 'Lost'), 'latin1')), /Missing soloist/);
    const sent = p.waitForResponse(r => r.url().includes('/dev/ensemble/render?'), {timeout:420000});
    const [wav] = await Promise.all([download('wav'), sent.then(r => {
      assert.equal(r.status(),200,'WAV render failed');
      assert.equal(r.request().postDataJSON().saved.soloist, 'trade');
    })]);
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
    assert(wav.length > 1000000 && wav.readUInt32LE(4) + 8 === wav.length);
    assert(wav.subarray(1024).some(x => x !== 0));
    assert.deepEqual(errors, []);
    console.log('Lead present in MIDI. Removed lead caught. Trades fours sent to exporter. WAV bytes', wav.length);
  } finally { await browser.close(); }
}
play().catch(e => { console.error(e.name, e.message.split('\n')[0]); process.exitCode = 1; });
