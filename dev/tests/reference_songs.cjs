// Disposable browser profile. Intercept all external traffic, including the player.
const {before, after, test} = require("node:test");
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const {chromium} = require("playwright");
const path = require("node:path");
const songs = require("../src/library/songs.json").filter(s => s.reference);
const shots = process.env.IV_SHOTS;
let base, browser, server;
const settled = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
// Reduced motion shortens every transition to 0.01 ms; it does not remove them. A resize across the 1100 px
// breakpoint starts one on the article's grid, and Chrome reports the old columns (200px 0px 140px at 320 wide)
// until the next frame. When the measurement was the first thing to ask for style, it read a note 0 px wide:
// the 320 px flake, 4 cold browsers in 8 on 19 Dec 2026. So ask for style, then wait until no transition runs.
const resized = async (page, width, height) => {
  await page.setViewportSize({width,height});
  await page.waitForFunction(() => {
    document.body.getBoundingClientRect();
    return !document.getAnimations().some(a => a instanceof CSSTransition);
  });
  await settled(page);
};
before(async () => {
  server = spawn(process.execPath, ["dev/tools/serve.mjs","0"], {windowsHide:true});
  base = (await once(server.stdout,"data"))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:"chrome", args:["--mute-audio","--disable-webgl"]});
});
after(async () => {await browser?.close(); server?.kill()});

async function open(t, width, height, dark=false) {
  const page = await browser.newPage({viewport:{width,height}, hasTouch:width<800, serviceWorkers:"block"});
  const local = base.replace("127.0.0.1","localhost");
  const app = dark ? local : base;
  const errors = [], outside = [];
  page.setDefaultTimeout(9000);
  page.on("pageerror", e => errors.push(e.message));
  t.after(async () => {await page.close(); assert.deepEqual(errors, [])});
  await page.route(/^https?:/, route => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith(local)) return route.continue();
    outside.push(url);
    return route.fulfill({contentType:"text/html",body:"<title>Intercepted recording</title>"});
  });
  await page.addInitScript(dark => {
    localStorage.setItem("interval.tour.v1","done");
    localStorage.setItem("interval.prefs.v1", JSON.stringify({theme:dark?"dark":"light",motion:"reduce"}));
  },dark);
  const visit = async song => {
    const {reading,section} = song.reference;
    await page.goto(app+"#/library/"+reading+"?s="+section, {waitUntil:"domcontentloaded"});
    const key = '[data-k="song-'+song.id+'"]';
    await page.locator(key).waitFor();
    await settled(page);
    return page.locator(key);
  };
  return {page, visit, outside};
}

test("each suggestion sits at the intended reference passage, without contacting YouTube",async t => {
  assert.equal(new Set(songs.map(s=>s.reference.reading)).size,songs.length);
  assert.equal(songs.length,33);
  assert.equal(new Set(songs.map(s=>s.video)).size,songs.length);
  const {page,visit,outside} = await open(t,1366,875);
  for (const song of songs) {
    const button = await visit(song);
    const note = page.locator(".iv-prose > .iv-song");
    assert.equal(await note.count(),1,song.id);
    const {section,tip,after} = song.reference;
    assert(tip.trim().length>0,song.id);
    const location = await note.evaluate(el => {
      let prev=el.previousElementSibling;
      const text=prev.textContent;
      while (prev && prev.tagName!=="H2") prev=prev.previousElementSibling;
      return [prev?.id,text];
    });
    assert.equal(location[0],"s-"+section,song.id);
    if(after) assert(location[1].includes(after));
    assert.equal(await note.locator("p").innerText(),tip);
    assert.equal(await note.locator("iframe").count(),0);
    assert.equal(await button.getAttribute("aria-expanded"),"false");
    assert((await button.getAttribute("aria-label")).includes(song.title));
    await page.evaluate(()=>document.fonts.ready);
    if(shots && ["creep","zombie","seven-nation","take-five","something"].includes(song.id)){
      await note.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
      await settled(page);
      await page.screenshot({path:path.join(shots,song.id+"-desktop.png")});
    }
    for(const width of [320,390,1366]){
      await resized(page,width,875);
      const issues=await note.evaluate(el=>[el,...el.querySelectorAll("button,strong,p")].flatMap(node=>{
        const r=node.getBoundingClientRect();
        return r.left>=-1 && r.right<=innerWidth+1 && node.scrollWidth<=node.clientWidth+1 ? [] :
          [[node.tagName,r.left,r.right,innerWidth,node.scrollWidth,node.clientWidth]];
      }));
      assert.deepEqual(issues,[],song.id+" at "+width+" "+JSON.stringify(issues));
    }
  }
  await page.goto(base+"#/library/B03");
  await page.locator('[data-k="listen-em"]').waitFor();
  assert.equal(await page.locator(".iv-song").count(),0);
  assert.deepEqual(outside,[]);
});

