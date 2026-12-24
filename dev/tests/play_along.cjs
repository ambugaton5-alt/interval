// Disposable Chrome. The recording is a stand-in whose clock this file moves; YouTube is never contacted.
// Once index.html knows play-along.js the built page is opened by its address. Before that, the sources
// are put together here and mounted over the Practice page.
const {before, after, test} = require("node:test");
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const {chromium} = require("playwright");

const root = path.join(__dirname, "../.."), lib = path.join(__dirname, "../src/library");
const read = f => fs.readFileSync(path.join(lib,f),"utf8");
const songs = JSON.parse(read("songs.json"));
const along = songs.filter(s => s.chords);
const built = !process.env.IV_ALONG_SOURCE && fs.existsSync(path.join(root,"play-along.js")) &&
  fs.readFileSync(path.join(root,"index.html"),"utf8").includes("play-along.js?v=");
const source = () => read("play-along.js").replace("/*@@CSS@@*/",() => read("play-along.css"))
  .replace("/*@@SONGS@@*/[]",() => JSON.stringify(along));
const KEY = "interval.playalong.v1", shots = process.env.IV_SHOTS;
let base, browser, server;
before(async () => {
  server = spawn(process.execPath,[path.join(__dirname,"../tools/serve.mjs"),"0"],{windowsHide:true});
  base = (await once(server.stdout,"data"))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  // Several pages of software WebGL can hold the next one up for 15 seconds. Pictures keep the real lighting.
  browser = await chromium.launch({channel:"chrome",args:["--mute-audio",...shots ? [] : ["--disable-webgl"]]});
});
after(async () => {await browser?.close(); server?.kill()});

// The accessor keeps the real player in the built file from taking this place.
function standIn(setup) {
  const fake = window.fake = {made:0, gone:0, log:[], reads:0, sounds:0, opened:null, st:null, tell:null,
    set(patch) {Object.assign(fake.st,patch); fake.tell()}};
  addEventListener("ivl-notes",() => fake.sounds++);
  const make = (stage, o) => {
    const frame = document.createElement("iframe"), st = fake.st = {ready:true, playing:true, time:o.start, duration:240, rate:1,
      rates:[.25,.5,.75,1,1.25,1.5,1.75,2], error:null, ...setup};
    let gone = false;
    frame.title = o.label;
    stage.append(frame);
    fake.made++;
    fake.opened = {video:o.video, start:o.start, label:o.label};
    fake.tell = () => {if (!gone) o.onState?.({...st})};
    queueMicrotask(fake.tell);
    const act = (name, patch) => value => {fake.log.push(value === undefined ? name : name + " " + value); Object.assign(st,patch(value)); fake.tell()};
    return {state:() => {fake.reads++; return {...st}}, play:act("play",() => ({playing:true})), pause:act("pause",() => ({playing:false})),
      seek:act("seek",time => ({time,ended:false})), setRate:act("rate",rate => ({rate})),
      destroy() {if (!gone) {gone = true; fake.gone++; frame.remove()}}};
  };
  Object.defineProperty(window,"IVSongPlayer",{get:() => make, set() {}});
}

