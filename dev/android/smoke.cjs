// Run against assets extracted from the actual APK, using a disposable mobile Chrome profile.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const dir = path.resolve(process.argv[2], "assets");
const origin = "https://interval.localhost";
const porcelain = process.argv.includes("--porcelain");
const opal = process.argv.includes("--opal");
const previous = process.argv.indexOf("--upgrade-from");
const pins = process.argv.includes("--pins");
if (pins) assert(previous >= 0 && opal, "Use --pins with --opal and --upgrade-from");

async function savedPins(page, old) {
  const wait = () => page.waitForFunction(()=>window.IVStand && window.IVJam?.snapshot()?.song);
  const read = () => page.evaluate(()=>IVStand.pins().map(p=>[p.id,p.jam.songId]));
  await wait();
  assert.deepEqual(await read(),[[old.id,old.jam.songId]]);
  const tap = key => page.locator('[data-k="'+key+'"]:visible').first().tap();
  const inspect = () => page.evaluate(async id=>{
    await IntervalBand.settled();
    return IntervalStore.getJSON("interval.band.v1").songs[id];
  },old.jam.songId);
  const original = await inspect();
  assert.equal(original.key.tonic,"C");
  await page.evaluate(()=>location.hash="#/jam?band=lib:heavy&key=E&from=library");
  await page.waitForSelector('[data-k="jam-preview"]');
  assert.equal(await page.evaluate(()=>IntervalBand.songId),old.jam.songId);
  await tap("jam-keep");
  await page.waitForSelector('[data-k="jam-preview"]',{state:"detached"});
  const second = await page.evaluate(()=>IVJam.snapshot());
  assert.notEqual(second.songId,old.jam.songId);
  assert.equal(second.song.key.tonic,"E");
  assert.equal(second.song.key.mode,"minor");
  await page.evaluate(()=>interval.api.context.set({instrument:"ukulele",tuning:"ukuleleHighG",capo:2,hand:"left"}));
  await tap("stand-pin-here");
  await page.reload();
  await wait();
  const pairs=await read();
  assert.deepEqual(pairs.map(pair=>pair[1]),[old.jam.songId,second.songId]);
  for(const [pin,song] of [...pairs,pairs[0]]){
    await page.evaluate(()=>location.hash="#/stand");
    await page.locator('.iv-sth-pins [data-pin="'+pin+'"]').tap();
    await page.waitForFunction(id=>IntervalBand.songId===id,song);
    assert.equal(await page.evaluate(()=>IntervalBand.playing),false);
    const ctx=await page.evaluate(()=>IVStand.here().ctx);
    assert.equal(ctx.instrument,song===old.jam.songId ? old.ctx.instrument : "ukulele");
    assert.equal(ctx.tuning,song===old.jam.songId ? old.ctx.tuning : "ukuleleHighG");
  }
  assert.deepEqual(await inspect(),original);
  console.log("Original C pin and new E minor pin reopened separately after upgrade and reload");
}

async function playEnding(page) {
  const tap = k => page.locator('[data-k="'+k+'"]:visible').first().tap();
  const waitPass = pass => page.waitForFunction(n=>IntervalBand.position()?.mark?.response?.pass===n,pass);
  const sounding = () => page.evaluate(()=>IntervalBand.soundingMarks().at(-1).chord.q);
  await page.evaluate(()=>location.hash="#/library/practice?step=transfer&ending=major");
  await tap("study-band");
  await tap("jam-play");
  await waitPass(0);
  await tap("jam-ending-min");
  assert.equal(await sounding(),"maj");
  await waitPass(1);
  await page.waitForFunction(()=>document.querySelector(".is-band .is-track span:last-child")?.textContent==="Fm");
  assert.equal(await sounding(),"min");
  // The preview shows just the chord pair. Keeping the song opens the live neck.
  await tap("jam-play");
  await tap("jam-keep");
  await page.waitForSelector('[data-k="jam-keep"]',{state:"detached"});
  await tap("jam-play");
  await waitPass(0);
  assert.equal(await sounding(),"min");
  await page.waitForFunction(()=>window.porcelain?.board?.jam && porcelain.lamps.length>0);
  await tap("jam-play");
  const saved = await page.evaluate(()=>IVJam.snapshot().songId);
  await page.reload();
  await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  assert.deepEqual(await page.evaluate(()=>{
    const {songId,song} = IVJam.snapshot();
    return [songId,song.sections[0].chords[3][0].q,!!IntervalBand.playing];
  }),[saved,"min",false]);
  console.log("Practice to Jam, F to Fm on the next pass, live lighting and saved ending after reload");
}

