// Run against assets extracted from the actual APK, using a disposable mobile Chrome profile.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const dir = path.resolve(process.argv[2], "assets");
const origin = "https://interval.localhost";
(async () => {
  const browser = await chromium.launch({channel: "chrome"});
  try {
    const page = await browser.newPage({isMobile: true, hasTouch: true, viewport:{width:390,height:844}});
    const errors = [];
    page.on("pageerror", err => errors.push(String(err)));
    await page.route("**/*", route => {
      const u = new URL(route.request().url());
      const disk = path.join(dir, "www", u.pathname);
      if (u.origin !== origin || !fs.existsSync(disk)) {
        if (u.pathname !== "/favicon.ico") errors.push(u.href);
        return route.abort();
      }
      return route.fulfill({path:disk});
    });
    await page.addInitScript(() => localStorage.setItem("interval.tour.v1","done"));
    await page.goto(origin + "/index.html#/stand");
    for (const route of ["stand","fretboard","library","library/E07","practice","jam"]) {
      await page.evaluate(r => location.hash = "#/" + r, route);
      await page.waitForFunction(place => {
        const el = document.querySelector(".iv-place:not([hidden])");
        return el?.dataset.place === place && el.innerText.length > 15;
      },route.split("/")[0]);
      console.log("Loaded", route);
    }
    await page.waitForFunction(() => window.IVJam?.snapshot()?.song);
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
          if (data === "end") return resolve(size);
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
    assert.deepEqual(errors,[]);
    console.log("Packaged web content passed offline mobile Chrome checks");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