const key = k => `[data-k="${k}"]`;
async function open(t, {song = "zombie", width = 1366, height = 768, theme = "light", context, saved, setup} = {}) {
  const page = await browser.newPage({viewport:{width,height}, hasTouch:width < 900, serviceWorkers:"block"});
  const errors = [], outside = [];
  page.setDefaultTimeout(9000);
  page.on("pageerror",e => {t.diagnostic(e.stack); errors.push(e.message)});
  t.after(async () => {await page.close(); assert.deepEqual(errors,[]); assert.deepEqual(outside,[],"nothing left the local server")});
  await page.route(/^https?:/,r => {
    const url = r.request().url();
    if (url.startsWith(base)) return r.continue();
    outside.push(url);
    return r.abort();
  });
  await page.addInitScript(standIn,setup);
  await page.addInitScript(([key,theme,context,saved]) => {
    const put = (k,v) => {if (v != null && localStorage.getItem(k) === null) localStorage.setItem(k,typeof v === "string" ? v : JSON.stringify(v))};
    put("interval.tour.v1","done");
    put("interval.prefs.v1",{theme,motion:"reduce"});
    put("interval.context.v1",context);
    put(key,saved);
  },[KEY,theme,context,saved]);
  await page.goto(base + (built ? address(song) : "#/library/practice"),{waitUntil:"load"});
  if (!built) {
    await page.waitForSelector(".iv-study");
    await page.evaluate(() => window.IVChordsLoad());
    await page.addScriptTag({content:source()});
    await page.evaluate(() => {
      const host = Object.assign({},IVHost,{l:IVHost.el,W:IVHost.button,Be:IVHost.icon,ivTools:window.IVTools,ivPinButton:IVHost.pinButton});
      // Practice redraws its own box when the instrument changes, so this page gets a box of its own.
      const practice = document.querySelector(".iv-study").parentElement, view = practice.cloneNode(false);
      practice.replaceWith(view);
      window.mountAlong = song => {window.endAlong?.(); window.endAlong = window.IVAlong(host).mount(view,interval.api,{song})};
    });
    await page.evaluate(song => window.mountAlong(song),song);
  }
  await page.waitForSelector(key("play-along"));
  await page.evaluate(() => document.fonts.ready);
  await settled(page);
  return page;
}
const address = song => "#/library/play-along" + (song ? "?song=" + song : "");
const turn = (page, song) => built ? page.evaluate(a => {location.hash = a},address(song)) : page.evaluate(s => window.mountAlong(s),song);
const leave = page => built ? page.evaluate(() => {location.hash = "#/library"}) : page.evaluate(() => window.endAlong());
const settled = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => done())))));
const at = async (page, time) => {await page.evaluate(time => {fake.st.time = time},time); await settled(page)};
// The recording runs on to this time. A longer step would read as a jump.
const run = async (page, time) => {
  for (let now = await page.evaluate(() => fake.st.time); now < time;) await at(page,now = Math.min(time,now + 1));
};
const fake = page => page.evaluate(() => ({made:fake.made, gone:fake.gone, log:[...fake.log], sounds:fake.sounds, reads:fake.reads, opened:fake.opened, st:fake.st && {...fake.st}}));
const current = page => page.locator(".pa-chord[aria-current] strong").textContent();
const saved = (page, id = "zombie") => page.evaluate(([k,id]) => JSON.parse(localStorage.getItem(k) || "{}").songs?.[id],[KEY,id]);
const text = (page, k) => page.locator(key(k)).innerText();
const notes = page => page.locator(".pa-board .udf-n").evaluateAll(all => [...new Set(all.map(n => n.textContent.trim()))].sort());
async function note(page, name) {
  const box = await page.locator(".pa-board .udf-n").filter({hasText:name}).first().boundingBox();
  await page.mouse.click(box.x + box.width / 2,box.y + box.height / 2);
}
async function start(page) {
  await page.click(key("pa-start"));
  await page.waitForFunction(() => fake.made === 1 && document.querySelector("[data-k=pa-play]")?.textContent.includes("Pause"));
}

test("chord lists name real chords and say where they belong", () => {
  assert.deepEqual(along.map(s => s.id).sort(),["creep","heaven","oye","something","sultans","zombie"]);
  for (const s of along) {
    assert(s.chords.length > 1 && s.chords.every(c => /^[A-G][♯♭]?(m|m7|7|maj7)?$/.test(c.name)),s.id);
    assert(/^[A-Z].{8,60}\.$/.test(s.chordNote),s.id);
    assert(/^[\w-]{11}$/.test(s.video),s.id);
  }
});

test("Find knows the page and every song on it", {skip:!built}, async t => {
  const page = await open(t,{song:""});
  assert.deepEqual(await page.evaluate(() => IVTools.songs().map(s => [s.href.split("=")[1],s.title,s.sub.split(" · ")[1]])),along.map(s => [s.id,s.title,s.artist]));
  const find = async (words, title, first = true) => {
    await page.keyboard.press("/");
    await page.locator(key("find-input") + ":visible").fill(words);
    await page.waitForFunction(([title,first]) => [...document.querySelectorAll("#iv-find-list " + (first ? "[aria-selected=true] " : "") + "strong")]
      .some(n => n.textContent === title),[title,first],{timeout:4000})
      .catch(() => assert.fail(words + " does not find " + title));
  };
  const shut = async () => {
    // The first Esc empties the box.
    for (let i = 0; i < 2 && await page.locator("dialog[open]").count(); i++) await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  };
  const plain = s => s.replace(/’/g,"").toLowerCase();
  for (const words of ["play along","play-along","playalong"]) {await find(words,"Play along"); await shut()}
  // An artist may also have a lesson, which can come before the song.
  for (const s of along) {await find(plain(s.title),s.title); await shut(); await find(plain(s.artist),s.title,false); await shut()}
  await find("creep","Creep");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector("[data-k=play-along]")?.dataset.title === "Creep");
  await page.evaluate(() => {location.hash = "#/library"});
  await page.click(key("shelf-along"));
  await page.waitForSelector(key("pa-song-creep"));
});

test("the list names the songs that have chords and points to the rest", async t => {
  const page = await open(t,{song:""});
  assert.equal(await page.locator(".iv-along li a").count(),along.length);
  assert.equal(await page.locator(key("pa-song-creep")).getAttribute("href"),"#/library/play-along?song=creep");
  assert.match(await page.locator(key("pa-song-creep")).innerText(),/Creep\s+Radiohead\s+G · B · C · Cm/);
  assert.match(await page.locator(".iv-along .iv-note").last().innerText(),/other songs.*Library.*readings/);
  await turn(page,"no-such-song");
  await page.waitForSelector(key("pa-song-creep"));
  assert.equal(await page.locator(key("pa-start")).count(),0);
  assert.equal((await fake(page)).made,0);
});

