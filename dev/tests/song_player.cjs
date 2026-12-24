// Disposable Chrome. The player is a page in this file that speaks YouTube's widget messages.
// Every request that leaves the local server is answered here. YouTube is never contacted.
const {before, after, test} = require("node:test");
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const path = require("node:path");
const {chromium} = require("playwright");

const tube = "https://www.youtube-nocookie.com", site = "https://interval.test/";
const source = path.join(__dirname, "../src/library/song-player.js");
let base, local, browser, server;
before(async () => {
  server = spawn(process.execPath, [path.join(__dirname, "../tools/serve.mjs"), "0"], {windowsHide:true});
  base = (await once(server.stdout,"data"))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  local = base.replace("127.0.0.1","localhost");
  browser = await chromium.launch({channel:"chrome", args:["--mute-audio"]});
});
after(async () => {await browser?.close(); server?.kill()});

// "quiet" in the video id answers nothing until wake(). "manual" sends only what the test sends.
const fakePlayer = `<!doctype html><title>Fake player</title><script>
const q = new URLSearchParams(location.search);
const fake = window.fake = {log:[], listening:0, player:-1, time:+q.get("start") || 0, rate:1, duration:240,
  rates:[.25,.5,.75,1,1.25,1.5,1.75,2], quiet:location.pathname.includes("quiet"),
  manual:location.pathname.includes("manual"), awake:false, last:performance.now(),
  raw:text => parent.postMessage(text, "*"),
  send:(event,info) => fake.raw(JSON.stringify({event, info, id:1, channel:"widget"})),
  info:info => fake.send("infoDelivery", info),
  run() {
    const now = performance.now();
    if (fake.player === 1) fake.time = Math.min(fake.duration, fake.time + (now - fake.last) / 1000 * fake.rate);
    fake.last = now;
  },
  report() {
    fake.run();
    fake.info({playerState:fake.player, currentTime:fake.time, playbackRate:fake.rate});
  },
  start() {fake.run(); fake.player = 1; fake.report()},
  wake() {
    if (fake.awake) return;
    fake.awake = true;
    fake.send("initialDelivery", {playerState:-1, currentTime:0, duration:fake.duration, playbackRate:1,
      availablePlaybackRates:fake.rates});
    fake.send("onReady");
    if (fake.manual) return;
    setTimeout(() => {if (q.get("autoplay") === "1" && fake.player === -1) fake.start()}, 60);
    setInterval(() => fake.player === 1 && fake.report(), 250);
  }};
addEventListener("message", e => {
  const m = JSON.parse(e.data);
  if (e.source !== parent || e.origin !== q.get("origin")) throw Error("message from " + e.origin);
  if (m.id !== 1 || m.channel !== "widget") throw Error("not a widget message " + e.data);
  if (m.event === "listening") {fake.listening++; if (!fake.quiet) fake.wake(); return}
  fake.log.push([m.func, ...m.args]);
  if (fake.manual || m.func === "addEventListener") return;
  fake.run();
  if (m.func === "playVideo") fake.player = 1;
  if (m.func === "pauseVideo") fake.player = 2;
  if (m.func === "setPlaybackRate" && fake.rates.includes(m.args[0])) fake.rate = m.args[0];
  if (m.func === "seekTo") {
    fake.time = m.args[0];
    if (fake.player !== 2) {
      fake.player = 3;
      setTimeout(fake.start, 60);
    }
  }
  fake.report();
});
</script>`;

// Counts what is still attached, so destroy() can be held to leaving nothing.
const watchLeaks = () => {
  const on = EventTarget.prototype.addEventListener, off = EventTarget.prototype.removeEventListener;
  const listeners = [], timers = new Set();
  EventTarget.prototype.addEventListener = function (type, fn, ...rest) {
    listeners.push({target:this, type, fn});
    return on.call(this, type, fn, ...rest);
  };
  EventTarget.prototype.removeEventListener = function (type, fn, ...rest) {
    const i = listeners.findIndex(x => x.target === this && x.type === type && x.fn === fn);
    if (i >= 0) listeners.splice(i,1);
    return off.call(this, type, fn, ...rest);
  };
  for (const [set,clear] of [["setTimeout","clearTimeout"],["setInterval","clearInterval"]]) {
    const start = window[set], stop = window[clear];
    window[set] = (fn, ...rest) => {
      const id = start(() => {if (set === "setTimeout") timers.delete(id); fn()}, ...rest);
      timers.add(id);
      return id;
    };
    window[clear] = id => {timers.delete(id); stop(id)};
  }
  window.live = () => ({listeners:listeners.map(x => x.type), timers:timers.size, frames:document.querySelectorAll("iframe").length});
};

