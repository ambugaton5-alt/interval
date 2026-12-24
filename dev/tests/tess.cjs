// Run with Playwright on NODE_PATH. All profiles are disposable.
const {test,before,after} = require("node:test");
const assert = require("node:assert/strict");
const {chromium} = require("playwright");
const {spawn} = require("node:child_process");
const {once} = require("node:events");
const path = require("node:path");
const fs = require("node:fs");
let server, browser, base;
const shots = process.env.IV_SHOTS;
before(async()=>{
  server=spawn(process.execPath,["dev/tools/serve.mjs","0"],{windowsHide:true});
  base=(await once(server.stdout,"data"))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  // The studio draws DOM and SVG. Leave the unrelated full-neck WebGL
  // renderer out of this suite, except when explicitly testing the two together.
  browser=await chromium.launch({channel:"chrome",args:["--mute-audio",...(process.env.IV_TESS_GPU?[]:["--disable-webgl"])]});
});
after(async()=>{await browser?.close();server?.kill()});
const k = key=>'[data-k="tess-'+key+'"]';
const tap = (p,key)=>p.locator(k(key)).click();
const shot = (p,label)=>shots && p.screenshot({path:path.join(shots,label+".png")});
async function fresh(t,width=1366,height=805,route="#/library?tab=lessons"){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,permissions:[],serviceWorkers:"block"});
  p.setDefaultTimeout(15000);
  p.setDefaultNavigationTimeout(30000);
  const errors=[];
  p.on("pageerror",e=>{console.error(e);errors.push(e.message)});
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(dark=>{
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dest,...other){
      if(dest===this.context.destination && this instanceof DynamicsCompressorNode) window.scoreBus=this;
      return connect.call(this,dest,...other);
    };
    localStorage.setItem("interval.tour.v1","done");
    if(dark)localStorage.setItem("interval.prefs.v1",JSON.stringify({theme:"dark"}));
    Object.defineProperty(navigator,"mediaDevices",{value:undefined});
  },width===375);
  await p.goto(base+route,{waitUntil:"domcontentloaded"});
  await p.waitForSelector(".iv-tess");
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
test("Reference opens first. Chord charts, circle changes and answers are available without quizzes",async t=>{
  const p=await fresh(t,375,720,"#/library");
  assert.equal(await p.locator('[data-k="ref-chip-all"]').getAttribute("aria-pressed"),"true");
  for (const [id,fact] of [["E03","Am7 is A"],["E07","neighbours sit a perfect fifth apart"],["B04","Lift your ring finger"],["B02R","marks over strings 5 and 1"]]) {
    await p.goto(base+"#/library/"+id);
    await p.locator(".iv-prose p").filter({hasText:fact}).first().waitFor();
    assert.equal(await p.locator(".iv-prose :is(details.iv-check,[data-tool=practice])").count(),0);
    if(id==="E03") await p.locator('[data-k="lib-ho-compare"]').waitFor();
    if(id==="E07") await p.locator('[data-tool-id="e07-wheel-diff"] .iv-tool-lead').filter({hasText:"C, which rises to C♯"}).waitFor();
    if(id==="B04") assert.deepEqual(await p.locator('[data-tool=play] .iv-tool-sym').allTextContents(),["Em","Am","Em","Am"]);
    if(id==="B02R") await p.locator('[data-tool=chords] [data-sym="Am"] figcaption').waitFor();
  }
});
test("Sound comparisons fit on a phone and a desk. All examples are available immediately",async t=>{
  for(const [w,h] of [[1366,805],[375,720],[320,640]]){
    const p=await fresh(t,w,h);
    assert.equal(await p.evaluate(()=>performance.getEntriesByType("resource").filter(e=>/tess\.js|inst\/tess/.test(e.name)).length),0);
    await shot(p,w+"-shelf");
    await tap(p,"open");
    await p.waitForSelector(k("play"));
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await shot(p,w+"-finger");
    assert.equal(await p.locator(".ts-dot:not(:empty)").count(),6);
    assert.equal(await p.locator(".ts-pick .ts-dot").textContent(),"G♯");
    assert.match(await p.locator(".ts-aside p").innerText(),/G♯ to G on string 3/);
    assert.equal(await p.locator(".ts-choices button").count(),3);
    assert.equal(await p.locator('[data-k="tess-show"],[data-k="tess-next"]').count(),0);
    await watch(p);
    await tap(p,"s3");
    await p.waitForSelector(".ts-hit");
    await shot(p,w+"-solo");
    assert.deepEqual(await p.evaluate(()=>scores.at(-1).filter(n=>n.midi).map(n=>n.midi)),[56,55]);
    for(const id of ["match","anchor","time","finger"]){
      await tap(p,id);
      const overflow=await p.locator(".ts-frame").evaluate(el=>[...el.querySelectorAll("button,select,a")].filter(b=>b.scrollWidth>b.clientWidth+2||b.getBoundingClientRect().right>el.getBoundingClientRect().right+1).map(x=>x.dataset.k||x.tagName));
      assert.deepEqual(overflow,[],w+" "+id+" "+overflow);
      await shot(p,w+"-"+id);
    }
    await tap(p,"close");
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),"tess-open");
  }
});