test("nothing plays before a tap, and the recording takes over from Interval", async t => {
  const page = await open(t);
  assert.equal(await page.locator(key("play-along")).getAttribute("data-title"),songs.find(s => s.id === "zombie").title);
  assert.deepEqual([(await fake(page)).made,(await fake(page)).sounds],[0,0]);
  await page.click(key("pa-chord-1"));
  assert.equal(await current(page),"C");
  assert.equal((await fake(page)).sounds,0,"choosing a chord is silent");
  assert.equal(await saved(page),undefined,"no time is kept while nothing plays");
  await page.evaluate(() => interval.api.audio.playScore([0,1,2,3,4,5,6,7].map(at => ({at,len:.9,midi:52,str:0})),{tempo:60,owner:"test",label:"Test",place:"library",href:location.hash}));
  await page.waitForFunction(() => interval.api.audio.isPlaying());
  await start(page);
  assert.equal(await page.evaluate(() => interval.api.audio.isPlaying()),false);
  const {opened} = await fake(page), song = songs.find(s => s.id === "zombie");
  assert.deepEqual(opened,{video:song.video,start:song.start,label:song.title + ", " + song.artist});
  assert.equal(await page.locator(".pa-stage iframe").count(),1);
});

test("a note or a chord sounds over the recording; a score pauses it", async t => {
  const page = await open(t);
  await start(page);
  await at(page,20);
  await note(page,"E");
  await page.waitForFunction(() => fake.sounds === 1);
  await page.click(key("pa-hear"));
  await page.waitForFunction(() => fake.sounds === 2);
  await page.waitForTimeout(500);
  let f = await fake(page);
  assert.deepEqual([f.made,f.gone,f.log,f.st.playing],[1,0,[],true]);
  assert.equal(await page.locator(".pa-stage iframe").count(),1);
  await page.evaluate(() => interval.api.audio.playScore([0,1,2,3].map(at => ({at,len:.9,midi:52,str:0})),{tempo:60,owner:"test",label:"Test",place:"library",href:location.hash}));
  await page.waitForFunction(() => fake.log.includes("pause"));
  f = await fake(page);
  assert.deepEqual([f.gone,f.st.playing],[0,false]);
  assert.match(await text(page,"pa-play"),/Play/);
  await page.click(key("pa-play"));
  await page.waitForFunction(() => fake.st.playing && !interval.api.audio.isPlaying());
});

test("a loop returns to its start, moves in small steps and turns off", async t => {
  const page = await open(t);
  assert.equal(await page.locator(key("pa-from")).isDisabled(),true,"no recording, no time to take");
  await start(page);
  await at(page,30); await page.click(key("pa-from"));
  assert.match(await text(page,"pa-from"),/0:30\.0/);
  assert.equal(await page.locator(key("pa-loop")).isDisabled(),true);
  await at(page,30.4); await page.click(key("pa-to"));
  assert.deepEqual((await saved(page)).loop,{from:30,to:31,on:true},"at least one second long");
  assert.equal(await page.locator(key("pa-to-back")).isDisabled(),true);
  assert.equal(await page.locator(key("pa-from-on")).isDisabled(),true);
  // Past its end the loop would turn back first, so a later end is taken with the loop off, and turns it on.
  await page.click(key("pa-loop"));
  await at(page,34); await page.click(key("pa-to"));
  await page.click(key("pa-to-on")); await page.click(key("pa-from-back"));
  assert.deepEqual((await saved(page)).loop,{from:29.9,to:34.1,on:true});
  await at(page,34.05);
  assert.equal((await fake(page)).log.filter(x => x.startsWith("seek 29.9")).length,0);
  await page.waitForTimeout(420);
  await at(page,34.12);
  let f = await fake(page);
  assert.equal(f.log.at(-1),"seek 29.9");
  assert.equal(f.st.time,29.9);
  assert.equal(await text(page,"pa-loop"),"Turn loop off");
  await page.click(key("pa-loop"));
  await page.waitForTimeout(420);
  const seeks = f.log.length;
  await at(page,40);
  assert.equal((await fake(page)).log.length,seeks);
  assert.equal((await fake(page)).st.time,40);
  assert.equal((await saved(page)).loop.on,false);
  // A loop to the very end turns before the player runs out.
  await at(page,230); await page.click(key("pa-from"));
  await at(page,239.9); await page.click(key("pa-to"));
  await page.waitForFunction(() => fake.st.time === 230);
});