const until = async (what, check) => {
  const end = Date.now() + 8000;
  for (;;) {
    const got = await what();
    if (check(got)) return got;
    if (Date.now() > end) assert.fail("Still waiting: " + JSON.stringify(got));
    await new Promise(done => setTimeout(done,15));
  }
};

async function open(t, {direct = false, clock = false, width = 640} = {}) {
  const context = await browser.newContext({viewport:{width:900,height:600}, serviceWorkers:"block"});
  const page = await context.newPage(), errors = [], outside = [];
  page.setDefaultTimeout(9000);
  page.on("pageerror", e => errors.push(e.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert(outside.every(url => url.startsWith(tube + "/embed/")), outside.join("\n"));
  });
  const host = direct ? site : base + "host-page";
  await context.route(/^https?:/, route => {
    const url = route.request().url();
    // The local server answers /host-page itself, with its "Not found" page. Chrome keeps
    // a page answered here from opening localhost, which the real app does.
    if (url.startsWith(base) || url.startsWith(local)) return route.continue();
    if (url === site || url.endsWith("/host-page")) return route.fulfill({contentType:"text/html", body:"<!doctype html>Host"});
    outside.push(url);
    return route.fulfill({contentType:"text/html", body:fakePlayer});
  });
  if (clock) await page.clock.install({time:0});
  await page.goto(host);
  if (clock) await page.clock.pauseAt(60000);
  await page.evaluate(width => document.body.innerHTML = '<div id="stage" style="width:' + width + 'px"></div>', width);
  await page.evaluate(watchLeaks);
  await page.addScriptTag({path:source});
  const make = (video = "abcdefghijk", start = 12) => page.evaluate(([video,start]) => {
    window.heard = [];
    window.player = window.IVSongPlayer(document.querySelector("#stage"),
      {video, start, label:"Creep by Radiohead", onState:s => heard.push(s)});
  }, [video,start]);
  const state = () => page.evaluate(() => player.state());
  const when = check => until(state, check);
  const inner = async () => {
    const find = () => page.frames().find(f => f.url().startsWith(tube));
    await until(async () => Boolean(find()), Boolean);
    const frame = find();
    await until(() => frame.evaluate(() => window.fake?.listening).catch(() => 0), n => n > 0);
    return frame;
  };
  const log = async frame => (await frame.evaluate(() => fake.log)).filter(x => x[0] !== "addEventListener");
  const say = (frame, info) => frame.evaluate(info => fake.info(info), info);
  // Messages cross two frames, so a mark sent after them shows that all of them have arrived.
  let mark = 0;
  const flush = async frame => {
    await say(frame, {availablePlaybackRates:[++mark]});
    await when(s => s.rates[0] === mark);
  };
  // A second frame at any address, used to send messages that must not count.
  const beside = async (src, run) => {
    const element = await page.evaluateHandle(async src => {
      const f = document.createElement("iframe");
      f.src = src;
      document.body.append(f);
      await new Promise(done => f.onload = done);
      return f;
    }, src);
    const frame = await element.contentFrame();
    assert.equal(new URL(frame.url()).origin, new URL(src).origin);
    await run(frame);
    await element.evaluate(f => f.remove());
  };
  return {page, context, outside, make, state, when, inner, log, say, flush, beside};
}
const near = (a, b) => assert(Math.abs(a - b) < .001, a + " is not near " + b);