// Optional recording taps the two outputs of this disposable page only.
async function record(p,voice) {
  const dir=path.join(process.env.IV_TESS_TAKES,voice);
  fs.mkdirSync(dir,{recursive:true});
  await p.evaluate(async ()=>{
    IntervalBand.unlock();
    while(!IntervalBand.primeVoice()) await new Promise(r=>setTimeout(r,20));
    const gate=IntervalBand.transport.outputGate, comp=window.scoreBus;
    if(!comp || comp.context!==gate.context) throw Error("No shared clock");
    gate.connect=function(node){comp.connect(node);return AudioNode.prototype.connect.call(this,node);};
    gate.disconnect=function(node){comp.disconnect(node);return AudioNode.prototype.disconnect.call(this,node);};
  });
  return require("./common_capture.cjs")(p,dir);
}
async function watch(p) {
  await p.evaluate(()=>{
    const audio=interval.audio, run=audio.playScore;
    window.scores=[];
    audio.playScore=function(events,o){
      scores.push(events.map(({at,end,len,midi,str,words,drum,speech})=>({at,end,len,midi,str,words,drum,seconds:speech?.duration})));
      return run.call(this,events,o);
    };
  });
}
for(const voice of ["B","A"]) test("Tess "+voice+" leaves space for the guitar",async t=>{
  const p=await fresh(t,1280,810,"?tessCast=1#/library?tab=lessons&tess=finger");
  await p.waitForSelector(k("play"));
  await watch(p);
  await p.locator(".ts-controls select").selectOption(voice);
  await p.locator(".ts-aside h2").click();
  const finish=process.env.IV_TESS_TAKES && await record(p,voice);
  const start=Date.now();
  await tap(p,"voice");
  await p.waitForFunction(()=>document.querySelector(".ts-caption")?.textContent.includes("third"));
  await shot(p,voice+"-intro");
  const take=await p.evaluate(()=>scores.at(-1));
  const lines=take.filter(e=>e.seconds), notes=take.filter(e=>e.midi);
  assert.deepEqual(notes.map(n=>n.midi),[40,47,52,56,59,64,40,47,52,55,59,64]);
  assert.equal(lines.length,1);
  assert.ok(lines[0].at+lines[0].len<notes[0].at);
  if (voice==="B" || finish){
    await p.waitForSelector(".ts-hit");
    await p.waitForFunction(()=>document.querySelector(".ts-cue").textContent.includes("Em · G"));
    assert.equal(await p.locator(".ts-dot:not(:empty)").count(),6);
    assert.equal(await p.locator(".ts-pick .ts-dot").textContent(),"G");
    if (finish) {
      await p.waitForFunction(()=>!interval.audio.isPlaying(),null,{timeout:11000});
      await finish([start,Date.now()]);
    }
  }
  if(!finish) await tap(p,"play");
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
  await tap(p,"omit");
  const omitted=await p.evaluate(()=>scores.at(-1).filter(n=>n.midi).map(n=>n.midi));
  assert.deepEqual(omitted,[40,47,52,59,64,40,47,52,59,64]);
  await tap(p,"voice");
  await p.waitForFunction(()=>document.querySelector(".ts-caption").textContent.includes("third"));
  await tap(p,"rate");
  await p.waitForFunction(()=>document.querySelector(".ts-caption").textContent.includes("third"));
  await tap(p,"example-1");
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
  await tap(p,"s2");
  assert.deepEqual(await p.evaluate(()=>scores.at(-1).filter(n=>n.midi).map(n=>n.midi)),[61,60]);
  await tap(p,"example-2");
  await tap(p,"s1");
  assert.deepEqual(await p.evaluate(()=>scores.at(-1).filter(n=>n.midi).map(n=>n.midi)),[66,65]);
});
test("Same pitch, open melody and the missing bar",async t=>{
  const p=await fresh(t,1200,800,"#/library/B09");
  await tap(p,"open");
  await p.waitForSelector(k("example-3"));
  await watch(p);
  const pitches=async()=>p.evaluate(()=>scores.at(-1).filter(n=>n.midi).map(n=>n.midi));
  for (const [i,pitch] of [55,59,60,64].entries()){
    await tap(p,"example-"+i);
    assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
    assert.equal(await p.locator(".ts-pick").count(),2);
    await tap(p,"play");
    await p.waitForFunction(n=>scores.length>n,i);
    assert.deepEqual(await pitches(),[pitch,pitch]);
  }
  await tap(p,"anchor");
  await tap(p,"top");
  assert.deepEqual(await pitches(),[64,64,64]);
  await tap(p,"under");
  assert.ok(!(await pitches()).includes(64));
  await tap(p,"example-1");
  await tap(p,"top");
  assert.deepEqual(await pitches(),[55,55,55]);
  await tap(p,"time");
  assert.equal(await p.locator(k("voice")).isVisible(),false);
  assert.equal(await p.locator(k("one")).count(),0);
  await tap(p,"play");
  assert.deepEqual(await p.evaluate(()=>scores.at(-1).filter(n=>n.drum).map(n=>n.at)),[0,1,2,3,8]);
  await p.waitForFunction(()=>document.querySelector(".ts-cue").textContent.includes("Silent bar 1"));
  assert.equal(await p.locator(".ts-lit").isVisible(),true);
  await tap(p,"example-1");
  await tap(p,"play");
  assert.deepEqual(await p.evaluate(()=>scores.at(-1).filter(n=>n.drum).map(n=>n.at)),[0,1,2,3,12]);
  await tap(p,"tool-0");
  await p.waitForURL(/library\/E04/);
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
});
test("Stop through a pending speech download and navigate back to an open comparison",async t=>{
  const p=await fresh(t,1366,805,"#/library/B08");
  await tap(p,"open");
  await p.waitForSelector(k("voice"));
  await p.route("**/inst/tess/*.mp3",async route=>{
    await new Promise(r=>setTimeout(r,500));
    await route.continue().catch(()=>{});
  });
  await tap(p,"voice");
  await tap(p,"play");
  await p.waitForTimeout(800);
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
  assert.equal(await p.locator(k("tool-0")).getAttribute("href"),"#/practice/compare?root=E&from=maj&to=min");
  await tap(p,"tool-1");
  await p.waitForURL(/library\/chords\/E/);
  await p.goBack();
  await p.waitForSelector(k("omit"));
});