test("the player's own taps come back on the next pass", async t => {
  const page = await open(t);
  await start(page);
  await at(page,10); await page.click(key("pa-from"));
  for (const [time,name] of [[12,"C"],[14,"G"],[16,"D"]]) {
    await run(page,time); await page.click(key("pa-next"));
    assert.equal(await current(page),name);
  }
  await run(page,18); await page.click(key("pa-to"));
  await page.waitForFunction(() => fake.st.time === 10);
  await settled(page);
  assert.equal(await current(page),"Em","the pass begins on its first chord");
  for (const [time,name] of [[11.9,"Em"],[12.05,"C"],[13.8,"C"],[14.1,"G"],[16.2,"D"]]) {
    await run(page,time);
    assert.equal(await current(page),name,"at " + time);
  }
  assert.deepEqual(await notes(page),["A","D","F♯"],"the neck follows");
  assert.equal(await page.locator(".pa-say").innerText(),"3 changes tapped. The neck follows them next time round.");
  // Straight after the turn a tap means the chord the turn brought back. Nothing is lost or added.
  const before = (await saved(page)).marks;
  await page.waitForTimeout(420);
  await run(page,18.1); await page.waitForFunction(() => fake.st.time === 10); await settled(page);
  await at(page,10.2); await page.click(key("pa-next"));
  assert.equal(await current(page),"Em");
  assert.deepEqual((await saved(page)).marks,before);
  // The same change played by hand straight after the remembered one is one change, not two.
  await page.waitForTimeout(420);
  await run(page,18.1); await page.waitForFunction(() => fake.st.time === 10); await settled(page);
  await run(page,12.1);
  assert.equal(await current(page),"C");
  await page.click(key("pa-next"));
  assert.equal(await current(page),"C");
  assert.equal((await saved(page)).marks.length,4,"one start and three changes");
  await page.click(key("pa-clear"));
  assert.deepEqual((await saved(page)).marks,[]);
  assert.equal(await page.locator(key("pa-clear")).isHidden(),true);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.k),"pa-next");
  await run(page,14.4);
  assert.equal(await current(page),"C","nothing moves by itself now");
  await page.getByRole("button",{name:"Undo"}).click();
  assert.equal((await saved(page)).marks.length,4);
});

test("two quick taps are two changes, wherever the clock stands", async t => {
  const page = await open(t);
  await start(page);
  for (const from of [5.004,9.006,13.0051,17.0049]) {
    const before = await page.locator(".pa-chord[aria-current]").getAttribute("data-k");
    await run(page,from); await page.click(key("pa-next"));
    await at(page,from + .003);
    await at(page,from + .2); await page.click(key("pa-next"));
    const after = await page.locator(".pa-chord[aria-current]").getAttribute("data-k");
    assert.equal((+after.slice(-1) - +before.slice(-1) + 4) % 4,2,"from " + from);
  }
});

test("a late tap moves the remembered change, and quick changes stay apart", async t => {
  // Sultans of Swing moves C, B♭, A about 0.8 seconds apart.
  const page = await open(t,{song:"sultans",saved:{v:1,songs:{sultans:{marks:[{t:14,i:0,start:true},{t:16,i:1},{t:16.8,i:2},{t:17.6,i:3}]}}}});
  const times = async () => (await saved(page,"sultans")).marks.map(m => [m.t,m.i]);
  await start(page);
  await run(page,16.1); await page.click(key("pa-next"));
  assert.equal(await current(page),"C");
  // A little before B♭ is due, the tap is B♭ and not a late C.
  await at(page,16.7); await page.click(key("pa-next"));
  assert.equal(await current(page),"B♭");
  await run(page,18.3); await page.click(key("pa-next"));
  assert.equal(await current(page),"A","0.7 seconds late still means A");
  assert.deepEqual(await times(),[[14,0],[16.1,1],[16.7,2],[18.3,3]]);
  // Later than that it is the next change.
  await run(page,19.2); await page.click(key("pa-next"));
  assert.equal(await current(page),"Dm");
});

test("a tap as the loop turns never brings the last chord to its start", async t => {
  // As the real player gave it: the first chord a hair after the loop's start.
  const marks = [{t:.02,i:0,start:true},{t:5.41,i:1},{t:10.42,i:2},{t:15.64,i:3}];
  for (const late of [.03,.2,.45]) {
    const page = await open(t,{song:"creep",saved:{v:1,songs:{creep:{loop:{from:0,to:17.6,on:true},marks}}}});
    await start(page);
    await run(page,16);
    assert.equal(await current(page),"Cm");
    await page.waitForTimeout(420);
    await run(page,17.7); await page.waitForFunction(() => fake.st.time === 0); await settled(page);
    assert.equal(await current(page),"G");
    await at(page,late); await page.click(key("pa-next"));
    assert.equal(await current(page),"G","after " + late);
    assert.deepEqual((await saved(page,"creep")).marks,marks);
    await page.close();
  }
});

test("looking at a chord while the song plays keeps no time", async t => {
  const page = await open(t);
  await start(page);
  await at(page,8); await page.click(key("pa-chord-2"));
  assert.equal(await current(page),"G");
  assert.equal((await saved(page))?.marks?.length || 0,0);
  await at(page,9); await page.keyboard.press("Space");
  assert.equal(await current(page),"D","the next tap carries on from the chord chosen");
});