for (const direct of [false,true]) {
  const each = (name, run, options) => test(name + (direct ? " · YouTube directly" : " · desktop bridge"),
    async t => run(await open(t, {...options, direct})));

  each("one frame, the chosen recording, and it plays from the cue", async ({page, outside, make, when, inner, log}) => {
    assert.equal(await page.locator("iframe").count(), 0);
    await make();
    const frame = page.locator("#stage > iframe");
    assert.equal(await page.locator("iframe").count(), 1);
    if (!direct) {
      const src = new URL(await frame.getAttribute("src"));
      assert.equal(src.origin + src.pathname, local + "recording.html");
      assert.deepEqual(Object.fromEntries(new URLSearchParams(src.hash.slice(1))), {video:"abcdefghijk",start:"12",control:"1"});
    }
    assert.equal(await frame.getAttribute("title"), "Creep by Radiohead on YouTube");
    assert.equal(await frame.getAttribute("referrerpolicy"), "strict-origin-when-cross-origin");
    assert.match(await frame.getAttribute("allow"), /autoplay/);
    assert.equal(await frame.evaluate(f => f.allowFullscreen), true);
    const s = await when(s => s.playing && s.time > 12.6);
    assert.deepEqual([s.ready,s.rate,s.duration,s.error], [true,1,240,null]);
    assert.deepEqual(s.rates, [.25,.5,.75,1,1.25,1.5,1.75,2]);
    assert(s.time < 20);
    const player = await inner(), url = new URL(player.url());
    assert.equal(url.pathname, "/embed/abcdefghijk");
    assert.deepEqual(Object.fromEntries(url.searchParams), {enablejsapi:"1", autoplay:"1", playsinline:"1", rel:"0",
      start:"12", origin:direct ? site.slice(0,-1) : local.slice(0,-1)});
    assert.deepEqual(outside, [player.url()]);
    assert.deepEqual(await log(player), []);
    const count = await player.evaluate(() => fake.listening);
    await page.waitForTimeout(600);
    assert.equal(await player.evaluate(() => fake.listening), count, "still asking after the answer");
    const keys = ["ready","playing","time","duration","rate","rates","ended","error"];
    assert.deepEqual(await page.evaluate(() => [Object.keys(player.state()),Object.keys(heard.at(-1))]), [keys,keys]);
  });

  each("a recording that begins at 0:00 asks for no start", async ({make, inner}) => {
    await make("abcdefghijk", 0);
    assert.equal(new URL((await inner()).url()).searchParams.has("start"), false);
  });

  each("play, pause, seek and speed reach the player", async ({page, make, when, inner, log, state}) => {
    await make();
    const player = await inner();
    await when(s => s.playing);
    await page.evaluate(() => player.pause());
    const rest = await when(s => !s.playing);
    await page.waitForTimeout(150);
    assert.equal((await state()).time, rest.time);
    await page.evaluate(() => player.seek(90));
    assert.equal((await state()).time, 90);
    await page.waitForTimeout(150);
    assert.deepEqual([(await state()).time,(await state()).playing], [90,false]);
    await page.evaluate(() => player.play());
    await when(s => s.playing && s.time > 90);
    await page.evaluate(() => player.setRate(.5));
    assert.equal((await state()).rate, .5);
    assert.equal((await when(s => s.time > 90.6)).rate, .5);
    await page.evaluate(() => {heard.length = 0; player.seek(30)});
    await when(s => s.time > 30.3 && s.time < 60);
    assert(await page.evaluate(() => heard.every(s => s.playing)), "a jump stopped the music");
    assert(await page.evaluate(() => heard.every(s => s.time < 31)), "a jump showed an old time");
    assert.deepEqual(await log(player), [["pauseVideo"],["seekTo",90,true],["playVideo"],["setPlaybackRate",.5],["seekTo",30,true]]);
  });

  each("the time runs between reports and follows them without a jolt", async ({page, make, when, inner, say, flush, state}) => {
    await make("manual-play", 12);
    const player = await inner();
    await when(s => s.ready);
    const time = async () => (await state()).time, on = ms => page.clock.runFor(ms);
    const steps = async (count, most) => {
      let last = await time();
      for (let i = 0; i < count; i++) {
        await on(20);
        const now = await time();
        assert(now > last && now - last < most, last + " to " + now);
        last = now;
      }
      return last;
    };
    assert.equal(await time(), 12);
    await on(500);
    assert.equal(await time(), 12, "moved before it played");
    await say(player, {playerState:1, currentTime:12, playbackRate:1});
    await when(s => s.playing);
    await on(200);
    near(await time(), 12.2);
    // The player is 0.1 s behind: no step back, and level with it 0.2 s later.
    await say(player, {currentTime:12.1});
    await flush(player);
    near(await time(), 12.2);
    near(await steps(10,.021), 12.3);
    // The player is 0.1 s ahead: caught up at one and a half times the speed.
    await say(player, {currentTime:12.4});
    await flush(player);
    near(await time(), 12.3);
    near(await steps(10,.031), 12.6);
    // The player's own bar was moved: go there at once.
    await say(player, {currentTime:100});
    await when(s => s.time === 100);
    await say(player, {playbackRate:.5});
    await when(s => s.rate === .5);
    await on(1000);
    near(await time(), 100.5);
    // Reloading holds the time and is not a pause.
    await say(player, {playerState:3, currentTime:100.5});
    await flush(player);
    await on(2000);
    assert.deepEqual([await time(),(await state()).playing], [100.5,true]);
    await say(player, {playerState:2, currentTime:100.5});
    await when(s => !s.playing);
    await on(2000);
    assert.equal(await time(), 100.5);
    // Loading after a pause has not started yet.
    await say(player, {playerState:3});
    await flush(player);
    assert.equal((await state()).playing, false);
    await say(player, {playerState:1, currentTime:239.8, playbackRate:2});
    await when(s => s.playing);
    await on(3000);
    assert.equal(await time(), 240, "ran past the end");
    await say(player, {playerState:0, currentTime:240});
    await when(s => !s.playing);
    assert.equal(await time(), 240);
  }, {clock:true});

  each("requests made before the player is ready wait for it", async ({page, make, when, inner, log, state}) => {
    await make("quiet-queue");
    const player = await inner();
    await page.evaluate(() => {player.setRate(2); player.seek(200); player.setRate(.75); player.seek(48)});
    assert.deepEqual(await log(player), []);
    const early = await state();
    assert.deepEqual([early.ready,early.playing,early.time,early.rate], [false,false,48,.75]);
    await player.evaluate(() => fake.wake());
    await when(s => s.playing && s.time > 48.2);
    assert.deepEqual((await log(player)).slice(0,2), [["setPlaybackRate",.75],["seekTo",48,true]]);
    assert(await page.evaluate(() => heard.every(s => s.rate === (s === heard[0] ? 2 : .75) || s === heard[1])));
    assert(await page.evaluate(() => heard.slice(3).every(s => s.rate === .75 && s.time >= 47.7 && s.time < 50)));
    assert.equal(await player.evaluate(() => fake.rate), .75);
  });

  each("requests dropped before the first sound are made once more", async ({page, make, when, inner, log, say, flush}) => {
    await make("manual-drop");
    const player = await inner();
    await when(s => s.ready);
    await page.evaluate(() => {player.setRate(.5); player.seek(48)});
    await say(player, {playerState:1, currentTime:12, playbackRate:1});
    await when(s => s.playing);
    await flush(player);
    const wanted = [["setPlaybackRate",.5],["seekTo",48,true]];
    assert.deepEqual(await log(player), [...wanted,...wanted]);
    await say(player, {playerState:1, currentTime:48, playbackRate:.5});
    await say(player, {playerState:2, currentTime:48});
    await when(s => !s.playing);
    await say(player, {playerState:1, currentTime:20, playbackRate:1});
    const s = await when(s => s.playing);
    assert.deepEqual([s.rate,Math.floor(s.time)], [1,20], "the player's own controls lost to an old request");
    assert.equal((await log(player)).length, 4);
  });

  each("a pause during loading holds", async ({page, make, when, inner, log, say, flush, state}) => {
    await make("quiet-pause");
    let player = await inner();
    await page.evaluate(() => player.pause());
    await player.evaluate(() => fake.wake());
    await when(s => s.ready);
    await page.waitForTimeout(500);
    assert.equal((await state()).playing, false);
    assert.deepEqual(await log(player), [["pauseVideo"]]);
    // The player's own play button still works.
    await player.evaluate(() => fake.start());
    await when(s => s.playing);
    await page.waitForTimeout(300);
    assert.equal((await state()).playing, true);
    assert.equal((await log(player)).length, 1);
    await page.evaluate(() => player.destroy());
    await until(() => page.frames().length, n => n === 1);
    // Autoplay got in first: paused again, once.
    await make("manual-hold");
    player = await inner();
    await when(s => s.ready);
    await page.evaluate(() => player.pause());
    for (const playerState of [-1,3,1,2,1]) await say(player, {playerState});
    await flush(player);
    assert.deepEqual(await log(player), [["pauseVideo"],["pauseVideo"]]);
    assert.equal((await state()).playing, true);
  });

  each("a report already on its way does not undo a jump or a new speed", async ({page, make, when, inner, say, flush, state}) => {
    await make("manual-late");
    const player = await inner();
    await say(player, {playerState:1, currentTime:80, playbackRate:1, duration:240});
    await when(s => s.playing);
    await page.evaluate(() => {player.seek(60); player.setRate(.5)});
    await say(player, {playerState:1, currentTime:80.2, playbackRate:1});
    await flush(player);
    let s = await state();
    assert.deepEqual([s.time,s.rate,s.playing], [60,.5,true]);
    await say(player, {playerState:1, currentTime:60.1, playbackRate:.5});
    await say(player, {playerState:2, currentTime:60.1});
    s = await when(s => !s.playing);
    assert.deepEqual([s.time,s.rate], [60.1,.5]);
    // A request the player never honours gives way to what it reports.
    await say(player, {playerState:1, currentTime:60.1});
    await when(s => s.playing);
    await page.evaluate(() => {player.seek(200); player.setRate(2)});
    await page.clock.runFor(1100);
    await say(player, {playerState:1, currentTime:61, playbackRate:.5});
    s = await when(s => s.time < 100);
    assert.deepEqual([s.time,s.rate], [61,.5]);
  }, {clock:true});

  each("numbers are clamped and anything else is ignored", async ({page, make, when, inner, log, state}) => {
    await make();
    const player = await inner();
    await when(s => s.playing);
    await page.evaluate(() => {
      for (const v of [NaN,Infinity,-Infinity,"30",null,undefined,{}]) {player.seek(v); player.setRate(v)}
      player.pause();
    });
    await when(s => !s.playing);
    await page.evaluate(() => {player.seek(-5); player.seek(1e9); player.setRate(0); player.setRate(16)});
    assert.deepEqual([(await state()).time,(await state()).rate], [240,2]);
    await until(() => log(player), list => list.length >= 5);
    assert.deepEqual(await log(player), [["pauseVideo"],["seekTo",0,true],["seekTo",240,true],
      ["setPlaybackRate",.25],["setPlaybackRate",2]]);
  });

  each("a recording that can't be shown is blocked", async ({page, make, when, inner, flush, state}) => {
    for (const code of [2,5,100,101,150,153]) {
      await make("quiet-error");
      await (await inner()).evaluate(code => fake.send("onError",code), code);
      const s = await when(s => s.error);
      assert.deepEqual([s.error,s.playing], ["blocked",false], String(code));
      assert.equal(await page.evaluate(() => heard.at(-1).error), "blocked");
      await page.evaluate(() => player.destroy());
      await until(() => page.frames().length, n => n === 1);
    }
    await make("manual-fine");
    const player = await inner();
    await player.evaluate(() => fake.send("onError",7));
    await flush(player);
    assert.equal((await state()).error, null);
    // Playing after all clears it.
    await player.evaluate(() => {fake.send("onError",5); fake.info({playerState:-1})});
    await when(s => s.error === "blocked");
    await player.evaluate(() => fake.info({playerState:1, currentTime:3}));
    assert.equal((await when(s => s.playing)).error, null);
  });

  each("no answer in 12 seconds is a timeout, and a late answer clears it", async ({page, make, when, inner, state}) => {
    await make("quiet-later");
    const player = await inner();
    await page.clock.runFor(11900);
    assert.equal((await state()).error, null);
    await page.clock.runFor(200);
    assert.equal((await state()).error, "timeout");
    assert.equal(await page.evaluate(() => heard.at(-1).error), "timeout");
    await until(() => player.evaluate(() => fake.listening), n => n > 40);
    await player.evaluate(() => fake.wake());
    assert.equal((await when(s => s.ready)).error, null);
    await page.clock.runFor(100);
    await when(s => s.playing);
    await page.clock.runFor(13000);
    assert.equal((await state()).error, null);
  }, {clock:true});

  each("offline adds no frame", async ({page, context, outside, make, state}) => {
    const clean = await page.evaluate(() => live());
    await context.setOffline(true);
    await until(() => page.evaluate(() => navigator.onLine), on => !on);
    await make();
    assert.equal((await state()).error, "offline");
    assert.deepEqual(await page.evaluate(() => heard.map(s => s.error)), ["offline"]);
    await page.evaluate(() => {player.play(); player.pause(); player.seek(4); player.setRate(.5)});
    assert.deepEqual(await page.evaluate(() => live()), clean);
    // Closed before its first notice: nothing arrives.
    assert.equal(await page.evaluate(async () => {
      player.destroy();
      player.destroy();
      let calls = 0;
      window.IVSongPlayer(document.body, {video:"abcdefghijk", onState:() => calls++}).destroy();
      await new Promise(done => setTimeout(done,50));
      return calls;
    }), 0);
    assert.deepEqual(outside, []);
  });

  each("only the player's own frame and address are believed", async ({page, make, when, inner, flush, state, beside}) => {
    await make("manual-true");
    const player = await inner();
    await when(s => s.ready);
    const forged = direct ? JSON.stringify({event:"infoDelivery", info:{playerState:1,currentTime:77,playbackRate:2}}) :
      {interval:"recording", state:{player:1,time:77,rate:2,error:"blocked"}};
    // The right address in another frame, then a stranger's.
    for (const src of [direct ? tube + "/embed/other-other" : local + "host-page", "https://elsewhere.test/host-page"])
      await beside(src, frame => frame.evaluate(m => parent.postMessage(m,"*"), forged));
    await page.evaluate(m => {
      postMessage(m,"*");
      // The right frame, gone to another address.
      const source = document.querySelector("#stage iframe").contentWindow;
      dispatchEvent(new MessageEvent("message", {data:m, origin:"https://elsewhere.test", source}));
      dispatchEvent(new MessageEvent("message", {data:m, origin:"null", source:null}));
    }, forged);
    await flush(player);
    const s = await state();
    assert.deepEqual([s.playing,s.time,s.rate,s.error], [false,12,1,null]);
  });

  each("noise from the player changes nothing", async ({page, make, when, inner, flush, state}) => {
    await make("manual-loud");
    const player = await inner();
    await when(s => s.ready);
    await player.evaluate(() => {
      for (const text of ["", "{", "null", "7", "[]", '"infoDelivery"', "{}", '{"event":"infoDelivery"}', '{"event":"infoDelivery","info":null}',
        '{"event":"apiInfoDelivery","info":{"currentTime":50}}',
        '{"event":"infoDelivery","info":{"currentTime":"50","playbackRate":-1,"duration":null,"playerState":"1","availablePlaybackRates":"fast"}}'])
        fake.raw(text);
      fake.raw({event:"infoDelivery",info:{currentTime:50}});
      fake.raw({interval:"recording",state:{time:50}});
    });
    await flush(player);
    const s = await state();
    assert.deepEqual([s.playing,s.time,s.rate,s.duration,s.error], [false,12,1,240,null]);
  });

  each("closing leaves no frame, listener or timer", async ({page, make, when, inner}) => {
    const clean = await page.evaluate(() => live());
    assert.equal(clean.frames, 0);
    for (const moment of ["at once","loading","playing"]) {
      await make(moment === "loading" ? "quiet-close" : "abcdefghijk");
      if (moment === "loading") await inner();
      if (moment === "playing") await when(s => s.playing);
      const busy = await page.evaluate(() => live());
      assert.deepEqual([busy.frames,busy.listeners.includes("message")], [1,true]);
      if (moment !== "playing") assert(busy.timers > clean.timers);
      const calls = await page.evaluate(() => {
        const {time} = player.state();
        player.destroy();
        const count = heard.length;
        if (Math.abs(player.state().time - time) > .1) throw Error("the last position is lost");
        player.destroy();
        player.play(); player.pause(); player.seek(3); player.setRate(2);
        return count;
      });
      assert.deepEqual(await page.evaluate(() => live()), clean, moment);
      await page.waitForTimeout(400);
      assert.equal(await page.evaluate(() => heard.length), calls, "heard from after closing");
      assert.equal(await page.evaluate(() => player.state().playing), false);
      assert.deepEqual(await page.evaluate(() => live()), clean, moment);
    }
    // Two at a time, one closed: the other goes on.
    await make();
    await page.evaluate(() => window.first = player);
    await make("abcdefghij2", 60);
    await when(s => s.playing);
    await page.evaluate(() => first.destroy());
    await when(s => s.time > 61);
    assert.equal(await page.locator("iframe").count(), 1);
  });

  each("the player is never smaller than YouTube allows", async ({page, make}) => {
    await make();
    const box = await page.locator("#stage iframe").evaluate(f => [f.clientWidth,f.clientHeight]);
    assert(box.every(n => n >= 200), String(box));
  }, {width:120});
}