(async () => {
  const browser = await chromium.launch({channel: "chrome",args:["--mute-audio"]});
  try {
    const page = await browser.newPage({isMobile: true, hasTouch: true, viewport:{width:390,height:844},deviceScaleFactor:opal?2:1});
    const errors = [];
    let served = previous < 0 ? dir : path.resolve(process.argv[previous + 1], "assets");
    page.on("pageerror", err => errors.push(String(err)));
    await page.route("**/*", route => {
      const u = new URL(route.request().url());
      const disk = path.join(served, "www", u.pathname);
      if (u.origin !== origin || !fs.existsSync(disk)) {
        if (u.pathname !== "/favicon.ico") errors.push(u.href);
        return route.abort();
      }
      return route.fulfill({path:disk});
    });
    await page.addInitScript(site => {
      if (location.origin === site) localStorage.setItem("interval.tour.v1","done");
    }, origin);
    const app = origin + "/index.html";
    let savedId, oldPin;
    if (previous >= 0) {
      await page.goto(app + "#/jam");
      await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
      savedId = await page.evaluate(()=>{
        IntervalQuality.set("partner","quick");
        return IntervalBand.newSong("loop",{name:"Common tones",bars:["IV","iv","I","I"],tempo:90,one:true});
      });
      if (pins) {
        await page.waitForFunction(()=>window.IVStand);
        oldPin=await page.evaluate(async id=>{
          await IntervalBand.settled();
          document.querySelector(".iv-jam").__jam.openSong(id);
          await IntervalBand.settled();
          return IVStand.pin(IVStand.here());
        },savedId);
        assert.equal(oldPin.jam.songId,savedId);
      }
      await page.goto("about:blank");
      served = dir;
    }
    await page.goto(app + (opal ? "#/jam" : porcelain ? "?markers=porcelain#/jam" : "#/stand"));
    if (previous >= 0) {
      await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
      assert.deepEqual(await page.evaluate(id=>[IntervalQuality.pref("partner"),IntervalBand.prefs.songs[id]?.title],savedId),
        ["quick","Common tones"]);
      console.log("Saved Jam loop and quality preference survived the asset upgrade");
      if (pins) await savedPins(page,oldPin);
    }
    if (opal) {
      // The last idle frame can be parked while the same GL canvas draws
      // the Now and Next chord diagrams. During playback check the live neck.
      const ready = () => page.waitForFunction(() => window.porcelain?.ready &&
        porcelain.mode==="precomputed" && porcelain.count > 0 &&
        [...document.querySelectorAll(".iv-jam-neck .ivl-under")].some(c=>c.width>1 && c.height>1));
      const capture = theme => page.screenshot({path:path.join(dir,"..","jam-"+theme+".png")});
      try {
        await ready();
        assert.equal(await page.evaluate(()=>IntervalQuality.tier("visual")),"high");
        const play = page.locator('[data-k="jam-play"]:visible').first();
        await play.tap();
        for (const theme of ["light","dark"]) {
          await page.evaluate(theme=>interval.context.setPrefs({theme}),theme);
          await page.waitForFunction(night=>porcelain.board?.jam && porcelain.board.night===night && porcelain.lamps.length>0,theme==="dark");
          await capture(theme);
          console.log("Lit Jam",theme,await page.evaluate(()=>porcelain.lamps));
        }
        await play.tap();
        await page.evaluate(()=>IntervalQuality.set("visual","standard"));
        await page.waitForFunction(()=>!porcelain.ready&&!document.querySelector(".pc-porcelain"));
        await page.evaluate(()=>IntervalQuality.set("visual","auto"));
        await ready();
        console.log("Standard fallback and Auto recovery passed");
        const clips = await page.evaluate(async () => {
          const rows = Object.values(await (await fetch("inst/tess/v1.json")).json());
          const files = new Set(rows.flatMap(row=>[row.A,row.B]));
          for (const file of files) {
            const sound = await interval.audio.decodeSpeech(await (await fetch("inst/tess/"+file)).arrayBuffer());
            if (!(sound.duration>0)) throw Error("Empty lesson recording: "+file);
          }
          return files.size;
        });
        assert.ok(clips>0);
        console.log("Decoded offline lesson recordings",clips);
        const banks = await page.evaluate(async () => {
          const lengths = [];
          for (const name of ["lowgtr","lowpick"]) {
            const map = await (await fetch("inst/"+name+".json")).json();
            const data = await (await fetch("inst/"+name+"-0.mp3")).arrayBuffer();
            const sound = await interval.audio.decodeSpeech(data);
            if (map.name!==name || !(sound.duration>0)) throw Error("Invalid instrument: "+name);
            lengths.push([name,sound.duration]);
          }
          return lengths;
        });
        console.log("Decoded offline instrument banks",banks);
      } catch (e) {
        await capture("error");
        console.error(errors,await page.evaluate(()=>[location.hash,window.porcelain?.error,window.IntervalQuality?.tier("visual")]));
        throw e;
      }
    }
    if (porcelain) {
      await page.waitForSelector('.iv-jam-neck[data-porcelain="mixed"] .fo-cards');
      assert.equal(await page.evaluate(()=>location.hash),"#/jam");
      await page.waitForSelector('.iv-jam-neck .k-ghost[data-label]:not([data-label=""])[data-glaze].fo-lit');
      const coverage = await page.evaluate(() => {
        const neck = document.querySelector('.iv-jam-neck[data-porcelain]');
        return [...neck.querySelectorAll('.udf-n[data-label]:not([data-label=""])')].map(el=>el.matches('.fo-lit[data-glaze]'));
      });
      assert(coverage.length > 0 && coverage.every(Boolean));
      console.log("Loaded mixed porcelain in Jam including scale notes",coverage.length);
    }
    for (const route of ["stand","fretboard","library","library/E07","practice","jam"]) {
      await page.evaluate(r => location.hash = "#/" + r, route);
      await page.waitForFunction(place => {
        const el = document.querySelector(".iv-place:not([hidden])");
        return el?.dataset.place === place && el.innerText.length > 15;
      },route.split("/")[0]);
      if (porcelain && route==="fretboard") {
        await page.waitForSelector('.iv-place:not([hidden]) .udf-board[data-porcelain] .udf-n[data-glaze].fo-lit');
      }
      console.log("Loaded", route);
    }
    await page.waitForFunction(() => window.IVJam?.snapshot()?.song);
    if (opal) {
      await page.locator('[data-k="jam-mode:write"]:visible').first().tap();
      await page.waitForFunction(()=>window.porcelain?.ready &&
        [...document.querySelectorAll(".iv-jam-neck .ivl-under")].some(c=>c.width>1 && c.height>1));
      console.log("Opened Write");
    }
    if (porcelain) {
      await page.waitForSelector('.iv-jam-neck[data-porcelain="mixed"] .fo-cards');
      await page.click('[data-k="jam-mode:write"]');
      await page.waitForSelector('.iv-jam-neck[data-porcelain="mixed"] .fo-cards');
      console.log("Returned to Jam and opened Write");
    }
    await page.addScriptTag({path:path.join(dir,"export.js")});
    const audio = await page.evaluate(async () => {
      if (!isSecureContext || !window.AudioWorkletNode) throw Error("Audio worklets unavailable");
      const B = IntervalBand;
      const id = B.newSong("loop",{bars:["I","IV","V","I"],tempo:120,one:true});
      const src = structuredClone(B.prefs.songs[id]);
      await B.ensureSounds(B.buildSong(src,{tempo:120}).band);
      const {blob} = await B.renderSong(src,{tempo:120});
      if (!new Int16Array(await blob.arrayBuffer(),44).some(sample=>Math.abs(sample)>128)) throw Error("Silent render");
      const {port1,port2} = new MessageChannel();
      dispatchEvent(new MessageEvent("message",{data:"interval-save",ports:[port2]}));
      const result = new Promise((resolve,reject) => {
        let size = 0;
        setTimeout(()=>reject(Error("Export did not finish")),10000);
        port1.onmessage = ({data}) => {
          if (data === "end") {
            port1.postMessage("confirmed");
            return resolve(size);
          }
          if (data.startsWith("data:")) size += atob(data.slice(5)).length;
          else if (data !== "save:test.wav") return reject(Error("Unexpected export"));
          port1.postMessage("next");
        };
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "test.wav";
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(a.href);
      localStorage.setItem("preview-test","saved");
      return {wav:blob.size, exported:await result, workers:(await navigator.serviceWorker.getRegistrations()).length};
    });
    console.log(audio);
    assert.equal(audio.workers,0);
    assert.equal(audio.wav,audio.exported);
    await page.reload();
    await page.waitForFunction(()=>!!window.IVHost);
    assert.equal(await page.evaluate(()=>localStorage.getItem("preview-test")),"saved");
    if (process.argv.includes("--transfer")) await playEnding(page);
    if (porcelain) {
      for (const mode of ["black","ivory","original"]) {
        const query = mode === "original" ? "" : "?markers=porcelain&finish=" + mode;
        await page.goto(app + query + "#/jam");
        await page.waitForSelector('.iv-jam-neck .fo-cards');
        if (mode === "original") assert.equal(await page.locator('[data-porcelain]').count(),0);
        else await page.waitForSelector('.iv-jam-neck[data-porcelain="'+mode+'"] .fo-cards');
        assert.equal(await page.evaluate(()=>localStorage.getItem("preview-test")),"saved");
        console.log("Loaded",mode);
      }
    }
    assert.deepEqual(errors,[]);
    console.log("Packaged web content passed offline mobile Chrome checks");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