test("only the speeds the recording offers are shown", async t => {
  const speeds = page => page.locator(".pa-speed .iv-seg button").allInnerTexts();
  const steps = await open(t);
  await start(steps);
  assert.deepEqual(await speeds(steps),["50%","75%","100%"]);
  await steps.click(key("pa-speed:0.5"));
  assert.deepEqual([(await fake(steps)).log,(await saved(steps)).rate],[["rate 0.5"],.5]);
  const fine = await open(t,{setup:{rates:[.5,.6,.75,.9,1,1.1]}});
  await start(fine);
  assert.deepEqual(await speeds(fine),["50%","60%","75%","90%","100%"]);
  const none = await open(t,{setup:{rates:[1]}});
  await start(none);
  assert.deepEqual(await speeds(none),["100%"]);
  // A speed kept from another recording player is moved to the nearest one.
  const near = await open(t,{saved:{v:1,songs:{zombie:{rate:.6}}}});
  await start(near);
  await near.waitForFunction(() => fake.st.rate === .5);
});

test("each song remembers its loop, speed, taps and view", async t => {
  const page = await open(t);
  await start(page);
  await at(page,10); await page.click(key("pa-from"));
  await at(page,12); await page.click(key("pa-next"));
  await at(page,18); await page.click(key("pa-to"));
  await page.click(key("pa-speed:0.75"));
  await page.click(key("pa-view:shape"));
  const kept = await saved(page);
  await turn(page,"creep");
  await page.waitForFunction(() => document.querySelector("[data-k=play-along]")?.dataset.title === "Creep");
  assert.equal((await fake(page)).gone,1,"another song removes the recording");
  assert.match(await text(page,"pa-from"),/Set/);
  assert.equal(await page.locator(key("play-along")).getAttribute("data-view"),"neck");
  await turn(page,"zombie");
  await page.waitForFunction(() => document.querySelector("[data-k=play-along]")?.dataset.title === "Zombie");
  assert.deepEqual(await saved(page),kept);
  assert.match(await text(page,"pa-from"),/0:10\.0/);
  assert.match(await text(page,"pa-to"),/0:18\.0/);
  assert.equal(await page.locator(key("play-along")).getAttribute("data-view"),"shape");
  assert.match(await page.locator(".pa-say").innerText(),/^1 change tapped/);
  await page.click(key("pa-start"));
  await page.waitForFunction(() => fake.made === 2 && fake.st.rate === .75);
  assert.equal((await fake(page)).opened.start,10,"a set loop opens at its start");
});

test("after the mouse, Space is Next chord again, and Esc stops the recording", async t => {
  const page = await open(t);
  const focus = () => page.evaluate(() => document.activeElement.dataset.k);
  await start(page);
  await at(page,10); await page.click(key("pa-from"));
  await at(page,14); await page.click(key("pa-to"));
  const {loop} = await saved(page);
  for (const k of ["pa-to-on","pa-to-back","pa-hear","pa-loop","pa-loop","pa-view:shape","pa-view:neck","pa-chord-0"]) {
    await page.click(key(k));
    assert.equal(await focus(),"pa-next",k);
  }
  await note(page,"E");
  assert.equal(await focus(),"pa-next","the neck");
  await at(page,11.5); await page.keyboard.press("Space");
  assert.equal(await current(page),"C");
  assert.deepEqual((await saved(page)).loop,loop,"Space leaves the loop alone");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !fake.st.playing);
  // An open panel closes first.
  await page.click(key("pa-play")); await page.waitForFunction(() => fake.st.playing);
  await page.keyboard.press("k"); await page.waitForSelector("dialog[open]");
  await page.keyboard.press("Escape"); await page.waitForSelector("dialog[open]",{state:"detached"}).catch(() => {});
  assert.equal((await fake(page)).st.playing,true);
});

test("holding plus or minus keeps going", async t => {
  const page = await open(t,{saved:{v:1,songs:{zombie:{loop:{from:10,to:14,on:false}}}}});
  await start(page);
  const box = await page.locator(key("pa-to-on")).boundingBox();
  await page.mouse.move(box.x + box.width / 2,box.y + box.height / 2);
  await page.mouse.down(); await page.waitForTimeout(2400); await page.mouse.up();
  const {to} = (await saved(page)).loop;
  assert(to >= 16 && to < 24,String(to));
  await page.waitForTimeout(300);
  assert.equal((await saved(page)).loop.to,to,"it stops with the hand");
  await page.click(key("pa-to-on"));
  assert.equal((await saved(page)).loop.to,Math.round(to * 10 + 1) / 10,"one press is still a tenth");
});

test("the same song in a second window keeps the first one's taps", async t => {
  const page = await open(t), kept = {v:1,songs:{zombie:{loop:{from:2,to:8,on:true},rate:.75,marks:[{t:3,i:1}],view:"neck"}}};
  await page.evaluate(([k,v]) => {
    localStorage.setItem(k,v);
    dispatchEvent(new StorageEvent("storage",{key:k,newValue:v}));
  },[KEY,JSON.stringify(kept)]);
  assert.match(await page.locator(".pa-say").innerText(),/^1 change tapped/);
  await page.click(key("pa-view:shape"));
  assert.deepEqual(await saved(page),{...kept.songs.zombie,view:"shape"});
});