test("the bridge passes four commands and nothing else", async t => {
  const {page, make, inner, when, log, flush} = await open(t);
  await make("manual-gate");
  const player = await inner();
  await when(s => s.ready);
  await page.evaluate(to => {
    const at = (name,value) => ({interval:"recording", do:name, value});
    const messages = [null, 7, "play", {}, {do:"play"}, {interval:"other",do:"play"}, at("stopVideo"), at("loadVideoById","dQw4w9WgXcQ"),
      at("playVideo"), at("constructor"), at("__proto__"), at("constructor",1), at(["play"]), at("seek"), at("seek","30"), at("seek",NaN),
      at("seek",Infinity), at("seek",null), at("seek",[30]), at("rate","2"), at("rate",-Infinity), at("rate",{}),
      JSON.stringify({event:"command",func:"loadVideoById",args:["dQw4w9WgXcQ"],id:1,channel:"widget"}),
      at("seek",-3), at("seek",1e12), at("seek",31.25), at("rate",0), at("rate",99), at("rate",1.5), at("play"), at("pause")];
    for (const m of messages) document.querySelector("#stage iframe").contentWindow.postMessage(m, to);
  }, local.slice(0,-1));
  await until(() => log(player), list => list.some(x => x[0] === "pauseVideo"));
  await flush(player);
  assert.deepEqual(await log(player), [["seekTo",0,true],["seekTo",240,true],["seekTo",31.25,true],
    ["setPlaybackRate",.25],["setPlaybackRate",2],["setPlaybackRate",1.5],["playVideo"],["pauseVideo"]]);
});