test("Every voice clip decodes. Spoken explanations and comparisons share the score clock",async t=>{
  const p=await fresh(t,1280,810,"#/library?tab=reference");
  await tap(p,"open");
  await p.waitForSelector(k("play"));
  await watch(p);
  const bank=await p.evaluate(async()=>{
    const lines=await (await fetch("inst/tess/v1.json")).json();
    const stats=[];
    for(const row of Object.values(lines)) for(const key of ["A","B"]){
      const b=await interval.audio.decodeSpeech(await (await fetch("inst/tess/"+row[key])).arrayBuffer());
      const data=b.getChannelData(0);
      stats.push([b.duration,data.reduce((max,n)=>Math.max(max,Math.abs(n)),0)]);
    }
    return stats;
  });
  assert.equal(bank.length,36);
  assert.ok(bank.every(([s,peak])=>s>1 && s<12 && peak>.01 && peak<1));
  for(const id of ["match","anchor"]){
    await tap(p,id);
    await tap(p,"voice");
    await p.waitForFunction(()=>!!document.querySelector(".ts-caption").textContent);
    const score=await p.evaluate(()=>scores.at(-1));
    assert.equal(score.filter(e=>e.seconds).length,1);
    assert.ok(!score.some(e=>e.words?.includes("?")));
    const music=score.filter(e=>e.drum||e.midi);
    assert.equal(music.length,{match:2,anchor:16}[id]);
    for(const e of score.filter(e=>e.seconds))
      assert.ok(music.every(n=>e.at>=n.at+n.len || e.at+e.len<=n.at));
    await tap(p,"play");
  }
  await p.route("**/inst/tess/*.mp3",r=>r.abort());
  await tap(p,"voice");
  await p.waitForFunction(()=>document.querySelector(".ts-status").textContent.includes("couldn’t load"));
  await tap(p,"play");
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),true);
  await tap(p,"close");
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
});