test("a loop that doesn't fit the recording is left alone, and one to the very end keeps turning", async t => {
  const short = await open(t,{setup:{duration:20},saved:{v:1,songs:{zombie:{loop:{from:30,to:40,on:true}}}}});
  await start(short);
  await at(short,19.8);
  await short.waitForTimeout(300);
  assert((await fake(short)).log.length < 3,"no endless jumping");
  const end = await open(t,{setup:{duration:38},saved:{v:1,songs:{zombie:{loop:{from:34,to:38,on:true}}}}});
  await start(end);
  await run(end,37.1);
  await end.evaluate(() => fake.set({time:37.14,playing:false,ended:true}));
  await end.waitForFunction(() => fake.st.time === 34);
  assert.deepEqual((await fake(end)).log.slice(-2),["seek 34","play"]);
});

test("damaged saved data opens as a fresh page", async t => {
  for (const value of ["nonsense","null","[]",{v:1,songs:null},{v:1,songs:{zombie:{loop:{from:"a",to:-4},rate:9,marks:[null,{t:"x",i:0},{t:3,i:99}],view:"other"}}}]) {
    const page = await open(t,{saved:value});
    assert.match(await text(page,"pa-from"),/Set/);
    assert.equal(await page.locator(key("pa-clear")).isHidden(),true);
    await start(page);
    await at(page,5); await page.click(key("pa-next"));
    assert.equal((await saved(page)).marks.at(-1).i,1);
  }
});

test("leaving removes the recording and leaves nothing running", async t => {
  const page = await open(t);
  await start(page);
  await at(page,10);
  await leave(page);
  await page.waitForFunction(() => fake.gone === 1);
  const {reads} = await fake(page);
  await page.waitForTimeout(250);
  await page.evaluate(() => {document.dispatchEvent(new Event("visibilitychange")); dispatchEvent(new Event("pagehide"))});
  await page.waitForTimeout(100);
  assert.equal((await fake(page)).reads,reads);
  assert.equal(await page.locator(".pa-stage iframe").count(),0);

  const closed = await open(t);
  await start(closed);
  await closed.evaluate(() => dispatchEvent(new Event("pagehide")));
  assert.equal((await fake(closed)).gone,1);
  assert.equal(await closed.locator(key("pa-start")).isVisible(),true,"back from the page cache it can start again");
});

test("a hidden page keeps no loop timer", async t => {
  const page = await open(t);
  await start(page);
  await at(page,10); await page.click(key("pa-from"));
  await at(page,14); await page.click(key("pa-to"));
  await page.waitForFunction(() => fake.st.time === 10);
  const hide = on => page.evaluate(on => {
    Object.defineProperty(document,"hidden",{configurable:true,get:() => on});
    document.dispatchEvent(new Event("visibilitychange"));
  },on);
  await hide(true);
  const {reads} = await fake(page);
  await page.evaluate(() => {fake.st.time = 20});
  await page.waitForTimeout(500);
  assert.equal((await fake(page)).reads,reads);
  await hide(false);
  await page.waitForFunction(() => fake.st.time === 10);
  // A paused recording needs no looking after either.
  await page.click(key("pa-play"));
  await settled(page);
  const still = (await fake(page)).reads;
  await page.waitForTimeout(250);
  assert.equal((await fake(page)).reads,still);
});

test("offline or refused, the chords and the neck still work", async t => {
  for (const [error,words] of [["offline","You’re offline."],["blocked","YouTube won’t play this recording here."]]) {
    const page = await open(t,{setup:{error,ready:false,playing:false,rates:[]}});
    await page.click(key("pa-start"));
    await page.waitForFunction(() => fake.gone === 1);
    assert.equal(await page.locator(".pa-say").innerText(),words + " The chords and the neck still work.");
    assert.equal(await page.locator(".pa-say").getAttribute("aria-live"),"polite");
    assert.match(await text(page,"pa-start"),/Try again/);
    const link = page.getByRole("link",{name:/Open on YouTube/});
    assert.equal(await link.getAttribute("href"),"https://www.youtube.com/watch?v=" + songs.find(s => s.id === "zombie").video);
    assert.equal(await link.getAttribute("rel"),"noopener noreferrer");
    await page.click(key("pa-next"));
    assert.equal(await current(page),"C");
    assert.deepEqual(await notes(page),["C","E","G"]);
    await note(page,"G");
    await page.waitForFunction(() => fake.sounds === 1);
    if (shots && error === "offline") await page.screenshot({path:path.join(shots,"play-along-offline-1366.png")});
  }
  // A slow line may still come good, so that player stays.
  const slow = await open(t,{setup:{error:"timeout",ready:false,playing:false,rates:[]}});
  await slow.click(key("pa-start"));
  await slow.waitForFunction(() => document.querySelector(".pa-say").textContent.startsWith("The recording isn’t loading."));
  assert.equal((await fake(slow)).gone,0);
  await slow.evaluate(() => fake.set({error:null,ready:true,playing:true,rates:[.5,.75,1]}));
  await slow.waitForFunction(() => document.querySelector(".pa-say").textContent.startsWith("Tap Next chord"));
  // Otherwise the key beside the message starts afresh.
  const again = await open(t,{setup:{error:"timeout",ready:false,playing:false,rates:[]}});
  await again.click(key("pa-start"));
  await again.waitForFunction(() => document.querySelector("[data-k=pa-play]").textContent.includes("Try again"));
  await again.click(key("pa-play"));
  await again.waitForFunction(() => fake.made === 2 && fake.gone === 1);
  // A recording that breaks off says so, and picks up where it stopped.
  const broken = await open(t);
  await start(broken);
  await run(broken,46);
  await broken.evaluate(() => fake.set({error:"blocked",playing:false}));
  await broken.waitForFunction(() => document.querySelector(".pa-say").textContent.startsWith("The recording stopped."));
  assert.equal(await broken.locator(".pa-clock").innerText(),"0:46");
  await broken.click(key("pa-start"));
  await broken.waitForFunction(() => fake.made === 2);
  assert.equal((await fake(broken)).opened.start,46);
});

