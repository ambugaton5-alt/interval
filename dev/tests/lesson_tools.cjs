// Every lab, figure and tool card a lesson asks for must be on the page, at a desk and on a phone.
// The reader swallows a card that throws and logs a warning, so the warning fails the test.
const {before, after, test} = require("node:test");
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const {chromium} = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const bodies = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "content-text.json"), "utf8")).bodies;
// The path lessons, and the readings whose removed practice card was replaced by a working drill or a new sentence on 19 December 2026.
const repaired = ["E02","E03","E27","HV02","HV06","LX-SHAPES","bj05","ub01","ub04","ub05"];
const lessons = [...Object.keys(bodies).filter(id => /^FS\d+$/.test(id)).sort(), ...repaired];
// Readings whose play-along names a Jam track. Most tracks load on request, so the card must wait for them.
const live = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "content.json"), "utf8")).readings.map(r => r.id));
const jamTracks = Object.keys(bodies).filter(id => live.has(id) && (bodies[id].blocks || []).some(b => b.tool === "play" && (b.lib || b.track))).sort();
let base, browser, server;
before(async () => {
  server = spawn(process.execPath, ["dev/tools/serve.mjs","0"], {windowsHide:true});
  base = (await once(server.stdout,"data"))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:"chrome", args:["--mute-audio"]});
});
after(async () => {await browser?.close(); server?.kill()});