test("the bridge believes only its own player", async t => {
  const {page, make, inner, when, state, flush, beside} = await open(t);
  await make("manual-gate");
  const player = await inner();
  await when(s => s.ready);
  const report = JSON.stringify({event:"infoDelivery", info:{playerState:1,currentTime:77,playbackRate:2}});
  // Another recording open on the same page, then a stranger.
  for (const src of [tube + "/embed/other-other", "https://elsewhere.test/host-page"])
    await beside(src, frame => frame.evaluate(m => parent.frames[0].postMessage(m,"*"), report));
  const bridge = page.frames().find(f => f.url().startsWith(local));
  await bridge.evaluate(data => dispatchEvent(new MessageEvent("message", {data, origin:"https://elsewhere.test", source:frames[0]})), report);
  await flush(player);
  const s = await state();
  assert.deepEqual([s.playing,s.time,s.rate], [false,12,1]);
});

test("the bridge listens only to the app", async t => {
  const {page, make, inner, when, log, beside} = await open(t);
  await make("manual-gate");
  const player = await inner();
  await when(s => s.ready);
  const command = {interval:"recording", do:"seek", value:99};
  // Another frame at the app's own address, then two at other addresses.
  for (const src of [base + "host-page", local + "host-page", "https://elsewhere.test/host-page"])
    await beside(src, frame => frame.evaluate(m => parent.frames[0].postMessage(m,"*"), command));
  await player.evaluate(m => parent.postMessage(m,"*"), command);
  const bridge = page.frames().find(f => f.url().startsWith(local));
  await bridge.evaluate(m => {
    dispatchEvent(new MessageEvent("message", {data:m, origin:"https://elsewhere.test", source:parent}));
    dispatchEvent(new MessageEvent("message", {data:m, origin:"null", source:null}));
  }, command);
  // A real command sent last arrives alone.
  await page.evaluate(() => player.seek(5));
  await until(() => log(player), list => list.length);
  assert.deepEqual(await log(player), [["seekTo",5,true]]);
});

