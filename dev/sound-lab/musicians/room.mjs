// Local comparison of the actual Jam prints. No source recordings or network.
import {readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const ffmpeg=process.env.FFMPEG||'ffmpeg';
const render=(args)=>{
  const p=spawnSync(ffmpeg,['-nostdin','-hide_banner',...args],{encoding:'utf8',windowsHide:true});
  if(p.status!==0)throw Error(p.stderr||p.error?.message);
  return p.stderr;
};
const measure=file=>{
  const log=render(['-i',file,'-af','loudnorm=I=-23:TP=-1:LRA=12:print_format=json','-f','null','-']);
  const a=JSON.parse(log.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  return [+a.input_i,+a.input_tp];
};
export function matchedTake(base,title,id,name) {
  const wav=base+'.wav',mp3=base+'.mp3';
  const duration=(readFileSync(wav).length-44)/192000;
  const [loud,peak]=measure(wav);
  const gain=-23-loud;
  assert.ok(peak+gain<-1);
  render(['-y','-i',wav,'-af','volume='+gain+'dB,afade=t=out:st='+(duration-.06)+':d=0.055',
    '-codec:a','libmp3lame','-b:a','256k','-metadata','title='+title+' · '+name,'-metadata','artist=Interval',mp3]);
  const [level,tp]=measure(mp3);
  console.log(title,id,level,tp);
  assert.ok(Math.abs(level+23)<.6 && tp<-.9);
  return {id,name,data:readFileSync(mp3).toString('base64')};
}
function listen(trials){
  const $=id=>document.getElementById(id);
  let session,choice,ctx,now,offset=0,origin=0,seq=0,frame,active=false;
  const buffers=new Map();
  function decode(t){
    if(!buffers.has(t)){
      const bytes=Uint8Array.from(atob(t.data),c=>c.charCodeAt(0));
      buffers.set(t,ctx.decodeAudioData(bytes.buffer));
    }
    return buffers.get(t);
  }
  const clock=()=>now ? Math.max(0,ctx.currentTime-origin) : offset;
  function fade(){
    if(!now)return;
    const t=ctx.currentTime;
    now.vol.gain.cancelScheduledValues(t);
    now.vol.gain.setValueAtTime(now.vol.gain.value,t);
    now.vol.gain.linearRampToValueAtTime(0,t+.018);
    now.source.stop(t+.022);
    now=null;
  }
  function stop(end){
    ++seq;
    offset=end?0:clock();
    active=false;
    fade();
    draw();
  }
  async function start(){
    const id=++seq;
    active=true;
    ctx ||= new AudioContext();
    $('play').textContent='Pause';
    try{
      await ctx.resume();
      const data=await decode(session.takes[choice]);
      if(id!==seq)return;
      const at=clock();
      fade();
      const source=ctx.createBufferSource(),vol=ctx.createGain();
      source.buffer=data;
      source.connect(vol).connect(ctx.destination);
      const t=ctx.currentTime;
      vol.gain.setValueAtTime(0,t);
      vol.gain.linearRampToValueAtTime(1,t+.016);
      offset=at>=data.duration?0:at;
      origin=t-offset;
      source.onended=()=>{if(id===seq)stop(true)};
      source.start(t,offset);
      now={source,vol};
      draw();
    }catch(e){
      if(id===seq){stop(true);$('tip').textContent='Audio unavailable. Open this file in a browser with MP3 playback.'}
    }
  }
  function draw(){
    cancelAnimationFrame(frame);
    if(!session)return;
    const sec=clock(),bar=Math.min(session.bars.length-1,Math.floor((sec+1e-5)*session.tempo/240));
    const take=session.takes[choice];
    const part=session.section ? Math.floor(bar/session.section) : 0;
    const turn=take.trade || take.id==='twos' ? (bar%4<2?'Keys':'Player') :
      session.section ? ((session.showSection || session.takes.length===1) && take.labels ? take.labels[part] : 'Pass '+(part+1)) : take.name;
    $('time').textContent=Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
    $('cue').textContent=turn+' · Bar '+(bar+1);
    $('play').textContent=active?'Pause':'Play';
    const start=part*(session.section||0);
    if (session.section && $('bars').dataset.start!==String(start)){
      $('bars').dataset.start=String(start);
      const score=session.bars.slice(start,start+session.section);
      mark('sections',part);
      for(const [j,b] of Array.from($('bars').children).entries()){
        b.removeAttribute('aria-current');
        b.textContent=spell(score[j]);
        b.setAttribute('aria-label','Bar '+(start+j+1)+' '+b.textContent);
        b.onclick=()=>seek(start+j);
      }
    }
    const bars=$('bars').children;
    if(!bars[bar-start]?.hasAttribute('aria-current')) {
      for(const b of bars)b.removeAttribute('aria-current');
      bars[bar-start]?.setAttribute('aria-current','true');
    }
    if(active)frame=requestAnimationFrame(draw);
  }
  function group(id,labels,on){
    $(id).replaceChildren(...labels.map((label,i)=>{
      const b=document.createElement('button');
      b.textContent=label;
      b.onclick=()=>on(i);
      return b;
    }));
  }
  function mark(id,i){Array.from($(id).children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}
  function seek(i){
    const resume=active;
    stop(true);
    offset=i*240/session.tempo;
    if(resume)start();
    draw();
  }
  const spell=s=>s.replaceAll('#','♯').replace(/([A-G])b/g,'$1♭');
  function sections(){
    $('sections').hidden=!session.section;
    if(!session.section)return;
    delete $('bars').dataset.start;
    const labels=session.takes[choice].labels||['Opening','Space','Answer','Return'];
    group('sections',labels,k=>seek(k*session.section));
    $('tip').textContent=session.takes[choice].hint||session.hint;
  }
  function scene(i){
    stop(true);
    buffers.clear();
    session=trials[i];
    choice=0;
    mark('songs',i);
    $('title').textContent=session.title;
    $('summary').textContent=session.voice+' · '+session.key+' '+(session.mode||'major')+' · '+session.tempo+' bpm';
    $('tip').textContent=session.hint;
    $('takes').hidden=session.takes.length===1;
    group('takes',session.takes.map(t=>t.name),k=>{
      if(k===choice)return;
      choice=k;
      mark('takes',k);
      sections();
      if(active)start();
      draw();
    });
    mark('takes',0);
    group('bars',session.bars.slice(0,session.section||session.bars.length).map(spell),seek);
    sections();
    Array.from($('bars').children).forEach((b,i)=>b.setAttribute('aria-label','Bar '+(i+1)+' '+b.textContent));
    draw();
  }
  group('songs',trials.map(t=>t.tab),scene);
  $('play').onclick=()=>active?stop(false):start();
  $('restart').onclick=()=>seek(0);
  scene(0);
}
export function writeRoom(file,trials,version) {
const page=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interval · Jam listening room</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#28241e;background:#efece4;font:16px/1.45 system-ui,sans-serif}
main{width:min(100%,615px);padding:clamp(14px,5vw,32px);margin:2vh auto}
header,.row,nav{display:flex;align-items:center;gap:6px;justify-content:space-between}
header{padding-bottom:12px;border-bottom:1px solid #bcb6aa;margin-bottom:16px;font-size:14px}
header b{font:600 22px Georgia,serif} h1{font:normal clamp(36px,8vw,52px)/1.06 Georgia,serif;margin:24px 0 4px;letter-spacing:-.035em}
p{margin:4px 0 16px}button{font:600 15px system-ui,sans-serif;color:inherit;background:#fffaf1;border:1px solid #c6bfb3;border-radius:9px;padding:10px 8px;min-height:46px;cursor:pointer}
button:focus-visible{outline:3px solid #2374a3;outline-offset:1px}nav button{flex:1;padding-inline:3px}
button[aria-pressed=true],#play{background:#26231f;color:#fffaf1;border-color:#26231f}
#bars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:12px 0 18px}
#bars button{border-radius:4px;font:500 clamp(15px,3.9vw,20px) Georgia,serif;padding:4px 0}
#bars [aria-current]{background:#923927;border-color:#923927;color:white}
.row{font-variant-numeric:tabular-nums;margin-top:16px}#play{min-width:86px}#cue{flex:1;text-align:center;font-weight:620}
small{color:#655e55}#tip{margin:14px 0}#time{min-width:38px}
@media(max-width:400px){button,nav button,.row{font-size:13px}#play{min-width:60px}main{margin-top:0}}
[hidden]{display:none!important}
#sections{margin-top:20px;border-top:1px solid #bcb6aa;padding-top:12px}
#sections button{background:none;border:0;border-bottom:3px solid #d3cec3;border-radius:0;color:#564f46}
#sections [aria-pressed=true]{color:#923927;border-color:currentColor}
#sections:not([hidden])+#bars button{min-height:64px;line-height:1.24}
@media(max-width:355px){button,nav button,.row{font-size:12px}.row{gap:3px}#time{min-width:30px}}
</style>
<main><header><b>Interval</b><span>Jam · ${version}</span></header>
<nav id="songs" aria-label="Music"></nav><h1 id="title"></h1><p id="summary"></p>
<nav id="takes" aria-label="Performance"></nav>
<div class="row"><button id="play">Play</button><button id="restart">Restart</button><span id="cue"></span><span id="time"></span></div>
<nav id="sections" aria-label="Jump to section" hidden></nav>
<div id="bars" role="group" aria-label="Jump to bar"></div>
<p id="tip"></p><small>Tap a chord to jump to its bar. Where takes are available, switch while playing to compare the same passage. Loudness matched at −23 LUFS.</small>
</main><script>(${listen})(${JSON.stringify(trials)})</script></html>`;
writeFileSync(file,page);
}