for (const [width, height] of [[1366, 900], [412, 749]]) {
  for (const id of lessons) {
    test(`${id} draws every block at ${width}×${height}`, async t => {
      const page = await browser.newPage({viewport:{width,height}, hasTouch:width<800, serviceWorkers:"block"});
      const problems = [];
      page.setDefaultTimeout(15000);
      page.on("pageerror", e => problems.push("page error: " + e.message));
      page.on("console", m => { if (/did not draw/.test(m.text())) problems.push(m.text().slice(0, 200)); });
      t.after(() => page.close());
      await page.route(/^https?:/, route => route.request().url().startsWith(base) ? route.continue() : route.fulfill({contentType:"text/html",body:""}));
      await page.addInitScript(() => {
        localStorage.setItem("interval.tour.v1","done");
        localStorage.setItem("interval.prefs.v1", JSON.stringify({theme:"light",motion:"reduce"}));
      });
      await page.goto(base + "#/library/" + id, {waitUntil:"domcontentloaded"});
      await page.locator(".iv-prose").first().waitFor();
      // Figures draw as they come into view: walk the whole page.
      const tall = await page.evaluate(() => document.scrollingElement.scrollHeight);
      for (let y = 0; y < tall + height; y += Math.round(height / 2)) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(120); }
      const want = bodies[id].blocks.reduce((n, b) => { if (b.t === "lab" || b.t === "lens" || b.t === "tool") n[b.t]++; return n; }, {lab:0, lens:0, tool:0});
      await page.waitForFunction(w => document.querySelectorAll(".iv-prose .iv-ln-fig").length >= w.lens && document.querySelectorAll(".iv-prose .iv-lab").length >= w.lab, want).catch(() => {});
      // A figure that loads its own module draws a moment after it is first seen. Give each one its turn in view.
      const bare = () => page.evaluate(() => {
        const f = [...document.querySelectorAll(".iv-prose .iv-lab, .iv-prose .iv-ln-fig")].find(f => !f.querySelector("svg"));
        if (f) f.scrollIntoView({block:"center"});
        return !!f;
      });
      for (let i = 0; i < 40 && await bare(); i++) await page.waitForTimeout(150);
      const got = await page.evaluate(() => ({
        lab: document.querySelectorAll(".iv-prose .iv-lab").length,
        lens: document.querySelectorAll(".iv-prose .iv-ln-fig").length,
        tool: document.querySelectorAll(".iv-prose .iv-tool").length,
        empty: [...document.querySelectorAll(".iv-prose .iv-tool, .iv-prose .iv-missing")].filter(f => /in this build|didn’t load|Loading the band|Opening the/.test(f.textContent)).map(f => f.textContent.trim().slice(0, 120)),
        necks: [...document.querySelectorAll(".iv-prose .iv-lab, .iv-prose .iv-ln-fig")].filter(f => !f.querySelector("svg")).length,
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      assert.deepEqual({lab:got.lab, lens:got.lens, tool:got.tool}, want, `${id}: the page does not hold every lab, figure and tool card the lesson asks for`);
      assert.deepEqual(got.empty, [], `${id}: a card is on the page with a notice where its tool should be`);
      assert.equal(got.necks, 0, `${id}: a lab or figure is on the page with no neck drawn in it`);
      assert(got.sideways <= 1, `${id}: the page scrolls sideways by ${got.sideways}px`);
      assert.deepEqual(problems, []);
    });
  }
}

test("every play-along that names a Jam track has its chords and a Play key", async t => {
  assert(jamTracks.length >= 25, `expected the lessons that name a Jam track, found ${jamTracks.length}`);
  for (const id of jamTracks) {
    // A fresh page each time: visiting one lesson loads the tracks for the next and would hide the fault.
    const page = await browser.newPage({viewport:{width:1366,height:900}, serviceWorkers:"block"});
    page.setDefaultTimeout(15000);
    await page.route(/^https?:/, route => route.request().url().startsWith(base) ? route.continue() : route.fulfill({contentType:"text/html",body:""}));
    await page.addInitScript(() => localStorage.setItem("interval.tour.v1","done"));
    await page.goto(base + "#/library/" + id, {waitUntil:"domcontentloaded"});
    const want = bodies[id].blocks.filter(b => b.tool === "play").length;
    await page.waitForFunction(n => document.querySelectorAll(".iv-prose .iv-tool.is-play").length >= n && ![...document.querySelectorAll(".iv-prose .iv-tool.is-play")].some(c => /Loading the band/.test(c.textContent)), want).catch(() => {});
    const cards = await page.evaluate(() => [...document.querySelectorAll(".iv-prose .iv-tool.is-play")].map(c => ({text:c.innerText.replace(/\s+/g, " ").slice(0, 90), bad:/in this build|didn’t load|Loading the band/.test(c.textContent), tempo:/bpm/.test(c.textContent)})));
    await page.close();
    assert.equal(cards.length, want, `${id}: play-along cards missing`);
    for (const c of cards) assert(!c.bad && c.tempo, `${id}: a play-along did not draw: ${c.text}`);
  }
});

// ---------------------------------------------------------------- Batch 1, 19 December 2026
// What a lesson's link, its lab labels and a hidden chord name must do on the page itself.
async function fresh(t, width = 1366, height = 900) {
  const page = await browser.newPage({viewport:{width,height}, hasTouch:width<800, serviceWorkers:"block"});
  const problems = [];
  page.setDefaultTimeout(15000);
  page.on("pageerror", e => problems.push("page error: " + e.message));
  t.after(async () => { await page.close(); assert.deepEqual(problems, []); });
  await page.route(/^https?:/, route => route.request().url().startsWith(base) ? route.continue() : route.fulfill({contentType:"text/html",body:""}));
  // Once only, so a Labels choice made in the test is not overwritten; a recording's frame has no storage to write.
  await page.addInitScript(() => {
    try {
      localStorage.setItem("interval.tour.v1","done");
      if (!localStorage.getItem("interval.prefs.v1")) localStorage.setItem("interval.prefs.v1", JSON.stringify({theme:"light",motion:"reduce"}));
    } catch {}
  });
  return page;
}
test("FS05 sounds the count-in and the next downbeat on the band clock, then stops", async t => {
  const page = await fresh(t);
  await page.goto(base + "#/library/FS05", {waitUntil:"domcontentloaded"});
  const button = page.locator('[data-k^="tool-cg-FS05-"][data-k$="-start"]').first();
  await button.waitFor();
  await page.evaluate(() => {
    const tr = IntervalBand.transport, post = tr.post.bind(tr);
    const seen = window.pulse = { clicks:[], peak:0 };
    tr.post = (msg,...args) => {
      for (const e of msg.list || []) if (e.inst === 'click') {
        if (!seen.clicks.length) {
          const meter = tr.ctx.createAnalyser(), data = new Float32Array(4096);
          meter.fftSize = data.length;
          tr.outputGate.connect(meter);
          const probe = () => {
            meter.getFloatTimeDomainData(data);
            for (const x of data) seen.peak = Math.max(seen.peak, Math.abs(x));
            if (seen.clicks.length < 5) requestAnimationFrame(probe);
          };
          probe();
        }
        seen.clicks.push([e.accent, e.f / tr.sr]);
      }
      return post(msg,...args);
    };
  });
  await button.click();
  await page.waitForFunction(() => pulse.clicks.length >= 5);
  await button.click();
  await page.waitForTimeout(1100);
  const {clicks,peak} = await page.evaluate(() => pulse);
  assert.deepEqual(clicks.map(c=>c[0]),[true,false,false,false,true]);
  assert.ok(peak > .001, 'silent count-in');
  for (let i=1; i<clicks.length; i++) assert.ok(Math.abs(clicks[i][1]-clicks[0][1]-i)<.08);
});

const chosen = (page, k) => page.waitForFunction(k => {
  const e = document.querySelector(`[data-k="${k}"]`);
  return !!e && e.getBoundingClientRect().width > 0 && e.matches('[aria-selected="true"],[aria-pressed="true"],.is-on');
}, k, {timeout:6000}).catch(() => assert.fail(`${k} is not chosen at ${page.url()}`));
const labelsMenu = page => page.evaluate(() => [...document.querySelectorAll("details.iv-mpop > summary")].filter(s => s.getBoundingClientRect().width > 0).map(s => s.textContent.replace(/\s+/g, " ").trim()).find(s => /^Labels/.test(s)) || "");
const namesOnNeck = page => page.evaluate(() => [...document.querySelectorAll(".udf-main svg text")].filter(t => t.getBoundingClientRect().width > 0 && /^[A-G][♯♭]?$/.test(t.textContent.trim())).length);

test("a Chords link opens on the strings, the pair, the family and the labels it names", async t => {
  const page = await fresh(t);
  const open = async route => { await page.goto(base + "#/fretboard/chords?" + route, {waitUntil:"domcontentloaded"}); await page.locator('[data-k^="fb-nb-view:"]').first().waitFor(); };
  // The chosen From and To chips, read by their words: the To row leaves out the From chord, so its keys are not degrees.
  const pair = async () => {
    await page.waitForTimeout(250);
    return page.evaluate(() => ["fb-chord-", "fb-chord-to-"].map(p => {
      const e = [...document.querySelectorAll(`[data-k^="${p}"]`)].find(e => /^\d+$/.test(e.dataset.k.slice(p.length)) && e.getBoundingClientRect().width > 0 && e.matches('[aria-selected="true"],[aria-pressed="true"],.is-on'));
      return e ? [...e.childNodes].map(n => n.textContent.trim()).filter(Boolean).join(" ") : "(none)";
    }));
  };
  // A cold load: the neck's own module has not arrived when the link is read.
  await open("cv=tones&family=shell");
  await chosen(page, "fb-nb-view:tones");
  await chosen(page, "fbx-fam-shell");
  // The rest arrive inside the running app, as a lesson's link does.
  await open("cv=voices&key=G&scale=major&set=DGB&pair=ii-V");
  for (const k of ["fb-nb-view:voices", "vl-set:DGB"]) await chosen(page, k);
  assert.deepEqual(await pair(), ["ii Am", "V D"]);
  await page.waitForFunction(() => [...document.querySelectorAll("h1, h2, h3")].some(h => /G major/.test(h.textContent))).catch(() => assert.fail("key=G did not reach the Chords heading"));
  // Coming from another pair, and written as numbers: both chords must follow, not only the first.
  await open("cv=voices&key=C&scale=major&set=GBE&pair=1-2");
  await chosen(page, "vl-set:GBE");
  assert.deepEqual(await pair(), ["I C", "ii Dm"]);
  await open("cv=voices&pair=vi-IV");
  assert.deepEqual(await pair(), ["vi Am", "IV F"]);
  await open("cv=tones&family=triads&labels=blank");
  await chosen(page, "fbx-fam-triads");
  await page.waitForFunction(() => [...document.querySelectorAll("details.iv-mpop > summary")].some(s => /Blank \(Recall\)/.test(s.textContent))).catch(() => {});
  assert.match(await labelsMenu(page), /Blank \(Recall\)/, "labels=blank did not reach the Labels menu");
  await open("cv=tones&labels=notes");
  await page.waitForFunction(() => [...document.querySelectorAll("details.iv-mpop > summary")].some(s => /^\s*Labels\s*Notes/.test(s.textContent))).catch(() => {});
  assert.match(await labelsMenu(page), /Notes/);
});

test("the Labels menu on Chords changes the neck, not only the setting", async t => {
  const page = await fresh(t);
  await page.goto(base + "#/fretboard/chords?cv=tones", {waitUntil:"domcontentloaded"});
  await chosen(page, "fb-nb-view:tones");
  await page.waitForFunction(() => document.querySelectorAll(".udf-main svg text").length > 20);
  const before = await namesOnNeck(page);
  assert(before > 30, `the neck should print its note names to begin with, found ${before}`);
  const pick = async word => {
    await page.locator("details.iv-mpop > summary", {hasText:"Labels"}).first().click();
    await page.locator("details.iv-mpop[open] button", {hasText:word}).first().click();
    await page.waitForTimeout(300);
  };
  await pick("Blank");
  assert.match(await labelsMenu(page), /Blank \(Recall\)/);
  const blank = await namesOnNeck(page);
  assert(blank < before / 2, `Blank (Recall) left ${blank} of ${before} note names on the neck`);
  await pick("Notes");
  assert.equal(await namesOnNeck(page), before);
});

test("a raised fifth is spelled as one, and a hidden chord name stays hidden", async t => {
  const page = await fresh(t);
  const walk = () => page.evaluate(async () => { const m = document.querySelector("#iv-main"); for (let y = 0; y < m.scrollHeight; y += 500) { m.scrollTop = y; await new Promise(r => setTimeout(r, 60)); } });
  await page.goto(base + "#/library/FS06", {waitUntil:"domcontentloaded"});
  await page.locator(".iv-prose").first().waitFor();
  await walk();
  const lab = page.locator(".iv-prose .iv-lab", {hasText:"The fifth moves too"}).first();
  await lab.scrollIntoViewIfNeeded();
  const marks = async tab => {
    await lab.locator('[data-k^="lab-s-"]').filter({hasText:tab}).first().click();
    await page.waitForTimeout(350);
    return lab.evaluate(el => [...el.querySelectorAll("g.udf-n[aria-label]")].map(g => g.getAttribute("aria-label")));
  };
  const aug = await marks(/^A\+$/);
  assert(aug.some(m => /^E♯4 \(♯5\), string 2, fret 6/.test(m)), "A+ should print E♯ as ♯5: " + aug.join(" | "));
  assert(!aug.some(m => /F4|♭6/.test(m)), "A+ still prints F or ♭6: " + aug.join(" | "));
  const dim = await marks(/^A°$/);
  assert(dim.some(m => /^E♭4 \(♭5\), string 2, fret 4/.test(m)), "A° should print E♭ as ♭5: " + dim.join(" | "));

  await page.goto(base + "#/library/BTS-MIAB", {waitUntil:"domcontentloaded"});
  await page.locator(".iv-prose .iv-tool", {hasText:"Two chords on C♯"}).first().waitFor();
  await walk();
  const card = page.locator(".iv-prose .iv-tool", {hasText:"Two chords on C♯"}).first();
  await card.scrollIntoViewIfNeeded();
  await card.locator(".fw-chart").nth(1).waitFor();
  const seen = await card.evaluate(el => ({
    captions: [...el.querySelectorAll(".fw-chart figcaption")].map(f => f.textContent.trim()),
    spoken: [...el.querySelectorAll(".fw-chart")].map(f => f.getAttribute("aria-label") || ""),
    links: el.querySelectorAll("a").length,
  }));
  assert.deepEqual(seen.captions, ["First", "Second"]);
  assert(seen.spoken.every((s, i) => new RegExp("^" + ["First", "Second"][i] + " chord chart, low to high strings: ").test(s)), seen.spoken.join(" | "));
  assert.equal(seen.links, 0, "a hidden chord must not link to its page in the Chord book");
});

test("Texas Shuffle opens the written chorus at lesson tempo without replacing a song", async t=>{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block"});
  t.after(()=>page.close());
  page.setDefaultTimeout(12000);
  await page.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  // Establish the player's own song before leaving Jam.
  await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.IntervalBand?.songId);
  const before=await page.evaluate(()=>JSON.stringify(IntervalBand.songs));
  await page.goto(base+'#/library/FS02',{waitUntil:'domcontentloaded'});
  const card=page.locator('.iv-prose .iv-tool.is-play').filter({hasText:'Texas Shuffle'}).first();
  const link=card.locator('[data-k$="-jam"]').first();
  await link.waitFor();
  const id=await page.evaluate(()=>IntervalBand.songId);
  await link.click();
  const title=page.locator('#jam-preview-title');
  assert.match(await title.innerText(),/Texas Shuffle.*Chorus 1/);
  const preview=page.locator('[data-k=jam-preview]');
  assert.match(await preview.innerText(),/114 bpm/);
  assert.deepEqual((await preview.locator('li strong').allTextContents()).slice(0,3),['A7','D7','A7']);
  assert.equal(await page.evaluate(()=>IntervalBand.songId),id);
  await page.locator('[data-k=jam-return]').click();
  await page.waitForURL(/library\/FS02/);
  assert.equal(await page.evaluate(()=>JSON.stringify(IntervalBand.songs)),before);
  assert.equal(await page.evaluate(()=>IntervalBand.songId),id);
});

// Owner, 20 December 2026: a figure’s sound key matches a lab’s Play; and a long mode name never hides under its key.
test('lesson figures and labs share one solid sound key, and a mode name clears its play key on a phone', async (t) => {
  const page = await fresh(t, 412, 749);
  const keys = async (id, sel) => {
    await page.goto(`${base}index.html#/library/${id}`);
    await page.locator('#iv-main h1').first().waitFor();
    // Figures draw as they come near, so read down the page until this one is there.
    await page.waitForFunction((s) => { if (document.querySelector(s)) return true; document.querySelector('#iv-main').scrollTop += 300; window.scrollBy(0, 300); return false; }, sel, { polling: 100 });
    await page.locator(sel).first().scrollIntoViewIfNeeded();
    return page.locator(sel).first().evaluate((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.color, Math.round(e.getBoundingClientRect().height)].join(' '); });
  };
  const lab = await keys('FS03', '[data-k^="lab-play"]');
  assert.equal(await keys('FS03', '[data-k^="lf-hear"]'), lab, 'a fretboard figure');
  assert.equal(await keys('LX-SHAPES', '[data-k="atf-hear"]'), lab, 'a neck figure');
  await page.goto(`${base}index.html#/library/LX-NAMES`);
  const bar = page.locator('.ivsr.is-embed .ivsr-bar').first();
  await bar.waitFor();
  const seen = await page.evaluate(() => {
    const m = document.querySelector('#iv-main');
    return { slide: m.scrollWidth - m.clientWidth, under: [...document.querySelectorAll('.ivsr.is-embed .ivsr-bar')].filter((b) => {
      const n = b.querySelector('.ivsr-name b').getBoundingClientRect(), k = b.querySelector('.ivsr-hear').getBoundingClientRect();
      return n.right > k.left && n.bottom > k.top && n.top < k.bottom && n.left < k.right;
    }).length };
  });
  assert.deepEqual(seen, { slide: 0, under: 0 });
});