test("every player and fallback link use the chosen recording and cue point",async t=>{
  const {page,visit}=await open(t,390,844,true);
  for(const song of songs){
    const toggle=await visit(song);
    await toggle.tap();
    const url=new URL(await page.locator(".iv-song iframe").getAttribute("src"));
    assert.equal(url.pathname,"/embed/"+song.video,song.id);
    assert.equal(Number(url.searchParams.get("start")),song.start,song.id);
    const link="https://www.youtube.com/watch?v="+song.video+(song.start?"&t="+song.start+"s":"");
    assert.equal(await page.locator(".iv-song-stage a").getAttribute("href"),link,song.id);
    assert.equal(await page.locator(".iv-song-along").count(),song.chords?1:0,song.id);
    await toggle.tap();
    assert.equal(await page.locator(".iv-song iframe").count(),0,song.id);
  }
});

test("inline player, timestamp, keyboard, mutual stop, cached route and offline fallback",async t=>{
  const {page:p,visit,outside}=await open(t,390,844);
  const song=songs.find(s=>s.id==="creep");
  const toggle=await visit(song);
  const frame=p.locator(".iv-song iframe");
  const closed=async()=>{
    await frame.waitFor({state:"detached"});
    assert.equal(await toggle.getAttribute("aria-expanded"),"false");
  };
  await p.evaluate(()=>document.fonts.ready);
  const note=p.locator(".iv-song");
  await note.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  await settled(p);
  if(shots) await p.screenshot({path:path.join(shots,"creep-phone.png")});
  const here=p.url();
  const play=()=>p.evaluate(()=>interval.audio.playScore([{at:0,len:4,midi:60}],{owner:"Song test",bpm:60}));
  await play();
  await p.waitForFunction(()=>interval.audio.isPlaying());
  await toggle.tap();
  await frame.waitFor();
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
  assert.equal(p.url(),here);
  const desktop=new URL(await frame.getAttribute("src"));
  assert.equal(desktop.hostname,"localhost");
  assert.equal(desktop.pathname,"/recording.html");
  const player=frame.contentFrame().locator("iframe");
  await player.waitFor();
  const url=new URL(await player.getAttribute("src"));
  assert.equal(url.searchParams.get("origin"),desktop.origin);
  assert.equal(url.origin,"https://www.youtube-nocookie.com");
  assert.equal(url.pathname,"/embed/"+song.video);
  assert.equal(url.searchParams.get("start"),"12");
  assert.equal(url.searchParams.get("autoplay"),"1");
  assert.equal(await frame.getAttribute("referrerpolicy"),"strict-origin-when-cross-origin");
  assert.equal(await note.locator(".iv-song-stage a").getAttribute("href"),"https://www.youtube.com/watch?v="+song.video+"&t=12s");
  assert(await frame.evaluate(el=>el.clientWidth>=200 && el.clientHeight>=200 && el.getBoundingClientRect().right<=innerWidth));
  await p.waitForFunction(()=>frames.length===1);
  assert.deepEqual(outside,[url.href]);
  await p.keyboard.press("Escape");await closed();
  await toggle.press("Enter");await frame.waitFor();
  await play();await closed();
  await toggle.tap();await frame.waitFor();
  await p.evaluate(()=>interval.audio.audition(64));await closed();
  await toggle.tap();await frame.waitFor();
  await p.goto(base+"#/stand");await closed();
  await p.goBack();await toggle.waitFor();await closed();
  await toggle.tap();await frame.waitFor();
  await visit(songs.find(s=>s.id==="riptide"));
  assert.equal(await p.locator(".iv-song iframe").count(),0);
  await visit(song);
  await p.context().setOffline(true);
  await p.waitForFunction(()=>!navigator.onLine);
  const count=outside.length;
  await toggle.tap();
  assert.equal(await frame.count(),0);
  assert(await note.locator('[role="status"]').isVisible());
  assert.equal(outside.length,count);
  await toggle.tap();await closed();
  await p.context().setOffline(false);
  await p.waitForFunction(()=>navigator.onLine);
  await toggle.tap();await frame.waitFor();
  await toggle.tap();await closed();
});

test("long title and embedded player on narrow dark paper",async t=>{
  const {page:p,visit}=await open(t,320,700,true);
  const button=await visit(songs.find(s=>s.id==="heaven"));
  await p.evaluate(()=>document.fonts.ready);
  await button.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  await settled(p);
  if(shots) await p.screenshot({path:path.join(shots,"heaven-night.png")});
  await button.tap();
  const frame=p.locator(".iv-song iframe");
  await frame.waitFor();
  assert(await frame.evaluate(el=>el.clientWidth>=200 && el.clientHeight>=200 && el.getBoundingClientRect().right<=innerWidth));
  const direct=new URL(await frame.getAttribute("src"));
  assert.equal(direct.origin,"https://www.youtube-nocookie.com");
  assert.equal(direct.pathname,"/embed/rm9coqlk8fY");
  assert.equal(direct.searchParams.has("start"),false);
  await button.tap();
  assert.equal(await frame.count(),0);
});