test("without control=1 the page only plays, as before", async t => {
  const {page, outside} = await open(t);
  await page.evaluate(src => {
    window.said = [];
    addEventListener("message", e => said.push(e.data));
    const f = document.createElement("iframe");
    f.src = src;
    document.body.append(f);
  }, local + "recording.html#video=abcdefghijk&start=12");
  await until(() => outside.length, n => n === 1);
  const url = new URL(outside[0]);
  assert.equal(url.pathname + url.search, "/embed/abcdefghijk?" + new URLSearchParams({origin:local.slice(0,-1), playsinline:1, rel:0, autoplay:1, start:12}));
  const player = await until(async () => page.frames().find(f => f.url().startsWith(tube)), Boolean);
  await until(() => player.evaluate(() => Boolean(window.fake)).catch(() => false), Boolean);
  await page.evaluate(() => {
    for (const m of [{interval:"recording",do:"seek",value:30},{interval:"recording",do:"play"}]) frames[0].postMessage(m,"*");
  });
  await player.evaluate(() => fake.info({playerState:1, currentTime:5}));
  await page.waitForTimeout(700);
  assert.deepEqual(await player.evaluate(() => [fake.listening,fake.log.length]), [0,0]);
  assert.deepEqual(await page.evaluate(() => said), []);
});