test("Quick change follows the lesson into Full band and back without saving or requesting input",async t=>{
  const p=await fresh(t,390,844);
  const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
  await p.addInitScript(()=>{
    window.requested=0;
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>{requested++;throw Error("unexpected input")}});
  });
  await p.goto(base+'#/jam');
  await p.waitForFunction(()=>window.IntervalBand?.songId);
  const before=await p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs]));
  await p.goto(base+'#/library/FS02');
  await p.locator('.iv-tool.is-play').filter({hasText:'Texas Shuffle'}).locator('[data-k$="-jam"]').click();
  assert.equal(await key("jam-response").innerText(),"Improvise");
  await key("jam-response").click();
  const backing=key("response-full-band");
  assert.equal(await backing.getAttribute('aria-pressed'),'true');
  assert.equal(await key("response-preset-reply").getAttribute('aria-pressed'),'true');
  await key("response-duet").click();
  await key("response-preset-reply").click();
  assert.equal(await backing.getAttribute('aria-pressed'),'false');
  await backing.click();
  await key("response-play").click();
  await p.waitForFunction(()=>IntervalBand.previewing==="handoff" && IntervalBand.position()?.mark?.response?.mode==="responsive",null,{timeout:35000});
  assert.equal(await p.evaluate(()=>!!IntervalBand.transport.opts.response?.duet),false);
  await p.locator('[data-k=jam-preview] li[aria-current=step]').first().waitFor();
  await key("jam-play").click();
  await key("jam-return").click();
  await p.waitForURL(/library\/FS02/);
  assert.equal(await p.evaluate(()=>requested),0);
  assert.equal(await p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs])),before);
});
test("Quick change preserves the step, call, tempo and untouched song on both practice entrances",async t=>{
  for(const [w,h] of [[390,844],[1366,900]]){
    const p=await fresh(t,w,h);
    const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
    await p.goto(base+'#/jam');
    await p.waitForFunction(()=>window.IntervalBand?.songId);
    const before=await p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs]));
    await p.goto(base+(w<600?'#/library/FS02':'#/library/practice'));
    if(w<600) await p.locator('.iv-prose a[href*="step=shuffle"]').first().click();
    else await key('study-shuffle').click();
    await key('shuffle-ear').waitFor();
    assert.equal(await p.locator('.is-steps a').count(),5);
    await key('shuffle-bpm-84').click();
    await key('shuffle-time').click();
    await p.waitForURL(/part=time&tempo=84/);
    await p.evaluate(()=>{
      const audio=window.interval.api.audio,play=audio.playScore.bind(audio);
      audio.playScore=(notes,params)=>{window.heard=[notes.map(n=>[n.at,n.midi,n.len]),params.tempo];return play(notes,params)};
    });
    await key('shuffle-hear').click();
    assert.deepEqual(await p.evaluate(()=>window.heard),[[[0,69,.75],[5/3,72,.28],[2,69,.8],[3,undefined,1]],84]);
    await key('shuffle-hear').click();
    for(const [part,title,second] of [['music','Texas Shuffle','D7'],['transfer','Long V Blues','A7']]){
      await key('shuffle-'+part).click();
      await key('study-jam').click();
      const card=key('jam-preview');
      assert.match(await card.innerText(),new RegExp(title));
      assert.match(await card.innerText(),/84 bpm/);
      assert.equal(await card.locator('ol').isVisible(),true);
      assert.equal((await card.locator('li strong').allTextContents())[1],second);
      assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
      await key('jam-return').click();
      await p.waitForURL(new RegExp('part='+part+'&tempo=84'));
      assert.equal(await key('shuffle-'+part).getAttribute('aria-current'),'step');
      assert.equal(await p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs])),before);
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
});
test("Quick change can decline a switch and cancel a pending preview without touching the song",async t=>{
  const p=await fresh(t,1366,900);
  const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
  await p.goto(base+'#/jam');
  await key('jam-play').click();
  await p.waitForFunction(()=>window.interval.api.audio.current()?.carryJam,null,{timeout:35000});
  const initial=await p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs]));
  await p.goto(base+'#/library/practice?step=shuffle&part=time&tempo=84');
  for(const [part,target] of [['time','shuffle-hear'],['time','shuffle-loop'],['music','study-jam'],['music','study-band']]){
    if(target==='study-jam') await key('shuffle-music').click();
    let asked=false;
    p.once('dialog',async d=>{asked=true;await d.dismiss()});
    await key(target).click();
    assert(asked);
    assert.match(p.url(),new RegExp('part='+part));
    assert.equal(await p.evaluate(()=>window.interval.api.audio.current().carryJam),true);
  }
  p.once('dialog',d=>d.accept());
  await key('study-band').click();
  await p.waitForFunction(()=>IntervalBand.previewing==='practice' && IntervalBand.position()?.counting,null,{timeout:35000});
  assert.match(p.url(),/part=music/);
  await key('study-band').click();
  assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
  // Delay the actual asset load, allowing Back to invalidate its play token.
  await p.evaluate(()=>{
    const B=IntervalBand,play=B.transport.play.bind(B.transport);
    B.transport.play=async (song,opts)=>{
      await new Promise(resolve=>{window.resumePreview=resolve});
      return opts.alive() && play(song,opts);
    };
  });
  await key('study-band').click();
  await p.waitForFunction(()=>window.resumePreview,null,{timeout:35000});
  await p.goBack();
  await p.locator('.is-live').waitFor({state:'detached'});
  await p.evaluate(()=>window.resumePreview());
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
  assert.equal(await p.evaluate(()=>JSON.stringify([IntervalBand.songId,IntervalBand.songs])),initial);
});

