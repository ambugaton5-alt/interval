// Record only the two output buses of this disposable app instance.
const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path");
const capture=require("../../../../tests/common_capture.cjs");
const dir=process.argv[2];
(async()=>{
  const browser=await chromium.launch({channel:"chrome",args:["--disable-webgl","--mute-audio"]});
  try {
    const p=await browser.newPage({viewport:{width:1100,height:790},serviceWorkers:"block",permissions:[]});
    await p.addInitScript(()=>{
      localStorage.setItem("interval.tour.v1","done");
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(dest,...other){
        if(dest===this.context.destination && this instanceof DynamicsCompressorNode) window.scoreBus=this;
        return connect.call(this,dest,...other);
      };
    });
    await p.goto("http://127.0.0.1:41732/#/library?tab=lessons&tess=finger");
    await p.locator('[data-k="tess-show"]').click();
    await p.waitForSelector(".ts-hit");
    await p.locator('[data-k="tess-play"]').click();
    await p.evaluate(()=>{
      const gate=IntervalBand.transport.outputGate,comp=window.scoreBus;
      if(!comp || comp.context!==gate.context) throw Error("Clocks differ");
      gate.connect=function(node){comp.connect(node);return AudioNode.prototype.connect.call(this,node);};
      gate.disconnect=function(node){comp.disconnect(node);return AudioNode.prototype.disconnect.call(this,node);};
      const old=interval.audio.playScore;
      interval.audio.playScore=function(score,opts){
        const start=opts.onStart;
        opts.onStart=clock=>{
          start(clock);
          window.timed=()=>score.map(({at,len,words,label,mode,str,midi,index})=>({
            t:performance.timeOrigin+IntervalFeel.clock.heardAt(clock.context,clock.start+at*clock.secondsPerBeat),dur:len*clock.secondsPerBeat,
            words,label,mode,str,midi,index
          }));
        };
        return old.call(this,score,opts);
      };
    });
    const finish=await capture(p,dir),t=Date.now();
    await p.locator('[data-k="tess-voice"]').click();
    await p.waitForSelector(".ts-caption:not(:empty)");
    await p.waitForFunction(()=>!interval.audio.isPlaying(),null,{timeout:40000});
    const cues=(await p.evaluate(()=>timed())).map(e=>({...e,t:(e.t-t)/1000}));
    await finish([t,Date.now()]);
    fs.writeFileSync(path.join(dir,"cues.json"),JSON.stringify(cues));
    console.log(cues.filter(e=>e.words||e.label));
  } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
