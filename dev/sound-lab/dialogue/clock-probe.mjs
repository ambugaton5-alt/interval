// Synthetic scheduler probe, not a player or audio-device latency test.
// Run from the checkout with Playwright on NODE_PATH. --stall delays
// main-thread input processing once, across the first reply deadline.
// --reserve holds all answers back an extra 50 ms, never reading ahead.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {jam} from './jam.mjs';
import {jamBars,phrases} from './experiment.mjs';
import {edges,replay} from './director.mjs';

const {chromium}=createRequire(import.meta.url)('playwright');
const {tempo,marks}=await jam({passes:1});
const bars=jamBars({marks}).slice(0,7);
const messages=edges(phrases.slice(0,3).flatMap((phrase,i)=>phrase.map(([slot,n,d],j)=>({
  id:'question/'+i+'/'+j,beat:i*8+slot/4,n,d,v:[.72,.62,.79,.74,.67,.7][j]
}))));
const stall=process.argv.includes('--stall');
const reserveMs=process.argv.includes('--reserve')?50:0;
const browser=await chromium.launch({channel:'chrome',headless:true,
  args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});

try {
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  // Use a secure origin for AudioWorklet, serving only these in-memory files.
  const origin='https://interval.invalid';
  const files=new Map([['/dialogue/director.mjs','director.mjs'],['/trio/chart.mjs','../trio/chart.mjs']]);
  await page.route('**/*',route=>{
    const {origin:host,pathname}=new URL(route.request().url());
    if(host!==origin)return route.abort();
    if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Clock</title>'});
    if(!files.has(pathname))return route.abort();
    return route.fulfill({contentType:'text/javascript',body:readFileSync(new URL(files.get(pathname),import.meta.url))});
  });
  await page.goto(origin+'/');
  const result=await page.evaluate(async({bars,messages,tempo,stall,reserveMs})=>{
    const {Dialogue}=await import('/dialogue/director.mjs');
    const player=new Dialogue();
    const ctx=new AudioContext({sampleRate:48000,latencyHint:'interactive'});
    const rate=ctx.sampleRate,period=rate*60/tempo;
    const observed=[];
    // Detect the first non-silent frame of each synthetic answer in the
    // render thread. Never copy the input to the worklet's silent output.
    const code=`class Meter extends AudioWorkletProcessor {
      last=-Infinity;
      process([input]) {
        const x=input[0];
        if(x)for(let i=0;i<x.length;i++)if(Math.abs(x[i])>1e-6) {
          if(currentFrame+i-this.last>64)this.port.postMessage(currentFrame+i);
          this.last=currentFrame+i;
        }
        return true;
      }
    }
    registerProcessor('silent-clock',Meter);`;
    const module=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    try{
      await ctx.audioWorklet.addModule(module);
      const meter=new AudioWorkletNode(ctx,'silent-clock');
      meter.port.onmessage=({data})=>observed.push(data);
      meter.connect(ctx.destination);
      await ctx.resume();
      const frame=()=>Math.round(ctx.currentTime*rate);
      const start=frame()+Math.round(.16*rate);
      const at=beat=>start+Math.round(period*beat);
      const ms=frames=>frames*1000/rate;
      const begin=performance.now();
      let previous=begin,maxGap=0,maxDelay=0,next=0,tick=0,paused=false;
      const notes=[],trace=[],commits=[];
      while(frame()<at(24)+.1*rate) {
        const wall=performance.now();
        if(wall-begin>30000)throw Error('Audio clock stopped advancing');
        maxGap=Math.max(maxGap,wall-previous);
        previous=wall;
        const now=frame();
        if(stall&&!paused&&now>=at(4)-.010*rate){
          paused=true;
          await new Promise(resolve=>setTimeout(resolve,90));
          continue;
        }
        // Dispatch in timestamp order. Only due edges enter Dialogue,
        // including exact ties before the tick. Never send attack lengths.
        while(tick<96&&at(tick/4)<=now) {
          while(next<messages.length&&messages[next].beat<=tick/4)
            player.input(messages[next++]);
          const beat=tick/4,index=Math.floor(tick/16);
          maxDelay=Math.max(maxDelay,ms(now-at(beat)));
          const {action,note}=player.tick(bars[index],tick%16,bars[index+1]);
          trace.push({beat,action});
          tick++;
          if(!note)continue;
          notes.push(note);
          const target=at(note.beat)+Math.round((note.ms+reserveMs)*rate/1000);
          const length=Math.round(note.d*period/4);
          const buffer=ctx.createBuffer(1,length,rate),x=buffer.getChannelData(0);
          const omega=2*Math.PI*440*2**((note.n-69)/12)/rate;
          for(let j=0;j<length;j++)x[j]=.01*note.v*Math.cos(omega*j)*Math.exp(-3*j/length);
          const source=new AudioBufferSourceNode(ctx,{buffer});
          source.connect(meter);
          const issued=frame();
          source.start(Math.max(issued,target)/rate);
          commits.push({id:note.id,target,issued,marginMs:ms(target-issued)});
        }
        while(next<messages.length&&at(messages[next].beat)<=now)
          player.input(messages[next++]);
        await new Promise(resolve=>setTimeout(resolve,3));
      }
      return {rate,elapsedMs:performance.now()-begin,maxGapMs:maxGap,maxTickDelayMs:maxDelay,
        received:next,trace,notes,commits,observed};
    }finally{
      URL.revokeObjectURL(module);
      await ctx.close();
    }
  },{tempo,bars,messages,stall,reserveMs});
  const {received,trace,notes,commits,observed,...timing}=result;
  const expected=replay(bars.slice(0,6),messages,{nextBar:bars[6]});
  assert.equal(received,messages.length);
  assert.deepEqual(trace,expected.trace);
  assert.deepEqual(notes,expected.events);
  assert.deepEqual(notes.map(n=>n.bar),[2,2,2,6]);
  assert.equal(trace.find(x=>x.beat===12).action,'yield');
  assert.equal(trace.find(x=>x.beat===20.5).action,'yield');
  assert.equal(observed.length,commits.length);
  const attacks=commits.map((c,i)=>({...c,actual:observed[i],errorFrames:observed[i]-c.target}));
  console.log(JSON.stringify({chrome:browser.version(),tempo,stall,reserveMs,received,ticks:trace.length,...timing,
    lateSubmissions:attacks.filter(a=>a.marginMs<0).length,
    missedAttacks:attacks.filter(a=>a.errorFrames!==0).length,attacks},null,2));
} finally { await browser.close(); }