for (const [width,height] of [[3440,1360],[1366,768],[412,749],[808,325],[320,600]]) test(`${width} by ${height} holds the recording, the chords and the neck`, async t => {
  for (const theme of ["light","dark"]) for (const [song,view] of [["sultans","neck"],["heaven","shape"],["zombie","neck"]]) {
    const page = await open(t,{width,height,theme,song});
    await start(page);
    await page.click(key("pa-view:" + view));
    await at(page,10); await page.click(key("pa-from"));
    await at(page,12); await page.click(key("pa-next"));
    await at(page,24); await page.click(key("pa-to"));
    await page.waitForFunction(() => fake.st.time === 10);
    await page.evaluate(() => {document.activeElement.blur(); document.getElementById("iv-main").scrollTop = 0});
    await page.waitForTimeout(700);
    const m = await page.evaluate(() => {
      const box = s => {const b = document.querySelector(s).getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height,b:b.bottom,r:b.right}};
      const main = document.getElementById("iv-main"), section = document.querySelector(".iv-along"), left = main.getBoundingClientRect().left;
      const targets = [...section.querySelectorAll("button,a")].filter(e => e.offsetParent && !e.closest(".pa-board"));
      return {page:document.documentElement.scrollWidth - document.documentElement.clientWidth, main:main.scrollWidth - main.clientWidth,
        spare:main.scrollHeight - main.clientHeight, floor:main.getBoundingClientRect().bottom,
        stage:box(".pa-stage"), chords:box(".pa-row"), next:box("[data-k=pa-next]"), neck:box(".pa-board .udf-board"),
        out:targets.filter(e => {const b = e.getBoundingClientRect(); return !e.closest(".pa-row") && (b.left < left - 1 || b.right > innerWidth + 1)}).map(e => e.dataset.k || e.textContent),
        small:targets.filter(e => {const b = e.getBoundingClientRect(); return b.width < 43.5 || b.height < 43.5}).map(e => (e.dataset.k || e.textContent) + " " + e.offsetWidth + "x" + e.offsetHeight),
        unnamed:targets.filter(e => !(e.getAttribute("aria-label") || e.title || e.textContent.trim())).length};
    });
    const name = [width,theme,song].join(" ") + " " + JSON.stringify(m);
    assert.deepEqual([m.page,m.main],[0,0],name);
    assert.deepEqual([m.out,m.small,m.unnamed],[[],[],0],name);
    assert(m.stage.w >= 199.5 && m.stage.h >= 199.5,name);
    if (width >= 1000) {
      assert(m.spare <= 0 && m.neck.b <= m.floor + 1,"one screen, no scrolling: " + name);
      assert(m.neck.w * m.neck.h > m.stage.w * m.stage.h && m.neck.w > m.stage.w * 2,"the neck is largest: " + name);
    } else {
      // The recording stays put while the neck and the chords come to it.
      for (const target of [".pa-board",".pa-row"]) {
        const seen = await page.evaluate(async target => {
          const main = document.getElementById("iv-main"), side = document.querySelector(".iv-along").dataset.room === "side";
          const stage = document.querySelector(".pa-stage"), wanted = document.querySelector(target);
          main.scrollTop += wanted.getBoundingClientRect().top - (side ? main.getBoundingClientRect().top : stage.getBoundingClientRect().bottom) - 8;
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
          const s = stage.getBoundingClientRect(), w = wanted.getBoundingClientRect(), m = main.getBoundingClientRect();
          return {kept:s.top >= m.top - 1 && s.bottom <= m.bottom + 1, open:Math.min(w.bottom,m.bottom) - Math.max(w.top,side ? m.top : s.bottom), need:Math.min(w.height,120)};
        },target);
        assert(seen.kept && seen.open >= seen.need - 1,target + " " + JSON.stringify(seen) + " " + name);
      }
      await page.evaluate(() => {document.getElementById("iv-main").scrollTop = 0});
    }
    if (shots) await page.screenshot({path:path.join(shots,`play-along-${song}-${width}-${theme}.png`)});
    await page.close();
  }
});