test("a recording shown before a tap stays silent", async t => {
  const {page, outside, beside} = await open(t);
  for (const [hash,auto] of [["autoplay=0",null],["autoplay=1","1"],["autoplay=","1"]])
    await beside(local + "recording.html#video=abcdefghijk&start=4&control=1&" + hash, async () => {
      const player = await until(async () => page.frames().find(f => f.url().startsWith(tube)), Boolean);
      assert.equal(new URL(player.url()).searchParams.get("autoplay"), auto);
      assert.equal(new URL(player.url()).searchParams.get("start"), "4");
    });
  assert.equal(outside.length, 3);
});

test("the bridge opens for the app alone, with a proper video id", async t => {
  const {page, outside, beside} = await open(t);
  const none = async frame => assert.equal(await frame.evaluate(() => document.querySelectorAll("iframe").length), 0);
  for (const hash of ["video=short&start=0&control=1", "video=abcdefghijk&start=-1&control=1", "video=abcdefghij/&start=1&control=1", "control=1"])
    await beside(local + "recording.html#" + hash, none);
  await beside(base + "recording.html#video=abcdefghijk&start=1&control=1", none);
  await page.goto(local + "host-page");
  await beside(local + "recording.html#video=abcdefghijk&start=1&control=1", none);
  await page.goto(local + "recording.html#video=abcdefghijk&start=1&control=1");
  await none(page.mainFrame());
  assert.deepEqual(outside, []);
});