for(const id of ['FS03','FS04','FS05','FS06']){
  test(id+" keeps the answer hidden until the reader opens it",async t=>{
    const p=await fresh(t,390,844);
    await p.goto(base+'#/library/'+id);
    const details=p.locator('.iv-prose details.iv-lesson-answer');
    await details.first().waitFor();
    assert.equal(await details.count(),bodies[id].blocks.filter(b=>b.t==='check').length);
    assert.equal(await details.locator('p:visible').count(),0);
    const key=details.last().locator('summary');
    // Lazy lesson figures above the answer load as they come near and push it down, sometimes under the
    // tab bar, where the tap waited out its 15 s. Keep the key centered until it has held still for 400 ms.
    await key.evaluate(el=>new Promise(done=>{
      let last=null,since=performance.now(),began=since;
      const step=now=>{
        el.scrollIntoView({block:'center',behavior:'instant'});
        const at=Math.round(scrollY+el.getBoundingClientRect().top);
        if(at!==last){last=at;since=now;}
        if(now-since>400||now-began>8000) return done();
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }));
    await key.tap();
    await details.last().locator('p').waitFor();
    assert.equal(await details.locator('p:visible').count(),1);
    await key.press('Enter');
    assert.equal(await details.locator('p:visible').count(),0);
  });
}