test("the keyboard reaches everything and keeps its place", async t => {
  const page = await open(t);
  const focus = () => page.evaluate(() => document.activeElement.dataset.k || document.activeElement.className);
  await page.focus(key("pa-start"));
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => fake.made === 1);
  assert.equal(await focus(),"pa-next","starting leaves Next chord ready");
  await at(page,5); await page.keyboard.press("Space");
  assert.equal(await current(page),"C");
  await at(page,7); await page.keyboard.press("Enter");
  assert.equal(await current(page),"G");
  assert.equal(await focus(),"pa-next");
  assert.equal(await page.locator(key("pa-next")).getAttribute("aria-label"),"Next chord, D major");
  await page.focus(key("pa-play"));
  await page.keyboard.press("Space");
  await page.waitForFunction(() => !fake.st.playing);
  assert.equal(await focus(),"pa-play");
  await page.keyboard.press("Space");
  await page.waitForFunction(() => fake.st.playing);
  assert.equal(await focus(),"pa-play");
  await page.focus(key("pa-from")); await page.keyboard.press("Enter");
  assert.equal(await focus(),"pa-from");
  await page.focus(key("pa-view:neck")); await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator(key("play-along")).getAttribute("data-view"),"shape");
  assert.equal(await focus(),"pa-view:shape");
  await page.focus(key("pa-chord-0"));
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  assert.notEqual(ring,"none","focus is visible");
});

test("the neck follows the instrument, its tuning, the capo and the hand", async t => {
  for (const [context,strings,width] of [
    [{instrument:"bass",tuning:"bassStandard"},4,3440],[{instrument:"ukulele",tuning:"ukuleleHighG"},4,1366],
    [{instrument:"banjo",tuning:"banjoOpenG"},5,1366],[{instrument:"guitar",tuning:"standard",capo:2,hand:"left"},6,412],
    [{instrument:"guitar",tuning:"standard",capo:0,hand:"left"},6,412]
  ]) {
    const page = await open(t,{song:"something",context,width,height:width === 3440 ? 1360 : width === 412 ? 749 : 768});
    const name = JSON.stringify(context);
    const pitches = () => page.evaluate(() => {
      const inst = interval.api.instrument();
      return document.querySelector(".pa-board .udf-board") && [...document.querySelectorAll(".pa-board .udf-scroller")].map(s => s.parentElement.__udf.scene.notes
        .map(n => ({pc:n.midi % 12,right:n.midi === inst.midiAt(n.s,n.f),f:n.f})))[0];
    });
    assert.equal(await page.evaluate(() => document.querySelector(".pa-board .udf-scroller").parentElement.__udf.scene.inst.strings),strings,name);
    for (const [i,pcs] of [[0,[0,4,7]],[1,[0,4,7,11]],[2,[0,4,7,10]],[3,[5,9,0]]]) {
      await page.click(key("pa-view:neck")); await page.click(key("pa-chord-" + i));
      const all = await pitches();
      assert(all.every(n => n.right && pcs.includes(n.pc) && n.f >= (context.capo || 0)),name);
      assert.deepEqual([...new Set(all.map(n => n.pc))].sort(),[...pcs].sort(),name);
      await page.click(key("pa-view:shape"));
      const shape = await pitches();
      assert(shape.length >= 3 && shape.length <= strings && shape.every(n => n.right && pcs.includes(n.pc)) && shape.some(n => n.pc === pcs[0]),name);
      await settled(page);
      assert.equal(await page.evaluate(() => {
        const box = document.querySelector(".pa-board .udf-scroller").getBoundingClientRect();
        return [...document.querySelectorAll(".pa-board .udf-n")].filter(n => {const b = n.getBoundingClientRect(), x = b.x + b.width / 2; return x < box.left || x > box.right}).length;
      }),0,"the whole shape is in view: " + name + " " + i);
    }
    if (width > 1000) assert(await page.evaluate(() => {const m = document.getElementById("iv-main"); return m.scrollHeight <= m.clientHeight}),"one screen: " + name);
    if (context.capo) assert.match(await page.locator(".pa-shape").innerText(),/shape, capo 2$/);
  }
  // Changing the instrument with the page open redraws it and leaves the recording alone.
  const page = await open(t);
  await start(page);
  await page.evaluate(() => interval.api.context.set({instrument:"ukulele",tuning:"ukuleleHighG"}));
  await page.waitForFunction(() => document.querySelector(".pa-board .udf-scroller").parentElement.__udf.scene.inst.strings === 4);
  assert.equal((await fake(page)).gone,0);
});
