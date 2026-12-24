// Lesson recordings at the desktop app's address and elsewhere. External traffic is intercepted.
const {before, after, test} = require("node:test");
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const {chromium} = require("playwright");
const lessons = [["BTS-CREEP","XFkzRNyygfk",19],["BTS-MIAB","MbXWrmQW-OE",34]];
let base, browser, server;
before(async () => {
  server = spawn(process.execPath, ["dev/tools/serve.mjs","0"], {windowsHide:true});
  base = (await once(server.stdout,"data"))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:"chrome", args:["--mute-audio","--disable-webgl"]});
});
after(async () => {await browser?.close(); server?.kill()});

async function open(t, app, id) {
  const page = await browser.newPage({viewport:{width:1366,height:900}, serviceWorkers:"block"});
  const local = base.replace("127.0.0.1","localhost"), errors = [];
  page.setDefaultTimeout(9000);
  page.on("pageerror", e => errors.push(e.message));
  t.after(async () => {await page.close(); assert.deepEqual(errors, [])});
  await page.route(/^https?:/, route => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith(local)) return route.continue();
    // Keep every command the player receives where the test can read it.
    return route.fulfill({contentType:"text/html", body:"<script>window.got=[];addEventListener('message',e=>got.push(e.data))</script>"});
  });
  await page.addInitScript(() => localStorage.setItem("interval.tour.v1","done"));
  await page.goto(app + "#/library/" + id, {waitUntil:"domcontentloaded"});
  const frame = page.locator("iframe.iv-yt-frame");
  await frame.scrollIntoViewIfNeeded();
  return {page, frame};
}

for (const [id, video, second] of lessons) {
  test(id + " plays through localhost in the desktop app", async t => {
    const {page, frame} = await open(t, base, id);
    const outer = new URL(await frame.getAttribute("src"));
    assert.equal(outer.hostname, "localhost");
    assert.equal(outer.pathname, "/recording.html");
    const player = frame.contentFrame().locator("iframe");
    const embed = async () => {await player.waitFor(); return new URL(await player.getAttribute("src"))};
    let url = await embed();
    assert.equal(url.pathname, "/embed/" + video);
    assert.equal(url.searchParams.get("origin"), outer.origin);
    assert.notEqual(url.searchParams.get("autoplay"), "1", "nothing sounds before a tap");
    for (let i = 0; i < 2; i++) {
      const before = await frame.getAttribute("src");
      await page.locator('[data-k="yt-cp-' + video + '-1"]').click();
      assert.notEqual(await frame.getAttribute("src"), before, "a second tap jumps again");
      await frame.contentFrame().locator('iframe[src*="start=' + second + '"]').waitFor();
      url = await embed();
      assert.equal(url.searchParams.get("start"), String(second));
      assert.equal(url.searchParams.get("autoplay"), "1");
    }
    // The tap above may still be replacing the player, so ask whichever frame is live now.
    const until = Date.now() + 9000;
    let paused = false;
    while (!paused && Date.now() < until) {
      await page.evaluate(() => dispatchEvent(new CustomEvent("ivl-notes", {detail:{midis:[60]}})));
      await page.waitForTimeout(100);
      for (const inner of page.frames().filter(x => x.url().includes("/embed/" + video)))
        paused ||= await inner.evaluate(() => !!window.got?.some(m => String(m).includes("pauseVideo"))).catch(() => false);
    }
    assert(paused, "a note from Interval pauses the lesson recording");
  });
  test(id + " keeps the direct player elsewhere", async t => {
    const {frame} = await open(t, base.replace("127.0.0.1","localhost"), id);
    const url = new URL(await frame.getAttribute("src"));
    assert.equal(url.origin, "https://www.youtube-nocookie.com");
    assert.equal(url.pathname, "/embed/" + video);
    assert.equal(url.searchParams.get("autoplay"), null);
  });
}
