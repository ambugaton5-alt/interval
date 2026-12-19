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
const lessons = Object.keys(bodies).filter(id => /^FS\d+$/.test(id)).sort();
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
        necks: [...document.querySelectorAll(".iv-prose .iv-lab, .iv-prose .iv-ln-fig")].filter(f => !f.querySelector("svg")).length,
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      assert.deepEqual({lab:got.lab, lens:got.lens, tool:got.tool}, want, `${id}: the page does not hold every lab, figure and tool card the lesson asks for`);
      assert.equal(got.necks, 0, `${id}: a lab or figure is on the page with no neck drawn in it`);
      assert(got.sideways <= 1, `${id}: the page scrolls sideways by ${got.sideways}px`);
      assert.deepEqual(problems, []);
    });
  }
}
